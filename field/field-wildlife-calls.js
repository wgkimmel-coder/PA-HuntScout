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
  ["inat-557656","Whitetail deer · Bark-like calls","Whitetail Deer","annegp","https://www.inaturalist.org/observations/140786784","cc0","https://static.inaturalist.org/sounds/557656.mp3?1667319086"],
  ["inat-1664035","Whitetail deer · Bucks sparring (antler rattling, siren in background)","Whitetail Deer","bcs_mass","https://www.inaturalist.org/observations/320108453","cc-by","https://static.inaturalist.org/sounds/1664035.m4a?1760165223"],
  ["inat-1192507","Whitetail deer · Doe alarm snorts (aircraft in background)","Whitetail Deer","william_deml","https://www.inaturalist.org/observations/239635624","cc-by","https://static.inaturalist.org/sounds/1192507.mp3?1725380943"],
  ["inat-2051361","Whitetail deer · Fawn contact bleat","Whitetail Deer","annegp","https://www.inaturalist.org/observations/377032898","cc0","https://static.inaturalist.org/sounds/2051361.mp3?1782874011"],
  ["inat-519304","Whitetail deer · Huffing","Whitetail Deer","connorsb","https://www.inaturalist.org/observations/130559667","cc-by","https://static.inaturalist.org/sounds/519304.mp3?1660344485"],
  ["xc104533","Wild turkey · Agitated juvenile calls","Wild Turkey","Jonathon Jongsma","https://commons.wikimedia.org/wiki/File:Meleagris_gallopavo_-_Wild_Turkey_XC104533.mp3","cc-by-sa-3","https://upload.wikimedia.org/wikipedia/commons/2/21/Meleagris_gallopavo_-_Wild_Turkey_XC104533.mp3"],
  ["inat-2207303","Wild turkey · Clucking (sparrows in foreground)","Wild Turkey","gyrrlfalcon","https://www.inaturalist.org/observations/410469224","cc-by","https://static.inaturalist.org/sounds/2207303.m4a?1792841467"],
  ["inat-727931","Wild turkey · Clucks with soft purring","Wild Turkey","annegp","https://www.inaturalist.org/observations/165915070","cc0","https://static.inaturalist.org/sounds/727931.wav?1686067170"],
  ["inat-1363260","Wild turkey · Field gobbling","Wild Turkey","william_deml","https://www.inaturalist.org/observations/268833566","cc-by","https://static.inaturalist.org/sounds/1363260.mp3?1743897690"],
  ["xc136045","Wild turkey · Gobble","Wild Turkey","Jonathon Jongsma","https://commons.wikimedia.org/wiki/File:Meleagris_gallopavo_-_Wild_Turkey_XC136045.ogg","cc-by-sa-3","https://upload.wikimedia.org/wikipedia/commons/f/f3/Meleagris_gallopavo_-_Wild_Turkey_XC136045.ogg"],
  ["xc104532","Wild turkey · Nervous calls and foraging","Wild Turkey","Jonathon Jongsma","https://commons.wikimedia.org/wiki/File:Meleagris_gallopavo_-_Wild_Turkey_XC104532.mp3","cc-by-sa-3","https://upload.wikimedia.org/wikipedia/commons/2/2d/Meleagris_gallopavo_-_Wild_Turkey_XC104532.mp3"],
  ["xc134744","Wild turkey · Nervous hen calls","Wild Turkey","Jonathon Jongsma","https://commons.wikimedia.org/wiki/File:Meleagris_gallopavo_-_Wild_Turkey_XC134744.ogg","cc-by-sa-3","https://upload.wikimedia.org/wikipedia/commons/c/cd/Meleagris_gallopavo_-_Wild_Turkey_XC134744.ogg"],
  ["inat-727934","Wild turkey · Soft purr and clucks","Wild Turkey","annegp","https://www.inaturalist.org/observations/165915070","cc0","https://static.inaturalist.org/sounds/727934.wav?1686067317"],
  ["inat-1929988","Coyote · Barks and howls","Coyote","dualluc","https://www.inaturalist.org/observations/358795680","cc-by","https://static.inaturalist.org/sounds/1929988.m4a?1778035051"],
  ["fs-854418","Coyote · Lone howl (siren in background)","Coyote","StratiAudio","https://freesound.org/people/StratiAudio/sounds/854418/","cc-by","https://cdn.freesound.org/previews/854/854418_18304356-hq.mp3","Freesound MP3 preview, unchanged"],
  ["nps-coyote-herbert","Coyote · Group howl and yips","Coyote","Neal Herbert / National Park Service","https://www.nps.gov/yell/learn/photosmultimedia/sounds-coyote.htm","pd-us","https://www.nps.gov/nps-audiovideo/legacy/mp3/imr/avElement/yell-Coyotes.mp3"],
  ["inat-2236273","Coyote · Pack yips","Coyote","statelyelms","https://www.inaturalist.org/observations/416030152","cc-by","https://static.inaturalist.org/sounds/2236273.m4a?1795230934"],
  ["inat-1732242","Coyote · Yipping pack near geese","Coyote","darylnolan","https://www.inaturalist.org/observations/333373369","cc0","https://static.inaturalist.org/sounds/1732242.m4a?1767508897"],
  ["inat-1856528","Red fox · Alarm near den","Fox","mike_cove","https://www.inaturalist.org/observations/349490951","cc0","https://static.inaturalist.org/sounds/1856528.m4a?1776077519"],
  ["inat-1793749","Red fox · Calling in reported mating context","Fox","andrejus","https://www.inaturalist.org/observations/341566849","cc-by","https://static.inaturalist.org/sounds/1793749.mp3?1772820431"],
  ["inat-2187327","Red fox · Cry","Fox","crazycootlady","https://www.inaturalist.org/observations/406389768","cc0","https://static.inaturalist.org/sounds/2187327.m4a?1791313552"],
  ["inat-2111383","Red fox · Multiple animals calling","Fox","novapatch","https://www.inaturalist.org/observations/389630889","cc-by-sa","https://static.inaturalist.org/sounds/2111383.wav?1786274748"],
  ["inat-24924","Gray fox · Male alarm vocalizations","Fox","gesnerio","https://www.inaturalist.org/observations/15281258","cc-by-sa","https://static.inaturalist.org/sounds/24924.mp3?1533874167"],
  ["inat-429702","Gray fox · Witnessed calling","Fox","codystricker","https://www.inaturalist.org/observations/116041671","cc-by","https://static.inaturalist.org/sounds/429702.m4a?1651993063"],
  ["inat-56059","Bobcat · Piercing calls from a thicket","Bobcat","tkoffel","https://www.inaturalist.org/observations/38076846","cc-by","https://static.inaturalist.org/sounds/56059.wav?1580261203"],
  ["inat-1957458","Bobcat · Two animals vocalizing on camera","Bobcat","natashahaggard","https://www.inaturalist.org/observations/362072968","cc0","https://static.inaturalist.org/sounds/1957458.m4a?1779028466"],
  ["inat-2104885","Eastern gray squirrel · Chittering","Small Game","lupinwhiskers","https://www.inaturalist.org/observations/388372804","cc0","https://static.inaturalist.org/sounds/2104885.wav?1785900999"],
  ["inat-1859538","Eastern gray squirrel · Directed calls near observer","Small Game","kzoebel","https://www.inaturalist.org/observations/349868892","cc0","https://static.inaturalist.org/sounds/1859538.wav?1776200936"],
  ["inat-2221591","Eastern gray squirrel · Distress during predation","Small Game","fiwi_bird","https://www.inaturalist.org/observations/413230167","cc-by","https://static.inaturalist.org/sounds/2221591.m4a?1794001684"],
  ["inat-2234230","American crow · Cawing","Small Game","sopping_wet_fox","https://www.inaturalist.org/observations/415648384","cc-by","https://static.inaturalist.org/sounds/2234230.wav?1795115491"],
  ["inat-2199841","American crow · Flock calls","Small Game","naturengers","https://www.inaturalist.org/observations/408932534","cc-by","https://static.inaturalist.org/sounds/2199841.wav?1792248222"],
  ["inat-2255989","American crow · Mobbing calls","Small Game","michelotto","https://www.inaturalist.org/observations/419429649","cc0","https://static.inaturalist.org/sounds/2255989.mp3?1796830721"],
  ["inat-1258651","Raccoon · Adult calling from the ground","Small Game","quillipede","https://www.inaturalist.org/observations/253404845","cc0","https://static.inaturalist.org/sounds/1258651.wav?1732805821"],
  ["inat-468775","Raccoon · Fight sounds","Small Game","yetiuprising","https://www.inaturalist.org/observations/121361340","cc-by","https://static.inaturalist.org/sounds/468775.mp3?1655008869"],
  ["inat-1123371","Raccoon · Young mewing","Small Game","ianmanning","https://www.inaturalist.org/observations/227651824","cc-by","https://static.inaturalist.org/sounds/1123371.m4a?1720310872"],
  ["inat-2224291","Barred owl · Dawn calling","Other Wildlife","phma","https://www.inaturalist.org/observations/413812778","cc-by","https://static.inaturalist.org/sounds/2224291.wav?1794239858"],
  ["inat-2267279","Great horned owl · Calling","Other Wildlife","sopping_wet_fox","https://www.inaturalist.org/observations/421207590","cc-by","https://static.inaturalist.org/sounds/2267279.wav?1797874325"],
  ["inat-2258368","Great horned owl · Two owls hooting","Other Wildlife","orionid","https://www.inaturalist.org/observations/419799750","cc0","https://static.inaturalist.org/sounds/2258368.m4a?1797051792"],
  ["inat-1757758","Eastern screech-owl · Trill and additional call","Other Wildlife","colincroft","https://www.inaturalist.org/observations/337289599","cc-by","https://static.inaturalist.org/sounds/1757758.wav?1770180681"],
  ["inat-882309","Northern saw-whet owl · Calling (great horned owl in background)","Other Wildlife","ouzel","https://www.inaturalist.org/observations/197436302","cc-by","https://static.inaturalist.org/sounds/882309.wav?1706067650"],
  ["inat-1345445","Northern saw-whet owl · Continuous calling","Other Wildlife","ouzel","https://www.inaturalist.org/observations/266510267","cc-by","https://static.inaturalist.org/sounds/1345445.wav?1742709464"],
 ].map(([id,name,category,author,source,license,original,format])=>({
  id,name,category,source,original,license:licenses[license],
  credit:author+' · '+(format||'Converted to mono MP3 by Keystone Fieldcraft'),
  url:'field-call-audio/'+id+'.mp3',
 }));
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
 function downloadPage(){
  const panel=create('section');
  panel.className='wildlifeCallGuide';
  const help=create('p','Downloads save to this browser for offline playback. Download All covers recordings with in-app download access. For an original download, save the file, then go back, open its species category and choose Import audio files.');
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
  panel.append(rule,guidance,sources,privacy,label('Import audio files',input),usage,status,list);
  render().catch(()=>{usage.textContent='Local audio storage is unavailable.'});
  return panel;
 }
 root.keystoneWildlifeCalls={categories,page,downloadPage,stop};
})(globalThis);
