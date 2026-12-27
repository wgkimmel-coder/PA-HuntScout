// Mock by default. Opt in to the live check with a private, disposable fixture file.
const {chromium,devices,expect}=require('@playwright/test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const url=new URL(process.env.KEYSTONE_BACKUP_TEST_URL);
assert(['127.0.0.1','localhost','keystonefieldcraft.com'].includes(url.hostname));
const live=process.env.KEYSTONE_SOS_AUTH_FIXTURE?JSON.parse(readFileSync(process.env.KEYSTONE_SOS_AUTH_FIXTURE,'utf8')):null;
if(live)assert(live.length===2&&live.every(item=>/^kf-sos-test-(owner|other)-[0-9a-f]+@example\.invalid$/.test(item.email)));
const key='keystone-sos-settings-v1';
const owner='10000000-0000-4000-8000-000000000001';
const other='10000000-0000-4000-8000-000000000002';
const phones=['2025550100','2025550101'];
const heads=new Map();
const snapshots=[];
const encode=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
async function intercept(route){
 const request=route.request(), target=new URL(request.url());
 if(target.origin===url.origin)return route.continue();
 if(target.hostname!=='fowzbykfviwdfblbzppu.supabase.co')return route.abort();
 const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,PATCH,OPTIONS'};
 const json=(value,status=200)=>route.fulfill({status,headers,json:value});
 if(request.method()==='OPTIONS')return route.fulfill({status:204,headers});
 if(target.pathname==='/auth/v1/token'&&target.searchParams.get('grant_type')==='password'){
  const {email}=request.postDataJSON();
  const id=email.startsWith('other')?other:owner;
  const expires_at=Math.floor(Date.now()/1000)+3600;
  const access_token=encode({alg:'HS256'})+'.'+encode({sub:id,exp:expires_at})+'.fixture';
  return json({access_token,refresh_token:'test-refresh',expires_in:3600,expires_at,token_type:'bearer',
   user:{id,email,aud:'authenticated',role:'authenticated'}});
 }
 const token=request.headers().authorization?.split('.')[1];
 const id=token?JSON.parse(Buffer.from(token,'base64url')).sub:null;
 if(![owner,other].includes(id))return json({message:'Authentication required'},401);
 const row=heads.get(id), account=target.searchParams.get('user_id');
 if(account&&account!=='eq.'+id)return json([]);
 if(target.pathname==='/rest/v1/backup_snapshots'&&request.method()==='POST'){
  const snapshot=request.postDataJSON();
  assert.equal(snapshot.user_id,id);
  snapshots.push(snapshot);
  return route.fulfill({status:201,headers});
 }
 if(target.pathname!=='/rest/v1/sync_heads')return json({message:'Unexpected endpoint'},404);
 if(request.method()==='GET')return json(row?[{revision:row.revision,payload:row.payload,sos_payload:row.sos_payload}]:[]);
 const data=request.postDataJSON();
 if(request.method()==='PATCH'){
  if(!row||target.searchParams.get('revision')!=='eq.'+row.revision)return json([]);
  const next={revision:data.revision,payload:data.payload,sos_payload:data.sos_payload};
  heads.set(id,next);
  return json([{revision:next.revision}]);
 }
 if(data.user_id!==id)return json({message:'Ownership violation'},403);
 if(row)return json({message:'Already exists'},409);
 heads.set(id,{revision:1,payload:data.payload,sos_payload:data.sos_payload});
 return json([{revision:1}],201);
}
async function setup(browser,mobile){
 const context=await browser.newContext({...mobile?devices['Pixel 7']:{viewport:{width:1280,height:900}},serviceWorkers:'block'});
 await context.route('**/*',live?route=>{
  const target=new URL(route.request().url());
  return target.origin===url.origin||target.hostname==='fowzbykfviwdfblbzppu.supabase.co'?route.continue():route.abort();
 }:intercept);
 const page=await context.newPage();
 await page.goto(url.href);
 const map=page.frameLocator('#sharedMap');
 const account=()=>page.evaluate(()=>window.openFieldRecords('settings','account'));
 const settings=async()=>{
  const dialog=map.locator('#mobileSettingsScreen');
  if(!await dialog.isVisible()){
   await page.locator('#nav').getByRole('button',{name:'Map',exact:true}).click();
   if(!await map.locator('#toolsDialog').isVisible())await map.locator(mobile?'#mobileTools':'#toolsOpen').click();
   await map.locator('#settingsOpen').click();
  }
  const sos=map.locator('#sosSettings');
  if(await sos.getAttribute('open')===null)await sos.locator('summary').click();
 };
 const save=async(name,numbers)=>{
  await settings();
  await map.locator('#sosName').fill(name);
  await map.locator('#sosPhones').fill(numbers.join('\n'));
  await map.locator('#sosSave').click();
  await expect(map.locator('#sosSaveStatus')).toHaveText('Saved on this device.');
  await map.locator('#mobileSettingsScreen .screenReturn button').click();
  await expect(map.locator('#mobileSettingsScreen')).toBeHidden();
 };
 const signIn=async(email,password='synthetic password')=>{
  await account();
  await page.locator('#cloudEmail').fill(email);
  await page.locator('#cloudPassword').fill(password);
  await page.locator('#cloudLogin').click();
  await expect(page.locator('#cloudStatus')).toHaveText('Signed in as '+email);
  page.once('dialog',dialog=>dialog.accept());
  await page.locator('#syncEnable').click();
  await expect(page.locator('#syncStatus')).toContainText('Synchronized');
 };
 const sync=async()=>{
  await account();
  await page.locator('#syncNow').click();
 };
 const contacts=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
 return {context,page,map,save,signIn,sync,contacts,settings};
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.KEYSTONE_CHROMIUM});
 try{
  const a=await setup(browser,true),b=await setup(browser,false),c=await setup(browser,false);
  const ownerLogin=live?.[0]||{id:owner,email:'owner@example.invalid'};
  const otherLogin=live?.[1]||{id:other,email:'other@example.invalid'};
  const remote=async(device,identity)=>live?device.page.evaluate(async uid=>{
   const token=JSON.parse(localStorage.getItem('sb-fowzbykfviwdfblbzppu-auth-token')).access_token;
   const source=[...document.querySelectorAll('script[data-after-local-recovery]')].find(script=>script.textContent.includes('createClient(')).textContent;
   const [,host,apiKey]=source.match(/createClient\('([^']+)','([^']+)'\)/);
   const response=await fetch(host+'/rest/v1/sync_heads?select=revision,payload,sos_payload&user_id=eq.'+encodeURIComponent(uid),
    {headers:{apikey:apiKey,Authorization:'Bearer '+token}});
   if(!response.ok)throw Error('Live read failed: '+response.status);
   return (await response.json())[0]||null;
  },identity.id):heads.get(identity.id)||null;
  await a.save('Fixture name',phones);
  await a.signIn(ownerLogin.email,ownerLogin.password);
  await b.signIn(ownerLogin.email,ownerLogin.password);
  await expect.poll(b.contacts).toEqual({version:1,name:'Fixture name',phones});
  await c.signIn(otherLogin.email,otherLogin.password);
  assert.equal(await c.contacts(),null);
  assert.equal((await remote(c,otherLogin)).sos_payload,null);
  if(live)assert.equal(await remote(c,ownerLogin),null);
  assert(!Object.hasOwn((await remote(a,ownerLogin)).payload,'emergencySOS'));

  await b.context.setOffline(true);
  await b.save('Offline edit',[phones[1]]);
  await b.settings();
  await b.map.locator('#sosTest').click();
  await expect(b.map.locator('#sosMessage')).toHaveValue(/TEST ONLY.*\nFrom: Offline edit\./);
  await expect(b.map.locator('#sosRecipients a').first()).toHaveAttribute('href',/^sms:2025550101/);
  await b.map.locator('#sosScreen .screenReturn button').click();
  await b.map.locator('#mobileSettingsScreen .screenReturn button').click();
  await expect(b.map.locator('#mobileSettingsScreen')).toBeHidden();
  assert.deepEqual((await remote(a,ownerLogin)).sos_payload.phones,phones);
  await b.context.setOffline(false);
  await expect.poll(async()=>(await remote(a,ownerLogin)).sos_payload.phones).toEqual([phones[1]]);
  await a.sync();
  await expect.poll(a.contacts).toEqual({version:1,name:'Offline edit',phones:[phones[1]]});

  await a.context.setOffline(true);
  await a.save('Keep local',[phones[0]]);
  await b.save('Remote change',[]);
  await expect.poll(async()=>(await remote(b,ownerLogin)).sos_payload.phones).toEqual([]);
  await a.context.setOffline(false);
  await a.sync();
  await expect(a.page.locator('#syncStatus')).toContainText('SOS settings conflict');
  assert.deepEqual((await a.contacts()).phones,[phones[0]]);
  assert.deepEqual((await remote(a,ownerLogin)).sos_payload.phones,[]);
  a.page.once('dialog',dialog=>dialog.accept());
  await a.page.locator('#syncCloud').click();
  await expect.poll(a.contacts).toEqual({version:1,name:'Remote change',phones:[]});
  await a.page.reload();
  assert.deepEqual((await a.contacts()).phones,[]);
  assert.equal(snapshots.length,0);
  console.log((live?'Live authenticated Supabase. ':'Mock auth and REST. ')+'Two linked devices passed legacy upgrade, offline test mode, edit, deletion, conflict and reload. Separate test account received no contacts.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
