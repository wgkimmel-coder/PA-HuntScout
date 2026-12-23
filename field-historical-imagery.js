(function(root){
 const service='https://imagery.pasda.psu.edu/arcgis/rest/services/pasda/';
 const years={2004:'NAIP2004_WEB',2008:'NAIP2008_WEB',2010:'NAIP2010WEB',2013:'NAIP2013WEB',
  2015:'NAIP2015WEB',2017:'NAIP2017WEB',2019:'NAIP2019WEB',2022:'NAIP2022WEB',2024:'NAIP2024'};
 function requestUrl(year,bounds,map){
  const {crs}=map.options;
  const sw=crs.project(bounds.getSouthWest()),ne=crs.project(bounds.getNorthEast());
  const width=ne.x-sw.x,height=ne.y-sw.y;
  const pixelsPerMeter=crs.scale(map.getZoom())/(2*Math.PI*6378137);
  const scale=Math.min(pixelsPerMeter,800/Math.max(width,height));
  const params=new URLSearchParams({bbox:[sw.x,sw.y,ne.x,ne.y].join(','),bboxSR:'3857',imageSR:'3857',
   size:[Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale))].join(','),
   format:'png32',transparent:'true',adjustAspectRatio:'false',f:'image'});
  return service+years[year]+'/MapServer/export?'+params;
 }
 function coverage(pixels){
  let available=0;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]>0)available++;
  return available===0?'none':available*4===pixels.length?'full':'partial';
 }
 function create(L,map){
  const layer=L.layerGroup();
  const pane=map.createPane('historicalImagery',map.getPane('tilePane').parentNode);
  pane.style.zIndex='195';
  pane.style.pointerEvents='none';
  const settings=document.createElement('div');
  settings.className='historicalSettings';
  settings.hidden=true;
  const year=document.createElement('select');
  for(const value of Object.keys(years).reverse())year.add(new Option(value,value));
  const opacity=document.createElement('input');
  Object.assign(opacity,{type:'range',min:'0',max:'100',step:'5',value:'65'});
  const amount=document.createElement('output');
  amount.textContent='65%';
  const source=document.createElement('a');
  source.target='_blank';
  source.rel='noopener noreferrer';
  source.textContent='USDA-FSA Aerial Photography Field Office · PASDA';
  for(const [text,input] of [['Acquisition year',year],['Historical imagery opacity',opacity]]){
   const label=document.createElement('label');
   label.append(text+' ',input);
   if(input===opacity)label.append(amount);
   settings.append(label);
  }
  settings.append(source);
  const badge=L.control({position:'bottomright'});
  const status=L.DomUtil.create('div','historicalStatus');
  status.setAttribute('role','status');
  badge.onAdd=()=>status;
  let image,url,timer,controller,loadedKey;
  const pa=L.latLngBounds([39.68,-80.65],[42.32,-74.6]);
  function message(detail){status.textContent='USDA NAIP '+year.value+' · '+detail}
  function clear(){
   layer.clearLayers();
   if(url)URL.revokeObjectURL(url);
   image=url=loadedKey=undefined;
  }
  async function load(){
   const bounds=map.getBounds(),key=requestUrl(year.value,bounds,map);
   if(!bounds.intersects(pa)){clear();message('No coverage in this view');return}
   if(!navigator.onLine){clear();message('Unavailable offline');return}
   if(map.getZoom()<8){clear();message('Zoom in for Pennsylvania imagery');return}
   if(loadedKey===key)return;
   const request=new AbortController();
   controller=request;
   const deadline=setTimeout(()=>{
    if(request.signal.aborted)return;
    request.abort();clear();message('PASDA request timed out');
   },12000);
   try{
    message('Loading…');
    const response=await fetch(key,{signal:request.signal,credentials:'omit'});
    if(!response.ok)throw Object.assign(Error('PASDA export unavailable'),{status:response.status});
   if(!response.headers.get('content-type')?.startsWith('image/png'))throw Error('PASDA export unavailable');
    const blob=await response.blob();
    if(request.signal.aborted)return;
    const bitmap=await createImageBitmap(blob);
    let available;
    try{
     const canvas=document.createElement('canvas');
     canvas.width=bitmap.width;canvas.height=bitmap.height;
     const context=canvas.getContext('2d',{willReadFrequently:true});
     context.drawImage(bitmap,0,0);
     available=coverage(context.getImageData(0,0,canvas.width,canvas.height).data);
    }finally{bitmap.close()}
    if(request.signal.aborted)return;
    clear();
    loadedKey=key;
    if(available==='none'){message('No coverage in this view');return}
    url=URL.createObjectURL(blob);
    image=L.imageOverlay(url,bounds,{pane:'historicalImagery',opacity:Number(opacity.value)/100,
     alt:'USDA NAIP '+year.value+' historical aerial imagery'}).addTo(layer);
    message(available==='partial'?'Partial coverage · PASDA':'PASDA');
   }catch(error){
    if(!request.signal.aborted){
     clear();
     message(error.status===503?'PASDA imagery service temporarily unavailable':'Imagery unavailable from PASDA');
    }
   }finally{clearTimeout(deadline);if(controller===request)controller=undefined}
  }
  function schedule(){
   clearTimeout(timer);
   controller?.abort();
   timer=setTimeout(load,220);
  }
  function updateSource(){source.href=service+years[year.value]+'/MapServer'}
  updateSource();
  year.onchange=()=>{updateSource();clear();message('Loading…');schedule()};
  opacity.oninput=()=>{
   amount.textContent=opacity.value+'%';
   image?.setOpacity(Number(opacity.value)/100);
  };
  layer.on('add',()=>{
   settings.hidden=false;
   badge.addTo(map);
   map.on('moveend resize rotate',schedule);
   root.addEventListener('online',schedule);
   root.addEventListener('offline',schedule);
   load();
  });
  layer.on('remove',()=>{
   settings.hidden=true;
   badge.remove();
   map.off('moveend resize rotate',schedule);
   root.removeEventListener('online',schedule);
   root.removeEventListener('offline',schedule);
   clearTimeout(timer);
   controller?.abort();
   clear();
  });
  return {layer,settings};
 }
 const api={coverage,requestUrl,create};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.keystoneHistoricalImagery=api;
})(globalThis);
