(function(root){
 const bands=[
  {label:'0–250 yd',color:[240,174,76]},
  {label:'250–500 yd',color:[226,215,107]},
  {label:'500–750 yd',color:[139,207,160]},
  {label:'750–1,000 yd',color:[84,164,198]},
  {label:'Over 1,000 yd',color:[155,113,219]},
 ];
 const limit=1000*.9144,bin=450,edgeBuffer=1025;
 function band(distance,covered){
  if(distance<=250*.9144)return 0;
  if(!covered)return -1;
  return distance<=500*.9144?1:distance<=750*.9144?2:distance<=limit?3:4;
 }
 function segmentDistance2(x,y,[a,b]){
  const dx=b[0]-a[0],dy=b[1]-a[1];
  const ax=x-a[0],ay=y-a[1],length=dx*dx+dy*dy;
  const t=length?Math.max(0,Math.min(1,(ax*dx+ay*dy)/length)):0;
  return (ax-t*dx)**2+(ay-t*dy)**2;
 }
 function index(lines,radius,viewport=[-Infinity,-Infinity,Infinity,Infinity]){
  const cells=new Map();
  const key=(x,y)=>x+','+y;
  for(const line of lines)for(let i=0;i<Math.max(1,line.length-1);i++){
   const a=line[i],b=line[i+1]||a;
   const x0=Math.floor(Math.max(viewport[0],Math.min(a[0],b[0])-radius)/bin),x1=Math.floor(Math.min(viewport[2],Math.max(a[0],b[0])+radius)/bin);
   const y0=Math.floor(Math.max(viewport[1],Math.min(a[1],b[1])-radius)/bin),y1=Math.floor(Math.min(viewport[3],Math.max(a[1],b[1])+radius)/bin);
   const segment=[a,b];
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const id=key(x,y);
    if(!cells.has(id))cells.set(id,[]);
    cells.get(id).push(segment);
   }
  }
  return (x,y)=>{
   let closest=Infinity;
   for(const segment of cells.get(key(Math.floor(x/bin),Math.floor(y/bin)))||[]){
    closest=Math.min(closest,segmentDistance2(x,y,segment));
   }
   return Math.sqrt(closest);
  };
 }
 function paddedBounds([west,south,east,north],meters=edgeBuffer){
  const latitude=meters/110000;
  const longitude=latitude/Math.cos((Math.max(Math.abs(north),Math.abs(south))+latitude)*Math.PI/180);
  return [west-longitude,south-latitude,east+longitude,north+latitude];
 }
 function spans(rings,y){
  const edges=[];
  for(const ring of rings)for(let i=1;i<ring.length;i++){
   const [ax,ay]=ring[i-1],[bx,by]=ring[i];
   if((ay>y)!==(by>y))edges.push(ax+(y-ay)*(bx-ax)/(by-ay));
  }
  edges.sort((a,b)=>a-b);
  return edges;
 }
 function create({L,map,report,project,readSources}){
  const layer=L.layerGroup();
  const pane=map.createPane('remoteness',map.getPane('tilePane'));
  pane.style.zIndex='3';
  pane.style.pointerEvents='none';
  const settings=document.createElement('div');
  settings.className='slopeAspectSettings';
  settings.hidden=true;
  const label=document.createElement('label'),slider=document.createElement('input'),amount=document.createElement('output');
  Object.assign(slider,{type:'range',min:'0',max:'100',step:'5',value:'55'});
  amount.textContent='55%';
  label.append('Remoteness opacity ',slider,amount);
  settings.append(label);
  const legend=L.control({position:'bottomleft'});
  const status=document.createElement('small');
  status.setAttribute('role','status');
  legend.onAdd=()=>{
   const box=L.DomUtil.create('div','slope-angle-legend remoteness-legend');
   const title=document.createElement('strong'),row=document.createElement('div'),description=document.createElement('small');
   title.textContent='Remoteness';
   for(const {label,color} of bands){
    const item=document.createElement('span'),swatch=document.createElement('i');
    swatch.style.background='rgb('+color.join(',')+')';
    item.append(swatch,document.createTextNode(label));
    row.append(item);
   }
   description.textContent='Mapped-access distance only. Unmapped roads may exist.';
   box.append(title,row,description,status);
   return box;
  };
  let timer,pending,image,boundary;
  const crs=L.CRS.EPSG3857;
  function state(message){
   status.textContent=message;
   report(layer,message?'Remoteness: '+message:null);
  }
  function clear(){layer.clearLayers();image=undefined}
  slider.oninput=()=>{
   amount.textContent=slider.value+'%';
   image?.setOpacity(Number(slider.value)/100);
  };
  async function load(){
   const zoom=map.getZoom(),bounds=map.getBounds();
   if(zoom<13){clear();state('Zoom in to level 13.');return}
   if(!navigator.onLine){clear();state('Road and access sources require a connection.');return}
   if(!bounds.intersects(L.latLngBounds([39.70,-80.55],[42.35,-74.65]))){
    clear();state('Outside Pennsylvania coverage.');return;
   }
   const sw=crs.project(bounds.getSouthWest()),ne=crs.project(bounds.getNorthEast());
   const width=Math.min(150,Math.max(2,Math.ceil((ne.x-sw.x)/35)));
   const height=Math.min(150,Math.max(2,Math.ceil((ne.y-sw.y)/35)));
   const request=pending=new AbortController(),signal=request.signal;
   const extent=paddedBounds([bounds.getWest(),bounds.getSouth(),bounds.getEast(),bounds.getNorth()]);
   state('Checking buffered road and access coverage…');
   try{
    const [rings,result]=await Promise.all([
     boundary||fetch('remoteness-pa-boundary.json',{signal}).then(response=>{
      if(!response.ok)throw Error('Coverage boundary unavailable');
      return response.json();
     }).then(feature=>{
      const geographic=feature.geometry.coordinates;
      return boundary={geographic,edge:index(geographic.map(ring=>ring.map(project)),edgeBuffer)};
     }),
     readSources(extent,signal),
    ]);
    if(signal.aborted)return;
    const roads=result.filter(source=>source.status==='fulfilled').flatMap(source=>source.value);
    const incomplete=result.some(source=>source.status==='rejected')||!result.slice(0,2).some(source=>source.value?.length);
    if(!roads.length){
     clear();
     state(result.some(source=>source.status==='rejected')?'Road or access coverage unavailable.':'No verified road or access geometry for this view.');
     return;
    }
    const lines=roads.flatMap(({geometry:{type,coordinates}})=>type==='Point'?[[project(coordinates)]]:
      type==='LineString'?[coordinates.map(project)]:coordinates.map(line=>line.map(project)));
    const corners=[bounds.getSouthWest(),bounds.getNorthEast(),bounds.getNorthWest(),bounds.getSouthEast()]
     .map(point=>project([point.lng,point.lat]));
    const eastings=corners.map(point=>point[0]),northings=corners.map(point=>point[1]);
    const viewport=[Math.min(...eastings)-100,Math.min(...northings)-100,
     Math.max(...eastings)+100,Math.max(...northings)+100];
    const closest=index(lines,limit+20,viewport);
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(width,height);
    let unknown=0;
    for(let row=0;row<height;row++){
     const latitude=crs.unproject(L.point(sw.x,ne.y-(row+.5)*(ne.y-sw.y)/height)).lat;
     const edges=spans(rings.geographic,latitude);
     let span=0;
     for(let column=0;column<width;column++){
      const longitude=bounds.getWest()+(column+.5)*(bounds.getEast()-bounds.getWest())/width;
      while(span<edges.length&&longitude>edges[span])span++;
      if(span%2===0){unknown++;continue}
      const [x,y]=project([longitude,latitude]);
      const supported=!incomplete&&rings.edge(x,y)>edgeBuffer;
      const i=band(closest(x,y),supported);
      if(i<0){unknown++;continue}
      const offset=(row*width+column)*4;
      pixels.data.set(bands[i].color,offset);
      pixels.data[offset+3]=255;
     }
    }
    clear();
    if(unknown<width*height){
     ctx.putImageData(pixels,0,0);
     image=L.imageOverlay(canvas.toDataURL(),bounds,{pane:'remoteness',opacity:Number(slider.value)/100,
      className:'remoteness-raster',alt:'Straight-line distance from mapped roads and access points',
      attribution:'PennDOT / PGC / DCNR / USFS · Coverage: U.S. Census Bureau'}).addTo(layer);
    }
    state(incomplete?'Incomplete sources. Only confirmed 0–250 yd areas are shaded.':
      unknown?'Coverage edge or unavailable areas are unshaded.':'Pennsylvania mapped roads and access.');
   }catch{
    if(!signal.aborted){clear();state('Road or access coverage unavailable.');}
   }
  }
  function refresh(){
   pending?.abort();
   clearTimeout(timer);
   timer=setTimeout(load,350);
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
   state('');
  });
  return {layer,settings};
 }
 const api={band,index,paddedBounds,create};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.keystoneRemoteness=api;
})(globalThis);
