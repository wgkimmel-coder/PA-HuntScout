(function(root){
 const api='https://api.waterdata.usgs.gov/ogcapi/v1/collections/';
 const parameters={
  '00010':{label:'Water temperature',unit:'°F',accepted:['degC','degF']},
  '00060':{label:'Streamflow',unit:'CFS',accepted:['ft^3/s']},
  '00065':{label:'Gauge height',unit:'ft',accepted:['ft']},
 };
 const staleAfter=2*60*60*1000,ttl=5*60*1000,minZoom=10;
 const formatTime=new Intl.DateTimeFormat('en-US',{
  timeZone:'America/New_York',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short',
 });
 const iso=time=>new Date(time).toISOString();
 const cachePut=(cache,key,value)=>{
  if(cache.size>=10)cache.delete(cache.keys().next().value);
  cache.set(key,{time:Date.now(),value});
 };
 const cacheGet=(cache,key)=>{
  const entry=cache.get(key);
  if(entry&&Date.now()-entry.time<ttl)return entry.value;
 };
 function reading(p,now=Date.now()){
  if(!p||!Object.hasOwn(parameters,p.parameter_code)||!parameters[p.parameter_code].accepted.includes(p.unit_of_measure))return null;
  const time=Date.parse(p.time);
  if(!Number.isFinite(time)||time>now+300000)return null;
  if(p.statistic_id!=null&&p.statistic_id!=='00011')return null;
  const raw=String(p.value??'').trim();
  const value=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)?Number(raw):NaN;
  if(!Number.isFinite(value)||value===-999999||value===-9999)return null;
  return {code:p.parameter_code,time,raw,value,unit:p.unit_of_measure,series:p.time_series_id,approval:p.approval_status,qualifier:p.qualifier};
 }
 function shownValue(item){
  return item.code==='00010'&&item.unit==='degC'?(item.value*1.8+32).toFixed(1):item.raw;
 }
 function trend(current,features,now=Date.now()){
  if(!current||now-current.time>staleAfter||!current.series)return null;
  const target=current.time-3600000;
  const earlier=features.map(f=>reading(f.properties,now))
   .filter(r=>r&&r.series===current.series&&r.code===current.code&&r.unit===current.unit&&
    r.time>=current.time-5400000&&r.time<=current.time-1800000)
   .sort((a,b)=>Math.abs(a.time-target)-Math.abs(b.time-target))[0];
  if(!earlier)return null;
  const difference=current.value-earlier.value;
  const tolerance=current.code==='00060'?Math.max(1,Math.abs(earlier.value)*.05):.05;
  const direction=Math.abs(difference)<=tolerance+1e-9?'Steady':difference>0?'Rising':'Falling';
  return {direction,minutes:Math.round((current.time-earlier.time)/60000)};
 }
 async function query(collection,params,signal){
  const data=await keystoneLayerRequests.withDeadline(async deadline=>{
   const response=await fetch(api+collection+'/items?'+new URLSearchParams({f:'json',...params}),{signal:deadline});
   if(response.status===429)throw Object.assign(Error('USGS rate limit reached'),{status:429});
   if(!response.ok)throw Error('USGS service unavailable');
   return response.json();
  },signal,10000);
  if(data.type!=='FeatureCollection'||!Array.isArray(data.features))throw Error('USGS returned an invalid response');
  return {features:data.features,more:data.links?.some(link=>link.rel==='next')===true};
 }
 const validId=id=>typeof id==='string'&&/^USGS-\d{8,15}$/.test(id);
 async function gauges(bounds,signal){
  const bbox=bounds.toBBoxString();
  const latest=await query('latest-continuous',{
   bbox,parameter_code:'00010,00060,00065',datetime:iso(Date.now()-30*86400000)+'/..',limit:180,
  },signal);
  const reports=new Map();
  for(const feature of latest.features){
   const p=feature.properties||{},id=p.monitoring_location_id;
   if(!validId(id)||!Object.hasOwn(parameters,p.parameter_code))continue;
   if(!reports.has(id))reports.set(id,{});
   const item=reading(p);
   if(!item)continue;
   const readings=reports.get(id);
   if(!readings[item.code]||item.time>readings[item.code].time)readings[item.code]=item;
  }
  const ids=[...reports.keys()];
  if(!ids.length)return {sites:[],more:latest.more};
  const sites=[];
  for(let start=0;start<ids.length;start+=60){
   const selection=ids.slice(start,start+60).map(id=>"'"+id+"'").join(',');
   const result=await query('monitoring-locations',{
    bbox,filter:"state_code = '42' AND site_type_code = 'ST' AND id IN ("+selection+')',
    properties:'id,monitoring_location_name',limit:60,
   },signal);
   for(const feature of result.features){
    const {id,monitoring_location_name:name}=feature.properties||{};
    const coordinates=feature.geometry?.type==='Point'?feature.geometry.coordinates:null;
    if(!reports.has(id)||!Array.isArray(coordinates)||!coordinates.slice(0,2).every(Number.isFinite)||coordinates.length<2)continue;
    const point={lat:coordinates[1],lng:coordinates[0]};
    if(bounds.contains(point))sites.push({id,name:name||id,point,readings:reports.get(id)});
   }
  }
  return {sites,more:latest.more};
 }
 function create({L,map,reportLayer,openDetails}){
  const layer=L.layerGroup(),views=new Map(),histories=new Map();
  let timer,request,lastSites=[];
  const badge=L.divIcon({className:'streamGaugePin',html:'<span aria-hidden="true">≋</span>',iconSize:[30,30],iconAnchor:[15,15]});
  function popup(site){
   const section=document.createElement('section');
   const title=document.createElement('strong');
   title.textContent=site.name;
   section.append(title);
   const line=text=>{
    const item=document.createElement('p');
    item.textContent=text;
    section.append(item);
    return item;
   };
   const now=Date.now();
   for(const [code,definition] of Object.entries(parameters)){
    const item=site.readings[code];
    if(!item){line(definition.label+': unavailable');continue}
    line(definition.label+': '+shownValue(item)+' '+definition.unit+' · '+formatTime.format(item.time)+
     (now-item.time>staleAfter?' · stale':'')+(item.approval==='Provisional'?' · provisional':'')+
     (item.qualifier?' · '+item.qualifier:''));
   }
   const times=Object.values(site.readings).map(item=>item.time);
   line('Last available reading: '+(times.length?formatTime.format(Math.max(...times)):'unavailable'));
   const current=[site.readings['00060'],site.readings['00065']].find(item=>item?.series&&now-item.time<=staleAfter);
   const status=line(current?'Trend: checking recent USGS readings…':'Trend: unavailable (fresh flow or height required)');
   if(current){
    const stamp=current.series+':'+current.time;
    const cached=cacheGet(histories,stamp);
    const load=cached?Promise.resolve(cached):query('continuous',{
     monitoring_location_id:site.id,parameter_code:current.code,limit:80,
     datetime:iso(current.time-5400000)+'/'+iso(current.time-1800000),
    }).then(data=>{cachePut(histories,stamp,data.features);return data.features});
    load.then(features=>{
     const result=trend(current,features);
     status.textContent=result?'Trend: '+result.direction+' · '+parameters[current.code].label.toLowerCase()+
      ' over '+result.minutes+' min':'Trend: unavailable (no comparable reading)';
    }).catch(()=>{status.textContent='Trend: unavailable (USGS history could not load)';});
   }
   const source=document.createElement('a');
   source.href='https://waterdata.usgs.gov/monitoring-location/'+site.id+'/';
   source.target='_blank';
   source.rel='noopener noreferrer';
   source.textContent='USGS gauge '+site.id.slice(5);
   section.append(source);
   return section;
  }
  function paint(sites){
   layer.clearLayers();
   const bounds=map.getBounds();
   for(const site of sites){
    if(!bounds.contains(site.point))continue;
    L.marker(site.point,{icon:badge,title:site.name,bubblingMouseEvents:false}).on('click',
     ()=>openDetails(site.point,()=>popup(site))).addTo(layer);
   }
  }
  async function refresh(){
   if(!map.hasLayer(layer))return;
   if(map.getZoom()<minZoom){
    layer.clearLayers();
    reportLayer(layer,'Stream Conditions: zoom in to level '+minZoom+'.');
    return;
   }
   paint(lastSites);
   if(!navigator.onLine){
    reportLayer(layer,'Stream Conditions: offline'+(layer.getLayers().length?'; showing previously loaded gauges.':'.'));
    return;
   }
   const controller=request=new AbortController(),bounds=map.getBounds(),key=bounds.toBBoxString();
   reportLayer(layer,'Stream Conditions: loading USGS gauges'+(layer.getLayers().length?'; showing previously loaded gauges':'')+'.');
   try{
    const cached=cacheGet(views,key);
    const data=cached||await gauges(bounds,controller.signal);
    if(controller.signal.aborted)return;
    if(!cached)cachePut(views,key,data);
    lastSites=data.sites;
    paint(lastSites);
    reportLayer(layer,'Stream Conditions: '+(lastSites.length?lastSites.length+' Pennsylvania gauges in view.':
     'no Pennsylvania stream gauges reporting in this view in the past 30 days.')+(data.more?' Zoom in for complete coverage.':''));
   }catch(error){
    if(!controller.signal.aborted)reportLayer(layer,'Stream Conditions: '+
     (error.status===429?'USGS request limit reached':error.name==='TimeoutError'?'USGS did not respond in time':'USGS gauges unavailable')+
     (layer.getLayers().length?'; showing previously loaded gauges.':'.'));
   }
  }
  function queue(){
   request?.abort();
   clearTimeout(timer);
   timer=setTimeout(refresh,500);
  }
  layer.on('add',()=>{
   map.on('moveend',queue);
   root.addEventListener('online',queue);
   root.addEventListener('offline',queue);
   queue();
  });
  layer.on('remove',()=>{
   request?.abort();
   clearTimeout(timer);
   layer.clearLayers();
   map.off('moveend',queue);
   root.removeEventListener('online',queue);
   root.removeEventListener('offline',queue);
   reportLayer(layer);
  });
  return layer;
 }
 const exported={create,reading,shownValue,trend};
 if(typeof module==='object'&&module.exports)module.exports=exported;
 else root.keystoneStreamConditions=exported;
})(globalThis);
