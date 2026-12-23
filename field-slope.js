(function(root){
 const service='https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage';
 const missing=-9999;
 const minZoom=11;
 const bands=[
  {limit:10,color:[51,159,80],label:'0–<10°'},
  {limit:20,color:[130,140,43],label:'10–<20°'},
  {limit:30,color:[247,213,63],label:'20–<30°'},
  {limit:40,color:[245,135,45],label:'30–<40°'},
  {limit:Infinity,color:[210,49,48],label:'40°+'},
 ];
 function band(degrees,noData=missing){
  return Number.isFinite(degrees)&&degrees>=0&&degrees<=90&&degrees!==noData
   ?bands.findIndex(({limit})=>degrees<limit):-1;
 }
 function request(bbox,pixelFloor,rasterFunction='Slope Degrees'){
  const [west,south,east,north]=bbox;
  const spanX=east-west,spanY=north-south;
  const spacing=Math.max(spanX/384,spanY/384,pixelFloor);
  const width=Math.max(2,Math.ceil(spanX/spacing)),height=Math.max(2,Math.ceil(spanY/spacing));
  const query=new URLSearchParams({bbox:bbox.join(','),bboxSR:'3857',imageSR:'3857',
   size:width+','+height,format:'tiff',interpolation:'RSP_NearestNeighbor',adjustAspectRatio:'false',
   pixelType:'F32',noData:String(missing),renderingRule:JSON.stringify({rasterFunction}),f:'image'});
  return {url:service+'?'+query,bbox,width,height};
 }
 async function decode(bytes,expected,GeoTIFF){
  const raster=await GeoTIFF.fromArrayBuffer(bytes);
  const image=await raster.getImage();
  const bounds=image.getBoundingBox(),keys=image.getGeoKeys(),noData=image.getGDALNoData();
  if(image.getWidth()!==expected.width||image.getHeight()!==expected.height||
     keys.ProjectedCSTypeGeoKey!==3857||keys.GTRasterTypeGeoKey!==1||image.getSamplesPerPixel()!==1||
     noData!==missing||!expected.bbox.every((edge,index)=>Math.abs(edge-bounds[index])<.02))
   throw Error('Raster dimensions, projection or no-data metadata do not match the request');
  const values=await image.readRasters({samples:[0],interleave:true});
  if(!(values instanceof Float32Array)||values.length!==expected.width*expected.height)
   throw Error('Raster values were not returned as floating point');
  return {values,noData};
 }
 async function fetchRaster(expected,GeoTIFF,signal,timeout){
  const request=new AbortController();
  const cancel=()=>request.abort();
  signal.addEventListener('abort',cancel,{once:true});
  if(signal.aborted)cancel();
  const timer=setTimeout(cancel,timeout);
  try{
   const response=await fetch(expected.url,{signal:request.signal});
   if(!response.ok)throw Error('USGS raster unavailable');
   const raster=await decode(await response.arrayBuffer(),expected,GeoTIFF);
   if(request.signal.aborted)throw Error('USGS raster request cancelled or timed out');
   return raster;
  }finally{
   clearTimeout(timer);
   signal.removeEventListener('abort',cancel);
  }
 }
 function createLayer(L,map,report,GeoTIFF){
  const layer=L.layerGroup();
  // Inside the rotating tile pane, above basemaps and below the existing contour tile layers.
  const overlayPane=map.createPane('slopeAngle',map.getPane('tilePane'));
  overlayPane.style.zIndex='5';
  overlayPane.style.pointerEvents='none';
  const legend=L.control({position:'bottomright'});
  const notice=document.createElement('small');
  notice.setAttribute('role','status');
  legend.onAdd=()=>{
   const box=L.DomUtil.create('div','slope-angle-legend');
   box.setAttribute('aria-label','Slope angle legend. Degrees, not a walking safety rating.');
   const title=document.createElement('strong');
   title.textContent='Slope angle';
   box.append(title);
   const row=document.createElement('div');
   for(const {color,label} of bands){
    const item=document.createElement('span'),swatch=document.createElement('i');
    swatch.style.background='rgb('+color.join(',')+')';
    item.append(swatch,document.createTextNode(label));
    row.append(item);
   }
   const note=document.createElement('small');
   note.textContent='USGS 3DEP · Not a safety rating';
   box.append(row,note,notice);
   return box;
  };
  const cache=new Map();
  let timer,active,displayed;
  function show(entry){
   if(displayed===entry)return;
   layer.clearLayers();
   displayed=entry;
   if(entry)layer.addLayer(L.imageOverlay(entry.url,entry.bounds,{pane:'slopeAngle',
    opacity:.45,interactive:false,className:'slope-angle-raster',attribution:'Slope degrees: USGS 3DEP'}));
  }
  function state(message,visible=false){
   notice.textContent=visible?' · '+message:'';
   report(layer,'Slope Angle: '+message);
  }
  async function load(){
   if(map.getZoom()<minZoom){
    show(null);
    state('Zoom in to level '+minZoom+'.',true);
    return;
   }
   const bounds=map.getBounds(),crs=L.CRS.EPSG3857;
   const sw=crs.project(bounds.getSouthWest()),ne=crs.project(bounds.getNorthEast());
   // Snap outward by one nominal sample so small pans can reuse the same raster.
   const pixelFloor=Math.ceil(10/Math.cos(map.getCenter().lat*Math.PI/180));
   const bbox=[Math.floor(sw.x/pixelFloor)*pixelFloor,Math.floor(sw.y/pixelFloor)*pixelFloor,
    Math.ceil(ne.x/pixelFloor)*pixelFloor,Math.ceil(ne.y/pixelFloor)*pixelFloor];
   const expected=request(bbox,pixelFloor);
   const key=bbox.join(',');
   const cached=cache.get(key);
   if(cached){
    cache.delete(key);
    cache.set(key,cached);
    show(cached);
    state(navigator.onLine?'USGS 3DEP degrees.':'showing this session’s cached slope.');
    return;
   }
   if(!navigator.onLine){
    show(null);
    state('offline. Live slope is unavailable for this view.',true);
    return;
   }
   if(displayed&&!displayed.bounds.intersects(bounds))show(null);
   const pending=active=new AbortController();
   state(displayed?'updating USGS slope; showing previous coverage…':'loading USGS 3DEP degrees…',true);
   try{
    const {values,noData}=await fetchRaster(expected,GeoTIFF,pending.signal,20000);
    if(pending.signal.aborted)return;
    const canvas=document.createElement('canvas');
    canvas.width=expected.width;
    canvas.height=expected.height;
    const context=canvas.getContext('2d');
    const pixels=context.createImageData(canvas.width,canvas.height);
    let count=0;
    for(let i=0;i<values.length;i++){
     const index=band(values[i],noData);
     if(index<0)continue;
     pixels.data.set(bands[index].color,4*i);
     pixels.data[4*i+3]=255;
     count++;
    }
    if(!count){show(null);state('no USGS slope coverage in this view.',true);return;}
    context.putImageData(pixels,0,0);
    const entry={url:canvas.toDataURL(),
     bounds:L.latLngBounds(crs.unproject(L.point(bbox[0],bbox[1])),crs.unproject(L.point(bbox[2],bbox[3])))};
    cache.set(key,entry);
    if(cache.size>4)cache.delete(cache.keys().next().value);
    show(entry);
    state(count===values.length?'USGS 3DEP degrees.':'partial USGS coverage. Missing pixels are transparent.');
   }catch{
    if(!pending.signal.aborted)state('USGS slope unavailable for this view.'+(displayed?' Showing previous coverage.':''),true);
   }
  }
  function refresh(){
   active?.abort();
   clearTimeout(timer);
   timer=setTimeout(load,400);
  }
  layer.on('add',()=>{
   legend.addTo(map);
   map.on('moveend resize rotate',refresh);
   window.addEventListener('online',refresh);
   window.addEventListener('offline',refresh);
   refresh();
  });
  layer.on('remove',()=>{
   active?.abort();
   clearTimeout(timer);
   map.off('moveend resize rotate',refresh);
   window.removeEventListener('online',refresh);
   window.removeEventListener('offline',refresh);
   legend.remove();
   show(null);
   report(layer);
  });
  return layer;
 }
 const api={minZoom,band,request,decode,fetchRaster,createLayer};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.keystoneSlope=api;
})(globalThis);
