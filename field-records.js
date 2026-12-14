(function(root){
 const format='keystone-synthetic-records';
 const fixtureLimit=3;
 const observationTypes=['Deer sighting','Tracks','Bed','Rub','Scrape','Active trail','Feeding evidence','Hunter activity','Trail camera observation'];
 const confidenceLevels=['Low','Medium','High'];
 const settingsFixtures={
  walk:{name:'Walk',orientation:'north',radius:'457.2',zoom:15},
  scout:{name:'Scout',orientation:'heading',radius:'914.4',zoom:14},
 };
 const emptyRecords=()=>({properties:[],points:[],logs:[],observations:[],settings:null});
 function observation(type,confidence){
  const i=observationTypes.indexOf(type);
  if(i<0||!confidenceLevels.includes(confidence))throw Error('Choose a synthetic observation and confidence.');
  return {type,confidence,timestamp:'2026-10-01T12:00:00Z',lat:40+(i+1)/100,lon:-77-(i+1)/100};
 }
 const property=n=>'Synthetic property '+n;
 const waypoint=n=>({site:property(n),name:'Synthetic waypoint '+n,category:'Scouting',lat:40+n/100,lon:-77-n/100});
 const entry=n=>({tab:'Hunting',site:property(n),kind:'Synthetic observation',date:'2026-01-0'+n+'T12:00',
  count:'1',lat:'',lon:'',notes:'Integration test fixture '+n});
 const fields={properties:property,points:waypoint,logs:entry};
 const numbers=Array.from({length:fixtureLimit},(_,i)=>i+1);

 function matchesFixture(value,fixture){
  if(typeof fixture==='string')return value===fixture;
  if(!value||typeof value!=='object'||Array.isArray(value))return false;
  const keys=Object.keys(fixture);
  return Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key)&&value[key]===fixture[key]);
 }
 function fixtureNumber(record,key){
  return numbers.find(n=>matchesFixture(record,fields[key](n)));
 }
 function validateBackup(value,account){
  if(value?.format!==format||value.version!==1)throw Error('Choose a Keystone synthetic backup.');
  if((value.account??'a')!==account)throw Error('Backup belongs to another test account.');
  const records=emptyRecords();
  for(const key of Object.keys(fields)){
   const data=value.records?.[key];
   if(!Array.isArray(data)||data.length>fixtureLimit)throw Error('Backup has an invalid fixture collection.');
   const ids=data.map(item=>fixtureNumber(item,key));
   if(ids.some(id=>!id)||new Set(ids).size!==ids.length)throw Error('Backup contains unknown or duplicate test records.');
   records[key]=ids.map(fields[key]);
  }
  const observations=value.records?.observations??[];
  if(!Array.isArray(observations)||observations.length>observationTypes.length||
   new Set(observations.map(item=>item?.type)).size!==observations.length)
   throw Error('Backup has invalid or duplicate synthetic observations.');
  records.observations=observations.map(item=>{
   const fixture=observation(item?.type,item?.confidence);
   if(!matchesFixture(item,fixture))throw Error('Backup contains an unknown or modified synthetic observation.');
   return fixture;
  });
  if(value.records?.settings!=null){
   const settings=Object.values(settingsFixtures).find(preset=>matchesFixture(value.records.settings,preset));
   if(!settings)throw Error('Backup contains an unknown synthetic settings preset.');
   records.settings=structuredClone(settings);
  }
  if([...records.points,...records.logs].some(row=>!records.properties.includes(row.site)))
   throw Error('Backup contains a waypoint or journal entry without its property.');
  return records;
 }

 function open(scope){
  return new Promise((resolve,reject)=>{
   const request=indexedDB.open('keystone-preview-test-records:'+scope,1);
   request.onupgradeneeded=()=>request.result.createObjectStore('state');
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>reject(request.error);
  });
 }
 function transaction(db,account,action){
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('state',action?'readwrite':'readonly');
   const store=tx.objectStore('state');
   const key=account==='a'?'fixtures':'fixtures-b';
   const request=store.get(key);
   let state,failure;
   request.onsuccess=()=>{
    state=request.result||{local:emptyRecords(),replica:emptyRecords(),localEdited:false,replicaEdited:false};
    state.local.observations??=[];
    state.replica.observations??=[];
    state.local.settings??=null;
    state.replica.settings??=null;
    state.revision??=0;
    if(!action)return;
    try{
     action(state);
     state.revision++;
     store.put(state,key);
    }catch(error){
     failure=error;
     tx.abort();
    }
   };
   tx.oncomplete=()=>resolve(state);
   tx.onabort=()=>reject(failure||tx.error||Error('Test storage transaction interrupted.'));
  });
 }

 function append(records,key){
  const existing=records[key].map(row=>fixtureNumber(row,key));
  const candidates=key==='properties'?numbers:records.properties.map(row=>fixtureNumber(row,'properties'));
  const available=candidates.find(n=>!existing.includes(n));
  if(!available)throw Error(key==='properties'?'All synthetic properties are already present.':'Add a synthetic property with room for this record first.');
  records[key].push(fields[key](available));
 }

 function initialize(){
  if(!document.documentElement.hasAttribute('data-isolated-preview')||!root.indexedDB)return;
  const get=id=>document.getElementById(id);
  const dialog=get('testRecords'), status=get('testRecordStatus'), list=get('testRecordList');
  const openButton=get('testRecordsOpen'),account=get('testAccount');
  let selection=0,restoreSequence=0;
  const scope=new URL('./',location.href).pathname;
  const observationType=get('testObservationType'),confidence=get('testObservationConfidence');
  observationTypes.forEach(label=>observationType.add(new Option(label,label)));
  confidenceLevels.forEach(label=>confidence.add(new Option(label,label)));
  confidence.value='Medium';
  let database;
  const storage=()=>database??=open(scope).catch(error=>{database=null;throw error});
  function render(state){
   list.replaceChildren();
   const roles=[['properties','Properties'],['points','Waypoints'],['logs','Journal entries'],['observations','Observations']];
   for(const [key,name] of roles){
    const item=document.createElement('li');
    item.textContent=name+' · '+state.local[key].length+' local, '+state.replica[key].length+' replica';
    list.append(item);
   }
   get('testSettingsSummary').textContent='Local preset: '+(state.local.settings?.name||'none')+
    ' · Replica preset: '+(state.replica.settings?.name||'none');
   const observations=get('testObservations');
   observations.replaceChildren();
   for(const row of state.local.observations){
    const item=document.createElement('li');
    item.textContent=row.type+' · '+row.confidence.toLowerCase()+' confidence · '+row.timestamp+' · '+row.lat.toFixed(3)+', '+row.lon.toFixed(3);
    observations.append(item);
   }
  }
  async function perform(action,success,selectedAccount=account.value){
   if(action)restoreSequence++;
   const revision=selection;
   try{
    const state=await transaction(await storage(),selectedAccount,action);
    if(revision!==selection)return;
    render(state);
    status.textContent=success;
   }catch(error){
    if(revision===selection)status.textContent=error?.message||'Test storage unavailable.';
   }
  }
  account.onchange=()=>{
   selection++;
   list.replaceChildren();
   get('testObservations').replaceChildren();
   get('testSettingsSummary').textContent='';
   status.textContent='Loading synthetic fixtures…';
   perform(null,'Synthetic fixtures ready.');
  };
  openButton.hidden=false;
  openButton.onclick=()=>{
   keystoneFieldLayout.openScreen(dialog.id);
   perform(null,'Synthetic fixtures ready.');
  };
  dialog.querySelectorAll('[data-record]').forEach(button=>{
   button.onclick=()=>perform(state=>{
    append(state.local,button.dataset.record);
    state.localEdited=true;
   },'Synthetic record saved.');
  });
  get('testObservationSave').onclick=()=>{
   const row=observation(observationType.value,confidence.value);
   perform(state=>{
   const previous=state.local.observations.findIndex(item=>item.type===row.type);
   if(previous<0)state.local.observations.push(row);
   else state.local.observations[previous]=row;
   state.localEdited=true;
   },'Synthetic observation saved.');
  };
  get('testSettingsSave').onclick=()=>{
   const preset=settingsFixtures[get('testSettingsPreset').value];
   perform(state=>{
    state.local.settings=structuredClone(preset);
    state.localEdited=true;
   },'Synthetic settings saved.');
  };
  get('testReplicaEdit').onclick=()=>perform(state=>{
   append(state.replica,'properties');
   state.replicaEdited=true;
  },'Synthetic replica edited.');
  get('testRecordsSync').onclick=()=>perform(state=>{
   if(state.localEdited&&state.replicaEdited)throw Error('Conflict detected. Both synthetic copies were preserved.');
   if(state.replicaEdited)state.local=structuredClone(state.replica);
   else if(state.localEdited)state.replica=structuredClone(state.local);
   state.localEdited=state.replicaEdited=false;
  },'Synthetic copies synchronized.');
  get('testResolve').onclick=()=>perform(state=>{
   if(!state.localEdited||!state.replicaEdited)throw Error('Use Sync test copies when there is no conflict.');
   state.replicaRollback=structuredClone(state.replica);
   state.replica=structuredClone(state.local);
   state.localEdited=state.replicaEdited=false;
  },'Local fixtures copied to the test replica. Its prior snapshot was kept.');
  get('testReplicaRollback').onclick=()=>perform(state=>{
   if(!state.replicaRollback)throw Error('No test replica rollback snapshot is available.');
   if(state.replicaEdited)throw Error('Complete replica synchronization before rolling it back.');
   state.replica=state.replicaRollback;
   state.replica.observations??=[];
   state.replicaRollback=null;
   state.replicaEdited=true;
  },'Previous test replica restored.');
  get('testBackup').onclick=async()=>{
   const selectedAccount=account.value,revision=selection;
   try{
    const state=await transaction(await storage(),selectedAccount);
    if(revision!==selection)return;
    const backup={format,version:1,account:selectedAccount,records:state.local};
    const url=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}));
    const link=document.createElement('a');
    link.download='keystone-synthetic-backup.json';
    link.href=url;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    status.textContent='Synthetic backup created.';
   }catch(error){if(revision===selection)status.textContent=error.message}
  };
  get('testRestore').onchange=async event=>{
   const input=event.currentTarget,file=input.files[0];
   const selectedAccount=account.value,revision=selection;
   if(!file)return;
   const request=++restoreSequence;
   input.value='';
   try{
    if(file.size>65536)throw Error('Synthetic backup exceeds the file-size limit.');
    const database=await storage();
    const before=await transaction(database,selectedAccount);
    if(revision!==selection||request!==restoreSequence)return;
    const json=await file.text();
    if(revision!==selection||request!==restoreSequence)return;
    const restored=validateBackup(JSON.parse(json),selectedAccount);
    await perform(state=>{
     if(state.revision!==before.revision)throw Error('Test records changed while reading the backup. Choose the file again to restore.');
     state.local=restored;
     state.localEdited=true;
    },'Synthetic backup restored to the local copy.',selectedAccount);
   }catch(error){if(revision===selection&&request===restoreSequence)status.textContent=error.message}
  };
 }
 root.keystoneTestRecords={initialize};
})(globalThis);
