(function(root){
 const digest='https://www.pa.gov/content/dam/copapwp-pagov/en/pgc/documents/hunttrap/law/pa%20game%20hunttrap%20digest%2026-27.pdf';
 const hme='https://www.hmeproducts.com/sounds-download/';
 const categories=[
  ['Whitetail Deer','Electronic callers are prohibited for hunting deer. Deer recordings are for education.'],
  ['Wild Turkey','Electronic callers are prohibited for both spring and fall turkey hunting.'],
  ['Coyote','Electronic callers are listed for coyote hunting. Check current coyote rules and any overlapping season requirements.'],
  ['Fox','Electronic callers are listed for fox hunting. Check the species, season and license requirements.'],
  ['Bobcat','Electronic callers are listed for bobcat hunting. Check the permit, open areas and season.'],
  ['Small Game','Electronic callers are permitted for raccoons and crows under the listed exceptions. Rabbit, squirrel, grouse and pheasant do not have this exception.'],
  ['Other Wildlife','Electronic callers are listed for snow geese during the conservation season. Verify the exact species, season and activity in the PGC rules.'],
 ];
 const licenses={"cc0": ["CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/"], "cc-by": ["CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"], "cc-by-sa": ["CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"], "cc-by-sa-3": ["CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0/"], "pd-us": ["U.S. public domain", "https://www.nps.gov/aboutus/disclaimer.htm"]};
 const catalog=[
  ["inat-2051361-clear-v1","Whitetail deer · Fawn contact bleat","Whitetail Deer","annegp","https://www.inaturalist.org/observations/377032898","cc0","https://static.inaturalist.org/sounds/2051361.mp3?1782874011","Keystone Fieldcraft excerpt (1.00–12.00 s); filtered, level-matched mono MP3"],
  ["xc136045-clear-v1","Wild turkey · Gobble","Wild Turkey","Jonathon Jongsma","https://commons.wikimedia.org/wiki/File:Meleagris_gallopavo_-_Wild_Turkey_XC136045.ogg","cc-by-sa-3","https://upload.wikimedia.org/wikipedia/commons/f/f3/Meleagris_gallopavo_-_Wild_Turkey_XC136045.ogg","Keystone Fieldcraft excerpt (0.70–4.10 s); filtered, level-matched mono MP3"],
  ["inat-727931-clear-v1","Wild turkey · Clucks","Wild Turkey","annegp","https://www.inaturalist.org/observations/165915070","cc0","https://static.inaturalist.org/sounds/727931.wav?1686067170","Keystone Fieldcraft excerpt (0.85–4.25 s); filtered, level-matched mono MP3"],
  ["inat-727934-clear-v1","Wild turkey · Soft purr and clucks","Wild Turkey","annegp","https://www.inaturalist.org/observations/165915070","cc0","https://static.inaturalist.org/sounds/727934.wav?1686067317","Keystone Fieldcraft excerpt (6.80–9.70 s); filtered, level-matched mono MP3"],
  ["fs-854418-clear-v1","Coyote · Lone howl (siren recording excerpt)","Coyote","StratiAudio","https://freesound.org/people/StratiAudio/sounds/854418/","cc-by","https://cdn.freesound.org/previews/854/854418_18304356-hq.mp3","Keystone Fieldcraft excerpt (10.00–16.30 s); filtered, level-matched mono MP3"],
  ["inat-2221591-clear-v1","Eastern gray squirrel · Distress during predation","Small Game","fiwi_bird","https://www.inaturalist.org/observations/413230167","cc-by","https://static.inaturalist.org/sounds/2221591.m4a?1794001684","Keystone Fieldcraft excerpt (12.10–15.45 s); filtered, level-matched mono MP3"],
  ["inat-2255989-clear-v1","American crow · Mobbing calls","Small Game","michelotto","https://www.inaturalist.org/observations/419429649","cc0","https://static.inaturalist.org/sounds/2255989.mp3?1796830721","Keystone Fieldcraft excerpt (0.50–12.65 s); filtered, level-matched mono MP3"],
 ].map(([id,name,category,author,source,license,original,format])=>({
  id,name,category,source,original,license:licenses[license],
  credit:author+' · '+(format||'Converted to mono MP3 by Keystone Fieldcraft'),
  url:'field-call-audio/'+id+'.mp3',
 }));
 const whitetailSource='https://wideworldofhunting.com/soundsofwhitetail/WhitetailDeerSounds.htm';
 const whitetailBenchmarks=[
  ["Contact Calls", "https://wideworldofhunting.com/soundsofwhitetail/nonagressive/contact45kb.wav"],
  ["Doe Grunt", "https://wideworldofhunting.com/soundsofwhitetail/nonagressive/doegrunt17kb.wav"],
  ["Buck Grunt", "https://wideworldofhunting.com/soundsofwhitetail/nonagressive/bkgrunt12kb.wav"],
  ["Tending Grunt", "https://wideworldofhunting.com/soundsofwhitetail/nonagressive/tending369kb.wav"],
  ["Buck Bawl", "https://wideworldofhunting.com/soundsofwhitetail/nonagressive/bawl98kb.wav"],
  ["Sparring", "https://wideworldofhunting.com/soundsofwhitetail/nonagressive/sparring286kb.wav"],
  ["Rage Grunts", "https://wideworldofhunting.com/soundsofwhitetail/nonagressive/rage176kb.wav"],
  ["Estrus Bleat", "https://wideworldofhunting.com/soundsofwhitetail/nonagressive/estrusbleat41kb.wav"],
  ["Breeding Bellow", "https://wideworldofhunting.com/soundsofwhitetail/nonagressive/bellow170kb.wav"],
  ["Sniff", "https://wideworldofhunting.com/soundsofwhitetail/agressive/sniff26kb.wav"],
  ["Wheeze", "https://wideworldofhunting.com/soundsofwhitetail/agressive/wheeze56kb.wav"],
  ["Aggressive Rattling", "https://wideworldofhunting.com/soundsofwhitetail/agressive/rattle324kb.wav"],
 ];
 const foxpro='https://www.gofoxpro.com/products/soundpacks/free-sounds';
 const benchmarks={
  'Wild Turkey':[['NWTF · The Sounds of the Wild Turkey','https://www.nwtf.org/content-hub/the-sounds-of-the-wild-turkey']],
  Coyote:[['FOXPRO · Predator call samples',foxpro]],
  Fox:[['FOXPRO · Predator call samples',foxpro]],
  Bobcat:[['FOXPRO · Predator call samples',foxpro]],
  'Small Game':[['FOXPRO · Small-game and crow call listings','https://www.gofoxpro.com/top-50-sounds'],
   ['Cornell Lab · American Crow calls','https://www.allaboutbirds.org/guide/American_Crow/sounds']],
 };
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
 function attribution(record){
  const text=create('p',record.credit+' · ');
  text.append(link('Source recording',record.source),document.createTextNode(' · '),link(...record.license));
  return text;
 }
 function benchmarkLinks(category){
  const deer=category==='Whitetail Deer';
  const links=deer?whitetailBenchmarks:benchmarks[category];
  if(!links)return null;
  const details=create('details');
  details.append(create('summary','Listen at the source'));
  if(deer){
   const source=create('p');
   source.append(link('Wide World of Hunting · Whitetail Deer Sounds',whitetailSource),document.createTextNode(' · '),
    link('Publisher copyright notice','https://wideworldofhunting.com/copyright_information.htm'));
   details.append(source,create('p','The original WAVs open at the publisher. Its notice restricts duplication. Import files only when you have permission to save a copy.'));
  }else{
   details.append(create('p','External listening references. Check the publisher’s terms and file format before importing.'));
  }
  const list=create('ul');
  for(const [title,url] of links){
   const item=create('li');
   item.append(link(title,url));
   list.append(item);
  }
  details.append(list);
  return details;
 }
 function downloadPage(){
  const panel=create('section');
  panel.className='wildlifeCallGuide';
  const help=create('p','Download the level-matched excerpts for offline playback. For the full source recording, use Original audio. Save the file, go back to its species category and choose Import audio files.');
  const sources=create('p');
  sources.append(link('HME free sound library',hme),document.createTextNode(' · External site. Catalog access and reuse terms could not be verified.'));
  const status=create('p');
  status.setAttribute('role','status');
  panel.append(help,sources,status);
  const saved=new Set();
  const controls=new Map();
  const groups=[];
  let busy=false,ready=false;
  const key=entry=>'catalog:'+entry.id;
  function refreshButtons(){
   for(const [entry,download] of controls){
    download.disabled=!ready||busy||saved.has(key(entry));
    download.textContent=saved.has(key(entry))?'Saved offline':'Download';
   }
   for(const {entries,all} of groups)all.disabled=!ready||busy||entries.every(entry=>saved.has(key(entry)));
  }
  async function download(entries){
   if(busy||!ready)return;
   busy=true;
   refreshButtons();
   let added=0,skipped=0,failed=0;
   for(const entry of entries){
    try{
     if(await transaction('readonly',store=>store.getKey(key(entry)))){
      saved.add(key(entry));
      skipped++;
      continue;
     }
     status.textContent='Downloading '+entry.name+'…';
     const response=await fetch(entry.url,{credentials:'omit',signal:AbortSignal.timeout(30000)});
     if(!response.ok||!/^audio\//i.test(response.headers.get('Content-Type')||'')||!response.body)
      throw Error('Audio response unavailable');
     const total=Number(response.headers.get('Content-Length'));
     const chunks=[],reader=response.body.getReader();
     let bytes=0;
     for(;;){
      const {value,done}=await reader.read();
      if(done)break;
      bytes+=value.byteLength;
      if(bytes>20*1024*1024){await reader.cancel();throw Error('Audio file exceeds the download limit')}
      chunks.push(value);
      status.textContent='Downloading '+entry.name+' · '+size(bytes)+(total?' / '+size(total):'');
     }
     if(!bytes)throw Error('Empty audio');
     const {id,name,category,credit,source,license}=entry;
     try{
      await transaction('readwrite',store=>store.add({id:'catalog:'+id,name,category,credit,source,license,
       audio:new Blob(chunks,{type:'audio/mpeg'})}));
      added++;
     }catch(error){
      if(error.name!=='ConstraintError')throw error;
      skipped++;
     }
     saved.add(key(entry));
    }catch{failed++}
   }
   status.textContent=[added?added+' saved for offline playback.':'',skipped?skipped+' already saved.':'',
    failed?failed+' unavailable. Try the original link and import the file.':''].filter(Boolean).join(' ');
   busy=false;
   refreshButtons();
  }
  for(const [category] of categories){
   const entries=catalog.filter(entry=>entry.category===category);
   const section=create('section');
   section.append(create('h3',category));
   const direct=entries.filter(entry=>entry.url);
   if(direct.length>1){
    const all=button('Download All',()=>download(direct));
    section.append(all);
    groups.push({entries:direct,all});
   }
   if(!entries.length)section.append(create('p','No verified catalog recordings. Personal imports remain available.'));
   for(const entry of entries){
    const row=create('article');
    row.className='wildlifeRecording';
    row.append(create('h4',entry.name),attribution(entry));
    if(entry.url){
     const action=button('Download',()=>download([entry]));
     controls.set(entry,action);
     row.append(action,document.createTextNode(' '));
    }
    row.append(link('Original audio',entry.original||entry.url));
    section.append(row);
   }
   panel.append(section);
  }
  refreshButtons();
  transaction('readonly',store=>store.getAllKeys()).then(keys=>{
   for(const id of keys)saved.add(id);
   ready=true;
   refreshButtons();
  }).catch(()=>{status.textContent='Local audio storage is unavailable. Original download links remain available.'});
  return panel;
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
  if(record.source)item.append(attribution(record));
  item.append(controls,playback,edit);
  return item;
 }

 function page(category,restriction){
  const panel=create('section');
  panel.className='wildlifeCallGuide';
  const rule=create('p',restriction);
  const guidance=create('p','Listen for education. Hunting use depends on current Pennsylvania rules. Check the exact species, season and activity.');
  const sources=create('p');
  sources.append(link('PGC 2026–27 hunting digest',digest),document.createTextNode(' · '),link('HME free sound library',hme));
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
   if(!selected.length)list.append(create('li','No imported recordings in this category.'));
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
  const references=benchmarkLinks(category);
  if(references)panel.append(references);
  panel.append(privacy,label('Import audio files',input),usage,status,list);
  render().catch(()=>{usage.textContent='Local audio storage is unavailable.'});
  return panel;
 }
 root.keystoneWildlifeCalls={categories,page,downloadPage,stop};
})(globalThis);
