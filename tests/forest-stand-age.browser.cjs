const {chromium,devices,expect}=require('@playwright/test');
const assert=require('node:assert/strict');
const site=new URL(process.env.KEYSTONE_STAND_AGE_URL);
assert(['127.0.0.1','localhost','keystonefieldcraft.com'].includes(site.hostname));
const title='Forest Stand Age';

async function verify(browser,mobile){
 const context=await browser.newContext(mobile?devices['Pixel 7']:{viewport:{width:1280,height:900}});
 try{
  const assets=[];
  await context.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin!==site.origin)return route.abort();
   if(url.pathname.includes('/forest-stand-age-v1/'))assets.push(url.pathname);
   return route.continue();
  });
  const page=await context.newPage();
  await page.goto(site.href);
  await expect(page).toHaveTitle('Keystone Fieldcraft 1.3.84');
  const field=page.frameLocator('#sharedMap');
  const frame=await (await field.locator('#topo').elementHandle()).ownerFrame();
  const layers=field.getByRole('button',{name:'Layers',exact:true});
  const back=mobile?field.getByRole('button',{name:'Back to map'}):layers;
  const toggle=field.getByLabel(title,{exact:true});
  const go=point=>frame.evaluate(p=>map.setView(p,12,{animate:false}),point);
  async function palette(){
   return frame.evaluate(()=>{
    const pane=map.getPane('forestStandAge'),colors=new Set();
    let clear=0;
    for(const tile of pane.querySelectorAll('img.leaflet-tile-loaded')){
     const canvas=document.createElement('canvas');canvas.width=tile.naturalWidth;canvas.height=tile.naturalHeight;
     const ctx=canvas.getContext('2d');ctx.drawImage(tile,0,0);
     const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
     for(let i=0;i<pixels.length;i+=4){
      if(pixels[i+3])colors.add([pixels[i],pixels[i+1],pixels[i+2]].join(','));
      else clear++;
     }
    }
    return {colors:[...colors],clear};
   });
  }
  await go([40.628,-76.388]);
  await layers.click();
  await expect(toggle).not.toBeChecked();
  assert.equal(assets.length,0);
  const start=Date.now();
  await toggle.check();
  for(const text of ['0–10 years · Recent regeneration','11–20 years · Young forest','21–40 years · Developing forest',
    '41–80 years · Older forest','Over 80 years · Oldest age class']){
   await expect(field.getByText(text,{exact:true})).toBeVisible();
  }
  await expect(field.getByRole('link',{name:'Besnard et al. · GFZ GAMI v2.1 · 2020'})).toHaveAttribute('href',/10\.5880\/GFZ/);
  await field.getByLabel('Forest Stand Age opacity').evaluate(el=>{
   el.value='35';el.dispatchEvent(new Event('input'));
  });
  await back.click();
  await expect.poll(async()=>(await palette()).colors.length).toBeGreaterThanOrEqual(3);
  assert((await palette()).clear>0);
  const tremont=Date.now()-start;
  assert(assets.length>0&&assets.length<24,'Tremont viewport requested '+assets.length+' tiles');
  await expect.poll(()=>frame.evaluate(()=>forestStandAge.layer.getLayers()[0].options.opacity)).toBe(.35);
  const first=new Set(assets);
  await go([41.681,-78.97]);
  await expect.poll(async()=>(await palette()).colors.length).toBeGreaterThanOrEqual(3);
  assert(assets.some(url=>!first.has(url)));
  await layers.click();
  await field.getByLabel('Hybrid',{exact:true}).check();
  await expect(field.getByLabel('Slope Angle',{exact:true})).toBeEnabled();
  const companion=field.getByLabel('Winter Thermal Cover',{exact:true});
  await companion.check();
  await back.click();
  await expect.poll(async()=>(await palette()).colors.length).toBeGreaterThanOrEqual(3);
  assert(await frame.evaluate(()=>map.hasLayer(basemaps.Hybrid)&&map.hasLayer(overlayChoices['Winter Thermal Cover'])));
  await layers.click();
  await toggle.uncheck();
  await back.click();
  await expect.poll(()=>frame.evaluate(()=>map.getPane('forestStandAge').querySelectorAll('img').length)).toBe(0);
  console.log(`${mobile?'Android profile':'Desktop'} · Tremont ${tremont} ms, Allegheny Plateau pixels, no-data pixels, five legend classes, opacity, Hybrid coexistence and toggle verified.`);
 }finally{await context.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.KEYSTONE_CHROMIUM});
 try{await verify(browser,true);await verify(browser,false)}finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
