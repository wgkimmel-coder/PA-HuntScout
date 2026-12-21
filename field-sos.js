(function(root){
 const settingsKey='keystone-sos-settings-v1';
 const holdTime=3000;
 function initialize(gps){
  const get=id=>document.getElementById(id);
  const open=get('sosOpen'),screen=get('sosScreen'),message=get('sosMessage');
  const name=get('sosName'),phones=get('sosPhones'),saveStatus=get('sosSaveStatus');
  const recipients=get('sosRecipients');
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||
   (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const android=/Android/i.test(navigator.userAgent);
  let settings={name:'',phones:[]};
  try{
   const stored=JSON.parse(localStorage.getItem(settingsKey));
   if(typeof stored?.name==='string'&&Array.isArray(stored.phones))settings=stored;
  }catch{}
  name.value=settings.name;
  phones.value=settings.phones.join('\n');
  get('sosSave').onclick=()=>{
   const values=phones.value.split(/\r?\n/).map(value=>value.trim()).filter(Boolean);
   const numbers=values.map(value=>value.replace(/[ ().-]/g,''));
   if(numbers.some(number=>!/^\+?[0-9]{7,15}$/.test(number))){
    saveStatus.textContent='Enter one valid phone number per line. Include the country code when needed.';
    return;
   }
   const next={name:name.value.trim(),phones:[...new Set(numbers)]};
   try{
    localStorage.setItem(settingsKey,JSON.stringify(next));
    settings=next;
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
 root.keystoneSOS={initialize};
})(globalThis);
