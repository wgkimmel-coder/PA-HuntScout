const {test,expect}=require('@playwright/test');

const preview='/huntscout-preview.html?embedded=1&mode=Map';
const assets=new Map([
  ['/leaflet@1.9.4/dist/leaflet.css',require.resolve('leaflet/dist/leaflet.css')],
  ['/leaflet@1.9.4/dist/leaflet.js',require.resolve('leaflet/dist/leaflet.js')],
  ['/npm/proj4@2.12.1/dist/proj4.js',require.resolve('proj4/dist/proj4.js')],
  ['/npm/geotiff@2.1.3/dist-browser/geotiff.js',require('node:path').resolve(__dirname,'../node_modules/geotiff/dist-browser/geotiff.js')],
]);
const feature=(type,coordinates,properties={})=>({type:'Feature',geometry:{type,coordinates},properties});
const collection=features=>({type:'FeatureCollection',features});
const publicCenter={latitude:40.628,longitude:-76.388};
const box=(west,south,east,north)=>[[west,south],[east,south],[east,north],[west,north],[west,south]];
const boundary=properties=>feature('Polygon',[box(-76.41,40.61,-76.37,40.65)],properties);

async function setup(page,arcgis){
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.hostname==='127.0.0.1')return route.continue();
    if(assets.has(url.pathname))return route.fulfill({path:assets.get(url.pathname)});
    if(/\/(query|exportImage)$/.test(url.pathname))return arcgis(route,url);
    return route.abort();
  });
  return errors;
}

async function tapMap(page,x,y){
  const box=await page.locator('#topo').boundingBox();
  await page.touchscreen.tap(box.x+box.width*x,box.y+box.height*y);
}

async function toggleLayer(page,name){
  await page.getByRole('button',{name:'Layers',exact:true}).tap();
  const checkbox=page.getByLabel(name,{exact:true});
  await checkbox.tap();
  await expect(checkbox).toBeChecked();
  await page.getByRole('button',{name:'Layers',exact:true}).tap();
}

test('mobile parking, scouting point, boundary, tab persistence, GPS and measurement',async({page,context})=>{
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({...publicCenter,accuracy:8});
  const errors=await setup(page,(route,url)=>route.fulfill({
    json:collection(url.searchParams.get('geometryType')==='esriGeometryPoint'?[boundary({WMU_ID:'4C'})]:[]),
  }));
  await page.goto(preview);
  const selected=page.locator('#selected');
  await expect(page.locator('#modeToggle')).toHaveText('Scout this area');
  await page.locator('#modeToggle').click();
  await expect(page.locator('.leaflet-map-pane')).toBeAttached();
  await page.locator('#start').click();
  await tapMap(page,.35,.35);
  await expect(selected).toContainText('Starting point set');
  await expect(page.locator('#currentWMU')).toHaveText('Selected point: WMU 4C');
  await expect(page.locator('.hunt-pin span')).toHaveCSS('background-color','rgb(33, 140, 70)');
  await page.locator('#changeArea').click();
  await tapMap(page,.55,.45);
  await expect(selected).toContainText('Scouting area set');
  await page.locator('#drawArea').click();
  for(const [x,y] of [[.35,.30],[.65,.30],[.65,.65],[.35,.65]])await tapMap(page,x,y);
  await page.locator('#drawArea').click();
  await expect(selected).toContainText('Boundary set');
  await page.evaluate(()=>window.setHuntMode('Map'));
  await page.evaluate(()=>window.setHuntMode('Scout'));
  await expect(page.locator('#drawArea')).toHaveText('Redraw boundary');
  await expect(page.locator('.hunt-pin')).toHaveCount(2);
  await page.locator('#clearArea').click();
  await expect(selected).toContainText('new circle center');
  await page.locator('#gpsTool').click();
  await expect(selected).toHaveText('GPS accuracy ±8 m');
  await expect(page.locator('#currentWMU')).toHaveText('GPS location: WMU 4C');
  await page.locator('#measureTool').click();
  await tapMap(page,.37,.35);
  await tapMap(page,.60,.55);
  await expect(selected).toHaveText(/Measured [1-9]\d* yd/);
  expect(errors).toEqual([]);
});

test('saved waypoints render blue and preview interactions leave their storage intact',async({page})=>{
  const saved=JSON.stringify({
    properties:['Synthetic property'],
    points:[{site:'Synthetic property',name:'Synthetic waypoint',lat:publicCenter.latitude,lon:publicCenter.longitude}],
    logs:[],
  });
  await page.addInitScript(value=>localStorage.setItem('pahuntscout1',value),saved);
  const errors=await setup(page,route=>route.fulfill({json:collection([])}));
  await page.goto(preview);
  await page.locator('#propertySelect').selectOption('Synthetic property');
  await expect(page.locator('#propertyStatus')).toContainText('1 saved waypoints');
  await expect(page.locator('.hunt-pin span')).toHaveCSS('background-color','rgb(50, 123, 209)');
  await page.locator('#modeToggle').click();
  await page.locator('#start').click();
  await tapMap(page,.35,.35);
  await expect(page.locator('#selected')).toContainText('Starting point set');
  expect(await page.evaluate(()=>localStorage.getItem('pahuntscout1'))).toBe(saved);
  expect(errors).toEqual([]);
});

test('renders boundaries, labels, trout and access, retaining a layer after a failed refresh',async({page})=>{
  let fail=false;
  const errors=await setup(page,(route,url)=>{
    const id=Number(url.pathname.split('/').at(-2));
    if(id===21)return route.fulfill({json:collection([boundary({WMU_ID:'4C'})])});
    if(id===4)return route.fulfill({json:collection([boundary({SGL:'229'})])});
    if(id===0)return route.fulfill({json:collection([feature('Point',[-76.388,40.628])])});
    if(id===3)return route.fulfill({json:{...collection([feature('LineString',[[-76.40,40.62],[-76.38,40.64]])]),properties:{exceededTransferLimit:fail}}});
    return route.fulfill({json:collection([])});
  });
  await page.goto(preview);
  await page.locator('#tremont').click();
  await toggleLayer(page,'PA Wildlife Management Units');
  await expect(page.locator('.wmuLabel')).toHaveText('WMU 4C');
  await expect(page.locator('.wmuLabel')).toBeInViewport();
  await toggleLayer(page,'PA State Game Lands');
  await expect(page.locator('.sglLabel')).toHaveText('SGL 229');
  await expect(page.locator('.sglLabel')).toBeInViewport();
  await toggleLayer(page,'Trout — stocked waters');
  await toggleLayer(page,'Fishing and boating access');
  const fish=page.locator('svg path[stroke="#38baff"]');
  const access=page.locator('svg path[fill="#38baff"][stroke="#fff"]');
  await expect(fish).toHaveCount(1);
  await expect(access).toHaveCount(1);
  await expect(fish).toBeInViewport();
  await expect(access).toBeInViewport();
  fail=true;
  await page.evaluate(()=>map.panBy([25,0],{animate:false}));
  await expect(page.locator('#layerStatus')).toContainText('showing previous results');
  await expect(fish).toHaveCount(1);
  await expect(page.locator('.sglLabel')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('live official providers render at a public reference area',async({page})=>{
  test.setTimeout(90000);
  test.skip(!process.env.KEYSTONE_LIVE_MAP,'Run the live provider test explicitly');
  const errors=await setup(page,route=>route.continue());
  await page.goto(preview);
  await page.evaluate(({latitude,longitude})=>map.setView([latitude,longitude],12),publicCenter);
  await toggleLayer(page,'PA Wildlife Management Units');
  await expect(page.locator('.wmuLabel').filter({hasText:'WMU 4C'})).toBeAttached({timeout:20000});
  await toggleLayer(page,'PA State Game Lands');
  await expect(page.locator('#layerStatus')).toContainText(/State Game Lands: [1-9]\d* features/, {timeout:25000});
  await expect(page.locator('svg path[stroke="#65ff65"]').first()).toBeInViewport();
  await toggleLayer(page,'PGC parking and gates');
  await expect(page.locator('svg path[fill="#65ff65"][stroke="#fff"]').first()).toBeInViewport({timeout:25000});
  await toggleLayer(page,'Trout — stocked waters');
  await expect(page.locator('svg path[stroke="#38baff"]').first()).toBeInViewport({timeout:20000});
  await toggleLayer(page,'Fishing and boating access');
  await expect(page.locator('svg path[fill="#38baff"][stroke="#fff"]').first()).toBeInViewport({timeout:20000});
  expect(await page.evaluate(()=>map.getZoom())).toBe(12);
  expect(errors).toEqual([]);
});

test('live 3DEP terrain produces eligible candidates and straight-line access estimates',async({page})=>{
  test.skip(!process.env.KEYSTONE_LIVE_MAP,'Run the live provider test explicitly');
  test.setTimeout(65000);
  const errors=await setup(page,route=>route.continue());
  await page.goto('/huntscout-preview.html?embedded=1');
  page.once('dialog',dialog=>dialog.accept('40.628,-76.388'));
  await page.locator('#jump').click();
  await expect(page.locator('#selected')).toContainText('Scouting area set');
  await page.locator('#start').click();
  await tapMap(page,.43,.45);
  await expect(page.locator('#selected')).toContainText('Starting point set');
  await page.locator('#run').click();
  await expect(page.locator('#status')).toContainText(/Decoded 101 × 101 cells/, {timeout:50000});
  const candidates=await page.evaluate(()=>rankedResults.map(({type,distance,access})=>({type,distance,access})));
  expect(candidates.length).toBeGreaterThan(0);
  expect(candidates.length).toBeLessThanOrEqual(5);
  for(const candidate of candidates){
    expect(['saddle','ridge','bench','drainage']).toContain(candidate.type);
    expect(Number.isFinite(candidate.distance)).toBe(true);
    expect(candidate.access?.difficulty).toMatch(/Easy|Moderate|Difficult|Very difficult/);
  }
  expect(errors).toEqual([]);
});
