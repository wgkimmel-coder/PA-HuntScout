(function(root){
 const endpoint='https://photon.komoot.io/api/';
 const cacheLifetime=5*60*1000;
 const get=id=>document.getElementById(id);
 function point(lat,lng){
  return Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=85.05112878&&Math.abs(lng)<=180?[lat,lng]:null;
 }
 function coordinates(text){
  const match=text.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*(?:,\s*|\s+)([+-]?(?:\d+(?:\.\d*)?|\.\d+))$/);
  return match?{point:point(Number(match[1]),Number(match[2]))}:null;
 }
 function initialize({map,L,gps,guidePopup,onScout,onStart,onSelect,onClear,onNavigate}){
  const dialog=get('locationSearch'),query=get('locationQuery'),status=get('locationStatus'),results=get('locationResults');
  const marker=L.circleMarker([0,0],{className:'search-location-marker',radius:10,color:'#fff',weight:3,fillColor:'#9735aa',fillOpacity:1,bubblingMouseEvents:false})
   .bindPopup(()=>guidePopup('Search result',marker.getLatLng()));
  const cache=new Map();
  let selected,pending,nextRequest=0;
  function stop(){pending?.abort();pending=null}
  function select(result){
   gps.cancelOpening?.();
   gps.suspend();
   selected=L.latLng(result.point);
   marker.setLatLng(selected).addTo(map);
   onSelect(selected);
   map.setView(selected,result.zoom,{animate:false});
   get('locationClear').hidden=false;
   for(const id of ['locationScout','locationStart','locationMark','locationNavigate'])get(id).disabled=false;
   keystoneFieldLayout.exitScreens();
  }
  function render(matches){
   results.replaceChildren();
   status.textContent=matches.length?'Choose a result.':'No locations matched.';
   for(const result of matches){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=result.name;
    button.onclick=()=>select(result);
    results.append(button);
   }
  }
  get('locationOpen').onclick=()=>{
   gps.cancelOpening?.();
   keystoneFieldLayout.openScreen(dialog.id);
   query.focus();
  };
  dialog.addEventListener('close',stop);
  query.addEventListener('input',()=>{stop();results.replaceChildren();status.textContent=''});
  get('locationClear').onclick=()=>{
   onClear(selected);
   selected=null;
   marker.remove();
   get('locationClear').hidden=true;
   for(const id of ['locationScout','locationStart','locationMark','locationNavigate'])get(id).disabled=true;
   status.textContent='Search marker cleared.';
  };
  get('locationScout').onclick=()=>{if(selected&&onScout(selected))keystoneFieldLayout.exitScreens()};
  get('locationNavigate').onclick=()=>{
   if(!selected)return;
   keystoneFieldLayout.exitScreens();
   onNavigate(selected);
  };
  get('locationStart').onclick=()=>{if(selected&&onStart(selected))keystoneFieldLayout.exitScreens()};
  get('locationMark').onclick=()=>{
   if(!selected)return;
   onSelect(selected);
   get('mobileMark').click();
  };
  get('locationForm').onsubmit=async event=>{
   event.preventDefault();
   if(pending)return;
   const text=query.value.trim(),direct=coordinates(text);
   results.replaceChildren();
   if(direct){
    if(direct.point)select({point:direct.point,zoom:Math.max(map.getZoom(),14)});
    else status.textContent='Coordinates are outside the map range.';
    return;
   }
   if(text.length<3){status.textContent='Enter at least three characters or decimal coordinates.';return}
   if(!navigator.onLine){status.textContent='Online search is unavailable. Enter decimal latitude and longitude.';return}
   const key=text.toLowerCase().replace(/\s+/g,' ');
   const cached=cache.get(key);
   if(cached&&Date.now()<cached.expires){render(cached.matches);return}
   if(cached)cache.delete(key);
   if(Date.now()<nextRequest){status.textContent='Please wait before searching again.';return}
   const current=pending=new AbortController();
   nextRequest=Date.now()+1100;
   status.textContent='Searching…';
   const timer=setTimeout(()=>current.abort('timeout'),8000);
   try{
    const params=new URLSearchParams({q:text,limit:'8',lat:'40.8',lon:'-77.8',zoom:'7',lang:'en'});
    const response=await fetch(endpoint+'?'+params,{signal:current.signal,credentials:'omit',referrerPolicy:'origin'});
    if(current!==pending)return;
    if(response.status===429){
     const retry=response.headers.get('Retry-After');
     const delay=retry&&/^\d+$/.test(retry)?Number(retry)*1000:Date.parse(retry)-Date.now();
     nextRequest=Date.now()+Math.max(30000,Number.isFinite(delay)?delay:0);
     status.textContent='Search provider is busy. Try again later.';
     return;
    }
    if(!response.ok)throw Error('Provider error');
    const data=await response.json();
    if(current!==pending)return;
    if(data?.type!=='FeatureCollection'||!Array.isArray(data.features))throw Error('Invalid search response');
    const matches=data.features.slice(0,8).flatMap(feature=>{
     const p=feature?.properties,g=feature?.geometry;
     if(!p||g?.type!=='Point'||!Array.isArray(g.coordinates))return [];
     const location=point(g.coordinates[1],g.coordinates[0]);
     if(!location)return [];
     const street=p.street?[p.housenumber,p.street].filter(Boolean).join(' '):'';
     const name=[...new Set([street||p.name||p.postcode,p.city,p.district,p.county,p.state,p.postcode,p.country]
      .filter(value=>typeof value==='string'&&value.trim()).map(value=>value.trim()))].join(', ');
     if(!name)return [];
     return [{point:location,name,zoom:p.housenumber&&p.street?17:p.street?15:13,pennsylvania:p.state==='Pennsylvania'}];
    }).sort((a,b)=>Number(b.pennsylvania)-Number(a.pennsylvania));
    const unique=matches.filter((item,i)=>matches.findIndex(other=>other.name===item.name&&String(other.point)===String(item.point))===i);
    if(unique.length){
     if(cache.size>=24)cache.delete(cache.keys().next().value);
     cache.set(key,{matches:unique,expires:Date.now()+cacheLifetime});
    }
    render(unique);
   }catch{
    if(current!==pending)return;
    status.textContent=current.signal.reason==='timeout'?'Search timed out. Try again or enter coordinates.':'Online search is unavailable. Try again or enter coordinates.';
   }finally{
    clearTimeout(timer);
    if(current===pending)pending=null;
   }
  };
 }
 root.keystoneFieldLocation={initialize,coordinates};
})(globalThis);
