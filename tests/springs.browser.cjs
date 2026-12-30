const {chromium,devices,expect}=require('@playwright/test');
const assert=require('node:assert/strict');
const data=require('../outdoor-springs.json');
const site=new URL(process.env.KEYSTONE_SPRINGS_URL);
const name='Springs & Seeps';
const references=[
 [data.find(p=>p.records.some(r=>r.agency==='state'&&r.id==='1721')),'PA DCNR PaGWIS'],
 [data.find(p=>p.records.some(r=>r.agency==='nhd'&&r.id==='125294002')),'USGS National Hydrography Dataset'],
];
assert(references.every(([point])=>point));
assert.equal(new Set(data.map(p=>[p.lat,p.lon].join(','))).size,data.length);
assert.equal(data.flatMap(p=>p.records).length,2673);
assert.equal(data.filter(p=>new Set(p.records.map(r=>r.agency)).size>1).length,25);

async function verify(browser,mobile){
 const context=await browser.newContext({
  ...(mobile?devices['Pixel 7']:{viewport:{width:1280,height:900}}),serviceWorkers:'block',
 });
 try{
  let inventoryRequests=0;
  await context.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.pathname.endsWith('outdoor-springs.json'))inventoryRequests++;
   return url.origin===site.origin?route.continue():route.abort();
  });
  const page=await context.newPage();
  await page.goto(site.href,{waitUntil:'domcontentloaded'});
  await expect(page).toHaveTitle('Keystone Fieldcraft 1.3.87');
  const field=page.frameLocator('#sharedMap');
  const frame=await (await field.locator('#topo').elementHandle()).ownerFrame();
  const layers=field.getByRole('button',{name:'Layers',exact:true});
  const back=mobile?field.getByRole('button',{name:'Back to map',exact:true}):layers;
  const input=field.getByLabel(name,{exact:true});
  const center=point=>frame.evaluate(([lat,lon])=>map.setView([lat,lon],18,{animate:false}),[point.lat,point.lon]);
  await center(references[0][0]);
  await layers.click();
  await expect(input).not.toBeChecked();
  assert.equal(inventoryRequests,0);
  await input.check();
  await back.click();
  async function open(point){
   await center(point);
   await expect.poll(()=>frame.evaluate(([name,lat,lon])=>{
    const marker=overlayChoices[name].getLayers().find(m=>m.getLatLng().lat===lat&&m.getLatLng().lng===lon);
    if(!marker?.getElement())return false;
    marker.getElement().dataset.springTest='selected';
    return true;
   },[name,point.lat,point.lon])).toBe(true);
   const marker=field.locator('[data-spring-test="selected"]');
   await expect(marker).toContainText('💧');
   await marker.click();
  }
  for(const [point,source] of references){
   await open(point);
   await expect(field.getByText('Mapped coordinates: '+point.lat.toFixed(5)+', '+point.lon.toFixed(5),{exact:true})).toBeVisible();
   await expect(field.getByRole('link',{name:'Source: '+source,exact:true})).toBeVisible();
   await expect(field.getByText('Never assume untreated water is safe to drink.',{exact:false})).toBeVisible();
   if(source.includes('DCNR')){
    await field.getByRole('button',{name:'Mark waypoint',exact:true}).click();
    const dialog=field.getByRole('dialog',{name:'Mark a location'});
    await expect(dialog).toContainText('Selected point: '+point.lat.toFixed(5)+', '+point.lon.toFixed(5));
    await dialog.locator('#mobileMarkName').fill('Spring integration test');
    await dialog.getByRole('button',{name:'Mark selected location'}).click();
    await expect(field.locator('.leaflet-popup')).toContainText('Spring integration test');
    await frame.evaluate(()=>map.closePopup());
   }else{
    await field.getByRole('button',{name:'Navigate here',exact:true}).click();
    await expect.poll(()=>frame.evaluate(()=>guideTarget&&[guideTarget.lat,guideTarget.lng])).toEqual([point.lat,point.lon]);
    await field.locator('#guideStop').click();
   }
  }
  await layers.click();
  await input.uncheck();
  await back.click();
  await expect(field.locator('[data-spring-test="selected"]')).toHaveCount(0);
  assert.equal(inventoryRequests,1);
  console.log((mobile?'Android profile':'Desktop')+' verified both official records, waypoint creation and navigation.');
 }finally{await context.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.KEYSTONE_CHROMIUM});
 try{await verify(browser,true);await verify(browser,false)}finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
