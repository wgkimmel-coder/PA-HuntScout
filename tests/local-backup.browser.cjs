// Run against a production build served at KEYSTONE_BACKUP_TEST_URL on loopback.
const { chromium, devices, expect }=require('@playwright/test');
const { readFile }=require('node:fs/promises');
const assert=require('node:assert/strict');
const {crc32}=require('node:zlib');

const url=new URL(process.env.KEYSTONE_BACKUP_TEST_URL);
assert(['127.0.0.1','localhost'].includes(url.hostname),'Use an isolated loopback production build.');
const shortcuts=[
 ['.wildlife-habitat-settings select','1','0'],
 ['.wildlife-habitat-settings input[type=range]','25','40'],
 ['.historicalSettings select','2004',null],
 ['.historicalSettings input[type=range]','25','65'],
 ['.slopeAspectSettings:has-text("Slope Aspect opacity") input','25','55'],
 ['.slopeAspectSettings:has-text("Remoteness opacity") input','25','55'],
 ['.slopeAspectSettings:has-text("Timber Harvest opacity") input','25','55'],
];

async function check(browser,mobile){
 const context=await browser.newContext(mobile?devices['Pixel 7']:{viewport:{width:1440,height:900}});
 try{
  await context.route('**/*',route=>new URL(route.request().url()).origin===url.origin?route.continue():route.abort());
  const page=await context.newPage();
  page.on('pageerror',error=>console.error(error));
  await page.goto(url.href);
  const map=page.frameLocator('#sharedMap');
  const openSettings=async()=>{
   await map.locator(mobile?'#mobileTools':'#toolsOpen').click();
   await map.locator('#settingsOpen').click();
  };
  await openSettings();
  const initial=[];
  for(const [selector,value] of shortcuts){
   const field=map.locator(selector);
   initial.push(await field.inputValue());
   await field.evaluate((input,next)=>{
    input.value=next;
    input.dispatchEvent(new Event(input.type==='range'?'input':'change'));
   },value);
  }
  await map.locator('#settingsSave').click();
  await page.reload();
  await openSettings();
  for(const [selector,value] of shortcuts)await expect(map.locator(selector)).toHaveValue(value);
  await map.getByText('About & Maintenance',{exact:true}).click();
  await map.locator('#settingsRestore').click();
  for(const [index,[selector,,fallback]] of shortcuts.entries())await expect(map.locator(selector)).toHaveValue(fallback||initial[index]);
  await map.locator('.wildlife-habitat-settings select').evaluate(input=>{input.value='2'});
  await map.locator('#settingsSave').click();

  const frame=await page.locator('#sharedMap').elementHandle();
  await (await frame.contentFrame()).evaluate(async()=>{
   const prefix=location.pathname.replace(/[^/]+$/,'');
   localStorage.setItem('pahuntscout1',JSON.stringify({points:[{name:'Backup waypoint',lat:40.6,lon:-76.4,waypointObservationId:'test-link'}],logs:[{notes:'Original journal',kind:'Mast',mastAbundance:'Moderate',mastSpecies:'White oak',waypointObservationId:'test-link'}],properties:['Original property'],layerFavorites:['Forest Stand Age']}));
   const track={id:'existing-track',name:'Backup trail',visible:true,segments:[[[40.6,-76.4],[40.61,-76.4]]],distance:1110,duration:84000};
   localStorage.setItem('keystone-recorded-tracks-v1:'+prefix,JSON.stringify({draft:null,tracks:[track]}));
   const feature={type:'Feature',geometry:{type:'Point',coordinates:[-76.4,40.6]},properties:{name:'Imported location',description:'Original description'}};
   localStorage.setItem('keystone-kml-layers-v1:'+prefix,JSON.stringify([{id:'existing-layer',name:'Backup layer',visible:false,features:[feature]}]));
   localStorage.setItem('keystone-sos-settings-v1',JSON.stringify({name:'Emergency contact fixture',phones:['2025550100','2025550101']}));
   // Store a short valid PCM WAV through the pre-existing IndexedDB schema.
   const wav=new DataView(new ArrayBuffer(1644));
   for(const [offset,text] of [[0,'RIFF'],[8,'WAVE'],[12,'fmt '],[36,'data']]){
    for(const [index,char] of [...text].entries())wav.setUint8(offset+index,char.charCodeAt(0));
   }
   for(const [offset,value] of [[4,1636],[16,16],[24,8000],[28,16000],[40,1600]])wav.setUint32(offset,value,true);
   for(const [offset,value] of [[20,1],[22,1],[32,2],[34,16]])wav.setUint16(offset,value,true);
   for(let i=0;i<800;i++)wav.setInt16(44+i*2,Math.sin(i*Math.PI/10)*3000,true);
   await new Promise((resolve,reject)=>{
    const request=indexedDB.open('keystone-wildlife-calls',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('recordings',{keyPath:'id'});
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{
     const db=request.result,tx=db.transaction('recordings','readwrite');
     tx.objectStore('recordings').put({id:'legacy-recording',category:'Whitetail Deer',name:'Backup tone',audio:new Blob([wav],{type:'audio/wav'}),credit:'Fixture credit'});
     tx.oncomplete=()=>{db.close();resolve()};
     tx.onabort=()=>reject(tx.error);
    };
   });
  });
  await map.getByText('Backup & Restore',{exact:true}).click();
  await map.locator('#backupSettingsOpen').click();
  const downloadEvent=page.waitForEvent('download');
  await page.locator('#backupComplete').click();
  const download=await downloadEvent;
  const bytes=await readFile(await download.path());
  assert(bytes.includes('Emergency contact fixture'));
  const manifestEnd=12+bytes.readUInt32BE(4);
  const legacyManifest=JSON.parse(bytes.subarray(12,manifestEnd));
  delete legacyManifest.local.sos;
  const legacyJSON=Buffer.from(JSON.stringify(legacyManifest));
  const legacyHeader=Buffer.from(bytes.subarray(0,12));
  legacyHeader.writeUInt32BE(legacyJSON.length,4);
  legacyHeader.writeUInt32BE(crc32(legacyJSON),8);
  const legacyBackup={name:'legacy.kfb',mimeType:'application/octet-stream',
   buffer:Buffer.concat([legacyHeader,legacyJSON,bytes.subarray(manifestEnd)])};
  const backup={name:'test.kfb',mimeType:'application/octet-stream',buffer:bytes};
  const restored=page.locator('#restoreComplete');
  await page.evaluate(async()=>{
   localStorage.setItem('pahuntscout1','{"points":[],"logs":[]}');
   await new Promise((resolve,reject)=>{
    const request=indexedDB.open('keystone-wildlife-calls',1);
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{
     const db=request.result,tx=db.transaction('recordings','readwrite'),store=tx.objectStore('recordings');
     const read=store.get('legacy-recording');
     read.onsuccess=()=>store.put({...read.result,name:'Keep after failure'});
     tx.oncomplete=()=>{db.close();resolve()};
     tx.onabort=()=>reject(tx.error);
    };
   });
  });
  page.once('dialog',dialog=>dialog.dismiss());
  await restored.setInputFiles(backup);
  await expect(page.locator('#completeBackupStatus')).toHaveText('Restore cancelled.');
  const corrupt=Buffer.from(bytes);
  corrupt[corrupt.length-1]^=1;
  await restored.setInputFiles({...backup,buffer:corrupt});
  await expect(page.locator('#completeBackupStatus')).toHaveText('A recording in the backup is damaged.');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.pahuntscout1).points.length),0);
  await page.evaluate(()=>{
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(key,value){
    if(key==='pahuntscout1'&&value.includes('Backup waypoint'))throw new DOMException('Test quota failure','QuotaExceededError');
    return set.call(this,key,value);
   };
  });
  page.once('dialog',dialog=>dialog.accept());
  await restored.setInputFiles(backup);
  await expect(page.locator('#completeBackupStatus')).toHaveText('Test quota failure');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.pahuntscout1).points.length),0);
  assert.equal(await page.evaluate(()=>new Promise((resolve,reject)=>{
   const request=indexedDB.open('keystone-wildlife-calls',1);
   request.onerror=()=>reject(request.error);
   request.onsuccess=()=>{
    const db=request.result,read=db.transaction('recordings').objectStore('recordings').get('legacy-recording');
    read.onsuccess=()=>{db.close();resolve(read.result.name)};
    read.onerror=()=>reject(read.error);
   };
  })),'Keep after failure');
  await page.reload();
  await openSettings();
  await map.getByText('About & Maintenance',{exact:true}).click();
  await map.locator('#settingsRestore').click();
  await page.evaluate(async()=>{
   localStorage.removeItem('keystone-recorded-tracks-v1:/field/');
   localStorage.removeItem('keystone-kml-layers-v1:/field/');
   localStorage.setItem('keystone-sos-settings-v1',JSON.stringify({name:'Keep current',phones:[]}));
   await new Promise((resolve,reject)=>{
    const request=indexedDB.open('keystone-wildlife-calls',1);
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{
     const db=request.result,tx=db.transaction('recordings','readwrite');
     tx.objectStore('recordings').clear();
     tx.oncomplete=()=>{db.close();resolve()};
    };
   });
  });
  await map.getByText('Backup & Restore',{exact:true}).click();
  await map.locator('#backupSettingsOpen').click();
  page.once('dialog',dialog=>dialog.accept());
  const reload=page.waitForEvent('load');
  await restored.setInputFiles(backup);
  await reload;
  await openSettings();
  await expect(map.locator('.wildlife-habitat-settings select')).toHaveValue('2');
  const local=await page.evaluate(()=>[
   JSON.parse(localStorage.pahuntscout1).points[0].name,
   JSON.parse(localStorage.getItem('keystone-recorded-tracks-v1:/field/')).tracks[0].name,
   JSON.parse(localStorage.getItem('keystone-kml-layers-v1:/field/'))[0].features[0].properties.name,
   JSON.parse(localStorage.getItem('keystone-sos-settings-v1')).name,
  ]);
  assert.deepEqual(local,['Backup waypoint','Backup trail','Imported location','Emergency contact fixture']);
  const restoredRecords=await page.evaluate(()=>JSON.parse(localStorage.pahuntscout1));
  assert.deepEqual(restoredRecords.layerFavorites,['Forest Stand Age']);
  assert.equal(restoredRecords.logs[0].waypointObservationId,restoredRecords.points[0].waypointObservationId);
  assert.equal(restoredRecords.logs[0].mastAbundance,'Moderate');
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('keystone-sos-settings-v1')).phones),
   ['2025550100','2025550101']);
  await map.getByText('Backup & Restore',{exact:true}).click();
  await map.locator('#backupSettingsOpen').click();
  const legacyReload=page.waitForEvent('load');
  page.once('dialog',async dialog=>{
   assert(dialog.message().includes('Existing SOS settings will be kept'));
   await dialog.accept();
  });
  await restored.setInputFiles(legacyBackup);
  await legacyReload;
  await openSettings();
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('keystone-sos-settings-v1')).phones),
   ['2025550100','2025550101']);
  await map.locator('#mobileSettingsScreen .screenReturn button').click();
  const mapFrame=await (await page.locator('#sharedMap').elementHandle()).contentFrame();
  await mapFrame.evaluate(()=>{
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    return play.call(this).then(()=>{window.backupAudioDuration=this.duration});
   };
   const dialog=document.createElement('dialog');
   dialog.id='restored-audio-test';
   dialog.append(keystoneWildlifeCalls.page('Whitetail Deer','Fixture test'));
   document.body.append(dialog);
   dialog.showModal();
  });
  await expect(map.locator('#restored-audio-test')).toContainText('Fixture credit');
  await context.setOffline(true);
  await map.locator('#restored-audio-test').getByRole('button',{name:'Play',exact:true}).click();
  await expect.poll(()=>mapFrame.evaluate(()=>window.backupAudioDuration)).toBe(0.1);
  await context.setOffline(false);
  await page.evaluate(async()=>{
   // Simulate an interruption after records were written but before audio committed.
   const fields={
    records:'pahuntscout1',settings:'keystone-field-settings:/field/',
    openingView:'keystone-last-map-center:/field/',orientation:'keystone-map-orientation:/field/',
    tracks:'keystone-recorded-tracks-v1:/field/',layers:'keystone-kml-layers-v1:/field/',
   };
   const before=Object.fromEntries(Object.entries(fields).map(([name,key])=>[name,localStorage.getItem(key)]));
   const local={...before,records:before.records.replace('Backup waypoint','Recovered waypoint'),layers:null};
   const open=(name,store)=>new Promise((resolve,reject)=>{
    const request=indexedDB.open(name,1);
    request.onerror=()=>reject(request.error);
    request.onupgradeneeded=()=>request.result.createObjectStore(store);
    request.onsuccess=()=>resolve(request.result);
   });
   const audio=await open('keystone-wildlife-calls','recordings');
   const recordings=await new Promise((resolve,reject)=>{
    const request=audio.transaction('recordings').objectStore('recordings').getAll();
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
   });
   audio.close();
   const journal=await open('keystone-local-restore','restore');
   await new Promise((resolve,reject)=>{
    const tx=journal.transaction('restore','readwrite');
    tx.objectStore('restore').put({before,local,recordings},'pending');
    tx.oncomplete=resolve;
    tx.onabort=()=>reject(tx.error);
   });
   journal.close();
   localStorage.setItem('keystone-local-restore-pending-v1','1');
   localStorage.setItem(fields.records,local.records);
  });
  await page.reload();
  await expect(page.locator('#sharedMap')).toBeVisible();
  assert.deepEqual(await page.evaluate(()=>[
   JSON.parse(localStorage.pahuntscout1).points[0].name,
   localStorage.getItem('keystone-kml-layers-v1:/field/'),
   localStorage.getItem('keystone-local-restore-pending-v1'),
  ]),['Recovered waypoint',null,null]);
  console.log((mobile?'Mobile':'Desktop')+' settings persistence, backup, failed restore, replacement, offline audio and interrupted restore passed');
 }finally{await context.close()}
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.KEYSTONE_CHROMIUM});
 try{await check(browser,true);await check(browser,false)}
 finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
