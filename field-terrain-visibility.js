(function(root){
 const visible=1,obstructed=2,unknown=3;
 const colors=[[0,0,0],[73,206,115],[145,106,73],[137,145,164]];
 function sightline(sample,x,y,observer,target,spacing){
  const ground=sample(x,y);
  if(!Number.isFinite(observer)||!Number.isFinite(ground))return unknown;
  const dx=x-target[0],dy=y-target[1];
  const steps=Math.ceil(Math.hypot(dx,dy)/(spacing/2));
  let gap=false;
  for(let step=1;step<steps;step++){
   const t=step/steps;
   const terrain=sample(target[0]+dx*t,target[1]+dy*t);
   if(!Number.isFinite(terrain))gap=true;
   else if(terrain>observer+(ground-observer)*t+.01)return obstructed;
  }
  return gap?unknown:visible;
 }
 function calculate({canvas,raster,sample,toUTM,fromUTM,L,point,feet,radius}){
  const center=toUTM(point),ground=sample(raster,...center);
  const viewBounds=L.latLngBounds([-radius,radius].flatMap(dx=>[-radius,radius].map(dy=>
   fromUTM(center[0]+dx,center[1]+dy))));
  const crs=L.CRS.EPSG3857;
  const sw=crs.project(viewBounds.getSouthWest()),ne=crs.project(viewBounds.getNorthEast());
  const n=canvas.width=canvas.height=Math.ceil(radius*2/raster.spacing);
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(n,n);
  const counts=[0,0,0,0];
  const elevation=(east,north)=>sample(raster,east,north);
  const observer=Number.isFinite(ground)?ground+feet*.3048:NaN;
  for(let row=0;row<n;row++)for(let col=0;col<n;col++){
   const ll=crs.unproject(L.point(sw.x+(col+.5)*(ne.x-sw.x)/n,ne.y-(row+.5)*(ne.y-sw.y)/n));
   const [x,y]=toUTM(ll);
   if(Math.hypot(x-center[0],y-center[1])>radius)continue;
   const code=sightline(elevation,x,y,observer,center,raster.spacing);
   const offset=(row*n+col)*4;
   pixels.data.set(colors[code],offset);
   pixels.data[offset+3]=code===unknown?210:code===obstructed?160:190;
   counts[code]++;
  }
  ctx.putImageData(pixels,0,0);
  return {bounds:viewBounds,counts};
 }
 function create({map,L,panel,project,toLL,read,sample,activate,deactivate}){
  const pane=map.createPane('terrainVisibility',map.getPane('tilePane'));
  pane.style.zIndex='6';
  pane.style.pointerEvents='none';
  const status=panel.querySelector('#visibilityStatus'),height=panel.querySelector('#visibilityHeight');
  const range=panel.querySelector('#visibilityRadius'),clearButton=panel.querySelector('#visibilityClear');
  const marker=L.circleMarker([0,0],{radius:6,color:'#fff',weight:2,fillColor:'#218d51',fillOpacity:1,
   interactive:false,className:'visibility-point'});
  const canvas=document.createElement('canvas');
  let point,request,image,cached;
  function removeImage(){image?.remove();image=undefined}
  function clear(){
   request?.abort();request=undefined;
   point=cached=undefined;
   marker.remove();removeImage();
   clearButton.disabled=true;
   status.textContent='Tap the map to set an observation point.';
  }
  function start(){clear();panel.hidden=false;activate()}
  function close(){clear();panel.hidden=true;deactivate()}
  async function update(){
   request?.abort();
   if(!point)return;
   removeImage();
   const controller=request=new AbortController(),signal=controller.signal;
   const radius=Number(range.value)*.9144,feet=Number(height.value);
   const [east,north]=project(point);
   try{
    let raster=cached?.radius>=radius?cached.raster:null;
    if(!raster){
     status.textContent='Loading USGS elevation…';
     raster=await read({east,north,radius,spacing:10},signal);
     signal.throwIfAborted();
     cached={radius,raster};
    }
    status.textContent='Calculating ground-level sightlines…';
    await new Promise(resolve=>setTimeout(resolve,30));
    signal.throwIfAborted();
    const {bounds,counts}=calculate({canvas,raster,sample,toUTM:project,fromUTM:toLL,L,point,feet,radius});
    image=L.imageOverlay(canvas.toDataURL(),bounds,{pane:'terrainVisibility',opacity:.75,
     className:'slope-angle-raster visibility-raster',alt:'Modeled terrain visibility'}).addTo(map);
    status.textContent=counts[visible]+counts[obstructed]===0?'Elevation unavailable for this point or area.':
     (raster.offline?'Downloaded USGS 3DEP':'USGS 3DEP')+
      ' · 10 m grid'+(counts[unknown]?' · some sightlines have missing elevation.':'.');
   }catch{
    if(!signal.aborted)status.textContent='Elevation unavailable. Try a smaller radius or an area with downloaded elevation.';
   }
  }
  function add(location){
   point=location;
   cached=undefined;
   marker.setLatLng(location).addTo(map);
   clearButton.disabled=false;
   update();
  }
  height.onchange=range.onchange=update;
  clearButton.onclick=clear;
  panel.querySelector('#visibilityClose').onclick=close;
  return {start,close,add};
 }
 const api={sightline,calculate,create};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.keystoneTerrainVisibility=api;
})(globalThis);
