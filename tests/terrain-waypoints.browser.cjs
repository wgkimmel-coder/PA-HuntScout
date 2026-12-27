// Run against a staged production build or the official site using isolated records.
const {chromium,devices,expect}=require('@playwright/test');
const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const url=new URL(process.env.KEYSTONE_TERRAIN_TEST_URL);
assert(['127.0.0.1','localhost','keystonefieldcraft.com'].includes(url.hostname));
const key='pahuntscout1';
const center=[40.628,-76.396];
const original={site:'Terrain test',name:'Existing parking',category:'Parking',
 lat:center[0],lon:center[1],notes:'Keep these notes <literal>',color:'#d97b23',id:'synthetic-parking'};
const other={site:'Other test',name:'Filtered waypoint',lat:40.6276,lon:-76.3965};

async function run(browser,mobile){
 const context=await browser.newContext(mobile?devices['Pixel 7']:{viewport:{width:1350,height:900}});
 try{
  const allowed=['tiles.mapterhorn.com','basemap.nationalmap.gov'];
  await context.route('**/*',route=>{
   const request=new URL(route.request().url());
   return request.origin===url.origin||allowed.includes(request.hostname)?route.continue():route.abort();
  });
  const page=await context.newPage();
  page.on('pageerror',error=>console.log('Browser error',error.message));
  await page.addInitScript(({key,points})=>{
   if(window===window.top&&!sessionStorage.terrainFixture){
    sessionStorage.terrainFixture='1';
    localStorage.setItem(key,JSON.stringify({points,logs:[],properties:['Terrain test','Other test']}));
   }
  },{key,points:[original,other]});
  await page.goto(url.href);
  const field=page.frameLocator('#sharedMap');
  const frame=await (await field.locator('#topo').elementHandle()).ownerFrame();
  const terrain=field.frameLocator('#terrainViewer iframe');
  const view=field.locator('#terrainViewer');
  const mark=field.locator('#mobileMarkScreen');
  const points=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)).points,key);
  const close=()=>view.getByRole('button',{name:'Back to 2D'}).click();
  const symbols=async()=> {
   const ground=await (await terrain.locator('#terrain').elementHandle()).ownerFrame();
   return ground.evaluate(()=>map.getSource('saved-waypoints').getData()).then(data=>data.features);
  };
  const clickAt=async(x,y)=>mobile?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const open=async()=>{
   await field.getByRole('button',{name:'Layers',exact:true}).click();
   await field.getByRole('button',{name:'3D Terrain',exact:true}).click();
   await expect(terrain.getByRole('button',{name:'Mark Location',exact:true})).toBeVisible({timeout:60000});
   return (await terrain.locator('#terrain').elementHandle()).ownerFrame();
  };
  const chooseProperty=async(name)=>{
   await field.locator('#selectPropertyOpen').click();
   await field.locator('#propertySelect').selectOption(name);
   await field.locator('#showSelectedProperty').click();
   await expect(field.locator('#selectPropertyScreen')).toBeHidden();
  };
  await frame.evaluate(center=>map.setView(center,15,{animate:false}),center);
  await chooseProperty(original.site);
  let ground=await open();
  await expect.poll(async()=>(await symbols()).map(point=>point.properties.name)).toEqual([original.name]);
  await expect.poll(()=>ground.evaluate(()=>map.queryRenderedFeatures({layers:['saved-waypoints']}).length)).toBeGreaterThan(0);
  assert.equal((await symbols())[0].properties.icon,'waypoint-#d97b23');

  // Query the visible symbol at the top of its pin using real browser input.
  const canvas=await terrain.locator('canvas.maplibregl-canvas').boundingBox();
  const originalPixel=await ground.evaluate(({lat,lon})=>{
   const point=map.project([lon,lat]);
   return [point.x,point.y-12];
  },original);
  await clickAt(canvas.x+originalPixel[0],canvas.y+originalPixel[1]);
  await expect(terrain.locator('.terrain-waypoint')).toContainText(original.notes);
  await expect(terrain.locator('.terrain-waypoint')).toContainText('Parking · Terrain test');

  const relief=terrain.getByLabel('Terrain Relief');
  for(const value of ['1','4','2']){
   await relief.selectOption(value);
   assert.deepEqual((await symbols())[0].geometry.coordinates,[original.lon,original.lat]);
  }
  await terrain.getByLabel('Basemap').selectOption('satellite');
  await expect.poll(()=>ground.evaluate(()=>readyBasemaps.has('satellite')),{timeout:45000}).toBe(true);
  await expect.poll(()=>ground.evaluate(()=>map.queryRenderedFeatures({layers:['saved-waypoints']}).length)).toBeGreaterThan(0);

  await terrain.getByRole('button',{name:'Mark Location',exact:true}).click();
  const pick=[Math.round(canvas.width*.43),Math.round(canvas.height*.68)];
  const camera=await ground.evaluate(()=>({center:map.getCenter(),zoom:map.getZoom()}));
  if(mobile){
   const cdp=await context.newCDPSession(page);
   const touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
   const x=canvas.x+pick[0],y=canvas.y+pick[1];
   await touch('touchStart',[{x,y}]);
   await touch('touchMove',[{x:x+48,y:y+30}]);
   await touch('touchEnd',[]);
   await touch('touchStart',[{x:x-25,y},{x:x+25,y}]);
   await touch('touchMove',[{x:x-55,y:y+8},{x:x+55,y:y-8}]);
   await touch('touchEnd',[]);
   await cdp.detach();
  }else{
   const x=canvas.x+pick[0],y=canvas.y+pick[1];
   await page.mouse.move(x,y);
   await page.mouse.down();
   await page.mouse.move(x+55,y+24,{steps:5});
   await page.mouse.up();
   await page.mouse.dblclick(x,y);
  }
  await expect.poll(()=>ground.evaluate(()=>map.isMoving())).toBe(false);
  await expect(mark).toBeHidden();
  assert.equal((await points()).length,2);
  await ground.evaluate(camera=>map.jumpTo(camera),camera);
  await expect.poll(()=>ground.evaluate(()=>map.areTilesLoaded()),{timeout:35000}).toBe(true);
  await clickAt(canvas.x+pick[0],canvas.y+pick[1]);
  await expect(mark).toBeVisible();
  await mark.getByRole('button',{name:'Back to 3D',exact:true}).click();
  await expect(mark).toBeHidden();
  assert.equal((await points()).length,2);
  await terrain.getByRole('button',{name:'Mark Location',exact:true}).click();
  await frame.evaluate(()=>window.addEventListener('message',event=>{
   if(event.data?.type==='terrain-mark')window.testTerrainPick=event.data;
  }));
  // MapLibre's terrain hit is the geographic point represented by the selected pixel.
  const expected=await ground.evaluate(([x,y])=>{
   const point=map.terrain.pointCoordinate({x,y}).toLngLat();
   return {lat:point.lat,lng:point.lng};
  },pick);
  await clickAt(canvas.x+pick[0],canvas.y+pick[1]);
  await expect(mark).toBeVisible();
  await mark.locator('#mobileMarkName').fill('Created from 3D');
  await mark.locator('#mobileMarkSave').click();
  await expect(mark).toBeHidden();
  await expect(view).toBeVisible();
  await expect.poll(async()=>(await symbols()).length).toBe(2);
  const created=(await points()).find(point=>point.name==='Created from 3D');
  assert.equal(created.site,original.site);
  const pickMessage=await frame.evaluate(()=>window.testTerrainPick);
  assert.deepEqual([created.lat,created.lon],[pickMessage.lat,pickMessage.lng]);
  assert.ok(Math.abs(created.lat-expected.lat)<.00002);
  assert.ok(Math.abs(created.lon-expected.lng)<.00002);
  await close();
  assert.equal(await frame.evaluate(created=>propertyLayer.getLayers().filter(layer=>{
   const point=layer.getLatLng?.();
   return point?.lat===created.lat&&point?.lng===created.lon;
  }).length,created),1);

  await frame.evaluate(({lat,lon})=>selectFieldPoint(L.latLng(lat+.001,lon+.001)),created);
  if(mobile)await field.locator('#mobileMark').click();
  else{
   await field.locator('#toolsOpen').click();
   await field.locator('#toolsMark').click();
  }
  await mark.locator('#mobileMarkName').fill('Created from 2D');
  await mark.locator('#mobileMarkSave').click();
  await expect(mark).toBeHidden();
  const from2d=(await points()).find(point=>point.name==='Created from 2D');
  assert.equal(from2d.site,original.site);
  ground=await open();
  await expect.poll(async()=>(await symbols()).map(point=>point.properties.name))
   .toEqual([original.name,created.name,from2d.name]);
  assert.deepEqual((await symbols()).at(-1).geometry.coordinates,[from2d.lon,from2d.lat]);

  await terrain.getByRole('button',{name:'Mark Location',exact:true}).click();
  await terrain.getByRole('button',{name:'Cancel mark',exact:true}).click();
  assert.equal((await points()).length,4);
  await close();
  await page.reload();
  await open();
  await expect.poll(async()=>(await symbols()).length).toBe(4);
  await close();
  await field.locator(mobile?'#mobileTools':'#toolsOpen').click();
  await field.locator('#settingsOpen').click();
  await field.getByText('Backup & Restore',{exact:true}).click();
  await field.locator('#backupSettingsOpen').click();
  const backup=page.waitForEvent('download');
  await page.locator('#backup').click();
  const exported=JSON.parse(await readFile(await (await backup).path(),'utf8'));
  assert.deepEqual(exported.points.find(point=>point.name===created.name),created);
  assert.deepEqual(exported.points[0],original);
  const depot=page.locator('#nav').getByRole('button',{name:'Saved',exact:true});
  await depot.click();
  await page.locator('summary').filter({hasText:/^Terrain test \(3\)$/}).click();
  const createdCard=page.locator('article').filter({has:page.getByRole('heading',{name:created.name,exact:true})});
  await createdCard.getByRole('button',{name:'Edit',exact:true}).click();
  await createdCard.getByLabel('Waypoint name').fill('Edited 3D test');
  await createdCard.getByLabel('Property').selectOption('Other test');
  await createdCard.getByRole('button',{name:'Save waypoint'}).click();
  const edited=(await points()).find(point=>point.name==='Edited 3D test');
  assert.deepEqual(edited,{...created,name:'Edited 3D test',site:'Other test'});
  await page.locator('summary').filter({hasText:/^Other test \(2\)$/}).click();
  page.once('dialog',dialog=>dialog.accept());
  await page.locator('article').filter({has:page.getByRole('heading',{name:edited.name,exact:true})})
   .getByRole('button',{name:'Delete',exact:true}).click();
  assert.equal((await points()).length,3);
  assert.deepEqual((await points())[0],original);
  console.log((mobile?'Mobile':'Desktop')+' terrain, picker, filtering, round trips, edit, delete and reload passed');
 }finally{await context.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.KEYSTONE_CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{await run(browser,true);await run(browser,false)}
 finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
