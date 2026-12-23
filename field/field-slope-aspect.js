(function(root){
 const directions=['N','NE','E','SE','S','SW','W','NW'];
 const colors=[[91,143,255],[52,198,233],[59,205,151],[195,211,66],
  [250,183,51],[240,112,71],[226,101,170],[161,127,244]];
 const valid=z=>Number.isFinite(z)&&z>=-500&&z<=9000;
 const flat=Math.tan(.5*Math.PI/180);
 function direction(center,west,east,north,south,dx,dy){
  if(![center,west,east,north,south].every(valid))return -1;
  const downEast=(west-east)/(2*dx),downNorth=(south-north)/(2*dy);
  if(Math.hypot(downEast,downNorth)<flat)return -1;
  return (Math.round(Math.atan2(downEast,downNorth)*4/Math.PI)+8)%8;
 }
 function sample(tiles,east,north){
  for(const {bbox,spacing,n,samples} of tiles){
   const column=(east-bbox[0])/spacing-.5,row=(bbox[3]-north)/spacing-.5;
   const x=Math.floor(column),y=Math.floor(row);
   if(x<0||y<0||x+1>=n||y+1>=n)continue;
   const i=y*n+x,a=samples[i],b=samples[i+1],c=samples[i+n],d=samples[i+n+1];
   if(![a,b,c,d].every(valid))continue;
   const u=column-x,v=row-y;
   return (1-v)*(a*(1-u)+b*u)+v*(c*(1-u)+d*u);
  }
  return NaN;
 }
 function shade(values,{bbox,width,height},pixels){
  const dx=(bbox[2]-bbox[0])/width,dy=(bbox[3]-bbox[1])/height;
  let shaded=0,missing=0;
  for(let y=1;y<height-1;y++){
   // Mercator is conformal. Use local physical spacing only for the flat cutoff.
   const scale=1/Math.cosh((bbox[3]-(y+.5)*dy)/6378137);
   for(let x=1;x<width-1;x++){
    const i=y*width+x;
    const elevations=[values[i],values[i-1],values[i+1],values[i-width],values[i+width]];
    if(!elevations.every(valid)){missing++;continue}
    const index=direction(...elevations,dx*scale,dy*scale);
    if(index<0)continue;
    pixels.set(colors[index],4*i);
    pixels[4*i+3]=255;
    shaded++;
   }
  }
  return {shaded,missing};
 }
 function create(L,map,report,GeoTIFF,terrain,{readTiles,toUTM}){
  const layer=L.layerGroup();
  const pane=map.createPane('slopeAspect',map.getPane('tilePane'));
  pane.style.zIndex='4';
  pane.style.pointerEvents='none';
  const settings=document.createElement('div');
  settings.className='slopeAspectSettings';
  settings.hidden=true;
  const label=document.createElement('label'),slider=document.createElement('input'),percent=document.createElement('output');
  Object.assign(slider,{type:'range',min:'0',max:'100',step:'5',value:'55'});
  percent.textContent='55%';
  label.append('Slope Aspect opacity ',slider,percent);
  settings.append(label);
  const legend=L.control({position:'bottomright'});
  const notice=document.createElement('small');
  notice.setAttribute('role','status');
  legend.onAdd=()=>{
   const box=L.DomUtil.create('div','slope-angle-legend slope-aspect-legend');
   const title=document.createElement('strong'),row=document.createElement('div'),note=document.createElement('small');
   title.textContent='Slope Aspect';
   directions.forEach((name,index)=>{
    const item=document.createElement('span'),swatch=document.createElement('i');
    swatch.style.background='rgb('+colors[index].join(',')+')';
    item.append(swatch,document.createTextNode(name));
    row.append(item);
   });
   note.textContent='Downhill from true north · USGS 3DEP';
   box.append(title,row,note,notice);
   return box;
  };
  let timer,pending,image;
  const crs=L.CRS.EPSG3857;
  function state(message,visible=false){
   notice.textContent=visible?' · '+message:'';
   report(layer,'Slope Aspect: '+message);
  }
  function clear(){layer.clearLayers();image=undefined}
  slider.oninput=()=>{
   percent.textContent=slider.value+'%';
   image?.setOpacity(Number(slider.value)/100);
  };
  async function load(){
   const zoom=map.getZoom();
   if(zoom<terrain.minZoom){clear();state('Zoom in to level '+terrain.minZoom+'.',true);return}
   const bounds=map.getBounds(),sw=crs.project(bounds.getSouthWest()),ne=crs.project(bounds.getNorthEast());
   const floor=10/Math.cos(map.getCenter().lat*Math.PI/180);
   const margin=Math.max(floor,(ne.x-sw.x)/380,(ne.y-sw.y)/380)*2;
   const bbox=[Math.floor((sw.x-margin)/50)*50,Math.floor((sw.y-margin)/50)*50,
    Math.ceil((ne.x+margin)/50)*50,Math.ceil((ne.y+margin)/50)*50];
   const expected=terrain.request(bbox,floor,'None');
   const {width,height}=expected;
   if(image&&!image.getBounds().intersects(bounds))clear();
   const controller=pending=new AbortController();
   const signal=controller.signal;
   const online=navigator.onLine;
   const retain=()=>online&&image&&image.getBounds().intersects(map.getBounds());
   state(retain()?'updating elevation; showing previous coverage…':'loading elevation…',true);
   try{
    let values,offline=false;
    if(navigator.onLine){
     try{
      ({values}=await terrain.fetchRaster(expected,GeoTIFF,signal,32000));
     }catch{
      // Try compatible downloaded elevation if the live request fails.
     }
    }
    if(signal.aborted)return;
    if(!values){
     offline=true;
     const tiles=await readTiles();
     if(signal.aborted)return;
     if(!tiles.length){
      if(!retain())clear();
      state(online?'USGS elevation unavailable for this view.'+(retain()?' Showing previous coverage.':''):'no compatible downloaded elevation.',true);
      return;
     }
     const dx=(bbox[2]-bbox[0])/width,dy=(bbox[3]-bbox[1])/height;
     values=new Float32Array(width*height);
     for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const ll=crs.unproject(L.point(bbox[0]+(x+.5)*dx,bbox[3]-(y+.5)*dy));
      values[y*width+x]=sample(tiles,...toUTM(ll));
     }
    }
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    const context=canvas.getContext('2d'),pixels=context.createImageData(width,height);
    const {shaded,missing}=shade(values,expected,pixels.data);
    const cells=(width-2)*(height-2),source=offline?'downloaded USGS elevation':'live USGS 3DEP';
    if(offline&&missing===cells&&retain()){
     state('USGS elevation unavailable for this view. Showing previous coverage.',true);
     return;
    }
    clear();
    if(shaded){
     context.putImageData(pixels,0,0);
     const rasterBounds=L.latLngBounds(crs.unproject(L.point(bbox[0],bbox[1])),crs.unproject(L.point(bbox[2],bbox[3])));
     image=L.imageOverlay(canvas.toDataURL(),rasterBounds,{pane:'slopeAspect',opacity:Number(slider.value)/100,
      className:'slope-angle-raster slope-aspect-raster',alt:'Slope Aspect compass directions'}).addTo(layer);
    }
    state(missing===cells?'no elevation coverage in this view.':
      source+(missing?' · partial coverage.':shaded?'.':' · flat terrain is unshaded.'),missing===cells||!shaded);
   }catch{
    if(!signal.aborted){
     if(!retain())clear();
     state('elevation unavailable.'+(retain()?' Showing previous coverage.':''),true);
    }
   }
  }
  function refresh(){
   pending?.abort();
   clearTimeout(timer);
   timer=setTimeout(load,400);
  }
  layer.on('add',()=>{
   settings.hidden=false;
   legend.addTo(map);
   map.on('moveend resize rotate',refresh);
   root.addEventListener('online',refresh);
   root.addEventListener('offline',refresh);
   refresh();
  });
  layer.on('remove',()=>{
   settings.hidden=true;
   pending?.abort();
   clearTimeout(timer);
   map.off('moveend resize rotate',refresh);
   root.removeEventListener('online',refresh);
   root.removeEventListener('offline',refresh);
   legend.remove();
   clear();
   report(layer);
  });
  return {layer,settings};
 }
 const api={direction,sample,shade,create};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.keystoneSlopeAspect=api;
})(globalThis);
