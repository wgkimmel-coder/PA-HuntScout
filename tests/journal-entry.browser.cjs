// Run against a loopback production build with KEYSTONE_JOURNAL_TEST_URL.
const {chromium,devices,expect}=require('@playwright/test');
const assert=require('node:assert/strict');
const url=new URL(process.env.KEYSTONE_JOURNAL_TEST_URL);
assert(['127.0.0.1','localhost'].includes(url.hostname));
const storedKey='pahuntscout1';
const original={tab:'Deer',site:'Legacy property',kind:'Deer sighting',date:'2026-12-15T10:15',
 count:'1',lat:'',lon:'',notes:'Legacy notes',windDirection:'NW',futureField:{preserve:true}};

async function run(browser,mobile){
 const context=await browser.newContext(mobile?devices['Pixel 7']:{viewport:{width:1440,height:900}});
 try{
  await context.route('**/*',route=>new URL(route.request().url()).origin===url.origin?route.continue():route.abort());
  const page=await context.newPage();
  await page.addInitScript(({key,record})=>{
   if(window===window.top&&!sessionStorage.journalFixture){
    sessionStorage.journalFixture='1';
    localStorage.setItem(key,JSON.stringify({points:[],logs:[record],properties:['Legacy property']}));
   }
  },{key:storedKey,record:original});
  await page.goto(url.href);
  const main=page.locator('main');
  const editor=main.locator('#journalEditor');
  const journal=()=>page.locator('#nav').getByRole('button',{name:'Journal',exact:true}).click();
  const records=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)).logs,storedKey);
  await journal();
  await main.getByRole('button',{name:'Add Entry'}).click();
  await editor.getByLabel('Property').fill('Synthetic ridge');
  await editor.getByLabel('Count').fill('2');
  await editor.getByLabel('Latitude').fill('40.6');
  await editor.getByLabel('Longitude').fill('-76.4');
  await editor.getByLabel('Notes').fill('New sighting');
  await main.getByRole('button',{name:'Save observation'}).click();
  await expect(main.getByText('New sighting')).toBeVisible();
  await main.getByRole('button',{name:'Observation Patterns'}).click();
  await expect(main.getByText(/2 deer sighting records/)).toBeVisible();
  await main.getByRole('button',{name:'Close',exact:true}).click();
  await page.reload();
  await journal();
  const oldCard=main.locator('article').filter({hasText:'Legacy notes'});
  await oldCard.getByRole('button',{name:'Edit Entry'}).click();
  await expect(editor.getByLabel('Date and time')).toHaveValue(original.date);
  await editor.getByLabel('Notes').fill('Edited legacy notes');
  await main.getByRole('button',{name:'Save observation'}).click();
  assert.deepEqual((await records())[0],{...original,notes:'Edited legacy notes'});
  await page.reload();
  await journal();
  await expect(main.getByText('Edited legacy notes')).toBeVisible();
  page.once('dialog',dialog=>dialog.accept());
  await main.locator('article').filter({hasText:'New sighting'}).getByRole('button',{name:'Delete entry'}).click();
  await page.reload();
  await journal();
  await expect(main.getByText('New sighting')).toHaveCount(0);
  assert.equal((await records()).length,1);
  console.log((mobile?'Mobile':'Desktop')+' Journal creation, edit, reload, patterns and deletion passed');
 }finally{await context.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.KEYSTONE_CHROMIUM});
 try{await run(browser,true);await run(browser,false)}
 finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
