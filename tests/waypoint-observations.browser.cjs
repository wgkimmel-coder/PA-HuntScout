// Run against a staged or public production shell with isolated browser records.
const {chromium,devices,expect}=require('@playwright/test');
const {readFile}=require('node:fs/promises');
const assert=require('node:assert/strict');
const url=new URL(process.env.KEYSTONE_OBSERVATIONS_TEST_URL);
assert(['127.0.0.1','localhost','keystonefieldcraft.com'].includes(url.hostname));
const position={lat:40.565,lon:-76.600,site:'Fixture forest',name:'Fixture waypoint',category:'Scouting'};
async function exercise(browser,mobile){
 const context=await browser.newContext(mobile?devices['Pixel 7']:{viewport:{width:1280,height:900}});
 try{
  const samples=[];
  await context.route('**/*',route=>{
   const request=new URL(route.request().url());
   if(request.origin===url.origin)return route.continue();
   if(request.pathname.endsWith('/HuntStateForest/MapServer/3/query')){
    samples.push(request);
    return route.continue();
   }
   return route.abort();
  });
  const page=await context.newPage();
  await page.addInitScript(point=>{
   if(window===window.top&&!sessionStorage.observationsSeed){
    localStorage.pahuntscout1=JSON.stringify({points:[point],logs:[],properties:[point.site]});
    sessionStorage.observationsSeed='yes';
   }
  },position);
  await page.goto(url.href);
  await expect(page).toHaveTitle('Keystone Fieldcraft 1.3.80');
  const field=page.frameLocator('#sharedMap');
  const frame=await (await field.locator('#topo').elementHandle()).ownerFrame();
  await frame.evaluate(()=>map.setView([40.565,-76.600],13,{animate:false}));
  await field.getByRole('button',{name:'Layers',exact:true}).click();
  const before=Date.now();
  await field.getByLabel('Mature Oak Stands',{exact:true}).check();
  await field.getByRole('button',{name:mobile?'Back to map':'Layers',exact:true}).click();
  await expect.poll(()=>frame.evaluate(()=>{
   const bounds=document.querySelector('#topo').getBoundingClientRect();
   return [...document.querySelectorAll('svg path[fill="#b69b58"]')].filter(path=>{
    const shape=path.getBoundingClientRect();
    return shape.width>0&&shape.height>0&&shape.left<bounds.right&&shape.right>bounds.left&&shape.top<bounds.bottom&&shape.bottom>bounds.top;
   }).length;
  }),{timeout:25000}).toBeGreaterThan(0);
  const latency=Date.now()-before;
  assert(samples.length>0&&samples.every(r=>r.searchParams.get('resultRecordCount')==='350'&&r.searchParams.has('geometry')));
  await frame.evaluate(()=>map.setZoom(10,{animate:false}));
  await expect(field.locator('svg path[fill="#b69b58"]')).toHaveCount(0);
  await field.getByRole('button',{name:'Layers',exact:true}).click();
  await field.getByLabel('Mature Oak Stands',{exact:true}).uncheck();
  await field.getByRole('button',{name:mobile?'Back to map':'Layers',exact:true}).click();
  const nav=page.locator('#nav');
  const history=async count=>{
   await nav.getByRole('button',{name:'Saved',exact:true}).click();
   const group=page.locator('details[data-waypoint-group]').filter({has:page.locator('summary').getByText('Fixture forest (1)',{exact:true})});
   if(!await group.getAttribute('open')&&await group.getAttribute('open')!== '')await group.locator(':scope > summary').click();
   const card=group.locator('article').filter({has:page.getByRole('heading',{name:'Fixture waypoint',exact:true})});
   const details=card.locator('details').filter({hasText:'Observations ('+count+')'});
   await details.locator('summary').click();
   return details;
  };
  const journal=page.locator('#journalEditor');
  await (await history(0)).getByRole('button',{name:'Add observation'}).click();
  await expect(journal.getByLabel('Latitude')).toHaveValue(String(position.lat));
  await expect(journal.getByLabel('Longitude')).toHaveValue(String(position.lon));
  await expect(journal.getByLabel('Observed evidence')).toBeHidden();
  await journal.getByLabel('Type').selectOption('Hunter Activity');
  await expect(journal.getByLabel('Deer observed')).toBeHidden();
  await journal.getByLabel('Observed evidence').selectOption('Occupied stand');
  await journal.getByLabel('Date and time').fill('2026-11-03T07:45');
  await journal.getByLabel('Notes').fill('Observed from a lawful trail');
  await journal.getByRole('button',{name:'Save observation'}).click();
  await (await history(1)).getByRole('button',{name:'Add observation'}).click();
  await journal.getByLabel('Category').selectOption('Food');
  await journal.getByLabel('Type').selectOption('Mast');
  await expect(journal.getByLabel('Observed evidence')).toBeHidden();
  await journal.getByLabel('Acorn abundance').selectOption('None');
  await journal.getByLabel('Tree species (optional)').fill('White oak');
  await journal.getByLabel('Date and time').fill('2026-12-04T14:30');
  await journal.getByRole('button',{name:'Save observation'}).click();
  await expect(await history(2)).toContainText('None · White oak');
  await page.reload();
  await expect(await history(2)).toContainText('Occupied stand');
  const persisted=await page.evaluate(()=>JSON.parse(localStorage.pahuntscout1));
  assert.equal(persisted.points.length,1);
  assert.equal(persisted.logs.length,2);
  assert.equal(persisted.logs[0].waypointObservationId,persisted.points[0].waypointObservationId);
  assert.equal(persisted.logs[1].waypointObservationId,persisted.points[0].waypointObservationId);
  await context.setOffline(true);
  await nav.getByRole('button',{name:'Journal',exact:true}).click();
  const mast=page.locator('article').filter({has:page.getByRole('heading',{name:'Mast',exact:true})});
  await mast.getByRole('button',{name:'Edit Entry'}).click();
  await journal.getByLabel('Acorn abundance').selectOption('Heavy');
  await journal.getByRole('button',{name:'Save observation'}).click();
  await expect(await history(2)).toContainText('Heavy · White oak');
  await context.setOffline(false);
  await nav.getByRole('button',{name:'Map',exact:true}).click();
  await field.locator(mobile?'#mobileTools':'#toolsOpen').click();
  await field.locator('#settingsOpen').click();
  await field.getByText('Backup & Restore',{exact:true}).click();
  await field.locator('#backupSettingsOpen').click();
  const backup=page.waitForEvent('download');
  await page.locator('#backup').click();
  const exported=JSON.parse(await readFile(await (await backup).path(),'utf8'));
  assert.equal(exported.logs[1].mastAbundance,'Heavy');
  assert.equal(exported.logs[1].waypointObservationId,exported.points[0].waypointObservationId);
  console.log((mobile?'Mobile':'Desktop')+' live polygons in '+latency+' ms. Linked dates, evidence, mast editing, reload, offline and JSON export passed.');
 }finally{await context.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.KEYSTONE_CHROMIUM});
 try{await exercise(browser,true);await exercise(browser,false)}finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
