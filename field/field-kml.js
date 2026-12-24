(function(root){
 const limit=25_000_000,expandedLimit=128_000_000,kmlLimit=100*1024*1024,countLimit=10000;
 const preferredScript=typeof document==='undefined'?null:document.currentScript?.src;
 const decoder=new TextDecoder('utf-8',{fatal:true});

 function xmlScanner(){
  const streamDecoder=new TextDecoder('utf-8',{fatal:true});
  let tail='';
  return (chunk,last=false)=>{
   const text=(tail+streamDecoder.decode(chunk,{stream:!last})).replace(/<!\s+/g,'<!');
   if(/<!(?:DOCTYPE|ENTITY)/i.test(text))throw Error('KML document types and entities are unsupported.');
   tail=text.slice(-12);
  };
 }
 function xmlBlob(bytes){
  const scan=xmlScanner();
  for(let offset=0;offset<bytes.byteLength;offset+=65536)scan(bytes.subarray(offset,offset+65536));
  scan(undefined,true);
  return new Blob([bytes],{type:'application/xml'});
 }
 async function extract(bytes,report){
  const zip=new DataView(bytes);
  if(zip.byteLength<4||zip.getUint32(0,true)!==0x04034b50)return xmlBlob(new Uint8Array(bytes));
  // Read the central directory. Accept one KML member, never extract paths.
  let end=zip.byteLength-22;
  for(;end>=Math.max(0,zip.byteLength-65557);end--){
   if(zip.getUint32(end,true)===0x06054b50&&end+22+zip.getUint16(end+20,true)===zip.byteLength)break;
  }
  const fail=()=>{throw Error('Invalid or unsupported KMZ archive.')};
  if(end<0||end<zip.byteLength-65557)fail();
  const entries=zip.getUint16(end+10,true),central=zip.getUint32(end+16,true);
  if(!entries||entries>2048||zip.getUint16(end+4,true)||zip.getUint16(end+6,true)||
    zip.getUint16(end+8,true)!==entries||central+zip.getUint32(end+12,true)!==end)fail();
  let next=central,member,expanded=0;
  for(let i=0;i<entries;i++){
   if(next+46>end||zip.getUint32(next,true)!==0x02014b50)fail();
   const flags=zip.getUint16(next+8,true),method=zip.getUint16(next+10,true);
   const size=zip.getUint32(next+20,true),expected=zip.getUint32(next+24,true);
   const nameLen=zip.getUint16(next+28,true),head=zip.getUint32(next+42,true);
   const following=next+46+nameLen+zip.getUint16(next+30,true)+zip.getUint16(next+32,true);
   expanded+=expected;
   if(expanded>expandedLimit)throw Error('KMZ expands beyond the 128 MB archive safety limit.');
   if(following>end||head+30>central||zip.getUint16(next+34,true)||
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
    if(expected>kmlLimit)throw Error('The KML document exceeds the 100 MiB expanded safety limit.');
    member={start,size,expected,method};
   }
   next=following;
  }
  if(!member||next!==end)fail();
  const payload=new Uint8Array(bytes,member.start,member.size);
  if(!member.method){
   if(payload.byteLength!==member.expected)fail();
   return xmlBlob(payload);
  }
  let decompressor;
  try{decompressor=new root.DecompressionStream('deflate-raw')}
  catch{throw Error('This browser supports KML import only. Download the KML version.')}
  const reader=new Blob([payload]).stream().pipeThrough(decompressor).getReader();
  let total=0,percent=-1;
  const chunks=[],scan=xmlScanner();
  try{
   for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    total+=value.byteLength;
    if(total>member.expected||total>kmlLimit)fail();
    const next=Math.floor(100*total/member.expected);
    if(next>=percent+5){percent=next;report('Expanding KMZ… '+percent+'%');}
    scan(value);
    chunks.push(value);
   }
   if(total!==member.expected)fail();
   scan(undefined,true);
   return new Blob(chunks,{type:'application/xml'});
  }finally{await reader.cancel().catch(()=>{})}
 }

 const supportedNamespaces=new Set([null,'http://www.opengis.net/kml/2.2','http://earth.google.com/kml/2.2','http://earth.google.com/kml/2.1']);
 async function readDocumentBlob(file,report){
  report('Reading '+(file.size/1_000_000).toFixed(1)+' MB…');
  const bytes=await file.arrayBuffer();
  const isZip=bytes.byteLength>=4&&new DataView(bytes).getUint32(0,true)===0x04034b50;
  if(file.name.toLowerCase().endsWith('.kmz')&&!isZip)throw Error('Invalid or unsupported KMZ archive.');
  return extract(bytes,report);
 }
 if(typeof document==='undefined'){
  root.onmessage=async event=>{
   try{
    const blob=await readDocumentBlob(event.data,progress=>root.postMessage({progress}));
    root.postMessage({blob});
   }catch(error){root.postMessage({error:error.name==='RangeError'?'Not enough memory to expand this file.':error.message});}
  };
  return;
 }
 const coordinateLimit=2_000_000;
 const yieldFrame=()=>new Promise(resolve=>setTimeout(resolve,0));
 async function loadXml(file,report){
  if(!preferredScript||typeof Worker!=='function')throw Error('This browser cannot process KML/KMZ files in the background.');
  const blob=await new Promise((resolve,reject)=>{
   const worker=new Worker(preferredScript);
   function finish(callback,value){worker.terminate();callback(value)}
   worker.onmessage=({data})=>{
    if(data.progress)report(data.progress);
    else if(data.error)finish(reject,Error(data.error));
    else finish(resolve,data.blob);
   };
   worker.onerror=()=>finish(reject,Error('The import worker stopped. Check available memory and try again.'));
   try{worker.postMessage(file)}catch(error){finish(reject,error)}
  });
  report('Reading KML structure…');
  const url=URL.createObjectURL(blob);
  try{
   return await new Promise((resolve,reject)=>{
    const request=new XMLHttpRequest();
    request.open('GET',url);
    request.responseType='document';
    request.onload=()=>request.response?.documentElement?resolve(request.response):reject(Error('Invalid KML document.'));
    request.onerror=()=>reject(Error('Could not read KML. Check available memory and try again.'));
    request.send();
   });
  }finally{URL.revokeObjectURL(url)}
 }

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
 async function parse(file,report){
  if(!file?.size||file.size>limit)throw Error('Choose a KML or KMZ file of 25 MB or less.');
  const doc=await loadXml(file,report);
  const ns=doc.documentElement.namespaceURI;
  if(doc.documentElement.localName!=='kml'||!supportedNamespaces.has(ns)||
     doc.getElementsByTagName('parsererror').length)throw Error('Invalid KML document.');
  const marks=doc.getElementsByTagNameNS(ns,'Placemark');
  if(marks.length>countLimit)throw Error('KML exceeds the 10,000 placemark limit. Split the file into smaller layers.');
  const children=(parent,name)=>Array.from(parent?.children||[]).filter(child=>child.namespaceURI===ns&&child.localName===name);
  const child=(parent,name)=>children(parent,name)[0];
  let coordinateCount=0;
  async function coordinates(geometry){
   const text=child(geometry,'coordinates')?.textContent.trim();
   if(!text)return null;
   const positions=[];
   for(const match of text.matchAll(/\S+/g)){
    if(++coordinateCount>coordinateLimit)throw Error('KML exceeds the 2,000,000 coordinate limit. Split the file into smaller layers.');
    if(coordinateCount%2048===0)await yieldFrame();
    const tuple=match[0];
    const parts=tuple.split(',');
    if(parts.length<2||parts.length>3||parts.some(part=>!part||!Number.isFinite(Number(part))))return null;
    const [lng,lat]=parts.map(Number);
    if(Math.abs(lng)>180||Math.abs(lat)>90)return null;
    positions.push([lng,lat]);
   }
   return positions;
  }
  async function shape(geometry){
   const type=geometry.localName;
   if(type==='Point'||type==='LineString'){
    const points=await coordinates(geometry);
    if(type==='Point'&&points?.length===1)return {type,coordinates:points[0]};
    if(type==='LineString'&&points?.length>=2)return {type,coordinates:points};
   }
   if(type==='Polygon'){
    const boundaries=[child(geometry,'outerBoundaryIs'),...children(geometry,'innerBoundaryIs')];
    const rings=[];
    for(const boundary of boundaries)rings.push(await coordinates(child(boundary,'LinearRing')));
    if(rings.every(ring=>ring?.length>=4&&ring[0][0]===ring.at(-1)[0]&&ring[0][1]===ring.at(-1)[1]))
     return {type,coordinates:rings};
   }
   return null;
  }
  const features=[];
  let processed=0;
  for(const mark of marks){
   if(processed++%64===0){report('Processing placemarks… '+processed+' of '+marks.length);await yieldFrame();}
   const pending=[...mark.children].reverse(),geometries=[];
   while(pending.length){
    const geometry=pending.pop();
    if(geometry.namespaceURI!==ns)continue;
    if(geometry.localName==='MultiGeometry'){
     for(let i=geometry.children.length-1;i>=0;i--)pending.push(geometry.children[i]);
    }else{
     const result=await shape(geometry);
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
  const prefix=new URL('.',location.href).pathname;
  const legacyKey='keystone-kml-layers-v1:'+prefix,storedKey='kml-layers:'+prefix;
  const section=node('details'),list=node('div'),file=node('input'),status=node('p');
  section.className='layerGroup kmlImports';
  file.type='file';
  file.accept='.kml,.kmz,application/vnd.google-earth.kml+xml,application/vnd.google-earth.kmz';
  file.setAttribute('aria-label','Choose KML or KMZ file');
  status.setAttribute('role','status');
  const report=value=>{status.textContent=value};
  section.append(node('summary','Import KML/KMZ'),node('p','Up to 25 MB per file. Imported layers stay on this device.'),file,status,list);
  menu.append(section);
  let records=[],legacy=[],busy=false;
  const layers=new Map();

  function storedLayers(change){
   return new Promise((resolve,reject)=>{
    const request=indexedDB.open('keystone-local-restore',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('restore');
    request.onerror=()=>reject(request.error);
    request.onblocked=()=>reject(Error('Local layer storage is busy. Close other app windows and retry.'));
    request.onsuccess=()=>{
     const db=request.result;
     const tx=db.transaction('restore',change?'readwrite':'readonly'),store=tx.objectStore('restore');
     const read=store.get(storedKey);
     let rows,failure;
     read.onsuccess=()=>{
      try{
       rows=read.result||[];
       if(change)store.put(change(rows),storedKey);
      }catch(error){failure=error;tx.abort()}
     };
     tx.oncomplete=()=>{db.close();resolve(rows)};
     tx.onabort=()=>{db.close();reject(failure||tx.error||Error('Local layer storage is unavailable.'))};
    };
   });
  }

  function featureExtent(geometry,extent){
   if(geometry.type==='GeometryCollection'){
    for(const part of geometry.geometries)featureExtent(part,extent);
    return;
   }
   const points=geometry.type==='Point'?[geometry.coordinates]:geometry.coordinates;
   const lines=geometry.type==='Polygon'?points:[points];
   for(const line of lines)for(const [lon,lat] of line){
    extent[0]=Math.min(extent[0],lon);
    extent[1]=Math.min(extent[1],lat);
    extent[2]=Math.max(extent[2],lon);
    extent[3]=Math.max(extent[3],lat);
   }
  }

  async function createLayer(record,mount){
   const renderer=record.large?L.canvas():null;
   const drawn=new Map();
   const layer=L.geoJSON(null,{
    ...(renderer?{renderer}:{}),
    style:{color:'#45d1ed',weight:3,fillOpacity:.18,bubblingMouseEvents:false},
    pointToLayer:(_,latlng)=>L.circleMarker(latlng,{...(renderer?{renderer}:{}),radius:7,className:'kmlImportPoint',color:'#103e50',fillColor:'#45d1ed',fillOpacity:1,bubblingMouseEvents:false}),
    onEachFeature:(feature,shape)=>{
     if(renderer)drawn.set(feature,shape);
     shape.bindPopup(()=>{
      const content=node('div');
      content.className='kmlImportPopup';
      content.append(node('strong',feature.properties.name||record.name));
      if(feature.properties.description)content.append(node('p',feature.properties.description));
      return content;
     });
    },
   });
   if(!renderer){
    layer.addData(record.features);
    if(mount)layer.addTo(map);
    return layer;
   }

   const index=[],fullBounds=L.latLngBounds([]);
   for(let offset=0;offset<record.features.length;offset++){
    if(offset%128===0){
     report('Indexing map features… '+Math.floor(offset*100/record.features.length)+'%');
     await yieldFrame();
    }
    const feature=record.features[offset],extent=[Infinity,Infinity,-Infinity,-Infinity];
    featureExtent(feature.geometry,extent);
    const [west,south,east,north]=extent;
    fullBounds.extend([south,west]).extend([north,east]);
    index.push({feature,extent});
   }
   layer.getBounds=()=>fullBounds;
   let revision=0;
   async function refresh(){
    const current=++revision,view=map.getBounds().pad(.2);
    const west=view.getWest(),south=view.getSouth(),east=view.getEast(),north=view.getNorth();
    const visible=new Set(index.filter(({extent:[x0,y0,x1,y1]})=>
     x0<=east&&x1>=west&&y0<=north&&y1>=south).map(({feature})=>feature));
    for(const [feature,shape] of drawn)if(!visible.has(feature)){
     layer.removeLayer(shape);
     drawn.delete(feature);
    }
    const missing=[...visible].filter(feature=>!drawn.has(feature));
    for(let offset=0;offset<missing.length;offset+=32){
     await yieldFrame();
     if(revision!==current||!map.hasLayer(layer))return;
     if(busy&&offset%128===0)report('Drawing map features… '+Math.floor(offset*100/missing.length)+'%');
     layer.addData(missing.slice(offset,offset+32));
    }
   }
   let draw=Promise.resolve();
   const schedule=()=>{
    draw=refresh();
    draw.catch(error=>report(errorMessage(error)));
   };
   layer.whenDrawn=()=>draw;
   layer.on('add',()=>{map.on('moveend',schedule);schedule()});
   layer.on('remove',()=>{
    revision++;
    map.off('moveend',schedule);
    layer.clearLayers();
    drawn.clear();
    renderer.remove();
   });
   if(mount){layer.addTo(map);await layer.whenDrawn()}
   return layer;
  }

  async function persist(record,transform){
   if(legacy.some(item=>item.id===record.id)){
    const next=transform(legacy);
    localStorage.setItem(legacyKey,JSON.stringify(next));
    legacy=next;
   }else await storedLayers(transform);
   records=transform(records);
  }

  function errorMessage(error){
   if(error.name==='QuotaExceededError')return 'Device storage is full. Delete an imported layer or use a smaller file.';
   if(error.name==='RangeError')return 'Not enough memory to import this file. Try splitting it into smaller layers.';
   return error.message||'The layer could not be imported or saved.';
  }
  async function run(action){
   if(busy)return;
   busy=file.disabled=true;
   render();
   try{await action()}catch(error){report(errorMessage(error))}
   finally{busy=file.disabled=false;render()}
  }
  function render(){
   list.replaceChildren(...records.map(record=>{
    const row=node('div'),label=node('label'),toggle=node('input'),remove=node('button','Delete');
    row.className='kmlImportRow';
    toggle.type='checkbox';
    toggle.checked=record.visible;
    toggle.disabled=remove.disabled=busy;
    label.append(toggle,node('span',record.name));
    remove.type='button';
    remove.setAttribute('aria-label','Delete imported layer '+record.name);
    toggle.onchange=()=>{
     const visible=toggle.checked;
     void run(async()=>{
      let layer=layers.get(record.id);
      if(visible&&!layer){
       layer=await createLayer(record,true);
       layers.set(record.id,layer);
      }
      try{await persist(record,items=>items.map(item=>item.id===record.id?{...item,visible}:item))}
      catch(error){if(!record.visible)layer?.remove();throw error}
      if(visible)layer.addTo(map);
      else layer?.remove();
      report(visible?'Showing '+record.name+'.':'Hidden '+record.name+'.');
     });
    };
    remove.onclick=()=>void run(async()=>{
     await persist(record,items=>items.filter(item=>item.id!==record.id));
     layers.get(record.id)?.remove();
     layers.delete(record.id);
     report('Deleted '+record.name+'.');
    });
    row.append(label,remove);
    return row;
   }));
  }

  void run(async()=>{
   try{
    const saved=JSON.parse(localStorage.getItem(legacyKey)||'[]');
    if(Array.isArray(saved))legacy=saved;
   }catch{report('Some imported layers could not be restored.')}
   records=[...legacy];
   let warning='';
   try{records.push(...await storedLayers())}
   catch{warning='Saved imported layers could not be read from device storage.'}
   for(const record of records.filter(item=>item.visible)){
    try{layers.set(record.id,await createLayer(record,true))}
    catch{warning='Some imported layers could not be displayed.'}
   }
   report(warning);
  });

  file.onchange=()=>{
   const selected=file.files[0];
   if(!selected)return;
   void run(async()=>{
    let layer;
    try{
     const {features,skipped}=await parse(selected,report);
     const used=new Set(records.map(item=>item.name));
     let name=selected.name;
     for(let suffix=2;used.has(name);suffix++)name=selected.name+' ('+suffix+')';
     const record={id:crypto.randomUUID(),name,features,visible:true,large:selected.size>=1_000_000||features.length>250};
     layer=await createLayer(record,false);
     if(record.large){
      layer.addTo(map);
      map.fitBounds(layer.getBounds(),{padding:[32,32],maxZoom:16,animate:false});
      await layer.whenDrawn();
     }
     report('Saving imported layer…');
     await persist(record,items=>[...items,record]);
     layers.set(record.id,layer);
     if(!map.hasLayer(layer))layer.addTo(map);
     onFit();
     if(!record.large)map.fitBounds(layer.getBounds(),{padding:[32,32],maxZoom:16,animate:false});
     report('Imported '+features.length+' placemark'+(features.length===1?'':'s')+
      (skipped?'. Skipped '+skipped+' unsupported or invalid placemarks.':'.'));
    }catch(error){
     if(layer&&![...layers.values()].includes(layer))layer.remove();
     throw error;
    }finally{file.value=''}
   });
  };
 }
 root.keystoneKml={initialize};
})(globalThis);
