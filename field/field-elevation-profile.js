(function(root){
 const step=20,tileSize=1000,maxTiles=24,maxMeters=30000,maxPoints=120;
 const feet=value=>Math.round(value/.3048).toLocaleString('en-US')+' ft';
 const distance=value=>value>=1609.344?(value/1609.344).toFixed(2)+' mi':Math.min(1759,Math.round(value/.9144))+' yd';
 function sampleRoute(points,project,measure){
  const result=[];
  let meters=0;
  let previous=project(points[0]);
  result.push({east:previous[0],north:previous[1],meters});
  for(let i=1;i<points.length;i++){
   const next=project(points[i]),length=measure(points[i-1],points[i]);
   const count=Math.ceil(length/step);
   for(let j=1;j<=count;j++){
    const fraction=j/count;
    result.push({east:previous[0]+(next[0]-previous[0])*fraction,
     north:previous[1]+(next[1]-previous[1])*fraction,meters:meters+length*fraction});
   }
   meters+=length;
   previous=next;
  }
  return result;
 }
 function interpolate(raster,{east,north}){
  const {bbox,spacing,grid}=raster;
  const x=(east-bbox[0])/spacing-.5,y=(bbox[3]-north)/spacing-.5;
  const i=Math.floor(x),j=Math.floor(y);
  const values=[grid[j]?.[i],grid[j]?.[i+1],grid[j+1]?.[i],grid[j+1]?.[i+1]];
  if(!values.every(Number.isFinite))return null;
  const dx=x-i,dy=y-j;
  return (1-dy)*(values[0]*(1-dx)+values[1]*dx)+dy*(values[2]*(1-dx)+values[3]*dx);
 }
 function summarize(samples){
  const series=samples.map((value,i)=>{
   if(i===0||i===samples.length-1||![samples[i-1],value,samples[i+1]].every(Number.isFinite))return value;
   return [samples[i-1],value,samples[i+1]].sort((a,b)=>a-b)[1];
  });
  const valid=samples.filter(Number.isFinite);
  let ascent=0,descent=0;
  // Count established climbs and descents. Ignore reversals smaller than 3 meters.
  if(valid.length===samples.length){
   let anchor=series[0],extreme=anchor,direction=0;
   for(const value of series.slice(1)){
    if(direction===0){
     if(Math.abs(value-anchor)>=3){direction=Math.sign(value-anchor);extreme=value}
    }else if((value-extreme)*direction>=0)extreme=value;
    else if(Math.abs(value-extreme)>=3){
     if(direction>0)ascent+=extreme-anchor;
     else descent+=anchor-extreme;
     anchor=extreme;extreme=value;direction=-direction;
    }
   }
   if(direction>0)ascent+=extreme-anchor;
   if(direction<0)descent+=anchor-extreme;
  }
  return {start:samples[0],end:samples.at(-1),high:valid.length?Math.max(...valid):null,
   low:valid.length?Math.min(...valid):null,ascent,descent,missing:samples.length-valid.length};
 }
 function create({map,L,panel,project,load,activate,deactivate}){
  const line=L.polyline([],{color:'#ffb34d',weight:4,interactive:false}).addTo(map);
  const first=L.circleMarker([0,0],{radius:4,color:'#ffb34d',interactive:false});
  const get=id=>panel.querySelector('#'+id);
  const status=get('elevationStatus'),finish=get('elevationFinish'),graph=get('elevationGraph'),summary=get('elevationSummary');
  let points=[],meters=0,request=null;
  function clear(){
   request?.abort();request=null;
   points=[];meters=0;line.setLatLngs([]);first.remove();
   finish.disabled=true;finish.textContent='Finish';summary.textContent='';graph.setAttribute('hidden','');
   status.textContent='Tap two or more points on the map.';
  }
  function start(){clear();panel.hidden=false;activate()}
  function close(){clear();panel.hidden=true;deactivate()}
  function add(point){
   const previous=points.at(-1),increment=previous?map.distance(previous,point):0;
   if(previous&&increment<1)return;
   if(points.length>=maxPoints||meters+increment>maxMeters){
    status.textContent='Route limit: 120 points or 18.6 mi. Finish this route or clear it.';
    return;
   }
   if(!previous)first.setLatLng(point).addTo(map);
   points.push(point);meters+=increment;line.setLatLngs(points);
   finish.disabled=points.length<2;
   status.textContent=distance(meters)+' · '+points.length+' points';
  }
  function render(samples,values){
   const stats=summarize(values),format=value=>Number.isFinite(value)?feet(value):'Unavailable';
   summary.textContent='Distance '+distance(meters)+' · Start '+format(stats.start)+' · End '+format(stats.end)+
    ' · High '+format(stats.high)+' · Low '+format(stats.low)+
    (stats.missing?' · Ascent and descent unavailable':' · Ascent '+feet(stats.ascent)+' · Descent '+feet(stats.descent));
   status.textContent=stats.missing?
    stats.missing+' of '+values.length+' samples unavailable. High and low use available samples only.':
    'USGS 3DEP estimate · 22 yd maximum sample spacing · 10 ft gain/loss noise filter.';
   graph.toggleAttribute('hidden',stats.high===null);
   let path='',dots='',connected=false;
   values.forEach((value,index)=>{
    if(!Number.isFinite(value)){connected=false;return}
    const x=(4+312*samples[index].meters/meters).toFixed(2);
    const y=(76-68*(value-stats.low)/Math.max(1,stats.high-stats.low)).toFixed(2);
    if(!connected&&!Number.isFinite(values[index+1]))dots+='M'+(Number(x)-1)+','+y+'h2 ';
    path+=(connected?'L':'M')+x+','+y+' ';connected=true;
   });
   graph.querySelector('path').setAttribute('d',path+dots);
  }
  finish.onclick=async()=>{
   deactivate();
   finish.disabled=true;
   status.textContent='Loading USGS elevation…';
   const controller=new AbortController();request=controller;
   try{
    const samples=sampleRoute(points,project,(a,b)=>map.distance(a,b));
    const tiles=new Map();
    for(const sample of samples){
     const east=(Math.floor(sample.east/tileSize)+.5)*tileSize;
     const north=(Math.floor(sample.north/tileSize)+.5)*tileSize;
     const key=east+','+north;
     if(!tiles.has(key))tiles.set(key,{east,north,samples:[]});
     tiles.get(key).samples.push(sample);
    }
    if(tiles.size>maxTiles){status.textContent='Route spans too much terrain. Clear and draw a shorter section.';return}
    const pending=[...tiles.values()];
    await Promise.all(Array.from({length:Math.min(3,pending.length)},async()=>{
     while(pending.length&&!controller.signal.aborted){
      const tile=pending.shift();
      try{
       const raster=await load({east:tile.east,north:tile.north,radius:510,spacing:10},controller.signal);
       for(const sample of tile.samples)sample.height=interpolate(raster,sample);
      }catch{ /* A failed grid leaves an explicit gap. */ }
     }
    }));
    if(!controller.signal.aborted)render(samples,samples.map(sample=>sample.height??null));
   }finally{if(request===controller)request=null}
  };
  get('elevationClear').onclick=start;
  get('elevationClose').onclick=close;
  return {start,close,add};
 }
 const api={sampleRoute,interpolate,summarize,create};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.keystoneElevationProfile=api;
})(globalThis);
