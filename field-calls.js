(function(root){
 const groups={
  'Whitetail':[
   ['Buck grunt','Low grunt made by a buck. A single grunt can occur during ordinary movement, while repeated grunts can accompany pursuit.'],
   ['Doe bleat','A voiced contact call. Pitch and length overlap among calls, so the sound alone does not confirm the animal’s age or activity.'],
   ['Estrus bleat','A term used for a longer, nasal doe-call imitation associated with breeding practice. A bleat alone cannot establish estrus.'],
   ['Snort-wheeze','A forceful nasal sequence associated with buck-to-buck threat displays.'],
   ['Fawn distress','A fawn can cry or bleat when separated from its mother. The recording documents a contact cry. The sound alone cannot establish what caused it.'],
   ['Antler rattling','The clatter of antlers making contact during sparring or fighting. This is a physical sound.'],
  ],
  'Wild Turkey':[
   ['Yelp','A series of rising and falling notes. Turkeys use yelps in contact and flock communication.'],
   ['Cluck','A short, distinct note, often used as a contact call.'],
   ['Purr','A soft rolling sound. In this field excerpt, listen for the quiet roll just before the sharper clucks. Louder purrs can occur in aggressive encounters.'],
   ['Cutting','Rapid, sharp clucks in an excited sequence.'],
   ['Kee-kee run','High whistles followed by yelps, associated with regrouping, especially among young birds.'],
   ['Gobble','A loud, rolling display call, typically made by males. Listen for the rapid pulsing sequence.'],
   ['Fly-down cackle','A sequence associated with leaving a roost. Wingbeats may accompany it.'],
  ],
  'Predators':[
   ['Coyote howl','A sustained or rising vocalization used for communication. This reference includes group howling and yips.'],
   ['Coyote challenge bark','A term used for sharp barks or bark-howls in an alert or territorial context.'],
   ['Pup distress','Urgent yelps or whines from a distressed young coyote.'],
   ['Rabbit distress','A sharp cry from a startled or distressed rabbit. The term describes prey distress.'],
   ['Rodent squeaks','Short, high notes. The term covers multiple species and cannot identify a specific rodent.'],
   ['Fox distress','A category for distressed fox vocalizations. Calls vary by species and situation.'],
   ['Bird distress','An urgent avian call. It varies by species and differs from ordinary song.'],
  ],
 };
 const digest='https://www.pa.gov/content/dam/copapwp-pagov/en/pgc/documents/hunttrap/law/pa%20game%20hunttrap%20digest%2026-27.pdf';
 const recordings={
  'Fawn distress':{
   file:'deer-fawn-annegp-v1.mp3',bytes:254894,
   credit:'annegp · Fawn calling for its mother · Re-encoded to mono MP3',
   source:'https://www.inaturalist.org/observations/377032898',
   license:'CC0 1.0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',
  },
  'Antler rattling':{
   file:'deer-antlers-smith-v1.mp3',bytes:505983,
   credit:'Bryan C. Smith · Two bucks sparring · Background siren · Re-encoded to mono MP3',
   source:'https://www.inaturalist.org/observations/320108453',
   license:'CC BY 4.0',licenseUrl:'https://creativecommons.org/licenses/by/4.0/',
  },
  'Cluck':{
   file:'turkey-cluck-annegp-v1.mp3',bytes:241728,
   credit:'annegp · Wild turkey clucks with occasional soft purring · Re-encoded to mono MP3',
   source:'https://www.inaturalist.org/observations/165915070',
   license:'CC0 1.0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',
  },
  'Purr':{
   file:'turkey-purr-annegp-v1.mp3',bytes:41821,
   credit:'annegp · Quiet purr followed by clucks · Sound 727934, excerpt converted to mono MP3',
   source:'https://www.inaturalist.org/observations/165915070',
   license:'CC0 1.0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',
  },
  'Gobble':{
   file:'turkey-gobble-jongsma-v1.mp3',bytes:1039063,
   credit:'Jonathon Jongsma · Hyland Lake Park Reserve, Minnesota · XC136045 · Re-encoded to mono MP3',
   source:'https://commons.wikimedia.org/wiki/File:Meleagris_gallopavo_-_Wild_Turkey_XC136045.ogg',
   license:'CC BY-SA 3.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  'Coyote howl':{
   file:'coyote-howl-herbert-v1.mp3',bytes:479520,
   credit:'Neal Herbert / National Park Service · Yellowstone · January 31, 2014 · Re-encoded to mono MP3',
   source:'https://www.nps.gov/yell/learn/photosmultimedia/sounds-coyote.htm',
   license:'U.S. public domain · NPS-created recording',licenseUrl:'https://www.nps.gov/aboutus/disclaimer.htm',
   repeat:true,
  },
 };

 function initialize(){
  const get=id=>document.getElementById(id);
  const dialog=get('wildlifeCalls'),category=get('callCategory'),call=get('callName'),audio=get('callAudio');
  const sound=get('callSound'),description=get('callDescription'),status=get('callStatus');
  const attribution=get('callAttribution'),size=get('callSize'),offline=get('callOffline'),remove=get('callRemove');
  const repeat=get('callRepeat'),play=get('callPlay'),volume=get('callVolume');
  const scope=new URL('./',location.href);
  const cacheName='keystone-preview-audio:'+scope.pathname;
  let selected,stored,objectUrl,revision=0,playing=0;
  const urlFor=recording=>new URL('field-call-audio/'+recording.file,scope).href;
  const link=(label,href)=>{
   const anchor=document.createElement('a');
   anchor.textContent=label;
   anchor.href=href;
   anchor.target='_blank';
   anchor.rel='noopener noreferrer';
   return anchor;
  };
  get('callAuthorities').append(link('PGC 2026–27 Hunting & Trapping Digest',digest),' · ',
   link('34 Pa.C.S. § 2308','https://www.palegis.us/statutes/consolidated/view-statute?iFrame=true&txtType=HTM&ttl=034&div=0&chpt=023&sctn=008&subsctn=000'));
  for(const name of Object.keys(groups))category.add(new Option(name,name));
  function stop(){
   playing++;
   audio.pause();
   audio.removeAttribute('src');
   audio.load();
   if(objectUrl)URL.revokeObjectURL(objectUrl);
   objectUrl=null;
  }
  function cacheButtons(){
   offline.hidden=!selected||!root.caches||Boolean(stored);
   remove.hidden=!selected||!stored;
  }
  async function select(){
   const selection=++revision;
   stop();
   const [name,note]=groups[category.value].find(([name])=>name===call.value);
   selected=recordings[name];
   stored=null;
   status.textContent='';
   description.textContent=note;
   sound.hidden=!selected;
   get('callMissing').hidden=Boolean(selected);
   repeat.closest('label').hidden=!selected?.repeat;
   repeat.checked=audio.loop=false;
   attribution.replaceChildren();
   size.textContent=selected?Math.ceil(selected.bytes/1024)+' KiB offline download':'';
   cacheButtons();
   if(!selected)return;
   attribution.append(selected.credit,' · ',link('Source recording',selected.source),' · ',link(selected.license,selected.licenseUrl));
   try{
    const key=urlFor(selected);
    const response=await root.caches?.match(key,{cacheName});
    const blob=await response?.blob();
    if(selection===revision){
     stored=blob;
     cacheButtons();
    }
   }catch{}
  }
  category.onchange=()=>{
   call.replaceChildren(...groups[category.value].map(([name])=>new Option(name,name)));
   select();
  };
  call.onchange=select;
  play.onclick=()=>{
   if(!selected)return;
   stop();
   const attempt=playing;
   if(stored)objectUrl=URL.createObjectURL(stored);
   audio.src=objectUrl||urlFor(selected);
   audio.volume=Number(volume.value)/100;
   audio.loop=Boolean(selected.repeat&&repeat.checked);
   audio.play().then(()=>{
    if(attempt===playing)status.textContent='Playing '+call.value+'.';
   }).catch(()=>{
    if(attempt===playing)status.textContent='Audio is unavailable. Connect to download a copy for offline listening.';
   });
  };
  audio.onended=()=>{status.textContent='Playback finished.'};
  volume.oninput=()=>{audio.volume=Number(volume.value)/100};
  repeat.onchange=()=>{audio.loop=Boolean(selected?.repeat&&repeat.checked)};
  get('callStop').onclick=()=>{stop();status.textContent='Playback stopped.'};
  offline.onclick=async()=>{
   const recording=selected,selection=revision;
   offline.disabled=true;
   try{
    const key=urlFor(recording);
    const response=await fetch(key,{signal:AbortSignal.timeout(30000)});
    if(!response.ok||!/^audio\//i.test(response.headers.get('content-type')||''))throw Error('Audio unavailable');
    const blob=await response.blob();
    if(blob.size!==recording.bytes)throw Error('Unexpected audio data');
    if(selection!==revision)return;
    await (await caches.open(cacheName)).put(key,new Response(blob,{headers:{'Content-Type':'audio/mpeg'}}));
    if(selection!==revision)return;
    stored=blob;
    cacheButtons();
    status.textContent='Saved for offline listening.';
   }catch{
    if(selection===revision)status.textContent='Could not save the recording. Check your connection or available storage.';
   }finally{offline.disabled=false}
  };
  remove.onclick=async()=>{
   const recording=selected,selection=revision;
   try{
    await (await caches.open(cacheName)).delete(urlFor(recording));
    if(selection!==revision)return;
    stop();
    stored=null;
    cacheButtons();
    status.textContent='Offline recording deleted.';
   }catch{
    if(selection===revision)status.textContent='Could not delete the offline recording.';
   }
  };
  get('callsOpen').onclick=()=>{
   keystoneFieldLayout.openScreen(dialog.id);
   category.onchange();
  };
  dialog.addEventListener('close',()=>{revision++;stop()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  root.addEventListener('pagehide',stop);
 }
 root.keystoneFieldCalls={initialize};
})(globalThis);
