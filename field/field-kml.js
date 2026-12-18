(function(root){
 const limit=10*1024*1024,countLimit=5000;
 const decoder=new TextDecoder('utf-8',{fatal:true});

 async function extract(bytes){
  const zip=new DataView(bytes);
  if(zip.byteLength<4||zip.getUint32(0,true)!==0x04034b50)return decoder.decode(bytes);
  // Read the central directory. Accept one KML member, never extract paths.
  let end=zip.byteLength-22;
  for(;end>=Math.max(0,zip.byteLength-65557);end--){
   if(zip.getUint32(end,true)===0x06054b50&&end+22+zip.getUint16(end+20,true)===zip.byteLength)break;
  }
  const fail=()=>{throw Error('Invalid or unsupported KMZ archive.')};
  if(end<0||end<zip.byteLength-65557)fail();
  const entries=zip.getUint16(end+10,true),central=zip.getUint32(end+16,true);
  if(!entries||entries>32||zip.getUint16(end+4,true)||zip.getUint16(end+6,true)||
    zip.getUint16(end+8,true)!==entries||central+zip.getUint32(end+12,true)!==end)fail();
  let next=central,member,expanded=0;
  for(let i=0;i<entries;i++){
   if(next+46>end||zip.getUint32(next,true)!==0x02014b50)fail();
   const flags=zip.getUint16(next+8,true),method=zip.getUint16(next+10,true);
   const size=zip.getUint32(next+20,true),expected=zip.getUint32(next+24,true);
   const nameLen=zip.getUint16(next+28,true),head=zip.getUint32(next+42,true);
   const following=next+46+nameLen+zip.getUint16(next+30,true)+zip.getUint16(next+32,true);
   expanded+=expected;
   if(following>end||expanded>limit||head+30>central||zip.getUint16(next+34,true)||
     (flags&1)||zip.getUint32(head,true)!==0x04034b50)fail();
   const name=decoder.decode(bytes.slice(next+46,next+46+nameLen));
   const localNameLen=zip.getUint16(head+26,true);
   const start=head+30+localNameLen+zip.getUint16(head+28,true);
   if(start+size>central||decoder.decode(bytes.slice(head+30,head+30+localNameLen))!==name||
      zip.getUint16(head+8,true)!==method||zip.getUint16(head+6,true)!==flags||
      /[\\:\x00-\x1f]/.test(name)||name.startsWith('/')||
      name.split('/').some(part=>part==='..'||part==='.'))fail();
   if(/\.kml$/i.test(name)){
    if(member||![0,8].includes(method))fail();
    member={start,size,expected,method};
   }
   next=following;
  }
  if(!member||next!==end)fail();
  const payload=bytes.slice(member.start,member.start+member.size);
  if(!member.method){
   if(payload.byteLength!==member.expected)fail();
   return decoder.decode(payload);
  }
  let decompressor;
  try{decompressor=new root.DecompressionStream('deflate-raw')}
  catch{throw Error('This browser supports KML import only. Download the KML version.')}
  const reader=new Blob([payload]).stream().pipeThrough(decompressor).getReader();
  let total=0,xml='';
  try{
   for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    total+=value.byteLength;
    if(total>member.expected||total>limit)fail();
    xml+=decoder.decode(value,{stream:true});
   }
   if(total!==member.expected)fail();
   return xml+decoder.decode();
  }finally{await reader.cancel().catch(()=>{})}
 }

 const supportedNamespaces=new Set([null,'http://www.opengis.net/kml/2.2','http://earth.google.com/kml/2.2','http://earth.google.com/kml/2.1']);
 const coordinateLimit=100000,storageLimit=1000000;
 const node=(tag,text)=>{
  const element=document.createElement(tag);
  if(text!==undefined)element.textContent=text;
  return element;
 };
 function descriptionText(description){
  if(!description)return '';
  const template=node('template');
  template.innerHTML=description.textContent;
  template.content.querySelectorAll('script,style').forEach(element=>element.remove());
  template.content.querySelectorAll('br,p,div,li').forEach(element=>element.append('\n'));
  return template.content.textContent.trim();
 }
 async function parse(file){
  if(!file?.size||file.size>limit)throw Error('Choose a KML or KMZ file of 10 MiB or less.');
  const xml=await extract(await file.arrayBuffer());
  if(/<!\s*(?:DOCTYPE|ENTITY)/i.test(xml))throw Error('KML document types and entities are unsupported.');
  const doc=new DOMParser().parseFromString(xml,'application/xml');
  const ns=doc.documentElement.namespaceURI;
  if(doc.documentElement.localName!=='kml'||!supportedNamespaces.has(ns)||
     doc.getElementsByTagName('parsererror').length)throw Error('Invalid KML document.');
  const marks=doc.getElementsByTagNameNS(ns,'Placemark');
  if(marks.length>countLimit)throw Error('KML exceeds the 5,000 placemark limit.');
  const children=(parent,name)=>Array.from(parent?.children||[]).filter(child=>child.namespaceURI===ns&&child.localName===name);
  const child=(parent,name)=>children(parent,name)[0];
  let coordinateCount=0;
  function coordinates(geometry){
   const text=child(geometry,'coordinates')?.textContent.trim();
   if(!text)return null;
   const positions=[];
   for(const tuple of text.split(/\s+/)){
    if(++coordinateCount>coordinateLimit)throw Error('KML exceeds the 100,000 coordinate limit.');
    const parts=tuple.split(',');
    if(parts.length<2||parts.length>3||parts.some(part=>!part||!Number.isFinite(Number(part))))return null;
    const [lng,lat]=parts.map(Number);
    if(Math.abs(lng)>180||Math.abs(lat)>90)return null;
    positions.push([lng,lat]);
   }
   return positions;
  }
  function shape(geometry){
   const type=geometry.localName;
   if(type==='Point'||type==='LineString'){
    const points=coordinates(geometry);
    if(type==='Point'&&points?.length===1)return {type,coordinates:points[0]};
    if(type==='LineString'&&points?.length>=2)return {type,coordinates:points};
   }
   if(type==='Polygon'){
    const boundaries=[child(geometry,'outerBoundaryIs'),...children(geometry,'innerBoundaryIs')];
    const rings=boundaries.map(boundary=>coordinates(child(boundary,'LinearRing')));
    if(rings.every(ring=>ring?.length>=4&&ring[0][0]===ring.at(-1)[0]&&ring[0][1]===ring.at(-1)[1]))
     return {type,coordinates:rings};
   }
   return null;
  }
  const features=[];
  for(const mark of marks){
   const pending=[...mark.children].reverse(),geometries=[];
   while(pending.length){
    const geometry=pending.pop();
    if(geometry.namespaceURI!==ns)continue;
    if(geometry.localName==='MultiGeometry'){
     for(let i=geometry.children.length-1;i>=0;i--)pending.push(geometry.children[i]);
    }else{
     const result=shape(geometry);
     if(result)geometries.push(result);
    }
   }
   if(!geometries.length)continue;
   const geometry=geometries.length===1?geometries[0]:{type:'GeometryCollection',geometries};
   features.push({type:'Feature',geometry,properties:{
    name:child(mark,'name')?.textContent.trim()||'',
    description:descriptionText(child(mark,'description')),
   }});
  }
  if(!features.length)throw Error('No valid point, line or polygon placemarks found.');
  return {features,skipped:marks.length-features.length};
 }

 function initialize({map,L,menu,onFit}){
  const key='keystone-kml-layers-v1:'+new URL('.',location.href).pathname;
  const section=node('details'),list=node('div'),file=node('input'),status=node('p');
  section.className='layerGroup kmlImports';
  file.type='file';
  file.accept='.kml,.kmz,application/vnd.google-earth.kml+xml,application/vnd.google-earth.kmz';
  file.setAttribute('aria-label','Choose KML or KMZ file');
  status.setAttribute('role','status');
  section.append(node('summary','Import KML/KMZ'),node('p','Imported layers stay on this device.'),file,status,list);
  menu.append(section);
  let records=[];
  const layers=new Map();
  function createLayer(record){
   return L.geoJSON(record.features,{
    style:{color:'#45d1ed',weight:3,fillOpacity:.18,bubblingMouseEvents:false},
    pointToLayer:(_,latlng)=>L.circleMarker(latlng,{radius:7,className:'kmlImportPoint',color:'#103e50',fillColor:'#45d1ed',fillOpacity:1,bubblingMouseEvents:false}),
    onEachFeature:(feature,layer)=>{
     const content=node('div');
     content.className='kmlImportPopup';
     content.append(node('strong',feature.properties.name||record.name));
     if(feature.properties.description)content.append(node('p',feature.properties.description));
     layer.bindPopup(content);
    },
   });
  }
  function save(next){
   try{
    const value=JSON.stringify(next);
    if(value.length>storageLimit)throw Error('Imported layers exceed local storage limits. Delete an existing layer or use a smaller file.');
    localStorage.setItem(key,value);
    records=next;
   }catch(error){
    status.textContent=error.name==='QuotaExceededError'?'Device storage is full. Delete an imported layer or use a smaller file.':error.message;
    return false;
   }
   return true;
  }
  function render(){
   list.replaceChildren(...records.map(record=>{
    const row=node('div'),label=node('label'),toggle=node('input'),remove=node('button','Delete');
    row.className='kmlImportRow';
    toggle.type='checkbox';
    toggle.checked=record.visible;
    label.append(toggle,node('span',record.name));
    remove.type='button';
    remove.setAttribute('aria-label','Delete imported layer '+record.name);
    const layer=layers.get(record.id);
    toggle.onchange=()=>{
     const visible=toggle.checked;
     if(!save(records.map(item=>item.id===record.id?{...item,visible}:item))){
      toggle.checked=record.visible;
      return;
     }
     if(visible)layer.addTo(map);
     else map.removeLayer(layer);
     render();
     list.querySelectorAll('input')[records.findIndex(item=>item.id===record.id)]?.focus();
    };
    remove.onclick=()=>{
     if(!save(records.filter(item=>item.id!==record.id)))return;
     layers.delete(record.id);
     map.removeLayer(layer);
     status.textContent='Deleted '+record.name+'.';
     render();
     file.focus();
    };
    row.append(label,remove);
    return row;
   }));
  }
  try{
   const saved=JSON.parse(localStorage.getItem(key)||'[]');
   if(Array.isArray(saved))for(const record of saved){
    try{
     const layer=createLayer(record);
     layers.set(record.id,layer);
     records.push(record);
     if(record.visible)layer.addTo(map);
    }catch{status.textContent='Some imported layers could not be restored.'}
   }
  }catch{status.textContent='Imported layers could not be restored.'}
  render();
  file.onchange=async()=>{
   const selected=file.files[0];
   if(!selected)return;
   file.disabled=true;
   status.textContent='Importing…';
   try{
    const {features,skipped}=await parse(selected);
    const used=new Set(records.map(item=>item.name));
    let name=selected.name;
    for(let suffix=2;used.has(name);suffix++)name=selected.name+' ('+suffix+')';
    const record={id:crypto.randomUUID(),name,features,visible:true};
    const layer=createLayer(record);
    if(!save([...records,record]))return;
    layers.set(record.id,layer);
    layer.addTo(map);
    render();
    onFit();
    map.fitBounds(layer.getBounds(),{padding:[32,32],maxZoom:16,animate:false});
    status.textContent='Imported '+features.length+' placemark'+(features.length===1?'':'s')+
     (skipped?'. Skipped '+skipped+' unsupported or invalid placemarks.':'.');
   }catch(error){status.textContent=error.message}
   finally{file.value='';file.disabled=false}
  };
 }
 root.keystoneKml={initialize};
})(globalThis);
