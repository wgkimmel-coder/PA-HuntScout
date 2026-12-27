(function(root){
 const settingsKey='keystone-sos-settings-v1';
 const holdTime=3000;
 const empty=()=>({name:'',phones:[]});
 const valid=value=>value!==null&&typeof value==='object'&&
  (value.version===undefined||value.version===1)&&
  typeof value.name==='string'&&value.name.length<=100&&Array.isArray(value.phones)&&value.phones.length<=86&&
  value.phones.every(number=>typeof number==='string'&&/^\+?[0-9]{7,15}$/.test(number));
 function syncValue(value){
  if(value==null)return null;
  if(!valid(value))throw Error('SOS settings are invalid. Review the saved contacts before syncing.');
  if(value.version===undefined&&!value.name&&!value.phones.length)return null;
  return {version:1,name:value.name,phones:[...value.phones]};
 }
 function read(){
  return syncValue(JSON.parse(localStorage.getItem(settingsKey)));
 }
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function compare(local,remote,base,choice){
  // Missing fields belong to older or unconfigured devices. A saved empty list is an edit.
  if(!local||!remote)return {value:local||remote||base};
  if(equal(local,remote)||equal(remote,base))return {value:local};
  if(equal(local,base))return {value:remote};
  if(choice)return {value:choice==='cloud'?remote:local};
  return {conflict:true};
 }
 function initialize(gps){
  const get=id=>document.getElementById(id);
  const open=get('sosOpen'),screen=get('sosScreen'),message=get('sosMessage');
  const name=get('sosName'),phones=get('sosPhones'),saveStatus=get('sosSaveStatus');
  const recipients=get('sosRecipients');
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||
   (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const android=/Android/i.test(navigator.userAgent);
  function getSettings(){
   try{return read()||empty()}catch{return empty()}
  }
  let settings=getSettings(),formBaseline;
  function fillSettings(){
   name.value=settings.name;
   phones.value=settings.phones.join('\n');
   formBaseline=settings;
  }
  fillSettings();
  root.addEventListener('storage',event=>{
   if(event.key!==settingsKey&&event.key!==null)return;
   const pristine=name.value===formBaseline.name&&phones.value===formBaseline.phones.join('\n');
   settings=getSettings();
   if(pristine)fillSettings();
  });
  get('sosSave').onclick=()=>{
   const values=phones.value.split(/\r?\n/).map(value=>value.trim()).filter(Boolean);
   const numbers=values.map(value=>value.replace(/[ ().-]/g,''));
   const next={version:1,name:name.value.trim(),phones:[...new Set(numbers)]};
   if(!valid(next)){
    saveStatus.textContent='Enter one valid phone number per line. Include the country code when needed.';
    return;
   }
   try{
    const latest=getSettings();
    if(!equal(latest,formBaseline)){
     settings=latest;
     fillSettings();
     saveStatus.textContent='SOS settings changed on another device. Review the updated contacts before saving.';
     return;
    }
    localStorage.setItem(settingsKey,JSON.stringify(next));
    settings=next;
    fillSettings();
    saveStatus.textContent='Saved on this device.';
   }catch{saveStatus.textContent='Browser storage is unavailable. The settings were not saved.'}
  };
  let hold=null,sequence=0;
  function cancelHold(){
   hold=null;
   delete open.dataset.holding;
  }
  open.addEventListener('contextmenu',event=>event.preventDefault());
  open.addEventListener('pointerdown',event=>{
   if(!event.isPrimary||event.button!==0)return;
   hold={id:event.pointerId,start:performance.now()};
   open.dataset.holding='';
   open.setPointerCapture(event.pointerId);
  });
  function inside(event){
   const bounds=open.getBoundingClientRect();
   return event.clientX>=bounds.left&&event.clientX<=bounds.right&&
    event.clientY>=bounds.top&&event.clientY<=bounds.bottom;
  }
  open.addEventListener('pointermove',event=>{
   if(hold?.id===event.pointerId&&!inside(event))cancelHold();
  });
  open.addEventListener('pointerup',event=>{
   const ready=hold?.id===event.pointerId&&inside(event)&&performance.now()-hold.start>=holdTime;
   cancelHold();
   if(ready)show(false,true);
  });
  for(const type of ['pointercancel','lostpointercapture','blur'])open.addEventListener(type,cancelHold);
  root.addEventListener('pagehide',cancelHold);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelHold()});
  open.onclick=()=>{if(!screen.open)show(false,false)};
  get('sosTest').onclick=()=>show(true,true);

  function show(test,prepare){
   ++sequence;
   get('sosTitle').textContent=test?'SOS test · no emergency':'Emergency SOS';
   get('sosEmergencyAdvice').hidden=test;
   get('sosConfirm').hidden=prepare;
   get('sosMessagePanel').hidden=!prepare;
   keystoneFieldLayout.openScreen('sosScreen');
   if(prepare)prepareMessage(test);
  }
  get('sosPrepare').onclick=()=>prepareMessage(false);
  screen.addEventListener('close',()=>{++sequence;message.value='';recipients.replaceChildren()});

  function addRecipient(label,numbers){
   const link=document.createElement('a');
   link.className='sosAction';
   link.textContent=label;
   link.href='sms:'+numbers.join(',')+(apple?'':'?body='+encodeURIComponent(message.value));
   recipients.append(link);
  }
  function prepareMessage(test){
   settings=getSettings();
   const request=++sequence;
   get('sosConfirm').hidden=true;
   get('sosMessagePanel').hidden=false;
   get('sosCopyStatus').textContent='';
   function update(fix,pending){
    const heading=test?'TEST ONLY — no assistance needed.':'Emergency: I need assistance.';
    const identity=settings.name?'From: '+settings.name+'.':'Name not configured.';
    const prepared='Prepared: '+new Date().toISOString()+'.';
    const age=fix?Math.max(0,Date.now()-fix.timestamp):null;
    const stale=age!==null&&age>=30000;
    const ageText=stale?Math.floor(age/1000)+' seconds old':null;
    const coords=fix?fix.latitude+','+fix.longitude:null;
    const location=fix?[
     (stale?'Last-known location ('+ageText+')':'GPS location')+': '+coords+'.',
     'Estimated accuracy: '+Math.ceil(fix.accuracy)+' m. Fix time: '+new Date(fix.timestamp).toISOString()+'.',
     'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(coords),
    ].join('\n'):'GPS location unavailable. Add your location manually if known.';
    message.value=[heading,identity,location,prepared].join('\n');
    get('sosLocationStatus').textContent=(fix?(stale?'Last-known GPS · '+ageText+'. ':'GPS fix available. '):
     'No GPS fix available. ')+(pending?'Checking for an updated fix…':'');
    recipients.replaceChildren();
    if(android&&settings.phones.length>1)addRecipient('Open SMS for all contacts',settings.phones);
    if(apple&&settings.phones.length){
     const hint=document.createElement('p');
     hint.textContent='On iPhone or iPad, copy the message, open an individual contact in Messages, then paste it.';
     recipients.append(hint);
    }
    for(const phone of settings.phones)addRecipient('Open SMS to '+phone,[phone]);
    if(!settings.phones.length)recipients.textContent='No emergency contacts saved. Copy the message or use Call 911 in an emergency.';
   }
   update(null,true);
   let best=null;
   gps.emergencyPosition(fix=>{
    if(request!==sequence||!screen.open)return;
    best=fix;
    update(fix,true);
   }).finally(()=>{
    if(request===sequence&&screen.open)update(best,false);
   });
  }
  get('sosCopy').onclick=async()=>{
   const status=get('sosCopyStatus'),request=sequence;
   try{
    await navigator.clipboard.writeText(message.value);
    if(request===sequence)status.textContent='Message copied.';
   }catch{
    if(request!==sequence)return;
    message.focus();
    message.select();
    status.textContent='Use your device’s Copy command to copy the selected text.';
   }
  };
 }
 root.keystoneSOS={initialize,settingsKey,valid,read,syncValue,compare};
})(globalThis);
