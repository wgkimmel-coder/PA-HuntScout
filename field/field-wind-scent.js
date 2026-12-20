(function(root){
 const compass=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
 const downwind=from=>Number.isFinite(from)&&from>=0&&from<=360?(from+180)%360:null;
 const heading=degrees=>compass[Math.round(degrees/22.5)%16];
 function cone(point,from,yards){
  const center=downwind(from);
  if(center===null)return [];
  const rad=Math.PI/180,lat=point.lat*rad,lon=point.lng*rad,range=yards*.9144/6371000;
  const arc=Array.from({length:13},(_,i)=>{
   const bearing=(center-22.5+i*3.75)*rad;
   const y=Math.asin(Math.sin(lat)*Math.cos(range)+Math.cos(lat)*Math.sin(range)*Math.cos(bearing));
   const x=lon+Math.atan2(Math.sin(bearing)*Math.sin(range)*Math.cos(lat),Math.cos(range)-Math.sin(lat)*Math.sin(y));
   return [y/rad,x/rad];
  });
  return [[point.lat,point.lng],...arc];
 }
 function create({L,map,panel,lookup,activate,deactivate}){
  const direction=panel.querySelector('#scentDirection'),distance=panel.querySelector('#scentDistance');
  const status=panel.querySelector('#scentStatus'),credit=panel.querySelector('#scentCredit');
  const clearButton=panel.querySelector('#scentClear');
  const clock=new Intl.DateTimeFormat('en-US',{dateStyle:'short',timeStyle:'short',timeZone:'America/New_York'});
  const marker=L.circleMarker([0,0],{radius:6,color:'#fff',weight:2,fillColor:'#128cba',fillOpacity:1,
   interactive:false,className:'scent-stand'});
  const plume=L.polygon([],{color:'#37c7ec',weight:2,fillOpacity:.25,interactive:false,className:'scent-cone'});
  let point,request,timer,forecast;
  function stopLookup(){
   request?.abort();request=undefined;
   clearTimeout(timer);
   forecast=undefined;
  }
  function show(text,from=null){
   status.textContent=text;
   plume.remove();
   if(point&&downwind(from)!==null)plume.setLatLngs(cone(point,from,Number(distance.value))).addTo(map);
  }
  function render(){
   credit.hidden=true;
   if(!point){show('Tap the map to place a temporary stand.');return}
   if(direction.value!=='weather'){
    const from=Number(direction.value);
    show('Manual · '+heading(from)+' wind → '+heading(downwind(from))+' downwind.',from);
    return;
   }
   if(!forecast){show(navigator.onLine?'Weather unavailable. Choose a manual direction.':
    'Offline. Choose a manual direction.');return}
   const period=forecast.period,now=Date.now(),start=Date.parse(period.startTime),end=Date.parse(period.endTime);
   if(!Number.isFinite(start)||!Number.isFinite(end)||start>now||now>=end){
    show('Weather has expired. Choose a manual direction or tap the stand again.');return;
   }
   const name=forecast.provider||'NWS';
   credit.hidden=name!=='Open-Meteo';
   const speed=String(period.windSpeed||'').trim(),mph=/^(\d+(?:\.\d+)?)(?: to (\d+(?:\.\d+)?))? mph$/.exec(speed);
   const calm=mph&&Number(mph[2]??mph[1])===0;
   const index=compass.indexOf(period.windDirection);
   const from=forecast.from??(index<0?null:index*22.5);
   const bearing=downwind(from);
   const wind=calm?'Calm':bearing===null?'Direction unavailable':
    heading(from)+' wind → '+heading(bearing)+' downwind';
   show(name+' · '+wind+' · '+(mph?speed:'Speed unavailable')+' · '+clock.format(start)+' ET',
    calm?null:from);
  }
  async function refresh(){
   stopLookup();
   if(panel.hidden||!point||direction.value!=='weather'||!navigator.onLine){render();return}
   const controller=request=new AbortController(),signal=controller.signal;
   credit.hidden=true;
   show('Checking wind at the stand…');
   try{
    const current=await lookup(point.wrap(),AbortSignal.any([signal,AbortSignal.timeout(12000)]));
    if(signal.aborted)return;
    forecast=current;
    render();
    const remaining=Date.parse(forecast.period.endTime)-Date.now();
    if(remaining>0)timer=setTimeout(refresh,Math.min(remaining+250,2**31-1));
   }catch{if(!signal.aborted)render()}
   finally{if(request===controller)request=undefined}
  }
  function clear(){
   stopLookup();
   point=undefined;
   marker.remove();plume.remove();
   clearButton.disabled=true;
   render();
  }
  function start(){
   panel.hidden=false;
   clear();
   activate();
  }
  function close(){
   clear();panel.hidden=true;
   deactivate();
  }
  function add(location){
   point=location;
   marker.setLatLng(point).addTo(map);
   clearButton.disabled=false;
   refresh();
  }
  direction.onchange=refresh;
  distance.onchange=()=>{
   if(!request||forecast||direction.value!=='weather')render();
  };
  clearButton.onclick=clear;
  panel.querySelector('#scentClose').onclick=close;
  root.addEventListener('online',()=>{if(!panel.hidden)refresh()});
  root.addEventListener('offline',()=>{if(!panel.hidden)refresh()});
  return {start,close,add};
 }
 const api={downwind,cone,create};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.keystoneWindScent=api;
})(globalThis);
