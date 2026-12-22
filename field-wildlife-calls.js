(function(root){
 const digest='https://www.pa.gov/content/dam/copapwp-pagov/en/pgc/documents/hunttrap/law/pa%20game%20hunttrap%20digest%2026-27.pdf';
 const categories=[
  ['Whitetail Deer','Electronic callers are prohibited for hunting deer. Deer recordings are for education.'],
  ['Wild Turkey','Electronic callers are prohibited for both spring and fall turkey hunting.'],
  ['Coyote','Electronic callers are listed for coyote hunting. Check current coyote rules and any overlapping season requirements.'],
  ['Fox','Electronic callers are listed for fox hunting. Check the species, season and license requirements.'],
  ['Bobcat','Electronic callers are listed for bobcat hunting. Check the permit, open areas and season.'],
  ['Small Game','Electronic callers are permitted for raccoons and crows under the listed exceptions. Rabbit, squirrel, grouse and pheasant do not have this exception.'],
  ['Other Wildlife','Electronic callers are listed for snow geese during the conservation season. Verify the exact species, season and activity in the PGC rules.'],
 ];
 const types={mp3:'audio/mpeg',wav:'audio/wav',m4a:'audio/mp4'};
 const size=bytes=>bytes<1024?bytes+' B':bytes<1048576?(bytes/1024).toFixed(1)+' KiB':(bytes/1048576).toFixed(1)+' MiB';
 const create=(tag,text)=>Object.assign(document.createElement(tag),text===undefined?{}:{textContent:text});
 let opening,current=null;
 const audio=new Audio();
 audio.preload='none';

 function database(){
  if(!opening)opening=new Promise((resolve,reject)=>{
   const request=indexedDB.open('keystone-wildlife-calls',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('recordings',{keyPath:'id'});
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>reject(request.error);
  }).catch(error=>{opening=null;throw error});
  return opening;
 }
 async function transaction(mode,run){
  const db=await database();
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('recordings',mode);
   const request=run(tx.objectStore('recordings'));
   tx.oncomplete=()=>resolve(request?.result);
   tx.onabort=()=>reject(tx.error||Error('Local storage request was cancelled.'));
  });
 }
 function stop(){
  if(!current)return;
  const previous=current;
  current=null;
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  URL.revokeObjectURL(previous.url);
  previous.status.textContent='Stopped.';
 }
 audio.addEventListener('ended',()=>{
  if(!current)return;
  const {status}=current;
  stop();
  status.textContent='Playback finished.';
 });
 audio.addEventListener('error',()=>{
  if(!current||!audio.error)return;
  const {status}=current;
  stop();
  status.textContent='This MP3 could not be played by this browser.';
 });
 root.addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});

 function link(text,href){
  return Object.assign(create('a',text),{href,target:'_blank',rel:'noopener noreferrer'});
 }
 function button(text,action){
  return Object.assign(create('button',text),{type:'button',onclick:action});
 }
 function label(text,input){
  const element=create('label',text+' ');
  element.append(input);
  return element;
 }
 function selectCategory(category){
  const select=create('select');
  for(const [name] of categories)select.add(new Option(name,name));
  select.value=category;
  return select;
 }
 function recordingControls(record,status,onEdit){
  const item=create('li');
  item.className='wildlifeRecording';
  const title=create('h3',record.name), controls=create('div'), playback=create('p');
  controls.className='wildlifeControls';
  playback.setAttribute('role','status');
  const repeat=Object.assign(create('input'),{type:'checkbox'});
  const volume=Object.assign(create('input'),{type:'range',min:'0',max:'100',value:'100'});
  repeat.onchange=()=>{if(current?.id===record.id)audio.loop=repeat.checked};
  volume.oninput=()=>{if(current?.id===record.id)audio.volume=Number(volume.value)/100};
  controls.append(button('Play',async()=>{
   if(current?.id!==record.id){
    stop();
    current={id:record.id,status:playback,url:URL.createObjectURL(record.audio)};
    audio.src=current.url;
   }
   const attempt=current;
   audio.loop=repeat.checked;
   audio.volume=Number(volume.value)/100;
   try{
    await audio.play();
    if(current===attempt&&!audio.paused)playback.textContent='Playing.';
   }catch(error){
    if(current!==attempt||error.name==='AbortError')return;
    stop();
    playback.textContent='Unable to play this recording. Check the file and device audio output.';
   }
  }),button('Pause',()=>{
   if(current?.id!==record.id)return;
   audio.pause();
   playback.textContent='Paused.';
  }),button('Stop',()=>{if(current?.id===record.id)stop()}),label('Repeat',repeat),label('Volume',volume));

  const edit=create('details'), form=create('form');
  const name=Object.assign(create('input'),{value:record.name,maxLength:120,required:true});
  const category=selectCategory(record.category);
  const save=Object.assign(create('button','Save changes'),{type:'submit'});
  form.append(label('Recording name',name),label('Category',category),save);
  form.onsubmit=event=>{
   event.preventDefault();
   const next=name.value.trim();
   if(!next){status.textContent='Enter a recording name.';return}
   onEdit(record.id,{name:next,category:category.value});
  };
  edit.append(create('summary','Rename, move or delete'),form,button('Delete recording',()=>{
   if(root.confirm('Delete this recording from this browser?'))onEdit(record.id,null);
  }));
  item.append(title);
  if(record.credit)item.append(create('p',[record.credit,record.license?.[0]].filter(Boolean).join(' · ')));
  item.append(controls,playback,edit);
  return item;
 }

 function page(category,restriction){
  const panel=create('section');
  panel.className='wildlifeCallGuide';
  const rule=create('p',restriction);
  const guidance=create('p','Listen for education. Hunting use depends on current Pennsylvania rules. Check the exact species, season and activity.');
  const sources=create('p');
  sources.append(link('PGC 2026–27 hunting digest',digest));
  const privacy=create('p','Import MP3, WAV or M4A files you are allowed to use. Files stay in this browser for offline playback and are excluded from cloud sync. Audio uses your device’s selected output. If the Volume slider has no effect, use the device volume buttons.');
  const input=Object.assign(create('input'),{type:'file',accept:'.mp3,.wav,.m4a,audio/mpeg,audio/wav,audio/mp4',multiple:true});
  const status=create('p'),usage=create('p'),list=create('ul');
  status.setAttribute('role','status');
  usage.textContent='Reading local storage…';
  let revision=0;
  async function render(){
   const sequence=++revision;
   const records=await transaction('readonly',store=>store.getAll());
   if(sequence!==revision)return;
   usage.textContent='Local audio storage across all categories: '+size(records.reduce((bytes,record)=>bytes+record.audio.size,0))+
    ' · '+records.length+' recording'+(records.length===1?'':'s')+'.';
   const selected=records.filter(record=>record.category===category).sort((a,b)=>a.name.localeCompare(b.name));
   list.replaceChildren(...selected.map(record=>recordingControls(record,status,edit)));
   if(!selected.length)list.append(create('li','No saved recordings in this category.'));
  }
  async function edit(id,changes){
   try{
    stop();
    await transaction('readwrite',store=>{
     if(!changes){store.delete(id);return}
     const request=store.get(id);
     request.onsuccess=()=>{if(request.result)store.put({...request.result,...changes})};
    });
    await render();
    status.textContent=changes?'Recording updated.':'Recording deleted from this browser.';
   }catch{status.textContent='Could not update local audio storage.'}
  }
  input.onchange=async()=>{
   const files=[...input.files];
   input.value='';
   if(!files.length)return;
   const selected=files.filter(file=>file.size>0&&/\.(mp3|wav|m4a)$/i.test(file.name));
   if(!selected.length){status.textContent='Choose at least one nonempty MP3, WAV or M4A file.';return}
   input.disabled=true;
   try{
    stop();
    await transaction('readwrite',store=>{
     for(const file of selected)store.add({id:crypto.randomUUID(),category,
      name:file.name.slice(0,-4).trim().slice(0,120)||'Untitled recording',audio:file.slice(0,file.size,types[file.name.slice(-3).toLowerCase()])});
    });
    await render();
    status.textContent='Imported '+selected.length+' recording'+(selected.length===1?'':'s')+
     (selected.length<files.length?'. Skipped empty or unsupported files.':'. Offline playback is available.');
   }catch{status.textContent='Could not save the files. Check available browser storage and try fewer files.'}
   finally{input.disabled=false}
  };
  panel.append(rule,guidance,sources);
  panel.append(privacy,label('Import audio files',input),usage,status,list);
  render().catch(()=>{usage.textContent='Local audio storage is unavailable.'});
  return panel;
 }
 root.keystoneWildlifeCalls={categories,page,stop};
})(globalThis);
