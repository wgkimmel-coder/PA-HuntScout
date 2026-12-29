const {chromium,devices,expect}=require('@playwright/test');
const assert=require('node:assert/strict');
const site=new URL(process.env.KEYSTONE_HABITAT_TEST_URL);
assert(['127.0.0.1','localhost','keystonefieldcraft.com'].includes(site.hostname));
const vectorCases=[
 ['PGC Food Plots & Managed Openings',[40.6314,-76.3739],15,'.pgc-managed-opening','Current conditions and maintenance unverified',null],
 ['PGC Food Plots & Managed Openings',[41.336,-80.055],15,'.pgc-food-plot','Current conditions and maintenance unverified',null],
 ['Statewide Wetlands',[40.628,-76.388],16,'.nwi-wetland','NWI code',null],
 ['Winter Thermal Cover',[40.583,-76.432],13,'.thermal-cover','DCNR mapped State Forest',null],
 ['Prescribed Burn Areas',[40.688,-76.481],13,'.completed-burn-area','Completed · PGC inventory',0],
 ['Prescribed Burn Areas',[40.53733,-76.62243],13,'.planned-burn-notice','Planned prescribed burn notice',1],
 ['Accessible Hunting Routes',[40.9469,-76.40172],13,'.accessible-hunting-route','Permit-controlled disability access',null],
];
async function run(browser,mobile){
 const context=await browser.newContext(mobile?devices['Pixel 7']:{viewport:{width:1280,height:900},userAgent:"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36"});
 try{
  const observed=[];
  await context.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin===site.origin)return route.continue();
   if(/Completed_Burn_View|Fire_Notification_Points|wetlandsmapservice|HuntStateForest\/MapServer\/5|PGC_Roads_and_Trails_DEV|LF2025_(EVH|EVC)_CONUS|Kiosk2/.test(url.pathname)){
    observed.push(url);return route.continue();
   }
   return route.abort();
  });
  const page=await context.newPage();
  await page.goto(site.href);
  await expect(page).toHaveTitle('Keystone Fieldcraft 1.3.83');
  const field=page.frameLocator('#sharedMap');
  const frame=await (await field.locator('#topo').elementHandle()).ownerFrame();
  const layerButton=field.getByRole('button',{name:'Layers',exact:true});
  const back=field.getByRole('button',{name:mobile?'Back to map':'Layers',exact:true});
  async function toggle(name,on){
   await layerButton.click();
   const input=field.getByLabel(name,{exact:true});
   if(on){await expect(input).not.toBeChecked();await input.check()}
   else await input.uncheck();
   await back.click();
  }
  for(const [name,point,zoom,selector,note,child] of vectorCases){
   await frame.evaluate(([point,zoom])=>map.setView(point,zoom,{animate:false}),[point,zoom]);
   await toggle(name,true);
   await expect.poll(()=>frame.evaluate(selector=>{
    const m=document.getElementById('topo').getBoundingClientRect();
    return [...document.querySelectorAll(selector)].some(element=>{
     const r=element.getBoundingClientRect();
     return r.width>0&&r.height>0&&r.left<m.right&&r.right>m.left&&r.top<m.bottom&&r.bottom>m.top;
    });
   },selector),{timeout:28000,message:name+' rendered '+selector}).toBe(true).catch(async error=>{console.log(await frame.evaluate(()=>({status:document.getElementById('layerStatus')?.textContent,zoom:map.getZoom(),bounds:map.getBounds().toBBoxString(),paths:document.querySelectorAll('.nwi-wetland').length})));throw error});
   await frame.evaluate(([name,child,point,selector])=>{
    const root=overlayChoices[name],group=child===null?root:root.getLayers()[child];
    const shape=group.getLayers().find(l=>l.getElement()?.matches(selector));
    shape.fire('click',{latlng:L.latLng(point)});
   },[name,child,point,selector]);
   const popup=field.locator('.leaflet-popup').last();
   await expect(popup).toContainText(note);
   await expect(popup.getByRole('link').first()).toHaveAttribute('href',/^https:/);
   await popup.getByRole('button',{name:'Close popup'}).click();
   await toggle(name,false);
   await expect(field.locator(selector)).toHaveCount(0);
   console.log((mobile?'Mobile':'Desktop')+' '+name+' '+selector);
  }
  const name='Vegetation Height and Canopy Cover';
  await frame.evaluate(()=>map.setView([40.628,-76.388],13,{animate:false}));
  await toggle(name,true);
  const raster=field.locator('.landfire-vegetation-raster');
  await expect(raster).toBeVisible({timeout:25000});
  const height=await raster.getAttribute('src');
  const colors=()=>raster.evaluate(img=>{
   const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
   const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
   const bytes=ctx.getImageData(0,0,c.width,c.height).data;
   const unique=new Set();
   for(let i=0;i<bytes.length;i+=4)if(bytes[i+3])unique.add(bytes.slice(i,i+3).join(','));
   return unique.size;
  });
  await expect.poll(colors).toBeGreaterThan(1);
  await layerButton.click();
  await field.getByLabel('LANDFIRE measurement').selectOption('EVC');
  await field.getByLabel('Vegetation opacity').evaluate(input=>{
   input.value='35';input.dispatchEvent(new Event('input'));
  });
  await back.click();
  await expect(raster).toBeVisible({timeout:25000});
  await expect(raster).not.toHaveAttribute('src',height);
  await expect(raster).toHaveCSS('opacity','0.35');
  await expect.poll(colors).toBeGreaterThan(1);
  assert(observed.some(url=>url.pathname.includes('LF2025_EVH'))&&observed.some(url=>url.pathname.includes('LF2025_EVC')));
  assert(observed.some(url=>url.searchParams.get('where')?.includes("burn_status='Burn Planned'")));
  assert(observed.some(url=>url.searchParams.get('where')?.includes("disabled_atv='Y'")));
  await toggle(name,false);
  await expect(raster).toHaveCount(0);
  console.log((mobile?'Mobile':'Desktop')+' LANDFIRE height and canopy cover rendered distinct live rasters with adjustable opacity.');
 }finally{await context.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.KEYSTONE_CHROMIUM});
 try{await run(browser,true);await run(browser,false)}finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
