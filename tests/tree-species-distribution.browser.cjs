const {chromium,devices,expect}=require('@playwright/test');
const assert=require('node:assert/strict');
const site=new URL(process.env.KEYSTONE_TREE_SPECIES_URL);
assert(['127.0.0.1','localhost','keystonefieldcraft.com'].includes(site.hostname));
const name='Tree Species Distribution';

async function verify(browser,mobile){
 const profile=mobile?devices['Pixel 7']:{viewport:{width:1280,height:900}};
 const context=await browser.newContext({...profile,serviceWorkers:'block'});
 try{
  const tiles=[];
  await context.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin!==site.origin)return route.abort();
   if(url.pathname.includes('/tree-species-v1/'))tiles.push(url.pathname);
   return route.continue();
  });
  const page=await context.newPage();
  await page.goto(site.href,{waitUntil:'domcontentloaded',timeout:45000});
  await expect(page).toHaveTitle('Keystone Fieldcraft 1.3.85');
  const field=page.frameLocator('#sharedMap');
  const frame=await (await field.locator('#topo').elementHandle()).ownerFrame();
  const layers=field.getByRole('button',{name:'Layers',exact:true});
  const close=mobile?field.getByRole('button',{name:'Back to map'}):layers;
  const toggle=field.getByLabel(name,{exact:true});
  const choose=field.getByLabel('Tree species',{exact:true});
  const setView=point=>frame.evaluate(p=>map.setView(p,12,{animate:false}),point);
  async function palette(){
   return frame.evaluate(()=>{
    const colors=new Set();
    let clear=0,tinted=0,checksum=0;
    const tileUrls=[];
    const pane=map.getPane('treeSpeciesDistribution');
    for(const tile of pane.querySelectorAll('img.leaflet-tile-loaded')){
     tileUrls.push(tile.src);
     const c=document.createElement('canvas');
     c.width=tile.naturalWidth;c.height=tile.naturalHeight;
     const ctx=c.getContext('2d');ctx.drawImage(tile,0,0);
     const rgba=ctx.getImageData(0,0,c.width,c.height).data;
     for(let i=0;i<rgba.length;i+=4){
      if(rgba[i+3]){
       colors.add([rgba[i],rgba[i+1],rgba[i+2]].join(','));
       tinted++;
       checksum=(checksum+rgba[i]*(1+i/4))%1_000_000_007;
      }else clear++;
     }
    }
    return {colors:[...colors],clear,tinted,checksum,tileUrls};
   });
  }
  await setView([40.628,-76.388]);
  await layers.click();
  await expect(toggle).not.toBeChecked();
  assert.equal(tiles.length,0);
  const start=Date.now();
  await toggle.check();
  await expect(choose).toHaveValue('802');
  const options=await choose.locator('option').evaluateAll(elements=>elements.map(option=>option.value));
  assert.deepEqual(new Set(options),new Set(['802','832','833','837','531','hickory','602','261','129','125',
   '762','318','316','aspen','371','372','621']));
  await expect(field.getByText('Modeled biomass (dry tons per acre)',{exact:true})).toBeVisible();
  await expect(field.getByText('30 or more',{exact:true})).toBeVisible();
  await field.getByLabel('Tree species opacity').evaluate(input=>{
   input.value='40';input.dispatchEvent(new Event('input'));
  });
  await close.click();
  await expect.poll(async()=>(await palette()).colors.length).toBeGreaterThanOrEqual(2);
  const elapsed=Date.now()-start;
  const white=await palette();
  assert(white.clear>0&&white.tileUrls.every(url=>url.includes('/802/')));
  // Check geography as well as the visible tile count. Desktop panel transitions
  // can request two successive viewport sizes before settling.
  assert(white.tileUrls.length<=24&&tiles.length>0);
  for(const url of new Set(tiles)){
   const match=url.match(/\/802\/(\d+)\/(\d+)\/(\d+)\.png$/);
   assert(match,url);
   const [z,x,y]=match.slice(1).map(Number),n=2**z;
   const centerX=(-76.388+180)/360*n;
   const centerY=(1-Math.asinh(Math.tan(40.628*Math.PI/180))/Math.PI)/2*n;
   assert(z>=8&&z<=10&&Math.abs(x+.5-centerX)<3&&Math.abs(y+.5-centerY)<3,url);
  }
  await expect.poll(()=>frame.evaluate(()=>treeSpecies.layer.getLayers()[0].options.opacity)).toBe(.4);
  await layers.click();
  await choose.selectOption('832');
  await close.click();
  await expect.poll(async()=>(await palette()).colors.length).toBeGreaterThanOrEqual(2);
  const chestnut=await palette();
  assert(chestnut.tileUrls.every(url=>url.includes('/832/'))&&chestnut.checksum!==white.checksum);
  await setView([41.681,-78.97]);
  await layers.click();
  await choose.selectOption('316');
  await field.getByLabel('Forest Stand Age',{exact:true}).check();
  await expect(field.getByLabel('Mature Oak Stands',{exact:true})).toBeEnabled();
  await close.click();
  await expect.poll(async()=>(await palette()).colors.length).toBeGreaterThanOrEqual(2);
  assert(await frame.evaluate(()=>map.hasLayer(overlayChoices['Forest Stand Age'])));
  await layers.click();
  await toggle.uncheck();
  await close.click();
  await expect.poll(()=>frame.evaluate(()=>map.getPane('treeSpeciesDistribution').querySelectorAll('img').length)).toBe(0);
  console.log(`${mobile?'Android profile':'Desktop'}: Tremont ${elapsed} ms; white and chestnut oak rendered different pixels; Allegheny red maple, opacity, legend, toggling, age-layer coexistence verified.`);
 }finally{await context.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.KEYSTONE_CHROMIUM});
 try{await verify(browser,true);await verify(browser,false)}finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
