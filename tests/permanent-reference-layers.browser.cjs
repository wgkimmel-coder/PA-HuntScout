const {chromium,devices,expect}=require('@playwright/test');
const assert=require('node:assert/strict');
const site=new URL(process.env.KEYSTONE_REFERENCE_TEST_URL);
assert(['127.0.0.1','localhost','keystonefieldcraft.com'].includes(site.hostname));
const cases=[
 ['Best Fishing Waters — Streams',[40.561,-78.068],12,'streams','svg path[stroke="#30bdff"]','Mapped PFBC stream sections'],
 ['PGC Public Shooting Ranges',[40.429676,-76.839884],13,'ranges','.reference-layer-symbol','PGC listing checked'],
 ['Appalachian Trail',[40.50,-76.60],12,'trail','svg path[stroke="#ff8425"]','Historical alignment'],
 ['Appalachian Trail Shelters',[40.498614,-76.600208],13,'shelters','.reference-layer-symbol','Rausch Gap Shelter'],
];
async function exercise(browser,mobile){
 const context=await browser.newContext(mobile?devices['Pixel 7']:{viewport:{width:1280,height:900}});
 try{
  const requests=[];
  await context.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.pathname.includes('/map-references-v1/'))requests.push(url.pathname);
   return url.origin===site.origin?route.continue():route.abort();
  });
  const page=await context.newPage();
  await page.goto(site.href);
  await expect(page).toHaveTitle('Keystone Fieldcraft 1.3.81');
  const field=page.frameLocator('#sharedMap');
  const frame=await (await field.locator('#topo').elementHandle()).ownerFrame();
  assert.equal(requests.length,0,'No dataset is fetched before enabling a layer');
  for(const [name,position,zoom,key,selector,detail] of cases){
   await frame.evaluate(([position,zoom])=>map.setView(position,zoom,{animate:false}),[position,zoom]);
   const layers=field.getByRole('button',{name:'Layers',exact:true});
   const toggle=field.getByLabel(name,{exact:true});
   await layers.click();
   await expect(toggle).not.toBeChecked();
   await toggle.check();
   await field.getByRole('button',{name:mobile?'Back to map':'Layers',exact:true}).click();
   await expect.poll(()=>frame.evaluate(selector=>{
    const extent=document.querySelector('#topo').getBoundingClientRect();
    return [...document.querySelectorAll(selector)].some(node=>{
     const r=node.getBoundingClientRect();
     return r.width>0&&r.height>0&&r.left<extent.right&&r.right>extent.left&&r.top<extent.bottom&&r.bottom>extent.top;
    });
   },selector)).toBe(true);
   const features=await frame.evaluate(key=>referenceLayers[key].getLayers()[0].getLayers().length,key);
   assert(features>0);
   await frame.evaluate(([key,position])=>{
    const group=referenceLayers[key].getLayers()[0].getLayers();
    const point=L.latLng(position);
    const feature=group.find(shape=>shape.getLatLng?.().distanceTo(point)<60)||group[0];
    feature.fire('click',{latlng:point});
   },[key,position]);
   const popup=field.locator(mobile?'dialog.attractionDialog':'.leaflet-popup').last();
   await expect(popup).toContainText(detail);
   await expect(popup.getByRole('link').first()).toHaveAttribute('href',/^https:/);
   await popup.getByRole('button',{name:'Close popup'}).click();
   await layers.click();
   await toggle.uncheck();
   await field.getByRole('button',{name:mobile?'Back to map':'Layers',exact:true}).click();
   await expect(field.locator(selector)).toHaveCount(0);
   console.log((mobile?'Mobile':'Desktop')+' · '+name+' · '+features+' visible-area features');
  }
  assert(requests.filter(url=>/trail-\d+\.json/.test(url)).length<12);
 }finally{await context.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.KEYSTONE_CHROMIUM});
 try{await exercise(browser,true);await exercise(browser,false)}
 finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
