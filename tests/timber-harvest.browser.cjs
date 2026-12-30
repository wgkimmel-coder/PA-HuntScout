const {chromium,devices,expect}=require('@playwright/test');
const site=new URL(process.env.KEYSTONE_TIMBER_URL);
async function verify(browser,mobile){
 const profile=mobile?devices['Pixel 7']:{viewport:{width:1280,height:900},userAgent:devices['Desktop Chrome'].userAgent};
 const context=await browser.newContext({...profile,serviceWorkers:'block'});
 try{
  await context.route('**/*',route=>{
   const url=new URL(route.request().url());
   return url.origin===site.origin||/EDW_TimberHarvest_01|HuntStateForest|NEW_PUBLIC/.test(url.pathname)?route.continue():route.abort();
  });
  const page=await context.newPage();
  await page.goto(site.href,{waitUntil:'domcontentloaded'});
  await expect(page).toHaveTitle('Keystone Fieldcraft 1.3.89');
  const field=page.frameLocator('#sharedMap');
  const frame=await (await field.locator('#topo').elementHandle()).ownerFrame();
  await frame.waitForFunction(()=>typeof map.setView==='function'&&Boolean(overlayChoices['Timber Harvest']));
  const button=field.getByRole('button',{name:'Layers',exact:true});
  const back=mobile?field.getByRole('button',{name:'Back to map'}):button;
  const move=point=>frame.evaluate(p=>map.setView(p,15,{animate:false}),point);
  const input=field.getByLabel('Timber Harvest',{exact:true});
  await move([40.614,-76.385]);
  await button.click();
  await expect(input).not.toBeChecked();
  await input.check();
  await back.click();
  await expect(field.locator('.timber-harvest-legend')).toContainText('Over 20 years');
  const stateRegion=async(id,point,description,year,gameLand)=>{
   await move(point);
   const find=await frame.waitForFunction(id=>{
    const match=overlayChoices['Timber Harvest'].getLayers().find(s=>s.feature.properties.provider==='DCNR'&&s.feature.properties.objectid===id);
    const el=match?.getElement();
    return el?.getBoundingClientRect().width>2&&el.getBoundingClientRect().height>2&&match;
   },id,{timeout:22000});
   await find.evaluate(layer=>layer.fire('click',{latlng:layer.getCenter()}));
   await expect(field.getByText('Source agency: Pennsylvania DCNR Bureau of Forestry')).toBeVisible();
   await expect(field.getByText('Harvest type: '+description)).toBeVisible();
   await expect(field.getByText('Harvest year: '+year)).toBeVisible();
   if(gameLand)await expect(field.getByText('State Game Lands: '+gameLand)).toBeVisible();
   await (mobile?field.getByRole('button',{name:'Close popup'}):field.locator('.leaflet-popup-close-button')).click();
  };
  await stateRegion(3059,[40.614,-76.385],'Overstory Removal',2015,229);
  await stateRegion(2360,[40.570,-76.568],'Clearcut',2010);
  await move([41.746,-78.879]);
  await expect.poll(()=>frame.evaluate(()=>{
   const layer=overlayChoices['Timber Harvest'];
   return layer.getLayers().some(shape=>!shape.feature.properties.provider&&shape.getElement()?.getBoundingClientRect().width>0);
  }),{timeout:22000}).toBe(true);
  await frame.evaluate(()=>{
   const shape=overlayChoices['Timber Harvest'].getLayers().find(s=>!s.feature.properties.provider&&s.getElement()?.getBoundingClientRect().width>0);
   shape.fire('click',{latlng:shape.getCenter()});
  });
  await expect(field.getByText('Managing agency: USDA Forest Service',{exact:false})).toBeVisible();
  await expect(field.getByText(/^Years since completion: \d+$/)).toBeVisible();
  await (mobile?field.getByRole('button',{name:'Close popup'}):field.locator('.leaflet-popup-close-button')).click();
  await button.click();
  await input.uncheck();
  await expect(field.locator('.timber-harvest-legend')).toHaveCount(0);
  console.log((mobile?'Android profile':'Desktop')+' passed live Tremont/SGL 229, Weiser and Allegheny polygon/popup checks.');
 }finally{await context.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.KEYSTONE_CHROMIUM});
 try{await verify(browser,true);await verify(browser,false)}finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
