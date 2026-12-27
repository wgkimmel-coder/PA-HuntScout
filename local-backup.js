(function(){
 const prefix=new URL(document.documentElement.hasAttribute('data-production-shell')?'field/':'./',location.href).pathname;
 const keys={
  records:'pahuntscout1',
  settings:'keystone-field-settings:'+prefix,
  openingView:'keystone-last-map-center:'+prefix,
  orientation:'keystone-map-orientation:'+prefix,
  tracks:'keystone-recorded-tracks-v1:'+prefix,
  layers:'keystone-kml-layers-v1:'+prefix,
  sos:window.keystoneSOS.settingsKey,
 };
 const marker='keystone-local-restore-pending-v1';
 const lockName='keystone-local-backup-v1';
 const magic=0x4b464231,largeLayerMagic=0x4b464232; // KFB1 and KFB2.
 const layerKey='kml-layers:'+prefix,layerLimit=128_000_000;
 const manifestLimit=16*1024*1024;
 const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
 let releaseSession,session,restoring=false;
 const assert=(condition,message='Backup contains invalid or unsupported data.')=>{if(!condition)throw Error(message)};
 const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
 const number=value=>typeof value==='number'&&Number.isFinite(value);
 const coordinate=(point,first,second)=>Array.isArray(point)&&point.length===2&&point.every(number)&&
  Math.abs(point[0])<=first&&Math.abs(point[1])<=second;
 const unique=items=>items.every(item=>object(item)&&typeof item.id==='string'&&item.id)&&
  new Set(items.map(item=>item.id)).size===items.length;
 const categories=new Set(['Whitetail Deer','Wild Turkey','Coyote','Fox','Bobcat','Small Game','Other Wildlife']);
 const parse=value=>value===null?null:JSON.parse(value);
 const track=value=>object(value)&&typeof value.id==='string'&&number(value.duration)&&value.duration>=0&&
  number(value.distance)&&value.distance>=0&&Array.isArray(value.segments)&&
  value.segments.every(segment=>Array.isArray(segment)&&segment.every(point=>coordinate(point,90,180)));
 const line=(points,length)=>Array.isArray(points)&&points.length>=length&&points.every(point=>coordinate(point,180,90));
 function geometry(shape,depth=0){
  if(!object(shape)||depth>2)return false;
  const points=shape.coordinates;
  switch(shape.type){
   case 'Point':return coordinate(points,180,90);
   case 'LineString':return line(points,2);
   case 'Polygon':return Array.isArray(points)&&points.length>0&&points.every(ring=>line(ring,4)&&ring[0].every((v,i)=>v===ring.at(-1)[i]));
   case 'GeometryCollection':return Array.isArray(shape.geometries)&&shape.geometries.every(part=>geometry(part,depth+1));
   default:return false;
  }
 }
 function validLocal(values){
  assert(object(values)&&Object.keys(values).every(key=>Object.hasOwn(keys,key)));
  for(const key of Object.keys(keys)){
   if(key==='sos'&&!Object.hasOwn(values,key))continue;
   assert(Object.hasOwn(values,key)&&(values[key]===null||typeof values[key]==='string'));
  }
  if(values.sos!=null)assert(window.keystoneSOS.valid(parse(values.sos)),'Backup contains invalid SOS settings.');
  const records=parse(values.records),settings=parse(values.settings),tracks=parse(values.tracks),layers=parse(values.layers);
  if(values.records!==null)assert(object(records)&&Array.isArray(records.points)&&Array.isArray(records.logs)&&
   records.points.every(point=>object(point)&&Number.isFinite(Number(point.lat))&&Number.isFinite(Number(point.lon))&&
    Math.abs(Number(point.lat))<=90&&Math.abs(Number(point.lon))<=180)&&records.logs.every(object)&&
   (!Object.hasOwn(records,'properties')||Array.isArray(records.properties)));
  if(values.settings!==null)assert(object(settings)&&settings.version===1&&object(settings.scout)&&
   object(settings.downloads)&&object(settings.gps)&&Array.isArray(settings.overlays));
  if(values.openingView!==null)assert(coordinate(parse(values.openingView),90,180));
  if(values.orientation!==null)assert(['north','heading'].includes(values.orientation));
  if(values.tracks!==null)assert(object(tracks)&&Array.isArray(tracks.tracks)&&unique(tracks.tracks)&&
   tracks.tracks.every(value=>track(value)&&typeof value.name==='string'&&typeof value.visible==='boolean')&&
   (tracks.draft===null||track(tracks.draft)));
  if(values.layers!==null)validLayers(layers);
 }
 function validLayers(layers){
  assert(Array.isArray(layers)&&unique(layers)&&layers.every(layer=>
   typeof layer.name==='string'&&typeof layer.visible==='boolean'&&Array.isArray(layer.features)&&layer.features.every(feature=>feature?.type==='Feature'&&
    typeof feature.properties?.name==='string'&&typeof feature.properties?.description==='string'&&geometry(feature.geometry))));
 }
 function snapshot(){return Object.fromEntries(Object.entries(keys).map(([name,key])=>[name,localStorage.getItem(key)]))}
 function write(values){
  // Free space before growing other entries so the final set, rather than an intermediate set, determines quota.
  const order=Object.keys(keys).sort((a,b)=>delta(a)-delta(b));
  function delta(name){return (values[name]?.length||0)-(localStorage.getItem(keys[name])?.length||0)}
  for(const name of order){
   const key=keys[name],value=values[name];
   if(localStorage.getItem(key)===value)continue;
   if(value===null)localStorage.removeItem(key);
   else localStorage.setItem(key,value);
  }
 }
 function database(name,store,keyPath){
  return new Promise((resolve,reject)=>{
   const request=indexedDB.open(name,1);
   request.onupgradeneeded=()=>request.result.createObjectStore(store,keyPath?{keyPath}:undefined);
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>reject(request.error);
  });
 }
 async function transaction(name,store,mode,run,keyPath){
  const db=await database(name,store,keyPath);
  try{
   return await new Promise((resolve,reject)=>{
    const tx=db.transaction(store,mode);
    tx.onabort=()=>reject(tx.error||Error('Storage transaction was cancelled.'));
    tx.oncomplete=()=>resolve(request?.result);
    let request;
    try{request=run(tx.objectStore(store),tx)}catch(error){tx.abort();reject(error)}
   });
  }finally{db.close()}
 }
 const audioTx=(mode,run)=>transaction('keystone-wildlife-calls','recordings',mode,run,'id');
 const journal=(mode,run)=>transaction('keystone-local-restore','restore',mode,run);
 const readLayers=async()=>await journal('readonly',store=>store.get(layerKey))||[];
 const writeLayers=layers=>journal('readwrite',store=>store.put(layers,layerKey));
 const crcTable=Uint32Array.from({length:256},(_,n)=>{
  for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0);
  return n;
 });
 function updateCrc(crc,bytes){
  for(const byte of bytes)crc=(crc>>>8)^crcTable[(crc^byte)&255];
  return crc;
 }
 async function checksum(blob){
  let crc=0xffffffff;
  for(let offset=0;offset<blob.size;offset+=1024*1024){
   crc=updateCrc(crc,new Uint8Array(await blob.slice(offset,offset+1024*1024).arrayBuffer()));
  }
  return (crc^0xffffffff)>>>0;
 }
 async function makeBackup(){
  const local=snapshot();
  validLocal(local);
  const recordings=await audioTx('readonly',store=>store.getAll());
  const manifest={local,audio:[]};
  const layers=await readLayers();
  validLayers(layers);
  let layerBlob;
  if(layers.length){
   layerBlob=new Blob([JSON.stringify(layers)],{type:'application/json'});
   assert(layerBlob.size<=layerLimit,'Imported layers are too large for a single local backup.');
   manifest.layers={size:layerBlob.size,crc:await checksum(layerBlob)};
  }
  for(const {audio,...metadata} of recordings){
   assert(audio instanceof Blob&&audio.size>0,'A saved recording is unreadable.');
   manifest.audio.push({metadata,size:audio.size,type:audio.type,crc:await checksum(audio)});
  }
  const json=encoder.encode(JSON.stringify(manifest));
  assert(json.length<=manifestLimit,'Backup metadata is too large.');
  const header=new DataView(new ArrayBuffer(12));
  header.setUint32(0,layerBlob?largeLayerMagic:magic);
  header.setUint32(4,json.length);
  header.setUint32(8,(updateCrc(0xffffffff,json)^0xffffffff)>>>0);
  return new Blob([header.buffer,json,...(layerBlob?[layerBlob]:[]),...recordings.map(record=>record.audio)],{type:'application/octet-stream'});
 }
 async function readBackup(file){
  assert(file.size>=12,'Choose a Complete Local Backup file.');
  const header=new DataView(await file.slice(0,12).arrayBuffer());
  const length=header.getUint32(4);
  const format=header.getUint32(0);
  assert((format===magic||format===largeLayerMagic)&&length>0&&length<=manifestLimit&&12+length<=file.size,
   'Choose a valid Complete Local Backup file.');
  const bytes=new Uint8Array(await file.slice(12,12+length).arrayBuffer());
  assert(((updateCrc(0xffffffff,bytes)^0xffffffff)>>>0)===header.getUint32(8),'Backup metadata is damaged.');
  const manifest=JSON.parse(decoder.decode(bytes));
  assert(object(manifest)&&Array.isArray(manifest.audio));
  validLocal(manifest.local);
  assert(unique(manifest.audio.map(entry=>entry?.metadata)));
  const recordings=[];
  let offset=12+length;
  let largeLayers=[];
  if(format===largeLayerMagic){
   const {size,crc}=manifest.layers||{};
   assert(Number.isSafeInteger(size)&&size>0&&size<=layerLimit&&size<=file.size-offset&&
    Number.isInteger(crc)&&crc>=0&&crc<=0xffffffff,'Imported-layer backup metadata is damaged.');
   const content=file.slice(offset,offset+size);
   assert(await checksum(content)===crc,'Imported layers in the backup are damaged.');
   largeLayers=JSON.parse(decoder.decode(await content.arrayBuffer()));
   validLayers(largeLayers);
   offset+=size;
  }
  for(const {metadata,size,type,crc} of manifest.audio){
   assert(categories.has(metadata.category)&&typeof metadata.name==='string'&&
    Number.isSafeInteger(size)&&size>0&&size<=file.size-offset&&typeof type==='string'&&
    (type===''||/^audio\/[a-z0-9.+-]+$/i.test(type))&&Number.isInteger(crc)&&crc>=0&&crc<=0xffffffff);
   const audio=file.slice(offset,offset+size,type);
   assert(await checksum(audio)===crc,'A recording in the backup is damaged.');
   recordings.push({...metadata,audio});
   offset+=size;
  }
  assert(offset===file.size,'Backup has unexpected trailing data.');
  if(manifest.local.sos!=null&&!window.keystoneSOS.syncValue(parse(manifest.local.sos)))
   delete manifest.local.sos;
  return {local:manifest.local,recordings,largeLayers};
 }
 async function apply(pending){
  // The journal remains durable until both storage systems have committed.
  const current=snapshot();
  // Old restore journals and backups lacked SOS. Carry the current setting through recovery.
  const before={sos:current.sos,...pending.before};
  const local={...pending.local,sos:pending.local.sos??before.sos};
  assert(Object.keys(keys).every(key=>current[key]===before[key]||current[key]===local[key]),
   'Local data changed during restore. Close other Keystone Fieldcraft windows and reopen the app.');
  let wrote=false,layersWritten=false;
  try{
   if(Object.hasOwn(pending,'largeLayers')){
    await writeLayers(pending.largeLayers);
    layersWritten=true;
   }
   await audioTx('readwrite',(store,tx)=>{
    store.clear();
    for(const record of pending.recordings)store.add(record);
    store.count().onsuccess=()=>{
     try{assert(JSON.stringify(snapshot())===JSON.stringify(current),'Local data changed during restore.');
      wrote=true;
      write(local);
     }catch(error){pending.failure=error;tx.abort()}
    };
   });
  }catch(error){
   if(wrote)write(before);
   if(layersWritten)await writeLayers(pending.beforeLayers);
   await clearPending();
   throw pending.failure||error;
  }
  await clearPending();
 }
 async function clearPending(){
  await journal('readwrite',store=>store.delete('pending'));
  localStorage.removeItem(marker);
 }
 function startSession(){
  if(!navigator.locks)return Promise.resolve();
  return new Promise((resolve,reject)=>{
   session=navigator.locks.request(lockName,{mode:'shared'},()=>new Promise(release=>{
    releaseSession=release;
    resolve();
   })).catch(reject);
  });
 }
 async function recover(){
  if(localStorage.getItem(marker)===null)return;
  assert(navigator.locks,'Backup recovery requires a browser with Web Locks support.');
  await navigator.locks.request(lockName,{ifAvailable:true},async lock=>{
   assert(lock,'Close other Keystone Fieldcraft windows to finish the interrupted restore, then reload.');
   const pending=await journal('readonly',store=>store.get('pending'));
   if(pending)await apply(pending);
   else localStorage.removeItem(marker);
  });
 }
 async function restore(backup){
  assert(releaseSession,'Restoring requires a browser with Web Locks support.');
  restoring=true;
  releaseSession?.();
  await session;
  try{
   await navigator.locks.request(lockName,{ifAvailable:true},async lock=>{
    assert(lock,'Close other Keystone Fieldcraft windows before restoring.');
    const pending={...backup,before:snapshot(),beforeLayers:await readLayers()};
    localStorage.setItem(marker,'1');
    try{await journal('readwrite',store=>store.put(pending,'pending'))}
    catch(error){localStorage.removeItem(marker);throw error}
    await apply(pending);
   });
  }catch(error){
   if(localStorage.getItem(marker)!==null)location.reload();
   else await startSession();
   restoring=false;
   throw error;
  }
 }
 function bind(){
  const save=document.getElementById('backupComplete');
  const input=document.getElementById('restoreComplete');
  const status=document.getElementById('completeBackupStatus');
  if(!save||!input)return;
  async function run(message,action){
   save.disabled=input.disabled=true;
   status.textContent=message;
   try{await action()}catch(error){status.textContent=error.message||'Local backup operation failed.'}
   finally{save.disabled=input.disabled=false}
  }
  save.onclick=()=>run('Preparing local backup…',async()=>{
   const backup=await makeBackup();
   const url=URL.createObjectURL(backup);
   const link=Object.assign(document.createElement('a'),{href:url,download:'Keystone-Fieldcraft-'+new Date().toISOString().slice(0,10)+'.kfb'});
   document.body.append(link);
   link.click();
   link.remove();
   setTimeout(()=>URL.revokeObjectURL(url),60000);
   status.textContent='Complete Local Backup is ready. Keep the file private.';
  });
  input.onchange=()=>{
   const file=input.files[0];
   input.value='';
   if(file)void run('Validating local backup…',async()=>{
    const backup=await readBackup(file);
    const sos=parse(backup.local.sos??null);
    const sosNotice=sos?' SOS settings will be replaced. This backup has '+sos.phones.length+' emergency numbers.':
     ' Existing SOS settings will be kept.';
    if(!confirm('Replace this device’s records, map settings, tracks, imported layers and wildlife audio with this backup?'+sosNotice+
     ' Export the current data first if you may need it. Linked data remains subject to cloud sync.')){
     status.textContent='Restore cancelled.';
     return;
    }
    status.textContent='Restoring local data…';
    await restore(backup);
    location.reload();
   });
  };
 }
 function boot(){
  function launch(){
   for(const source of document.querySelectorAll('script[data-after-local-recovery]')){
    const script=document.createElement('script');
    script.textContent=source.textContent;
    document.head.append(script);
   }
  }
  try{
   if(localStorage.getItem(marker)===null){
    startSession().catch(()=>{releaseSession=undefined});
    launch();
    return;
   }
  }catch{launch();return}
  recover().then(async()=>{
   try{await startSession()}catch{releaseSession=undefined}
   launch();
  },error=>{
   const main=document.getElementById('main');
   main.textContent='Local restore could not finish. '+(error.message||'Reopen the app to retry.');
  });
 }
 window.keystoneLocalBackup={bind,boot,get restoring(){return restoring}};
})();
