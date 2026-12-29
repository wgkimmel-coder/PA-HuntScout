const { chromium, devices, expect }=require('@playwright/test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const site=new URL(process.env.KEYSTONE_HABITAT_TEST_URL);
assert(['127.0.0.1','localhost','keystonefieldcraft.com'].includes(site.hostname));
const folder=new URL('../map-references-v1/',require('node:url').pathToFileURL(__filename));
const catalog=JSON.parse(readFileSync(new URL('index.json',folder)));
const all=catalog.chunks.pgcHabitat.flatMap(([name])=>JSON.parse(readFileSync(new URL(name+'.json',folder))).features);
const local=all.filter(f=>f.properties.sgl===229);
const plots=all.filter(f=>f.properties.code==='FH');
assert.equal(local.length,20);
assert.equal(plots.length,101);
assert.equal(new Set(all.map(f=>f.id)).size,all.length);
const name='PGC Food Plots & Managed Openings';

async function verify(browser,mobile){
 const profile=mobile?devices['Pixel 7']:{viewport:{width:1280,height:900}};
 const context=await browser.newContext(profile);
 try{
  const downloads=[];
  await context.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin!==site.origin)return route.abort();
   if(/\/pgc-habitat-\d+\.json$/.test(url.pathname))downloads.push(url.pathname);
   return route.continue();
  });
  const page=await context.newPage();
  await page.goto(site.href);
  await expect(page).toHaveTitle('Keystone Fieldcraft 1.3.83');
  const field=page.frameLocator('#sharedMap');
  const frame=await (await field.locator('#topo').elementHandle()).ownerFrame();
  const button=field.getByRole('button',{name:'Layers',exact:true});
  const close=mobile?field.getByRole('button',{name:'Back to map'}):button;
  const input=field.getByLabel(name,{exact:true});
  const paths=field.locator('path.pgc-historic-habitat');
  const localExtent=local.reduce((bbox,f)=>[Math.min(bbox[0],f.bbox[0]),Math.min(bbox[1],f.bbox[1]),Math.max(bbox[2],f.bbox[2]),Math.max(bbox[3],f.bbox[3])],[Infinity,Infinity,-Infinity,-Infinity]);
  const show=async extent=>frame.evaluate(([w,s,e,n])=>map.fitBounds([[s,w],[n,e]],{animate:false,maxZoom:15}),extent);
  await show(localExtent);
  await button.click();
  await expect(input).not.toBeChecked();
  assert.equal(downloads.length,0);
  const start=Date.now();
  await input.check();
  await expect(field.getByText('Historical managed openings',{exact:true})).toBeVisible();
  await expect(field.getByText('Historical food plots and hedgerow complexes',{exact:true})).toBeVisible();
  await close.click();
  const loaded=() => frame.evaluate(name=>overlayChoices[name].getLayers()[0].getLayers().filter(x=>x.feature.properties.sgl===229).map(x=>x.feature.id),name);
  await expect.poll(async()=> (await loaded()).sort()).toEqual(local.map(f=>f.id).sort());
  const time=Date.now()-start;
  assert(downloads.length>0&&downloads.length<=12);
  await expect(paths.filter({visible:true}).first()).toBeVisible();
  async function selectPolygon(id){
   const point=await frame.evaluate(([name,id])=>{
    const path=overlayChoices[name].getLayers()[0].getLayers().find(x=>x.feature.id===id).getElement();
    const box=path.getBBox();
    for(let y=1;y<10;y++)for(let x=1;x<10;x++){
     const candidate=new DOMPoint(box.x+x*box.width/10,box.y+y*box.height/10);
     if(path.isPointInFill(candidate)){
      const screen=candidate.matrixTransform(path.getScreenCTM());
      if(document.elementFromPoint(screen.x,screen.y)===path)return {x:screen.x,y:screen.y};
     }
    }
    return null;
   },[name,id]);
   assert(point,'Polygon has a hittable visible area');
   const offset=await page.locator('#sharedMap').boundingBox();
   if(mobile)await page.touchscreen.tap(offset.x+point.x,offset.y+point.y);
   else await page.mouse.click(offset.x+point.x,offset.y+point.y);
  }
  await selectPolygon(local.slice().sort((a,b)=>
   (b.bbox[2]-b.bbox[0])*(b.bbox[3]-b.bbox[1])-(a.bbox[2]-a.bbox[0])*(a.bbox[3]-a.bbox[1]))[0].id);
  await expect(field.getByText('State Game Lands 229',{exact:true})).toBeVisible();
  await expect(field.getByText('Historical record — current condition unverified.',{exact:true})).toBeVisible();
  await expect(field.getByRole('link',{name:'PGC historic herbaceous opening inventory'})).toHaveAttribute('href',/Kiosk2\/MapServer\/3$/);
  await expect(field.getByText('Record date · 2014-03-10',{exact:true})).toBeVisible();
  await field.getByRole('button',{name:'Close popup'}).click();
  const plot=plots.find(f=>f.properties.sgl===30);
  await show(plot.bbox);
  await expect(field.locator('path.pgc-historic-habitat[stroke="#ffbd47"]').first()).toBeVisible();
  await selectPolygon(plot.id);
  await expect(field.getByText('Food Plot / Hedgerow Complex',{exact:true})).toBeVisible();
  await field.getByRole('button',{name:'Close popup'}).click();
  await button.click();
  await input.uncheck();
  await close.click();
  await expect(paths).toHaveCount(0);
  console.log(`${mobile?'Android profile':'Desktop'}: SGL 229 (20) rendered in ${time} ms, SGL 30 food plot complex, legends, popups, and toggle verified.`);
 }finally{await context.close()}
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.KEYSTONE_CHROMIUM});
 try{await verify(browser,true);await verify(browser,false)}finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
