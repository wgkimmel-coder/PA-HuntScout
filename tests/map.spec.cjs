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

async function setup(page,arcgis,{tiles=false}={}){
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.hostname==='127.0.0.1')return route.continue();
    if(assets.has(url.pathname))return route.fulfill({path:assets.get(url.pathname)});
    if(/\/(query|exportImage)$/.test(url.pathname))return arcgis(route,url);
    if(tiles&&(url.hostname.endsWith('.nationalmap.gov')&&(url.pathname.endsWith('/export')||url.pathname.includes('/tile/'))
      ||url.hostname==='www.mrlc.gov'&&url.pathname==='/geoserver/mrlc_display/wms'))return arcgis(route,url);
    return route.abort();
  });
  return errors;
}

async function tapMap(page,x,y){
  const box=await page.locator('#topo').boundingBox();
  const pointer=await page.evaluate(()=>matchMedia('(pointer: coarse)').matches);
  const target=pointer?page.touchscreen.tap.bind(page.touchscreen):page.mouse.click.bind(page.mouse);
  await target(box.x+box.width*x,box.y+box.height*y);
}

async function toggleLayer(page,name){
  const button=page.getByRole('button',{name:'Layers',exact:true});
  const checkbox=page.getByLabel(name,{exact:true});
  const pointer=await page.evaluate(()=>matchMedia('(pointer: coarse)').matches);
  const method=pointer?'tap':'click';
  await button[method]();
  await checkbox[method]();
  await expect(checkbox).toBeChecked();
  await button[method]();
}

async function fieldTool(page,id){
  await page.getByRole('button',{name:'Field tools',exact:true}).click();
  await page.locator(id).click();
}

async function openGuide(page){
  await page.getByRole('navigation',{name:'Field navigation'}).getByRole('button',{name:'More',exact:true}).click();
  await page.getByRole('button',{name:'Field guide',exact:true}).click();
}

test('field navigation retains the map, accessible controls and isolated empty states',async({page})=>{
  const errors=await setup(page,route=>route.fulfill({json:collection([])}));
  await page.goto(preview);
  const nav=page.getByRole('navigation',{name:'Field navigation'});
  await expect(nav.getByRole('button',{name:'Map',exact:true})).toHaveAttribute('aria-current','page');
  await page.evaluate(()=>map.setView([40.64,-76.39],14,{animate:false}));
  await nav.getByRole('button',{name:'Saved',exact:true}).click();
  await expect(page.getByRole('region',{name:'Saved',exact:true})).toBeVisible();
  await expect(page.locator('#propertySelect')).toBeVisible();
  await nav.getByRole('button',{name:'Journal',exact:true}).click();
  await expect(page.getByRole('region',{name:'Journal',exact:true})).toBeVisible();
  await openGuide(page);
  await expect(page.getByRole('dialog',{name:'Field guide'})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button',{name:'Field guide',exact:true})).toBeFocused();
  await nav.getByRole('button',{name:'Map',exact:true}).click();
  expect(await page.evaluate(()=>map.getZoom())).toBe(14);
  await page.getByRole('button',{name:'Layers',exact:true}).click();
  for(const heading of ['Terrain','Hunting','Fishing','Habitat']){
    await expect(page.getByRole('heading',{name:heading,exact:true})).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('Samsung-sized touch layouts fit in portrait and landscape with three scrollable sheet states',async({page,context},testInfo)=>{
  test.skip(testInfo.project.name!=='mobile','Touch viewports use the mobile project');
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({...publicCenter,accuracy:10});
  await setup(page,route=>route.fulfill({json:collection([])}));
  const sizes=[{width:360,height:800},{width:412,height:915},{width:915,height:412},{width:800,height:360}];
  const primary=['#modeToggle','#toolsOpen','#panelToggle','#gpsTool','#mapSizeToggle','.mapLayersButton','.leaflet-control-zoom-in','#fieldNav button'];
  for(const viewport of sizes){
    await page.setViewportSize(viewport);
    await page.goto(preview);
    await expect(page.locator('#panel')).toHaveAttribute('data-sheet','collapsed');
    const map=page.locator('#topo');
    const collapsed=(await map.boundingBox()).height;
    await expect(page.locator('#northIndicator')).toBeVisible();
    const sizing=await page.evaluate(selectors=>{
      const controls=selectors.flatMap(selector=>[...document.querySelectorAll(selector)]);
      const rects=controls.map(el=>el.getBoundingClientRect());
      const short=rects.filter(r=>r.height<48||r.width<48).length;
      const overlap=rects.some((a,i)=>rects.slice(i+1).some(b=>
        Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1));
      return {overflow:document.documentElement.scrollWidth>innerWidth,short,overlap};
    },primary);
    expect(sizing,JSON.stringify(viewport)).toEqual({overflow:false,short:0,overlap:false});
    await page.locator('#modeToggle').tap();
    await expect(page.locator('#panel')).toHaveAttribute('data-sheet','partial');
    const partial=(await map.boundingBox()).height;
    expect(partial).toBeLessThan(collapsed);
    await page.locator('#panelToggle').tap();
    await expect(page.locator('#panel')).toHaveAttribute('data-sheet','expanded');
    const expanded=(await map.boundingBox()).height;
    expect(expanded).toBeLessThan(partial);
    expect(expanded).toBeGreaterThan(96);
    await page.locator('#run').scrollIntoViewIfNeeded();
    expect(await page.locator('#sheetScroll').evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
    await page.locator('#panelToggle').tap();
    await expect(page.locator('#panel')).toHaveAttribute('data-sheet','collapsed');
    await page.locator('#gpsTool').tap();
    await expect(page.locator('#gpsStatus')).toContainText('Following');
    await page.locator('.leaflet-control-zoom-in').tap();
    await expect(page.locator('#gpsStatus')).toContainText('Follow paused');
    await page.locator('#gpsFollow').tap();
    await expect(page.locator('#gpsStatus')).toContainText('Following');
    await page.locator('#gpsTool').tap();
  }
});

test('parking, scouting point, boundary, tab persistence, GPS and measurement',async({page,context})=>{
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({...publicCenter,accuracy:8});
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{window.testClipboard=value}}});
  });
  const errors=await setup(page,(route,url)=>route.fulfill({
    json:collection(url.searchParams.get('geometryType')==='esriGeometryPoint'?[boundary({WMU_ID:'4C'})]:[]),
  }));
  await page.goto(preview);
  const selected=page.locator('#selected');
  await expect(page.locator('#modeToggle')).toHaveText('Scout area');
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
  await fieldTool(page,'#copyPoint');
  await expect(selected).toHaveText('Coordinates copied.');
  expect(await page.evaluate(()=>testClipboard)).toMatch(/^\d+\.\d{6}, -\d+\.\d{6}$/);
  await page.locator('#drawArea').click();
  for(const [x,y] of [[.44,.40],[.56,.40],[.56,.59],[.44,.59]])await tapMap(page,x,y);
  await page.locator('#undoCorner').click();
  await expect(selected).toContainText('3 boundary corners');
  await tapMap(page,.44,.59);
  await page.locator('#drawArea').click();
  await expect(selected).toContainText('Boundary set');
  await expect(page.locator('#undoCorner')).toBeHidden();
  await page.evaluate(()=>window.setHuntMode('Map'));
  await page.evaluate(()=>window.setHuntMode('Scout'));
  await expect(page.locator('#drawArea')).toHaveText('Redraw boundary');
  await expect(page.locator('.hunt-pin')).toHaveCount(2);
  await page.locator('#clearArea').click();
  await expect(selected).toContainText('new circle center');
  await page.locator('#gpsTool').click();
  await expect(page.locator('#gpsStatus')).toContainText('GPS accuracy ±8 m');
  await page.locator('#gpsLookup').click();
  await expect(page.locator('#currentWMU')).toHaveText('GPS location: WMU 4C');
  await page.locator('#gpsTool').click();
  await fieldTool(page,'#measureTool');
  await tapMap(page,.37,.35);
  await tapMap(page,.60,.55);
  await expect(selected).toHaveText(/Measured [1-9]\d* yd/);
  await fieldTool(page,'#clearMeasure');
  await expect(selected).toContainText('Measurement cleared');
  expect(errors).toEqual([]);
});

test('moving GPS follows, pauses after a manual zoom, and recenters with in-memory breadcrumbs',async({page,context})=>{
  let requests=0;
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({...publicCenter,accuracy:8});
  const errors=await setup(page,route=>{
    requests++;
    return route.fulfill({json:collection([])});
  });
  await page.goto(preview);
  await expect(page.locator('.gps-position')).toHaveCount(0);
  await page.locator('#gpsTool').click();
  await expect(page.locator('#gpsStatus')).toContainText('Following');
  await expect(page.locator('.gps-position')).toHaveCount(1);
  await expect(page.locator('.gps-accuracy')).toHaveCount(1);
  await page.locator('#gpsTrail').check();
  const centerLat=()=>page.evaluate(()=>map.getCenter().lat);
  const moving={...publicCenter,latitude:publicCenter.latitude+.001,accuracy:12};
  await context.setGeolocation(moving);
  await expect.poll(centerLat).toBeCloseTo(moving.latitude,4);
  await expect(page.locator('.gps-breadcrumbs')).toBeAttached();
  await page.locator('.leaflet-control-zoom-in').click();
  await expect(page.locator('#gpsStatus')).toContainText('Follow paused');
  const pausedAt=await centerLat();
  const latest={...moving,latitude:moving.latitude+.001,accuracy:15};
  await context.setGeolocation(latest);
  await expect(page.locator('#gpsStatus')).toContainText('±15 m');
  expect(await centerLat()).toBeCloseTo(pausedAt,5);
  await page.locator('#gpsFollow').click();
  await expect.poll(centerLat).toBeCloseTo(latest.latitude,4);
  await page.locator('#gpsTrail').uncheck();
  await expect(page.locator('.gps-breadcrumbs')).toBeHidden();
  await page.locator('#gpsTool').click();
  await expect(page.locator('.gps-position')).toHaveCount(0);
  await expect(page.locator('#gpsPanel')).toBeHidden();
  expect(requests).toBe(0);
  expect(errors).toEqual([]);
});

test('GPS handles permission denial, weak and stale fixes, recovery and watch cleanup',async({page})=>{
  await page.addInitScript(()=>{
    const geo=navigator.geolocation;
    window.testGps={callback:null,error:null,cleared:[],watches:0};
    Object.defineProperties(geo,{
      watchPosition:{value:(callback,error)=>{
        Object.assign(window.testGps,{callback,error});
        return ++window.testGps.watches;
      }},
      clearWatch:{value:id=>window.testGps.cleared.push(id)},
    });
  });
  const errors=await setup(page,route=>route.fulfill({json:collection([])}));
  await page.goto(preview);
  const status=page.locator('#gpsStatus');
  await page.locator('#gpsTool').click();
  await page.evaluate(()=>testGps.error({code:1}));
  await expect(status).toContainText('Location permission denied');
  expect(await page.evaluate(()=>testGps.cleared)).toEqual([1]);
  await page.locator('#gpsTool').click();
  const deliver=async(accuracy,age=0)=>page.evaluate(({accuracy,age,publicCenter})=>testGps.callback({
    coords:{...publicCenter,accuracy},timestamp:Date.now()-age,
  }),{accuracy,age,publicCenter});
  await deliver(115);
  await expect(status).toContainText('Low GPS accuracy');
  await expect(page.locator('#gpsLookup')).toBeDisabled();
  await deliver(8);
  await expect(status).toContainText('Following');
  await deliver(8,31000);
  await expect(status).toContainText('Showing last known position');
  await page.evaluate(()=>testGps.error({code:2}));
  await expect(status).toContainText('GPS signal unavailable');
  await expect(page.locator('#gpsLookup')).toBeDisabled();
  await deliver(7);
  await expect(status).toContainText('GPS accuracy ±7 m');
  await page.evaluate(()=>startGuide([40.63,-76.39],'Synthetic target'));
  await expect(page.locator('#guideText')).toContainText('straight-line');
  expect(await page.evaluate(()=>testGps.watches)).toBe(2);
  await page.locator('#guideStop').click();
  expect(await page.evaluate(()=>testGps.cleared)).toEqual([1]);
  await page.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide')));
  expect(await page.evaluate(()=>testGps.cleared)).toEqual([1,2]);
  await deliver(6);
  await expect(page.locator('.gps-position')).toHaveCount(0);
  await expect(page.locator('#gpsPanel')).toBeHidden();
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
  await page.getByRole('navigation',{name:'Field navigation'}).getByRole('button',{name:'Saved',exact:true}).click();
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
  let step=0;
  const errors=await setup(page,(route,url)=>{
    const id=Number(url.pathname.split('/').at(-2));
    if(id===21)return route.fulfill({json:collection([boundary({WMU_ID:'4C'})])});
    if(id===4)return route.fulfill({json:collection([boundary({SGL:'229'})])});
    if(id===0)return route.fulfill({json:collection([feature('Point',[-76.388,40.628])])});
    if(id===3){
      if(step===1)return route.abort('internetdisconnected');
      if(step===2)return route.fulfill({json:{...collection([]),properties:{exceededTransferLimit:true}}});
      return route.fulfill({json:collection(Array.from({length:step===3?2:1},(_,i)=>
        feature('LineString',[[-76.40+i*.001,40.62],[-76.38,40.64]])))});
    }
    return route.fulfill({json:collection([])});
  });
  await page.goto(preview);
  await fieldTool(page,'#tremont');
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
  for(step=1;step<=3;step++){
    const refresh=page.waitForResponse(r=>r.url().includes('/PAFishBoat/MapServer/2/query?'));
    await page.evaluate(()=>map.panBy([15,0],{animate:false}));
    await refresh;
    if(step<3){
      await expect(page.locator('#layerStatus')).toContainText('showing previous results');
      await expect(fish).toHaveCount(1);
    }else{
      await expect(fish).toHaveCount(2);
      await expect(page.locator('#layerStatus')).toContainText('Stocked trout waters: 2 features');
    }
  }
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
  await toggleLayer(page,'PGC roads and trails (preview)');
  await expect(page.locator('svg path[stroke="#d59d63"]').first()).toBeInViewport({timeout:20000});
  await toggleLayer(page,'PGC ponds and wetlands (preview)');
  await expect(page.locator('svg path[stroke="#53c8bb"]').first()).toBeInViewport({timeout:25000});
  await toggleLayer(page,'Trout — stocked waters');
  await expect(page.locator('svg path[stroke="#38baff"]').first()).toBeInViewport({timeout:20000});
  await toggleLayer(page,'Fishing and boating access');
  await expect(page.locator('svg path[fill="#38baff"][stroke="#fff"]').first()).toBeInViewport({timeout:20000});
  expect(await page.evaluate(()=>map.getZoom())).toBe(12);
  expect(errors).toEqual([]);
});

test('bundled preview boots without CDNs and never reads a preexisting waypoint payload',async({page},testInfo)=>{
  const {execFileSync}=require('node:child_process');
  const {join}=require('node:path');
  const folder=testInfo.outputPath('preview');
  require('node:fs').mkdirSync(testInfo.outputDir,{recursive:true});
  execFileSync(process.execPath,[join(__dirname,'../scripts/build-preview.cjs'),folder]);
  await page.addInitScript(()=>{
    localStorage.setItem('pahuntscout1','{"properties":["Do not read"]}');
    const getItem=Storage.prototype.getItem;
    window.waypointReads=0;
    Storage.prototype.getItem=function(key){
      if(key==='pahuntscout1')window.waypointReads++;
      return getItem.call(this,key);
    };
  });
  const errors=await setup(page,route=>route.abort());
  const externalScripts=[];
  page.on('request',request=>{
    if(['stylesheet','script'].includes(request.resourceType())&&!request.url().startsWith('http://127.0.0.1:8765/')){
      externalScripts.push(request.url());
    }
  });
  await page.route('**/isolated/**',route=>{
    const path=new URL(route.request().url()).pathname.slice('/isolated/'.length);
    return route.fulfill({path:join(folder,path||'index.html')});
  });
  await page.goto('/isolated/');
  await expect(page.locator('.leaflet-map-pane')).toBeAttached();
  await expect(page.locator('#propertySelect')).toBeDisabled();
  await expect(page.getByRole('link',{name:'Saved data'})).toHaveCount(0);
  await openGuide(page);
  await expect(page.getByRole('dialog',{name:'Field guide'})).toBeVisible();
  expect(await page.evaluate(()=>[window.waypointReads,localStorage.pahuntscout1])).toEqual([0,'{"properties":["Do not read"]}']);
  expect(externalScripts).toEqual([]);
  expect(errors).toEqual([]);
});

test('field guide links to official current information and opens mapped trout layers',async({page})=>{
  const errors=await setup(page,(route,url)=>{
    const id=Number(url.pathname.split('/').at(-2));
    const trout=[3,9,15,25,31].includes(id);
    const locations=[[-76.393,40.626],[-76.383,40.630]];
    const result=trout?[feature('LineString',locations,{WtrName:'<b>Test stream</b>',Spec_Reg:'Mapped program',Reg_Link:'https://example.invalid'})]:[];
    return route.fulfill({json:collection(result)});
  });
  await page.goto(preview);
  await page.evaluate(({latitude,longitude})=>map.setView([latitude,longitude],14),publicCenter);
  const guide=page.getByRole('dialog',{name:'Field guide'});
  const species=guide.getByLabel('Species');
  const layer=guide.getByLabel('Map layer');
  for(const value of ['squirrel','rabbit','grouse','pheasant','deer','bass','walleye']){
    await openGuide(page);
    await species.selectOption(value);
    await expect(guide.getByRole('link').first()).toHaveAttribute('href',/^https:\/\/www\.pa\.gov\/agencies\//);
    await guide.getByRole('button',{name:'Close field guide'}).click();
  }
  for(const [name,color] of [
    ['Trout — stocked waters','#38baff'],['Trout — Class A wild streams','#97e175'],
    ['Trout — natural reproduction','#ae9cec'],['Trout — wilderness streams','#69e4d1'],
    ['Fishing special regulations','#ffd26b'],
  ]){
    await openGuide(page);
    await species.selectOption('trout');
    await expect(guide.getByRole('link',{name:'Current adult trout stocking schedule (PFBC)'}))
      .toHaveAttribute('href','https://fbweb.pa.gov/TroutStocking');
    await layer.selectOption(name);
    await guide.getByRole('button',{name:'Show on map'}).click();
    await expect(page.locator('svg path[stroke="'+color+'"]').first()).toBeVisible();
  }
  await page.locator('svg path[stroke="#ffd26b"]').first().click();
  const popup=page.locator('.leaflet-popup');
  await expect(popup).toContainText('<b>Test stream</b>');
  await expect(popup).toContainText('Mapped regulation label: Mapped program');
  await expect(popup.getByRole('link',{name:'Check current PFBC fishing regulations'}))
    .toHaveAttribute('href','https://www.pa.gov/agencies/fishandboat/fishing/regulations');
  await popup.getByRole('button',{name:'Select this point'}).click();
  await expect(page.locator('.leaflet-popup')).toHaveCount(0);
  await expect(page.locator('#selected')).toContainText('Tap Scout');
  expect(errors).toEqual([]);
});

test('official MRLC cover, DCNR openings and PGC pheasant allocation sites render',async({page})=>{
  test.skip(!process.env.KEYSTONE_LIVE_MAP,'Run the live provider test explicitly');
  test.setTimeout(100000);
  const errors=await setup(page,route=>route.continue(),{tiles:true});
  await page.goto(preview);
  await page.evaluate(()=>map.setView([39.7449,-78.046],14));
  await toggleLayer(page,'State Forest openings');
  await expect(page.locator('svg path[stroke="#d1a54a"]').first()).toBeInViewport({timeout:20000});
  await toggleLayer(page,'USGS land cover (2021)');
  await expect.poll(()=>page.evaluate(()=>Object.values(landCover._tiles)
    .some(tile=>tile.el.complete&&tile.el.naturalWidth===256)),{timeout:35000}).toBe(true);
  await page.evaluate(()=>map.setView([39.89467,-78.2121],14));
  await toggleLayer(page,'PGC pheasant allocation sites');
  await expect(page.locator('svg path[fill="#eecd67"]').first()).toBeInViewport({timeout:25000});
  expect(errors).toEqual([]);
});

test('a raster layer reports an outage and clears the error after fresh tiles load',async({page})=>{
  let outage=true;
  const errors=await setup(page,(route,url)=>{
    if(url.pathname.endsWith('/export')&&!outage)return route.fulfill({path:require('node:path').join(__dirname,'../icon-192.png')});
    return route.abort('internetdisconnected');
  },{tiles:true});
  await page.goto(preview);
  await toggleLayer(page,'USGS contours');
  await expect(page.locator('#layerStatus')).toContainText('USGS contours: provider tile error');
  outage=false;
  await page.evaluate(()=>usContours.redraw());
  await expect(page.locator('#layerStatus')).toContainText('USGS contours: tiles received');
  expect(errors).toEqual([]);
});

test('official contour and hydrography tiles load',async({page})=>{
  test.skip(!process.env.KEYSTONE_LIVE_MAP,'Run the live provider test explicitly');
  test.setTimeout(110000);
  const errors=await setup(page,route=>route.continue(),{tiles:true});
  const failures=new Set();
  page.on('response',response=>{
    const url=new URL(response.url());
    if((url.pathname.endsWith('/export')||url.pathname.includes('/USGSHydroCached/'))&&response.status()>=400)failures.add(url.hostname+' HTTP '+response.status());
  });
  await page.goto(preview);
  await page.evaluate(()=>map.setView([40.62,-76.38],13,{animate:false}));
  const hasTile=name=>page.evaluate(name=>Object.values(overlayChoices[name]?._tiles??topo._tiles)
    .some(tile=>tile.el.complete&&tile.el.naturalWidth===256),name);
  await expect.poll(()=>hasTile('Topographic'),{timeout:25000}).toBe(true);
  for(const name of ['USGS contours','USGS hydrography']){
    await toggleLayer(page,name);
    try{
      await expect.poll(()=>hasTile(name),{timeout:12000}).toBe(true);
    }catch{
      console.warn(name+' timed out on the first tile load. '+[...failures].join(', '));
      await page.evaluate(name=>overlayChoices[name].redraw(),name);
      await expect.poll(()=>hasTile(name),{timeout:20000,message:name+' must render a live tile after redraw'}).toBe(true);
    }
  }
  expect(errors).toEqual([]);
});

const gameLands=[
  {id:229,lat:40.62454,lng:-76.36951},
  {id:176,lat:40.77268,lng:-77.96240},
  {id:203,lat:40.62880,lng:-80.11712},
];

for(const {id,lat,lng} of gameLands){
 test('live 3DEP and boundary filtering in State Game Lands '+id,async({page})=>{
  test.skip(!process.env.KEYSTONE_LIVE_MAP,'Run the live provider test explicitly');
  test.setTimeout(70000);
  const errors=await setup(page,route=>route.continue());
  await page.goto('/huntscout-preview.html?embedded=1');
  page.once('dialog',dialog=>dialog.accept(lat+','+lng));
  await fieldTool(page,'#jump');
  await expect(page.locator('#selected')).toContainText('Scouting area set');
  await page.locator('#start').click();
  await tapMap(page,.43,.45);
  await expect(page.locator('#selected')).toContainText('Starting point set');
  await page.getByText('Optional search settings').click();
  await page.locator('#landMode').selectOption('sgl');
  const boundaryResponse=page.waitForResponse(r=>r.ok()&&r.url().includes('/PennsylvaniaGameCommission/MapServer/4/query'));
  await page.locator('#run').click();
  await expect(page.locator('#status')).toContainText(/Decoded 101 × 101 cells/, {timeout:55000});
  const boundaries=await (await boundaryResponse).json();
  const land=boundaries.features.filter(f=>Number(f.properties.SGL)===id);
  expect(land.length).toBeGreaterThan(0);
  const candidates=await page.evaluate(features=>rankedResults.map(({type,distance,access,x,y,ll})=>({
    type,distance,access,inLand:landContains(features,...ll),withinRadius:Math.hypot(x-50,y-50)*10<=457.2,
  })),land);
  expect(candidates.length).toBeGreaterThan(0);
  expect(candidates.length).toBeLessThanOrEqual(5);
  const cards=page.locator('#resultsList .scoutResult');
  await expect(cards).toHaveCount(candidates.length);
  await expect(cards.first().locator('strong')).toHaveText(/^1\. .+/);
  await expect(cards.first().locator('span')).toContainText('yd straight-line');
  for(const candidate of candidates){
    expect(['saddle','ridge','bench','drainage']).toContain(candidate.type);
    expect(Number.isFinite(candidate.distance)).toBe(true);
    if(candidate.access)expect(candidate.access.difficulty).toMatch(/Easy|Moderate|Difficult|Very difficult/);
    expect(candidate.inLand&&candidate.withinRadius).toBe(true);
  }
  console.log('SGL '+id+' candidates: '+candidates.map(candidate=>candidate.type).join(', '));
  expect(errors).toEqual([]);
 });
}
