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
    if(tiles&&(url.hostname.endsWith('.nationalmap.gov')&&(url.pathname.endsWith('/export')||url.pathname.endsWith('/WMSServer')||url.pathname.includes('/tile/'))
      ||url.hostname==='www.mrlc.gov'&&url.pathname==='/geoserver/mrlc_display/NLCD_2021_Land_Cover_L48/wms'
      ||url.hostname==='server.arcgisonline.com'&&url.pathname.startsWith('/ArcGIS/rest/services/World_Imagery/MapServer/tile/')))return arcgis(route,url);
    return route.abort();
  });
  return errors;
}

async function simulateCourse(page){
  await page.addInitScript(()=>{
    Object.defineProperty(navigator.geolocation,'watchPosition',{value:callback=>{
      window.deliverCourse=coords=>callback({coords,timestamp:Date.now()});
      return 1;
    }});
    Object.defineProperty(navigator.geolocation,'clearWatch',{value:()=>{}});
  });
}

async function tapMap(page,x,y){
  const box=await page.locator('#topo').boundingBox();
  const pointer=await page.evaluate(()=>matchMedia('(pointer: coarse)').matches);
  const target=pointer?page.touchscreen.tap.bind(page.touchscreen):page.mouse.click.bind(page.mouse);
  await target(box.x+box.width*x,box.y+box.height*y);
}

const compact=page=>page.locator('#mobileActions').isVisible();
async function toggleLayer(page,name){
  const mobile=await compact(page);
  const button=page.getByRole('button',{name:'Layers',exact:true});
  const checkbox=page.getByLabel(name,{exact:true});
  await button.click();
  await checkbox.click();
  await expect(checkbox).toBeChecked();
  if(mobile)await page.getByRole('button',{name:'Back to map',exact:true}).click();
  else await button.click();
}

async function openTools(page){
  if(await page.locator('#toolsDialog').isVisible())return;
  if(await compact(page))await page.locator('#mobileTools').click();
  else await page.locator('#toolsOpen').click();
}

async function fieldTool(page,id){
  await openTools(page);
  await page.locator(id).click();
}

async function closeToolsIfOpen(page){
  const tools=page.locator('#toolsDialog');
  if(await tools.isVisible())await tools.getByRole('button',{name:'Back to map',exact:true}).click();
}

const guideBack=page=>page.locator('#guideBack');
const guideRows=page=>page.locator('#guideBrowse');
const guideTopic=(page,name)=>guideRows(page).getByRole('button',{name,exact:true}).click();
async function guidePath(page,...names){
  while(await guideBack(page).isVisible()){
    await Promise.all([page.waitForEvent('framenavigated'),guideBack(page).click()]);
  }
  for(const name of names)await guideTopic(page,name);
}
async function openGuide(page){
  await fieldTool(page,'#toolsFieldGuide');
}

async function scoutStep(page,step){
  if(await compact(page)){
    if(!(await page.locator('#mobileScoutScreen').isVisible())){
      await page.evaluate(()=>{
        window.testSuppressScan=event=>event.stopImmediatePropagation();
        document.getElementById('run').addEventListener('click',window.testSuppressScan,true);
      });
      await page.locator('#mobileScout').click();
      await page.evaluate(()=>{
        const run=document.getElementById('run');
        run.removeEventListener('click',window.testSuppressScan,true);
      });
    }
    await page.locator('[data-scout-step='+step+']').click();
  }
}

async function gpsOn(page){
  if(await compact(page))await page.locator('#mobileGps').click();
  else await page.locator('#gpsTool').click();
}
async function gpsOff(page){
  if(await compact(page))await fieldTool(page,'#gpsTool');
  else await page.locator('#gpsTool').click();
}
async function gpsOption(page,id,method='click'){
  const mobile=await compact(page);
  if(mobile){
    await fieldTool(page,'#settingsOpen');
    await page.locator('#gpsSettingsSection summary').click();
  }
  await page.locator(id)[method]();
  if(mobile){
    await page.getByRole('button',{name:'Back to Field tools',exact:true}).click();
    await closeToolsIfOpen(page);
  }
}

test('3D Terrain loads on demand and closes safely if the renderer fails',async({page})=>{
  await setup(page,route=>route.abort());
  let rendererRequests=0;
  await page.route('**/vendor/maplibre-5.16.0.js',route=>{
    rendererRequests++;
    return route.abort();
  });
  await page.goto(preview);
  const dialog=page.getByRole('dialog',{name:'3D Terrain'});
  const frame=dialog.locator('iframe');
  await expect(dialog).toBeHidden();
  expect(rendererRequests).toBe(0);
  await page.getByRole('button',{name:'Layers',exact:true}).click();
  await page.getByRole('button',{name:'3D Terrain',exact:true}).click();
  await expect(frame.contentFrame().getByRole('status')).toHaveText('The 3D viewer could not load.');
  expect(rendererRequests).toBe(1);
  await dialog.getByRole('button',{name:'Back to 2D'}).click();
  await expect(frame).toHaveCount(0);
  await expect(page.locator('#topo')).toBeVisible();
});

test('local KML and KMZ imports render, persist, toggle and delete independently',async({page})=>{
  await setup(page,route=>route.abort());
  const records='{"points":[{"name":"Untouched waypoint","lat":40.5,"lon":-76.5}],"logs":[{"notes":"Untouched journal"}],"properties":[{"name":"Untouched property"}]}';
  await page.addInitScript(value=>{
    if(localStorage.getItem('pahuntscout1')===null)localStorage.setItem('pahuntscout1',value);
  },records);
  await page.goto(preview);
  const openLayers=()=>page.getByRole('button',{name:'Layers',exact:true}).click();
  const section=page.locator('.kmlImports');
  const disclosure=section.getByText('Import KML/KMZ',{exact:true});
  const upload=section.getByLabel('Choose KML or KMZ file');
  const point=page.locator('#topo path.kmlImportPoint');
  const paths=page.locator('#topo path[stroke="#45d1ed"]:not(.kmlImportPoint)');
  const kml=`<kml xmlns="http://www.opengis.net/kml/2.2"><Document>
    <Placemark><name>Water stop</name><description><![CDATA[<b>Bring a filter</b><script>window.kmlExecuted=true</script>]]></description><Point><coordinates>-76.389,40.629</coordinates></Point></Placemark>
    <Placemark><name>Footpath</name><MultiGeometry><LineString><coordinates>-76.405,40.62 -76.4,40.622</coordinates></LineString></MultiGeometry></Placemark>
    <Placemark><name>Area</name><Polygon><outerBoundaryIs><LinearRing><coordinates>-76.403,40.632 -76.4,40.632 -76.4,40.635 -76.403,40.632</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark>
  </Document></kml>`;
  await openLayers();
  await disclosure.click();
  await upload.setInputFiles({name:'Tremont.kml',mimeType:'application/vnd.google-earth.kml+xml',buffer:Buffer.from(kml)});
  await expect(point).toHaveCount(1);
  await expect(paths).toHaveCount(2);
  const center=await page.evaluate(()=>map.getCenter());
  expect(center.lat).toBeCloseTo(40.628,2);
  expect(center.lng).toBeCloseTo(-76.397,2);
  await point.click();
  await expect(page.locator('.kmlImportPopup')).toContainText('Water stop');
  await expect(page.getByRole('button',{name:'Delete Waypoint',exact:true})).toHaveCount(0);
  await expect(page.locator('.kmlImportPopup')).toContainText('Bring a filter');
  await expect(page.locator('.kmlImportPopup').filter({hasText:'Water stop'})).not.toContainText('window.kmlExecuted');
  const drive=page.getByRole('link',{name:'Drive Here',exact:true});
  await expect(drive).toHaveAttribute('href','https://www.google.com/maps/dir/?api=1&destination=40.629%2C-76.389&travelmode=driving');
  await page.evaluate(()=>map.closePopup());
  const selected=[40.621234567891,-76.401234567891];
  await page.evaluate(point=>{
    map.eachLayer(layer=>{
      if(layer instanceof L.Polyline&&!(layer instanceof L.Polygon)&&layer.options.color==='#45d1ed')
       layer.fire('click',{latlng:L.latLng(point)});
    });
  },selected);
  await expect(page.locator('.leaflet-popup-content').filter({hasText:'Footpath'}).getByRole('link',{name:'Drive Here'})).toHaveAttribute('href','https://www.google.com/maps/dir/?api=1&destination=40.621234567891%2C-76.401234567891&travelmode=driving');
  expect(await page.evaluate(()=>window.kmlExecuted)).toBeUndefined();
  await openLayers();
  await upload.setInputFiles({name:'Camp.kmz',mimeType:'application/vnd.google-earth.kmz',buffer:Buffer.from('UEsDBBQAAAAIAK4Kkl3MSRH/lQAAANYAAAAHAAAAZG9jLmttbE2OUQrCMBBEr1L6rdlSQwVZA4IHKN4gpFsbmmxCEq3H14pgf+fNDA9n76qXd5zP9VRKPAEsyyJCJL7bLJgKfBrQirZWeA3m4YmLwt5pQ16nWSFrT+qSzGSfVBntI8I3woGySTYWG1jdSA9VGEdnmRC2BPtg10cTQhos60JZ7Y+dkM1hJxvRSYmwZQi/AWwc4G+26qo3UEsBAhQDFAAAAAgArgqSXcxJEf+VAAAA1gAAAAcAAAAAAAAAAAAAAIABAAAAAGRvYy5rbWxQSwUGAAAAAAEAAQA1AAAAugAAAAAA','base64')});
  await expect(point).toHaveCount(2);
  await page.reload();
  await expect(point).toHaveCount(2);
  await expect(paths).toHaveCount(2);
  await openLayers();
  await disclosure.click();
  await section.getByRole('checkbox',{name:'Tremont.kml',exact:true}).uncheck();
  await expect(paths).toHaveCount(0);
  await expect(point).toHaveCount(1);
  await page.reload();
  await expect(point).toHaveCount(1);
  await expect(paths).toHaveCount(0);
  await openLayers();
  await disclosure.click();
  await section.getByRole('checkbox',{name:'Tremont.kml',exact:true}).check();
  await section.getByRole('button',{name:'Delete imported layer Camp.kmz',exact:true}).click();
  await expect(paths).toHaveCount(2);
  await expect(point).toHaveCount(1);
  await upload.setInputFiles({name:'invalid.kml',mimeType:'application/vnd.google-earth.kml+xml',buffer:Buffer.from('<!DOCTYPE kml><kml/>')});
  await expect(section.getByRole('status')).toContainText('document types');
  await page.reload();
  await expect(point).toHaveCount(1);
  expect(await page.evaluate(()=>localStorage.getItem('pahuntscout1'))).toBe(records);
});

test('2D map hold or right-click opens driving directions and leaves state intact',async({page,context})=>{
  await setup(page,route=>route.abort());
  await context.route('https://www.google.com/maps/dir/**',route=>route.fulfill({body:'Directions test destination'}));
  await page.goto(preview);
  const box=await page.locator('#topo').boundingBox();
  const x=Math.round(box.x+box.width*.38),y=Math.round(box.y+box.height*.46);
  const mobile=await compact(page);
  const drive=page.getByRole('link',{name:'Drive Here',exact:true});
  const snapshot=()=>page.evaluate(()=>({center:map.getCenter(),zoom:map.getZoom(),point:fieldPoint}));
  const before=await snapshot();
  const expected=await page.evaluate(([clientX,clientY])=>{
    const point=map.mouseEventToLatLng({clientX,clientY});
    return point.lat+','+point.lng;
  },[x,y]);
  const touch=mobile?await context.newCDPSession(page):null;
  async function gesture({pan=false}={}){
    if(touch){
      await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      if(pan)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+32,y:y+20}]});
      await page.waitForTimeout(700);
      await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }else await page.mouse.click(x,y,{button:'right'});
  }
  await expect(drive).toHaveCount(0);
  await gesture();
  await expect(drive).toBeVisible();
  const href=new URL(await drive.getAttribute('href'));
  expect(href.searchParams.get('destination')).toBe(expected);
  expect(href.searchParams.get('travelmode')).toBe('driving');
  expect(href.searchParams.has('origin')).toBe(false);
  const [directions]=await Promise.all([context.waitForEvent('page'),drive.click()]);
  await directions.waitForLoadState();
  expect(directions.url()).toBe(href.href);
  await directions.close();
  expect(await snapshot()).toEqual(before);
  await page.evaluate(()=>{map.closePopup();document.getElementById('measureTool').click()});
  await gesture();
  await expect(drive).toHaveCount(0);
  expect(await page.evaluate(()=>measurePoints.length)).toBe(mobile?1:0);
  await page.evaluate(()=>document.getElementById('measureTool').click());
  if(mobile){
    await gesture({pan:true});
    await expect(drive).toHaveCount(0);
  }
});

test('Measure shows cumulative geographic distance and clears its map label',async({page})=>{
  await setup(page,route=>route.abort());
  await page.goto(preview);
  await page.evaluate(()=>map.setView([40.63,-76.378],13));
  await fieldTool(page,'#measureTool');
  const add=point=>page.evaluate(point=>map.fire('click',{latlng:L.latLng(point)}),point);
  const label=page.locator('.leaflet-tooltip.measureDistance');
  await add([40.628,-76.388]);
  await expect(label).toHaveCount(0);
  await add([40.633,-76.388]);
  // A 0.005° latitude change is about 556 metres at Tremont.
  await expect(label).toHaveText('608 yd');
  await expect(label).toBeVisible();
  await add([40.633,-76.368]);
  // The eastward leg adds about 1,688 metres. The label includes both legs.
  await expect(label).toHaveText('1.39 mi');
  expect(await page.evaluate(()=>measureLine.getTooltip().getLatLng())).toMatchObject({lat:40.633,lng:-76.368});
  await fieldTool(page,'#measureTool');
  await expect(label).toBeVisible();
  for(const name of ['Satellite','Hybrid','Topographic']){
    await page.getByRole('button',{name:'Layers',exact:true}).click();
    await page.getByLabel(name,{exact:true}).check();
    if(await compact(page))await page.getByRole('button',{name:'Back to map',exact:true}).click();
    else await page.getByRole('button',{name:'Layers',exact:true}).click();
    await expect(label).toBeVisible();
    await expect(label).toHaveText('1.39 mi');
    await expect(label).toHaveCSS('background-color','rgb(23, 36, 29)');
  }
  await fieldTool(page,'#clearMeasure');
  await expect(label).toHaveCount(0);
  expect(await page.evaluate(()=>measureLine.getLatLngs())).toEqual([]);
});

test('Elevation Profile draws a route and reports estimated and missing terrain',async({page})=>{
  await setup(page,route=>route.abort());
  await page.goto(preview);
  await page.evaluate(()=>{
    map.setView([40.63,-76.378],13);
    loadElevation=async({east,north})=>{
      const grid=Array.from({length:105},(_,row)=>Array(105).fill(300-row));
      return {bbox:[east-525,north-525,east+525,north+525],spacing:10,grid};
    };
  });
  await fieldTool(page,'#elevationOpen');
  const panel=page.getByRole('region',{name:'Elevation profile'});
  const finish=panel.getByRole('button',{name:'Finish'});
  const add=point=>page.evaluate(point=>map.fire('click',{latlng:L.latLng(point)}),point);
  await expect(finish).toBeDisabled();
  await add([40.628,-76.388]);
  await add([40.629,-76.388]);
  await add([40.629,-76.387]);
  await finish.click();
  await expect(panel).toContainText(/Distance 214 yd.*Start.*End.*High.*Low.*Ascent.*Descent/);
  await expect(panel.getByRole('img')).toBeVisible();
  await panel.getByRole('button',{name:'Clear'}).click();
  await expect(finish).toBeDisabled();
  await expect(panel.getByRole('img')).toBeHidden();
  await page.evaluate(()=>{loadElevation=async()=>{throw Error('unavailable')}});
  await add([40.628,-76.388]);
  await add([40.629,-76.388]);
  await finish.click();
  await expect(panel).toContainText('Ascent and descent unavailable');
  await expect(panel.getByRole('img')).toBeHidden();
  await panel.getByRole('button',{name:'Close'}).click();
  await expect(panel).toBeHidden();
  expect(await page.evaluate(()=>measuring)).toBe(false);
});

test('Historical Imagery switches years and reports missing coverage without changing map state',async({page})=>{
  await setup(page,route=>route.abort());
  const requests=[];
  const full='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQI12NgaGD4DwAChAGAAQA5ZwAAAABJRU5ErkJggg==';
  const empty='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVQI12NgAAIAAAUAAeImBZsAAAAASUVORK5CYII=';
  await page.route('https://imagery.pasda.psu.edu/**',route=>{
    const url=new URL(route.request().url());
    requests.push(url);
    return route.fulfill({contentType:'image/png',body:Buffer.from(url.pathname.includes('2004')?empty:full,'base64')});
  });
  await page.goto(preview);
  const view=await page.evaluate(()=>{
    map.setView([40.628,-76.388],14,{animate:false});
    L.marker(map.getCenter(),{title:'Existing marker'}).addTo(map);
    return [map.getCenter(),map.getZoom()];
  });
  await page.getByRole('button',{name:'Layers',exact:true}).click();
  const toggle=page.getByLabel('Historical Imagery',{exact:true});
  const year=page.getByLabel('Acquisition year');
  const opacity=page.getByRole('slider',{name:'Historical imagery opacity'});
  const image=page.locator('img[alt*="historical aerial imagery"]');
  const status=page.locator('.historicalStatus');
  await expect(toggle).not.toBeChecked();
  await expect(year).toBeHidden();
  expect(requests).toHaveLength(0);
  await toggle.check();
  await expect(year).toHaveValue('2024');
  await expect(status).toHaveText('USDA NAIP 2024 · PASDA');
  await expect(image).toHaveCount(1);
  await opacity.fill('30');
  await expect(image).toHaveCSS('opacity','0.3');
  await year.selectOption('2004');
  await expect(status).toContainText('No coverage');
  await expect(image).toHaveCount(0);
  await year.selectOption('2017');
  await expect(status).toHaveText('USDA NAIP 2017 · PASDA');
  await expect(image).toHaveCSS('opacity','0.3');
  expect(requests.map(url=>url.pathname.split('/').at(-3))).toEqual(['NAIP2024','NAIP2004_WEB','NAIP2017WEB']);
  // Mobile menu resize can round the Leaflet center by a fraction of a pixel.
  const after=await page.evaluate(([center,zoom])=>({
    zoom:map.getZoom(),offset:map.project(map.getCenter(),zoom).distanceTo(map.project(center,zoom)),
  }),view);
  expect(after.zoom).toBe(view[1]);
  expect(after.offset).toBeLessThan(1);
  await expect(page.locator('[title="Existing marker"]')).toHaveCount(1);
  await toggle.uncheck();
  await expect(year).toBeHidden();
  await expect(image).toHaveCount(0);
});

test('Hunter Access distinguishes tiers and links only mapped parking',async({page})=>{
  await setup(page,route=>route.abort());
  const calls=[];
  await page.route('https://pgcgis.pa.gov/arcgis/rest/services/LRO/**',route=>{
    const url=new URL(route.request().url()),id=Number(url.pathname.split('/').at(-2));
    calls.push(url);
    if(id===900)return route.fulfill({json:collection([boundary({
      GISUnitID:1002115,TierType:'Tier 2',Restrictions:'Archery only',SundayHunt:'No',
    })])});
    if(id===902)return route.fulfill({json:collection([boundary({
      GISUnitID:1002115,TierType:'Tier 3',Restrictions:'Observe posted areas',
    })])});
    if(id===901)return route.fulfill({json:collection([])});
    if(id===300)return route.fulfill({json:collection([{type:'Feature',geometry:null,properties:{unit_id:1002115,area_ac:90.3}}])});
    if(id===100)return route.fulfill({json:collection([
      feature('Point',[-76.385,40.625],{unit_id:1002115,parking_area_name:'Designated parking',
        latitude:40.625,longitude:-76.385}),
      feature('Point',[-76.385,40.625],{unit_id:999,parking_area_name:'Unrelated parking',
        latitude:40.625,longitude:-76.385}),
    ])});
    return route.abort();
  });
  await page.goto(preview);
  await page.evaluate(()=>map.setView([40.628,-76.388],14));
  const layers=page.getByRole('button',{name:'Layers',exact:true});
  await layers.click();
  const toggle=page.getByLabel('Hunter Access',{exact:true});
  await expect(toggle).not.toBeChecked();
  expect(calls).toHaveLength(0);
  await toggle.check();
  const legend=page.locator('.hunterAccessLegend');
  await expect(legend).toContainText('Open Access');
  await expect(legend).toContainText('Reservation Required');
  await expect(legend).toContainText('Landowner Permission Required');
  const close=async()=>{
    if(await compact(page))await page.getByRole('button',{name:'Back to map',exact:true}).click();
    else await layers.click();
  };
  await close();
  const shape=page.locator('#topo path[stroke="#54afe1"]');
  await expect(shape).toHaveCount(1);
  await shape.click();
  const popup=(await compact(page))?page.getByRole('dialog',{name:'Hunter Access'}):page.locator('.leaflet-popup');
  await expect(popup).toContainText('Big or small game · Reservation Required');
  await expect(popup).toContainText('Waterfowl · Landowner Permission Required');
  await expect(popup).toContainText('Restrictions: Archery only');
  await expect(popup).toContainText('Mapped property acreage: 90.3 ac');
  await expect(popup).not.toContainText('Unrelated parking');
  await expect(popup.getByRole('link',{name:'Drive Here'})).toHaveAttribute('href',
    'https://www.google.com/maps/dir/?api=1&destination=40.625%2C-76.385&travelmode=driving');
  await expect(popup.getByRole('link',{name:'Open PGC reservations'})).toHaveAttribute('href',
    'https://pgcdatacollection.pa.gov/HunterAccessProgram/Reservation/Index/1002115GT1');
  expect(calls.every(url=>url.searchParams.has('geometry'))).toBe(true);
  await page.getByRole('button',{name:'Close popup'}).click();
  await layers.click();
  await toggle.uncheck();
  await close();
  await expect(shape).toHaveCount(0);
});

test('Stream Conditions shows actual units, stale readings and same-gauge trends',async({page})=>{
  await setup(page,route=>route.abort());
  const now=Date.now(),calls=[];
  const gauge=(code,value,unit,age)=>feature('Point',[-76.388,40.628],{
    parameter_code:code,value,unit_of_measure:unit,monitoring_location_id:'USGS-01572025',
    time_series_id:code,time:new Date(now-age).toISOString(),approval_status:'Provisional',
  });
  await page.route('https://api.waterdata.usgs.gov/ogcapi/v1/collections/**',route=>{
    const url=new URL(route.request().url());
    calls.push(url);
    if(url.pathname.includes('/latest-continuous/'))return route.fulfill({json:collection([
      gauge('00010','10','degC',2000),gauge('00060','120','ft^3/s',2000),gauge('00065','2.3','ft',10800000),
    ])});
    if(url.pathname.includes('/monitoring-locations/'))return route.fulfill({json:collection([
      feature('Point',[-76.388,40.628],{id:'USGS-01572025',monitoring_location_name:'Synthetic Creek'}),
    ])});
    return route.fulfill({json:collection([gauge('00060','100','ft^3/s',3602000)])});
  });
  await page.goto(preview);
  await page.evaluate(()=>map.setView([40.628,-76.388],14));
  const layers=page.getByRole('button',{name:'Layers',exact:true});
  await layers.click();
  const toggle=page.getByLabel('Stream Conditions',{exact:true});
  await expect(toggle).not.toBeChecked();
  expect(calls).toHaveLength(0);
  await toggle.check();
  const close=async()=>{
    if(await compact(page))await page.getByRole('button',{name:'Back to map',exact:true}).click();
    else await layers.click();
  };
  await close();
  const marker=page.locator('.streamGaugePin');
  await expect(marker).toHaveCount(1);
  expect(calls[0].searchParams.has('bbox')).toBe(true);
  expect(calls[1].searchParams.get('filter')).toContain("state_code = '42'");
  await marker.click();
  const popup=(await compact(page))?page.getByRole('dialog',{name:'Stream Conditions'}):page.locator('.leaflet-popup');
  await expect(popup).toContainText('Synthetic Creek');
  await expect(popup).toContainText('Water temperature: 50.0 °F');
  await expect(popup).toContainText('Streamflow: 120 CFS');
  await expect(popup).toContainText(/Gauge height: 2.3 ft.*stale/);
  await expect(popup).toContainText('Trend: Rising · streamflow over 60 min');
  await expect(popup).toContainText('Last available reading');
  await expect(popup.getByRole('link',{name:'USGS gauge 01572025'})).toBeVisible();
  await page.getByRole('button',{name:'Close popup'}).click();
  await layers.click();
  await toggle.uncheck();
  await close();
  await expect(marker).toHaveCount(0);
});

test('Outdoor Attractions loads park boundaries and uses verified driving coordinates',async({page})=>{
  const requests=[];
  await setup(page,(route,url)=>{
    const id=Number(url.pathname.split('/').at(-2));
    if(!url.pathname.includes('/Parks/State_Parks/'))return route.abort();
    requests.push({id,geometry:url.searchParams.get('geometry'),fields:url.searchParams.get('outFields')});
    if(id===3){
      const park=feature('Point',[-76.379,40.629],{
        PARK_NAME:'Example State Park',PARK_WEB_LINK:'https://www.pa.gov/',
        NAVIGATION_LATITUDE:40.625,NAVIGATION_LONGITUDE:-76.385,
        HIKING:'Yes',ADA_HIKING:'Yes',
      });
      return route.fulfill({json:collection([park,park])});
    }
    if(id===9)return route.fulfill({json:collection([boundary({PARK_NAME:'Example State Park'})])});
    return route.abort();
  });
  await page.goto(preview);
  await page.evaluate(()=>map.setView([40.63,-76.38],14));
  const layers=page.getByRole('button',{name:'Layers',exact:true});
  await layers.click();
  await expect(page.getByRole('heading',{name:'Outdoor Attractions'})).toBeVisible();
  await expect(page.getByLabel('State Parks',{exact:true})).not.toBeChecked();
  expect(requests).toHaveLength(0);
  await page.getByLabel('State Parks',{exact:true}).check();
  const close=async()=>{
    if(await compact(page))await page.getByRole('button',{name:'Back to map',exact:true}).click();
    else await layers.click();
  };
  await close();
  const park=page.locator('.attractionPin');
  await expect(park).toHaveCount(1);
  await expect.poll(()=>page.evaluate(()=>attractions['State Parks'].getLayers()[1].getLayers().length)).toBe(1);
  expect(requests.every(r=>r.geometry&&r.fields!=='*')).toBe(true);
  await park.click();
  const popup=page.locator('.attractionPopup');
  await expect(popup).toContainText('Accessibility: Hiking');
  await expect(popup.getByRole('link',{name:'Drive Here'})).toHaveAttribute('href',
    'https://www.google.com/maps/dir/?api=1&destination=40.625%2C-76.385&travelmode=driving');
  await page.getByRole('button',{name:'Close popup'}).click();
  await layers.click();
  await page.getByLabel('State Parks',{exact:true}).uncheck();
  await close();
  await expect(park).toHaveCount(0);
  await page.evaluate(()=>map.setView([41.23,-74.892],13));
  await layers.click();
  await page.getByLabel('Waterfalls',{exact:true}).check();
  await close();
  await expect(page.locator('.attractionPin')).not.toHaveCount(0);
  await page.locator('.attractionPin').first().click();
  await expect(popup).toContainText('USGS named waterfall');
  await expect(popup.getByRole('link',{name:'Drive Here'})).toHaveCount(0);
});

test('compact map toolbar stays above the app navigation after scrolling and resizing',async({page},testInfo)=>{
  test.skip(testInfo.project.name!=='mobile','The Mark and Tools toolbar is a compact-map control');
  await setup(page,route=>route.abort());
  await page.goto('/');
  const frame=page.frameLocator('#sharedMap');
  async function checkToolbar(){
    const mark=frame.locator('#mobileMark'),tools=frame.locator('#mobileTools');
    await expect(mark).toBeVisible();
    await expect(tools).toBeVisible();
    await expect.poll(async()=>{
      const nav=await page.locator('#nav').boundingBox();
      const iframe=await page.locator('#sharedMap').boundingBox();
      const buttons=await Promise.all([mark.boundingBox(),tools.boundingBox()]);
      return Math.abs(iframe.y+iframe.height-nav.y)<=1&&buttons.every(button=>
        button.y+button.height<=nav.y+1&&nav.y-button.y-button.height<9);
    }).toBe(true);
  }
  await checkToolbar();
  await page.evaluate(()=>{
    window.scrollTo(0,120);
    window.dispatchEvent(new Event('resize'));
    window.scrollTo(0,0);
  });
  await checkToolbar();
  await page.setViewportSize({width:844,height:390});
  await checkToolbar();
  await page.locator('#nav').getByRole('button',{name:'Journal'}).click();
  await expect(page.locator('#sharedMap')).toBeHidden();
  await page.locator('#nav').getByRole('button',{name:'Map'}).click();
  await checkToolbar();
});

test('desktop field navigation retains the map and accessible controls',async({page},testInfo)=>{
  test.skip(testInfo.project.name==='mobile','Desktop navigation is retained at desktop sizes');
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
  await expect(page.getByRole('dialog',{name:'Field tools'})).toBeVisible();
  await closeToolsIfOpen(page);
  await expect(nav.getByRole('button',{name:'Journal',exact:true})).toHaveAttribute('aria-current','page');
  await nav.getByRole('button',{name:'Map',exact:true}).click();
  expect(await page.evaluate(()=>map.getZoom())).toBe(14);
  await page.getByRole('button',{name:'Layers',exact:true}).click();
  for(const heading of ['Terrain','Hunting','Fishing','Habitat']){
    await expect(page.getByRole('heading',{name:heading,exact:true})).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('phone map fills the screen with compact controls and a compass and keeps its state across task screens',async({page,context},testInfo)=>{
  test.skip(testInfo.project.name!=='mobile','Touch viewports use the mobile project');
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({...publicCenter,accuracy:10});
  const errors=await setup(page,route=>route.fulfill({json:collection([])}));
  const sizes=[{width:360,height:800},{width:412,height:915},{width:915,height:412},{width:800,height:360}];
  for(const viewport of sizes){
    await page.setViewportSize(viewport);
    await page.goto(preview);
    await expect(page.locator('#mobileActions'), JSON.stringify(viewport)).toBeVisible();
    const geometry=await page.evaluate(()=>{
      const visible=[...document.querySelectorAll('button, .leaflet-control-zoom a')]
        .filter(el=>el.checkVisibility());
      const rects=visible.map(el=>el.getBoundingClientRect());
      const overlap=rects.some((a,i)=>rects.slice(i+1).some(b=>a.right>b.left&&b.right>a.left&&a.bottom>b.top&&b.bottom>a.top));
      return {ids:visible.map(el=>el.id).sort(),small:rects.some(r=>r.width<40||r.height<40),overlap,
        height:document.querySelector('#topo').getBoundingClientRect().height/innerHeight,
        overflow:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight,
        pinch:map.touchZoom.enabled()};
    });
    expect(geometry.ids).toEqual(['mobileGps','mobileLayers','mobileMark','mobileScout','mobileTools','northIndicator','sosOpen']);
    expect(geometry.small||geometry.overlap||geometry.overflow).toBe(false);
    expect(geometry.height).toBeGreaterThan(.83);
    expect(geometry.pinch).toBe(true);
    if(viewport.width===360){
      const session=await context.newCDPSession(page);
      const beforePinch=await page.evaluate(()=>map.getZoom());
      const points=spread=>[
        {x:180-spread,y:350,id:0},{x:180+spread,y:350,id:1},
      ];
      await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points(28)});
      for(const spread of [39,51,65,80])await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:points(spread)});
      await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await expect.poll(()=>page.evaluate(()=>map.getZoom())).toBeGreaterThan(beforePinch);
      await page.waitForFunction(()=>!map._animatingZoom);
      await session.detach();
    }
    await page.locator('#mobileGps').tap();
    await expect(page.locator('#gpsStatus')).toContainText('Following');
    await expect(page.locator('#mobileGpsStatus')).toBeHidden();
    const before=await page.evaluate(()=>[map.getCenter(),map.getZoom()]);
    await page.locator('#mobileLayers').tap();
    const layers=page.getByRole('dialog',{name:'Layers'});
    await expect(layers).toBeVisible();
    await page.evaluate(()=>{
      const run=document.getElementById('run');
      run.disabled=true;
      try{map.fire('click',{latlng:map.getCenter()})}
      finally{run.disabled=false}
    });
    await expect(layers.getByRole('radio')).toHaveCount(4);
    await expect(layers.getByRole('checkbox')).toHaveCount(await page.evaluate(()=>Object.keys(overlayChoices).length));
    await expect(layers.getByLabel('Forecast',{exact:true})).not.toBeChecked();
    await expect(layers.getByText(/bigfoot/i)).toHaveCount(0);
    await expect(layers.getByLabel('Topographic',{exact:true})).toBeVisible();
    await page.getByLabel('PA Wildlife Management Units',{exact:true}).check();
    await page.getByRole('button',{name:'Back to map',exact:true}).tap();
    await page.locator('#mobileScout').tap();
    await expect(page.getByRole('dialog',{name:'Scout area',exact:true})).toBeVisible();
    await expect(page.locator('#run')).toBeHidden();
    await expect(page.locator('#drawArea')).toBeVisible();
    await page.locator('[data-scout-step=start]').tap();
    await expect(page.locator('#start')).toBeVisible();
    await page.getByRole('button',{name:'Back to map',exact:true}).tap();
    await fieldTool(page,'#toolsFieldGuide');
    const guide=page.getByRole('dialog',{name:'Field guide'});
    await expect(guideRows(page)).not.toContainText('Shelter');
    await guide.getByRole('button',{name:/Back to/}).tap();
    await expect(page.locator('#gpsStatus')).toContainText('Following');
    const after=await page.evaluate(()=>[map.getCenter(),map.getZoom()]);
    expect(after[1]).toBe(before[1]);
    expect(after[0].lat).toBeCloseTo(before[0].lat,4);
    expect(after[0].lng).toBeCloseTo(before[0].lng,4);
    expect(await page.evaluate(()=>map.hasLayer(overlayChoices['PA Wildlife Management Units']))).toBe(true);
  }
  expect(errors).toEqual([]);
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
  const mobile=await compact(page);
  if(!mobile)await page.locator('#modeToggle').click();
  await scoutStep(page,'start');
  await expect(page.locator('.leaflet-map-pane')).toBeAttached();
  await page.locator('#start').click();
  if(await page.locator('#mobileScoutScreen').isVisible())await page.getByRole('button',{name:'Back to map',exact:true}).click();
  await tapMap(page,.35,.35);
  await expect(selected).toContainText('Starting point set');
  await expect(page.locator('#currentWMU')).toHaveText('Selected point: WMU 4C');
  await expect(page.locator('.hunt-pin span')).toHaveCSS('background-color','rgb(33, 140, 70)');
  await scoutStep(page,'area');
  await page.locator('#changeArea').click();
  await tapMap(page,.55,.45);
  await expect(selected).toContainText('Scouting area set');
  await fieldTool(page,'#copyPoint');
  await expect(selected).toHaveText('Coordinates copied.');
  expect(await page.evaluate(()=>testClipboard)).toMatch(/^\d+\.\d{6}, -\d+\.\d{6}$/);
  await scoutStep(page,'area');
  await scoutStep(page,'start');
  await page.locator('#clearStart').click();
  await scoutStep(page,'area');
  await page.locator('#drawArea').click();
  for(const [x,y] of [[.44,.40],[.56,.40],[.56,.59],[.44,.59]])await tapMap(page,x,y);
  await page.locator('#undoCorner').click();
  await expect(selected).toContainText('3 boundary corners');
  await tapMap(page,.44,.59);
  await page.locator('#drawArea').click();
  await expect(selected).toHaveText('Boundary set. Find hunting spots.');
  expect(await page.evaluate(()=>({settingStart,startPoint}))).toEqual({settingStart:false,startPoint:null});
  await expect(page.locator('#undoCorner')).toBeHidden();
  await page.evaluate(()=>window.setHuntMode('Map'));
  await page.evaluate(()=>window.setHuntMode('Scout'));
  await scoutStep(page,'area');
  await expect(page.locator('#drawArea')).toHaveText('Redraw boundary');
  await expect(page.locator('.hunt-pin')).toHaveCount(1);
  await page.locator('#clearArea').click();
  await expect(selected).toContainText('new circle center');
  if(mobile)await page.getByRole('button',{name:'Back to map',exact:true}).click();
  await gpsOn(page);
  await expect(page.locator('#gpsStatus')).toContainText('GPS · Following');
  expect(await page.evaluate(()=>{let radius;map.eachLayer(layer=>{if(layer.options?.className==='gps-accuracy')radius=layer.getRadius()});return radius})).toBe(8);
  await gpsOption(page,'#gpsLookup');
  await expect(page.locator('#currentWMU')).toHaveText('GPS location: WMU 4C');
  await gpsOff(page);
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
  await gpsOn(page);
  await expect(page.locator('#gpsStatus')).toContainText('Following');
  await expect(page.locator('.gps-position')).toHaveCount(1);
  await expect(page.locator('.gps-accuracy')).toHaveCount(1);
  await gpsOption(page,'#gpsTrail','check');
  const centerLat=()=>page.evaluate(()=>map.getCenter().lat);
  const moving={...publicCenter,latitude:publicCenter.latitude+.001,accuracy:12};
  await context.setGeolocation(moving);
  await expect.poll(centerLat).toBeCloseTo(moving.latitude,4);
  await expect(page.locator('.gps-breadcrumbs')).toBeAttached();
  if(await compact(page))await page.evaluate(()=>map.zoomIn(1,{animate:false}));
  else await page.locator('.leaflet-control-zoom-in').click();
  await expect(page.locator('#gpsStatus')).toContainText('Follow paused');
  const pausedAt=await centerLat();
  const latest={...moving,latitude:moving.latitude+.001,accuracy:15};
  await context.setGeolocation(latest);
  await expect.poll(()=>page.evaluate(()=>{
    let radius;map.eachLayer(layer=>{if(layer.options.className==='gps-accuracy')radius=layer.getRadius()});return radius;
  })).toBe(15);
  expect(await centerLat()).toBeCloseTo(pausedAt,5);
  await page.locator(await compact(page)?'#mobileGps':'#gpsFollow').click();
  await expect.poll(centerLat).toBeCloseTo(latest.latitude,4);
  await gpsOption(page,'#gpsTrail','uncheck');
  await expect(page.locator('.gps-breadcrumbs')).toBeHidden();
  await gpsOff(page);
  await expect(page.locator('.gps-position')).toHaveCount(0);
  await expect(page.locator('#gpsPanel')).toBeHidden();
  expect(requests).toBe(0);
  expect(errors).toEqual([]);
});

test('explicit GPS recenter saves follow while temporary map movement does not',async({page})=>{
  await simulateCourse(page);
  const errors=await setup(page,route=>route.fulfill({json:collection([])}));
  await page.goto(preview);
  await gpsOn(page);
  const deliver=()=>page.evaluate(point=>deliverCourse({...point,accuracy:8}),publicCenter);
  await deliver();
  await gpsOption(page,'#gpsFollow','click');
  await fieldTool(page,'#settingsOpen');
  const save=page.getByRole('button',{name:'Save All Settings'});
  const savedFollow=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('keystone-field-settings:/')).gps.follow);
  await save.click();
  expect(await savedFollow()).toBe(false);
  await page.getByRole('button',{name:'Back to Field tools',exact:true}).click();
  await closeToolsIfOpen(page);
  if(await compact(page))await page.locator('#mobileGps').tap();
  else await gpsOption(page,'#gpsFollow','click');
  await expect(page.locator('#gpsStatus')).toContainText('Following');
  await page.evaluate(()=>map.zoomIn(1,{animate:false}));
  await expect(page.locator('#gpsStatus')).toContainText('Follow paused');
  await fieldTool(page,'#settingsOpen');
  await save.click();
  expect(await savedFollow()).toBe(true);
  await page.reload();
  expect(await page.evaluate(()=>gps.active)).toBe(false);
  await gpsOn(page);
  await deliver();
  await expect(page.locator('#gpsStatus')).toContainText('Following');
  expect(errors).toEqual([]);
});

test('heading-up follows trusted GPS course and keeps rotated taps and pinch aligned',async({page,context})=>{
  await simulateCourse(page);
  const errors=await setup(page,(route,url)=>route.fulfill({json:collection(
    url.pathname.includes('/21/query')?[boundary({WMU_ID:'4C'})]:[],
  )}));
  await page.goto(preview);
  await gpsOn(page);
  const compass=page.locator('#northIndicator');
  await expect(compass).toHaveAttribute('aria-label',/Heading unavailable/);
  const bearing=()=>page.evaluate(()=>map.getBearing());
  async function deliver(heading,speed,accuracy){
    await page.evaluate(coords=>deliverCourse(coords),{...publicCenter,heading,speed,accuracy});
  }
  await deliver(90,2,7);
  await expect.poll(bearing).toBeCloseTo(270,0);
  await deliver(180,0,7);
  await expect(compass).toHaveAttribute('aria-label',/Holding last heading/);
  expect(await bearing()).toBeCloseTo(270,0);
  await deliver(180,2,75);
  expect(await bearing()).toBeCloseTo(270,0);
  await deliver(270,3,8);
  await expect.poll(bearing).toBeCloseTo(90,0);
  await toggleLayer(page,'PA Wildlife Management Units');
  await expect(page.locator('.wmuLabel')).toHaveText('WMU 4C');
  await expect(page.locator('.wmuLabel')).toBeInViewport();
  expect(await page.locator('.wmuLabel').evaluate(label=>!label.closest('.leaflet-rotate-pane'))).toBe(true);
  const pane=await page.locator('#topo').boundingBox();
  const at=[Math.round(pane.width*.42),Math.round(pane.height*.38)];
  const target=await page.evaluate(point=>map.containerPointToLatLng(point),at);
  if(await compact(page))await page.touchscreen.tap(pane.x+at[0],pane.y+at[1]);
  else await page.mouse.click(pane.x+at[0],pane.y+at[1]);
  const selectedPoint=await page.evaluate(()=>exploreMarker.getLatLng());
  expect(selectedPoint.lat).toBeCloseTo(target.lat,5);
  expect(selectedPoint.lng).toBeCloseTo(target.lng,5);
  if(await compact(page)){
    const cdp=await context.newCDPSession(page);
    const center={x:Math.round(pane.x+pane.width/2),y:Math.round(pane.y+pane.height/2)};
    const touch=span=>[{x:center.x-span,y:center.y,id:0},{x:center.x+span,y:center.y,id:1}];
    const before=await page.evaluate(()=>map.getZoom());
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:touch(25)});
    for(const span of [38,55,80])await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:touch(span)});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await expect.poll(()=>page.evaluate(()=>map.getZoom())).toBeGreaterThan(before);
    await page.waitForFunction(()=>!map._animatingZoom);
    await cdp.detach();
  }else await page.locator('.leaflet-control-zoom-in').click();
  await expect(page.locator('#gpsStatus')).toContainText('Follow paused');
  await compass.click();
  await expect(compass).toHaveAttribute('aria-label',/^North up/);
  expect(await bearing()).toBe(0);
  await fieldTool(page,'#settingsOpen');
  await page.getByRole('button',{name:'Save All Settings'}).click();
  await page.reload();
  await expect(compass).toHaveAttribute('aria-label',/^North up/);
  await gpsOn(page);
  await deliver(90,2,7);
  expect(await bearing()).toBe(0);
  expect(errors).toEqual([]);
});

test('recorded track rejects weak fixes, recovers a draft, and manages saved tracks',async({page})=>{
  await page.addInitScript(()=>{
    window.trackGps={watch:null,stops:0};
    Object.defineProperties(navigator.geolocation,{
      watchPosition:{value:success=>{window.trackGps.watch=success;return 1}},
      clearWatch:{value:()=>{window.trackGps.stops++}},
    });
  });
  await setup(page,route=>route.abort());
  await page.goto('/');
  const frame=page.frameLocator('#sharedMap');
  const field=()=>page.frame({url:/huntscout-preview/});
  const badge=frame.locator('#trackBadge'),dialog=frame.locator('#trackRecording');
  const open=async()=>{
    await frame.locator((await field().evaluate(()=>keystoneFieldLayout.isMobile()))?'#mobileTools':'#toolsOpen').click();
    await frame.getByRole('button',{name:'Record Track',exact:true}).click();
  };
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('keystone-recorded-tracks-v1:/')));
  const fix=(lat,accuracy,offset=0)=>field().evaluate(({lat,accuracy,offset})=>trackGps.watch({
    coords:{latitude:lat,longitude:-76.388,accuracy},timestamp:Date.now()+offset,
  }),{lat,accuracy,offset});

  await open();
  await dialog.getByRole('button',{name:'Start recording'}).click();
  await expect(badge).toContainText('● Recording');
  await fix(40.628,8);
  await fix(40.629,35,500);
  await fix(40.628,8,1000); // Stationary fix should not add distance.
  await fix(40.62810,8,1600);
  await expect.poll(async()=> (await read()).draft.segments[0].length).toBe(2);
  expect((await read()).draft.distance).toBeCloseTo(11.12,1);
  await expect(badge).toContainText('12 yd');
  await expect(badge).toHaveText(/12 yd · \d{2}:\d{2}:\d{2}$/);
  await field().evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide')));
  await expect(badge).toHaveText('Track interrupted');
  await page.reload();
  await expect(badge).toHaveText('Track interrupted');
  await badge.click();
  await dialog.getByRole('button',{name:'Resume recording'}).click();
  await expect(badge).toContainText('● Recording');
  await fix(40.63,8);
  await expect.poll(async()=> (await read()).draft.segments.map(segment=>segment.length)).toEqual([2,1]);
  expect((await read()).draft.distance).toBeCloseTo(11.12,1);
  await badge.click();
  await dialog.getByRole('button',{name:'Stop recording'}).click();
  await dialog.getByLabel('Track name').fill('Fixture loop');
  await dialog.getByRole('button',{name:'Save track'}).click();
  expect((await read()).draft).toBeNull();
  await page.locator('#nav').getByRole('button',{name:'Saved',exact:true}).click();
  const saved=page.locator('#savedRecordedTracks');
  await expect(saved).toContainText('Fixture loop');
  await saved.getByRole('button',{name:'Hide',exact:true}).click();
  expect((await read()).tracks[0].visible).toBe(false);
  await saved.getByRole('button',{name:'View on map'}).click();
  await expect(frame.locator('#topo')).toBeVisible();
  expect((await read()).tracks[0].visible).toBe(true);
  await page.locator('#nav').getByRole('button',{name:'Saved',exact:true}).click();
  page.once('dialog',decision=>decision.accept());
  await saved.getByRole('button',{name:'Delete',exact:true}).click();
  await expect(saved).toContainText('Recorded tracks (0)');
  expect((await read()).tracks).toEqual([]);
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
  await gpsOn(page);
  await page.evaluate(()=>testGps.error({code:1}));
  await expect(status).toContainText('Location permission denied');
  expect(await page.evaluate(()=>testGps.cleared)).toEqual([1]);
  await gpsOn(page);
  const deliver=async(accuracy,age=0)=>page.evaluate(({accuracy,age,publicCenter})=>testGps.callback({
    coords:{...publicCenter,accuracy},timestamp:Date.now()-age,
  }),{accuracy,age,publicCenter});
  await deliver(115);
  await expect(status).toContainText('Low GPS accuracy');
  await expect(page.locator('#gpsLookup')).toBeDisabled();
  await deliver(8);
  await expect(status).toContainText('Following');
  await deliver(8,-6000);
  await expect(status).toContainText('No recent GPS fix');
  await page.evaluate(point=>testGps.callback({coords:{...point,accuracy:8}}),publicCenter);
  await expect(page.locator('#gpsLookup')).toBeDisabled();
  await deliver(8,31000);
  await expect(status).toContainText('Showing last known position');
  await page.evaluate(()=>testGps.error({code:2}));
  await expect(status).toContainText('GPS signal unavailable');
  await expect(page.locator('#gpsLookup')).toBeDisabled();
  await deliver(7);
  await expect(status).toContainText('GPS · Following');
  expect(await page.evaluate(()=>{let radius;map.eachLayer(layer=>{if(layer.options?.className==='gps-accuracy')radius=layer.getRadius()});return radius})).toBe(7);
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
  if(await compact(page))await fieldTool(page,'[data-screen=mobileSavedScreen]');
  else await page.getByRole('navigation',{name:'Field navigation'}).getByRole('button',{name:'Saved',exact:true}).click();
  await page.locator('#propertySelect').selectOption('Synthetic property');
  await expect(page.locator('#propertyStatus')).toContainText('1 saved waypoints');
  await expect(page.locator('.hunt-pin span')).toHaveCSS('background-color','rgb(50, 123, 209)');
  if(await compact(page)){
    await page.getByRole('button',{name:'Back to Field tools',exact:true}).click();
    await page.locator('#toolsDialog').getByRole('button',{name:'Back to map',exact:true}).click();
  }else await page.locator('#modeToggle').click();
  await page.locator('.hunt-pin').click();
  const popup=page.locator('.leaflet-popup');
  await expect(popup.getByRole('button',{name:'Navigate here'})).toBeVisible();
  await expect(popup.getByRole('link',{name:'Drive Here'}))
    .toHaveAttribute('href','https://www.google.com/maps/dir/?api=1&destination=40.628%2C-76.388&travelmode=driving');
  await popup.getByRole('button',{name:'Close popup'}).click();
  await scoutStep(page,'start');
  await page.locator('#start').click();
  if(await page.locator('#mobileScoutScreen').isVisible())await page.getByRole('button',{name:'Back to map',exact:true}).click();
  await expect(page.locator('.leaflet-popup')).toHaveCount(0);
  await tapMap(page,.35,.35);
  await expect(page.locator('#selected')).toContainText('Starting point set');
  expect(await page.evaluate(()=>localStorage.getItem('pahuntscout1'))).toBe(saved);
  expect(errors).toEqual([]);
});

test('saved waypoint popup confirms deletion without changing other records',async({page})=>{
  const target={name:'Delete fixture',site:'Synthetic property',lat:40.628,lon:-76.388};
  const keep={...target,name:'Keep fixture',lon:-76.392};
  const saved={points:[target,keep],properties:['Synthetic property'],logs:[{notes:'Keep journal'}]};
  await page.addInitScript(value=>{
    if(!localStorage.getItem('pahuntscout1'))localStorage.setItem('pahuntscout1',JSON.stringify(value));
  },saved);
  await setup(page,route=>route.abort());
  await page.goto('/');
  const frame=page.frameLocator('#sharedMap');
  const map=await frame.locator('#topo').elementHandle();
  const field=await map.ownerFrame();
  await field.evaluate(()=>{
    propertySelect.value='Synthetic property';
    renderSavedProperty(true);
  });
  await frame.locator('.hunt-pin').first().click();
  const remove=frame.getByRole('button',{name:'Delete Waypoint',exact:true});
  const records=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pahuntscout1')));
  page.once('dialog',dialog=>dialog.dismiss());
  await remove.click();
  await expect(remove).toBeVisible();
  expect(await records()).toEqual(saved);
  page.once('dialog',dialog=>dialog.accept());
  await remove.click();
  await expect(frame.locator('.hunt-pin')).toHaveCount(1);
  await expect(remove).toHaveCount(0);
  const remaining={...saved,points:[keep]};
  expect(await records()).toEqual(remaining);
  await page.reload();
  expect(await records()).toEqual(remaining);
});

test('a newly saved map mark offers the same confirmed deletion as a property waypoint',async({page},testInfo)=>{
  test.skip(testInfo.project.name!=='mobile','Exercises the mobile Mark workflow');
  await setup(page,route=>route.abort());
  await page.route('**/huntscout-preview.html?**',async route=>{
    const response=await route.fetch();
    const html=await response.text();
    await route.fulfill({response,body:html.replace('<html','<html data-production-map')});
  });
  await page.goto('/');
  const frame=page.frameLocator('#sharedMap');
  const field=await (await frame.locator('#topo').elementHandle()).ownerFrame();
  await expect.poll(()=>field.evaluate(()=>typeof map?.fire==='function')).toBe(true);
  await field.evaluate(()=>{map.setView([40.628,-76.388],14,{animate:false});map.fire('click',{latlng:L.latLng(40.628,-76.388)})});
  await frame.locator('#mobileMark').tap();
  await frame.locator('#mobileMarkName').fill('New saved fixture');
  await frame.locator('#mobileMarkSave').tap();
  const popup=frame.locator('.leaflet-popup');
  const remove=popup.getByRole('button',{name:'Delete Waypoint',exact:true});
  await expect(remove).toBeInViewport();
  await expect(popup.getByRole('button',{name:'Navigate here'})).toBeVisible();
  await expect(popup.getByRole('link',{name:'Drive Here'})).toBeVisible();
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pahuntscout1')).points);
  page.once('dialog',dialog=>dialog.dismiss());
  await remove.tap();
  expect(await read()).toMatchObject([{name:'New saved fixture'}]);
  page.once('dialog',dialog=>dialog.accept());
  await remove.tap();
  await expect(popup).toHaveCount(0);
  expect(await read()).toEqual([]);
});

test('renders boundaries, labels, trout and access, retaining a layer after a failed refresh',async({page})=>{
  let step=0;
  const errors=await setup(page,(route,url)=>{
    const id=Number(url.pathname.split('/').at(-2));
    if(id===21)return route.fulfill({json:collection([boundary({WMU_ID:'4C'})])});
    if(url.pathname.includes('/State_Forests/MapServer/4/')){
      expect(url.searchParams.get('where')).toBe('SubType=1');
      return route.fulfill({json:collection([boundary({SF_Name:'Weiser',DistrictName:'Weiser'})])});
    }
    if(id===4)return route.fulfill({json:collection([boundary({SGL:'229'})])});
    if(url.pathname.includes('/PennsylvaniaGameCommission/MapServer/9/'))
      return route.fulfill({json:collection([feature('Point',[-76.390123456789,40.632123456789],{SGL:229})])});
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
  await openTools(page);
  await expect(page.getByRole('button',{name:/^(Tremont|Coords)$/})).toHaveCount(0);
  await page.getByRole('button',{name:'Back to map',exact:true}).click();
  await page.evaluate(({latitude,longitude})=>map.setView([latitude,longitude],13),publicCenter);
  await toggleLayer(page,'PA Wildlife Management Units');
  await expect(page.locator('.wmuLabel')).toHaveText('WMU 4C');
  await expect(page.locator('.wmuLabel')).toBeInViewport();
  await toggleLayer(page,'PA State Game Lands');
  await expect(page.locator('.sglLabel')).toHaveText('SGL 229');
  await expect(page.locator('.sglLabel')).toBeInViewport();
  await expect(page.locator('.sglLabel')).toHaveCSS('color','rgb(23, 61, 36)');
  await expect(page.locator('.sglLabel')).toHaveCSS('font-weight','800');
  await expect(page.locator('.wmuLabel')).toHaveCSS('color','rgb(34, 34, 34)');
  await toggleLayer(page,'PA State Forests');
  await expect(page.locator('.forestLabel')).toHaveText('Weiser State Forest');
  await expect(page.locator('.forestLabel')).toBeInViewport();
  await expect(page.locator('svg path[stroke="#369766"]')).toHaveCount(1);
  await toggleLayer(page,'Trout — stocked waters');
  await toggleLayer(page,'Fishing and boating access');
  const fish=page.locator('svg path[stroke="#38baff"]');
  const access=page.locator('svg path[fill="#38baff"][stroke="#fff"]');
  await expect(fish).toHaveCount(1);
  await expect(access).toHaveCount(1);
  await expect(fish).toBeInViewport();
  await expect(access).toBeInViewport();
  await access.click();
  await expect(page.locator('.leaflet-popup').getByRole('link',{name:'Drive Here'}))
    .toHaveAttribute('href','https://www.google.com/maps/dir/?api=1&destination=40.628%2C-76.388&travelmode=driving');
  await page.evaluate(()=>map.closePopup());
  await toggleLayer(page,'PGC parking and gates');
  await page.locator('svg path[fill="#65ff65"][stroke="#fff"]').first().click();
  await expect(page.locator('.leaflet-popup').getByRole('link',{name:'Drive Here'}))
    .toHaveAttribute('href','https://www.google.com/maps/dir/?api=1&destination=40.632123456789%2C-76.390123456789&travelmode=driving');
  await page.evaluate(()=>map.closePopup());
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

test('PGC ponds and wetlands renders the available source during an outage',async({page})=>{
  let unavailable=13;
  await setup(page,(route,url)=>{
    const id=Number(url.pathname.split('/').at(-2));
    if(id===unavailable)return route.fulfill({status:503,json:{error:{code:503}}});
    if(id===12||id===13)return route.fulfill({json:collection([boundary({OBJECTID:id})])});
    return route.fulfill({json:collection([])});
  });
  await page.goto(preview);
  await page.evaluate(()=>map.setView([40.628,-76.388],11,{animate:false}));
  await toggleLayer(page,'PGC ponds and wetlands (preview)');
  const status=page.locator('#layerStatus');
  const outlines=page.locator('svg path[stroke="#53c8bb"]');
  await expect(status).toContainText('PGC ponds and wetlands: zoom in to level 12');
  await expect(outlines).toHaveCount(0);
  const pan=(lat,zoom)=>page.evaluate(([lat,zoom])=>map.setView([lat,-76.388],zoom,{animate:false}),[lat,zoom]);
  await pan(40.628,12);
  await expect(status).toContainText('1 features in view. Incomplete coverage');
  await expect(outlines).toHaveCount(1);
  await expect(outlines.first()).toBeInViewport();
  await expect(outlines.first()).toHaveAttribute('stroke-width','5');
  await expect(outlines.first()).toHaveAttribute('fill-opacity','0.36');
  await expect(outlines.first()).toHaveCSS('filter',/drop-shadow/);
  const swatch=page.locator('label').filter({hasText:'PGC ponds and wetlands (preview)'}).locator('.pgc-water-swatch');
  await expect(swatch).toHaveCSS('border-top-color','rgb(83, 200, 187)');
  await expect(swatch).toHaveCSS('box-shadow',/rgb\(20, 35, 42\)/);


  unavailable=12;
  await pan(40.63,12);
  const displayedIds=()=>page.evaluate(()=>overlayChoices['PGC ponds and wetlands (preview)'].getLayers()
    .map(layer=>layer.feature.properties.OBJECTID));
  await expect.poll(displayedIds).toEqual([13]);
  await expect(status).toContainText('Incomplete coverage');

  unavailable=null;
  await pan(40.631,12);
  await expect(status).toContainText(/PGC ponds and wetlands: 2 features in view\.(?: · |$)/);
  await expect.poll(displayedIds).toEqual([12,13]);
  await expect(outlines).toHaveCount(2);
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
  await page.goto('/isolated/?mode=Scout');
  await expect(page.locator('.leaflet-map-pane')).toBeAttached();
  await expect(page.locator('#propertySelect')).toBeDisabled();
  await expect(page.locator('body')).toHaveClass(/exploring/);
  for(const id of ['modeToggle','mobileScout','locationScout','locationStart','run','avoidRoads','roadBuffer'])
    await expect(page.locator('#'+id)).toBeHidden();
  const result=await page.evaluate(async()=>{
    const originalFetch=window.fetch;
    let terrainRequests=0;
    window.fetch=(url,...args)=>{
      if(String(url).includes('3DEPElevation'))terrainRequests++;
      return originalFetch(url,...args);
    };
    try{
      setHuntMode('Scout');
      map.fire('click',{latlng:map.getCenter()});
      await document.getElementById('run').onclick();
      document.getElementById('mobileScout').click();
      return [terrainRequests,rankedResults.length,document.getElementById('mobileScoutScreen').open];
    }finally{
      window.fetch=originalFetch;
    }
  });
  expect(result).toEqual([0,0,false]);
  if(await compact(page)){
    await tapMap(page,.47,.65);
    await page.locator('#mobileMark').click();
    await page.locator('#mobileMarkName').fill('Temporary test mark');
    await page.getByRole('button',{name:'Mark selected location',exact:true}).click();
    await fieldTool(page,'[data-screen=mobileSavedScreen]');
    await expect(page.getByRole('button',{name:'Temporary test mark'})).toBeVisible();
    await page.getByRole('button',{name:'Back to Field tools',exact:true}).click();
    await closeToolsIfOpen(page);
  }
  await expect(page.getByRole('link',{name:'Saved data'})).toHaveCount(0);
  await openGuide(page);
  await expect(page.getByRole('dialog',{name:'Field guide'})).toBeVisible();
  expect(await page.evaluate(()=>[window.waypointReads,localStorage.pahuntscout1])).toEqual([0,'{"properties":["Do not read"]}']);
  expect(externalScripts).toEqual([]);
  expect(errors).toEqual([]);
});

test('synthetic test records persist, reject unknown backups and preserve sync conflicts',async({page},testInfo)=>{
  const {execFileSync}=require('node:child_process');
  const {join,relative}=require('node:path');
  const fs=require('node:fs');
  const source=join(__dirname,'..');
  const folder=testInfo.outputPath('records-preview');
  fs.mkdirSync(testInfo.outputDir,{recursive:true});
  execFileSync(process.execPath,[join(source,'scripts/build-preview.cjs'),folder]);
  await page.addInitScript(()=>{
    localStorage.pahuntscout1='production sentinel';
    const read=Storage.prototype.getItem;
    window.actualRecordReads=0;
    Storage.prototype.getItem=function(key){if(key==='pahuntscout1')window.actualRecordReads++;return read.call(this,key)};
  });
  await setup(page,route=>route.abort());
  await page.goto('/'+relative(source,folder)+'/?mode=Map');
  await fieldTool(page,'#testRecordsOpen');
  const dialog=page.getByRole('dialog',{name:'Test records'});
  const status=dialog.getByRole('status');
  for(const name of ['Add test property','Add test waypoint','Add test journal entry']){
    await dialog.getByRole('button',{name,exact:true}).click();
    await expect(status).toHaveText('Synthetic record saved.');
  }
  await dialog.getByText('Synthetic field observations',{exact:true}).click();
  await dialog.locator('#testObservationType').selectOption('Trail camera observation');
  await dialog.locator('#testObservationConfidence').selectOption('High');
  await dialog.getByRole('button',{name:'Save synthetic observation'}).click();
  await expect(status).toContainText('Synthetic observation saved');
  await expect(dialog.locator('#testObservations')).toContainText('Trail camera observation · high confidence');
  await dialog.getByText('Synthetic settings',{exact:true}).click();
  await dialog.getByLabel('Fixture settings preset').selectOption('scout');
  await dialog.getByRole('button',{name:'Save test preset'}).click();
  await expect(status).toHaveText('Synthetic settings saved.');
  await expect(dialog.locator('#testSettingsSummary')).toContainText('Local preset: Scout');
  await page.reload();
  await fieldTool(page,'#testRecordsOpen');
  await expect(dialog.getByText('Waypoints · 1 local, 0 replica')).toBeVisible();
  await expect(dialog.getByText('Observations · 1 local, 0 replica')).toBeVisible();
  await expect(dialog.getByText('Journal entries · 1 local, 0 replica')).toBeVisible();
  await dialog.getByRole('button',{name:'Sync test copies'}).click();
  await expect(dialog.getByText('Waypoints · 1 local, 1 replica')).toBeVisible();
  const download=page.waitForEvent('download');
  await dialog.getByRole('button',{name:'Export test backup'}).click();
  const backup=await (await download).path();
  const exported=JSON.parse(fs.readFileSync(backup,'utf8'));
  expect(exported.records.points[0].site).toBe('Synthetic property 1');
  expect(exported.records.settings).toEqual({name:'Scout',orientation:'heading',radius:'914.4',zoom:14});
  expect(await page.locator('#radius').inputValue()).toBe('457.2');
  expect(exported.records.observations[0]).toMatchObject({
    type:'Trail camera observation',confidence:'High',timestamp:'2026-10-01T12:00:00Z',lat:40.09,lon:-77.09,
  });
  await dialog.getByRole('button',{name:'Add test property'}).click();
  await expect(dialog.getByText('Properties · 2 local, 1 replica')).toBeVisible();
  await dialog.getByRole('button',{name:'Edit test replica'}).click();
  await dialog.getByRole('button',{name:'Edit test replica'}).click();
  await expect(dialog.getByText('Properties · 2 local, 3 replica')).toBeVisible();
  await dialog.getByRole('button',{name:'Sync test copies'}).click();
  await expect(status).toContainText('Both synthetic copies were preserved');
  await expect(dialog.getByText('Properties · 2 local, 3 replica')).toBeVisible();
  await dialog.getByRole('button',{name:'Resolve with local copy'}).click();
  await expect(dialog.getByText('Properties · 2 local, 2 replica')).toBeVisible();
  await dialog.getByRole('button',{name:'Roll back test replica'}).click();
  await expect(dialog.getByText('Properties · 2 local, 3 replica')).toBeVisible();
  const restore=dialog.getByLabel('Restore synthetic backup locally');
  const input=data=>({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await restore.setInputFiles(input({...exported,records:{...exported.records,properties:['Unknown property']}}));
  await expect(status).toContainText('unknown or duplicate');
  await expect(dialog.getByText('Properties · 2 local, 3 replica')).toBeVisible();
  await restore.setInputFiles(input({...exported,records:{...exported.records,properties:[]}}));
  await expect(status).toContainText('without its property');
  await expect(dialog.getByText('Properties · 2 local, 3 replica')).toBeVisible();
  const reverseFields=row=>Object.fromEntries(Object.entries(row).reverse());
  const reordered={...exported,records:{...exported.records,
    points:exported.records.points.map(reverseFields),logs:exported.records.logs.map(reverseFields),
    observations:exported.records.observations.map(reverseFields),settings:reverseFields(exported.records.settings),
  }};
  await restore.setInputFiles(input(reordered));
  await expect(status).toContainText('Synthetic backup restored');
  await expect(dialog.getByText('Properties · 1 local, 3 replica')).toBeVisible();
  await dialog.getByLabel('Test account').selectOption('b');
  await expect(dialog.getByText('Properties · 0 local, 0 replica')).toBeVisible();
  await expect(dialog.getByText('Observations · 0 local, 0 replica')).toBeVisible();
  await dialog.getByText('Synthetic settings',{exact:true}).click();
  await expect(dialog.locator('#testSettingsSummary')).toHaveText('Local preset: none · Replica preset: none');
  await restore.setInputFiles(input(exported));
  await expect(status).toContainText('another test account');
  await dialog.getByText('Synthetic field observations',{exact:true}).click();
  await dialog.locator('#testObservationType').selectOption('Hunter activity');
  await dialog.getByRole('button',{name:'Save synthetic observation'}).click();
  await expect(dialog.locator('#testObservations')).toContainText('Hunter activity');
  await dialog.getByRole('button',{name:'Sync test copies'}).click();
  await expect(dialog.getByText('Observations · 1 local, 1 replica')).toBeVisible();
  await dialog.getByLabel('Test account').selectOption('a');
  await expect(dialog.locator('#testObservations')).toContainText('Trail camera observation');
  await expect(dialog.locator('#testObservations')).not.toContainText('Hunter activity');
  const {account,...legacy}=exported;
  await restore.setInputFiles(input(legacy));
  await expect(status).toContainText('Synthetic backup restored');
  await page.evaluate(()=>{
    const text=File.prototype.text;
    File.prototype.text=function(){
      File.prototype.text=text;
      return new Promise(resolve=>{window.releaseBackupRead=()=>text.call(this).then(resolve)});
    };
  });
  await restore.setInputFiles(input(legacy));
  await page.waitForFunction(()=>typeof window.releaseBackupRead==='function');
  await dialog.getByRole('button',{name:'Add test property'}).click();
  await expect(dialog.getByText('Properties · 2 local, 3 replica')).toBeVisible();
  await page.evaluate(()=>window.releaseBackupRead());
  const afterEdit=page.waitForEvent('download');
  await dialog.getByRole('button',{name:'Export test backup'}).click();
  const savedAfterEdit=JSON.parse(fs.readFileSync(await (await afterEdit).path(),'utf8'));
  expect(savedAfterEdit.records.properties).toEqual(['Synthetic property 1','Synthetic property 2']);
  // IndexedDB is shared across tabs, so a per-tab cancellation token is insufficient.
  await page.evaluate(()=>{
    delete window.releaseBackupRead;
    const text=File.prototype.text;
    File.prototype.text=function(){
      File.prototype.text=text;
      return new Promise(resolve=>{window.releaseBackupRead=()=>text.call(this).then(resolve)});
    };
  });
  await restore.setInputFiles(input(legacy));
  await page.waitForFunction(()=>typeof window.releaseBackupRead==='function');
  const otherTab=await page.context().newPage();
  await setup(otherTab,route=>route.abort());
  await otherTab.goto(page.url());
  await fieldTool(otherTab,'#testRecordsOpen');
  const otherRecords=otherTab.getByRole('dialog',{name:'Test records'});
  await otherRecords.getByRole('button',{name:'Add test property'}).click();
  await expect(otherRecords.getByText('Properties · 3 local, 3 replica')).toBeVisible();
  await page.evaluate(()=>window.releaseBackupRead());
  await expect(status).toContainText('Test records changed while reading the backup.');
  const afterCrossTabEdit=page.waitForEvent('download');
  await dialog.getByRole('button',{name:'Export test backup'}).click();
  const persisted=JSON.parse(fs.readFileSync(await (await afterCrossTabEdit).path(),'utf8'));
  expect(persisted.records.properties).toEqual(['Synthetic property 1','Synthetic property 2','Synthetic property 3']);
  await otherTab.close();


  expect(await page.evaluate(()=>[window.actualRecordReads,localStorage.pahuntscout1])).toEqual([0,'production sentinel']);
});

test('offline preview cancels, downloads and navigates after a disconnected reload',async({page,context},testInfo)=>{
  const {execFileSync}=require('node:child_process');
  const {join,relative}=require('node:path');
  const source=join(__dirname,'..');
  const folder=testInfo.outputPath('offline-preview');
  require('node:fs').mkdirSync(testInfo.outputDir,{recursive:true});
  execFileSync(process.execPath,[join(source,'scripts/build-preview.cjs'),folder]);
  const path='/'+relative(source,folder)+'/?mode=Map';
  await simulateCourse(page);
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({...publicCenter,accuracy:9});
  await page.route('https://**/*',route=>route.abort());
  await page.goto(path);
  await page.evaluate(({latitude,longitude})=>map.setView([latitude,longitude],14),publicCenter);
  const jpeg=await page.evaluate(size=>{
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#657656';
    ctx.fillRect(0,0,size,size);
    return canvas.toDataURL('image/jpeg').split(',')[1];
  },2560);
  let cancelFirst=true;
  let release;
  const held=new Promise(resolve=>{release=resolve});
  await page.route('**/USGSTopo/MapServer/export?*',async route=>{
    if(cancelFirst){
      await held;
      return route.abort().catch(()=>{});
    }
    return route.fulfill({contentType:'image/jpeg',body:Buffer.from(jpeg,'base64')});
  });
  await fieldTool(page,'#offlineOpen');
  await page.getByLabel('Area width').selectOption('2');
  await page.getByLabel('Map detail').selectOption('detail');
  await expect(page.locator('#offlineEstimate')).toContainText('2560 × 2560');
  const requested=page.waitForRequest(r=>r.url().includes('/USGSTopo/MapServer/export?'));
  await page.locator('#offlineDownload').click();
  const request=await requested;
  expect(new URL(request.url()).searchParams.get('bboxSR')).toBe('3857');
  expect(new URL(request.url()).searchParams.get('size')).toBe('2560,2560');
  await page.locator('#offlineCancel').click();
  await expect(page.locator('#offlineStatus')).toHaveText('Download cancelled.');
  expect(await page.locator('#offlineList li').count()).toBe(0);
  cancelFirst=false;
  release();
  await page.locator('#offlineDownload').click();
  await expect(page.locator('#offlineStatus')).toContainText('Downloaded');
  await expect(page.locator('#offlineList li')).toContainText('4 km · 2560 px');
  await expect(page.locator('#offlineStorage')).toContainText('1 of 6 areas saved');
  let repeatExports=0;
  page.on('request',request=>{if(request.url().includes('/USGSTopo/MapServer/export?'))repeatExports++});
  await page.locator('#offlineDownload').click();
  await expect(page.locator('#offlineStatus')).toHaveText('This area and detail level are already saved.');
  await expect(page.locator('#offlineStorage')).toContainText('1 of 6 areas saved');
  expect(repeatExports).toBe(0);
  let hydroAttempts=0;
  await page.route('**/3DHP_all/MapServer/50/query?*',route=>{
    hydroAttempts++;
    if(hydroAttempts===1)return route.fulfill({status:503,json:{error:'fixture outage'}});
    const query=new URL(route.request().url()).searchParams;
    expect(query.get('inSR')).toBe('4326');
    const [west,south,east,north]=query.get('geometry').split(',').map(Number);
    const lat=(south+north)/2;
    return route.fulfill({json:collection([feature('LineString',[[west-.01,lat],[east+.01,lat]])])});
  });
  await page.getByLabel('Include USGS mapped waterways').check();
  await page.locator('#offlineDownload').click();
  await expect(page.locator('#offlineStatus')).toContainText('hydrography was unavailable');
  await expect(page.locator('#offlineStorage')).toContainText('1 of 6 areas saved');
  await page.locator('#offlineDownload').click();
  await expect(page.locator('#offlineList li')).toContainText('USGS water downloaded');
  await expect(page.locator('#offlineStorage')).toContainText('1 of 6 areas saved');
  expect(repeatExports).toBe(0);
  await page.getByLabel('Include USGS mapped waterways').uncheck();
  let parkingRequests=0,gateRequests=0;
  await page.route('**/PennsylvaniaGameCommission/MapServer/{9,12}/query?*',route=>{
    const url=new URL(route.request().url());
    const parking=url.pathname.endsWith('/9/query');
    if(parking)parkingRequests++;
    else if(++gateRequests===1)return route.fulfill({status:503,json:{error:'fixture outage'}});
    expect(url.searchParams.get('outFields')).toBe('SGL');
    return route.fulfill({json:collection([
      feature('Point',[parking?-76.392:-76.384,40.628],{SGL:229}),
      feature('Point',[-76.9,40.9],{SGL:229}),
    ])});
  });
  await page.getByLabel('Include PGC parking and gates').check();
  await page.locator('#offlineDownload').click();
  await expect(page.locator('#offlineStatus')).toContainText('PGC gates were unavailable');
  await expect(page.locator('#offlineList li')).toContainText('PGC parking downloaded');
  await page.locator('#offlineDownload').click();
  await expect(page.locator('#offlineStatus')).toContainText('plus PGC parking and gates');
  await expect(page.locator('#offlineList li')).toContainText('PGC gates downloaded');
  await expect(page.locator('#offlineList li')).toContainText('USGS water downloaded');
  expect([parkingRequests,gateRequests,repeatExports]).toEqual([1,2,0]);
  await page.getByLabel('Include PGC parking and gates').uncheck();
  let trailBounds,gameTrailRequests=0,forestTrailRequests=0;
  await page.route('**/PennsylvaniaGameCommission/MapServer/13/query?*',route=>{
    gameTrailRequests++;
    const [west,south,east,north]=trailBounds=new URL(route.request().url()).searchParams.get('geometry').split(',').map(Number);
    const lat=(south+north)/2;
    return route.fulfill({json:collection([feature('LineString',[[west-.01,lat],[east+.01,lat]])])});
  });
  await page.route('**/State_Forests/MapServer/2/query?*',route=>{
    forestTrailRequests++;
    const [west,south,east,north]=new URL(route.request().url()).searchParams.get('geometry').split(',').map(Number);
    const middle=(west+east)/2;
    return route.fulfill({json:collection([feature('MultiLineString',[
      [[middle,south-.01],[middle,north+.01]],[[east+.01,south],[east+.02,north]],
    ])])});
  });
  await page.getByLabel('Include PGC and DCNR trails').check();
  await page.locator('#offlineDownload').click();
  await expect(page.locator('#offlineStatus')).toContainText('plus agency trails');
  await expect(page.locator('#offlineList li')).toContainText('PGC trails downloaded');
  await expect(page.locator('#offlineList li')).toContainText('DCNR hiking trails downloaded');
  await expect(page.locator('#offlineList li')).toContainText('PGC gates downloaded');
  await expect(page.locator('#offlineStorage')).toContainText('1 of 6 areas saved');
  expect([gameTrailRequests,forestTrailRequests,repeatExports]).toEqual([1,1,0]);
  await page.getByLabel('Include PGC and DCNR trails').uncheck();
  let localRoadRequests=0,stateRoadRequests=0;
  await page.route('**/PennDOT/MapServer/{3,4}/query?*',route=>{
    const request=new URL(route.request().url());
    if(request.pathname.endsWith('/3/query')){
      localRoadRequests++;
      if(localRoadRequests===1)return route.fulfill({status:503,json:{error:'fixture outage'}});
    }else stateRoadRequests++;
    const [west,south,east,north]=request.searchParams.get('geometry').split(',').map(Number);
    const y=(south+north)/2;
    return route.fulfill({json:collection([feature('LineString',[[west-.01,y],[east+.01,y]])])});
  });
  for(const endpoint of ['PennsylvaniaGameCommission/MapServer/8','HuntStateForest/MapServer/9','EDW_MVUM_02/MapServer/1']){
    await page.route('**/'+endpoint+'/query?*',route=>route.fulfill({json:collection([])}));
  }
  await page.getByLabel('Include mapped roads').check();
  await page.locator('#offlineDownload').click();
  await expect(page.locator('#offlineStatus')).toContainText('PennDOT local roads were unavailable');
  await expect(page.locator('#offlineList li')).toContainText('PennDOT state roads downloaded');
  await page.locator('#offlineDownload').click();
  await expect(page.locator('#offlineStatus')).toContainText('plus mapped roads');
  await expect(page.locator('#offlineList li')).toContainText('PennDOT local roads downloaded');
  await expect(page.locator('#offlineStorage')).toContainText('1 of 6 areas saved');
  expect([localRoadRequests,stateRoadRequests,repeatExports]).toEqual([2,1,0]);
  await page.getByLabel('Include mapped roads').uncheck();
  await page.getByRole('button',{name:'Show area'}).click();
  await expect(page.locator('svg path[stroke="#52cbef"]')).toHaveCount(1);
  await expect(page.locator('path.offline-parking')).toHaveCount(1);
  await expect(page.locator('path.offline-gates')).toHaveCount(1);
  await expect(page.locator('path.offline-gameTrails')).toBeInViewport();
  await expect(page.locator('path.offline-forestTrails')).toBeInViewport();
  await expect(page.locator('path.offline-road-local')).toBeInViewport();
  await expect(page.locator('path.offline-road-state')).toBeInViewport();
  const clipped=await page.evaluate(()=>{
    const lines={};
    map.eachLayer(layer=>{
      if(layer.options?.className?.endsWith('Trails'))lines[layer.options.className]=layer.getLatLngs().flat().map(p=>[p.lng,p.lat]);
    });
    return lines;
  });
  expect(clipped['offline-gameTrails']).toHaveLength(2);
  expect(clipped['offline-gameTrails'][0][0]).toBeCloseTo(trailBounds[0],7);
  expect(clipped['offline-gameTrails'][1][0]).toBeCloseTo(trailBounds[2],7);
  expect(clipped['offline-forestTrails']).toHaveLength(2);
  await expect(page.locator('#offlineCoverage')).toHaveText('Downloaded USGS map');
  await page.evaluate(()=>map.setView([40.69,-76.388],14));
  await fieldTool(page,'#offlineOpen');
  await page.locator('#offlineDownload').click();
  await expect(page.locator('#offlineStorage')).toContainText('2 of 6 areas saved');
  await page.locator('#offlineList li').filter({hasText:'40.6280'}).getByRole('button',{name:'Show area'}).click();
  const layers=page.getByRole('button',{name:'Layers',exact:true});
  await layers.click();
  await expect(page.getByLabel('Topographic',{exact:true})).toBeChecked();
  await page.getByLabel('Hybrid',{exact:true}).check();
  await expect(page.getByLabel('Hybrid',{exact:true})).toBeChecked();
  await page.getByLabel('USGS contours',{exact:true}).check();
  await expect(page.getByLabel('USGS contours',{exact:true})).toBeChecked();
  expect(await page.evaluate(()=>[map.hasLayer(topo),map.hasLayer(hybrid),map.hasLayer(hybridContours),map.hasLayer(usContours)])).toEqual([false,false,false,false]);
  if(await compact(page))await page.getByRole('button',{name:'Back to map',exact:true}).click();
  else await layers.click();

  await page.evaluate(()=>{
    map.setZoom(15,{animate:false});
    document.getElementById('radius').value='914.4';
  });
  await fieldTool(page,'#settingsOpen');
  await page.getByRole('button',{name:'Save All Settings'}).click();
  await page.getByRole('button',{name:'Back to Field tools',exact:true}).click();
  await closeToolsIfOpen(page);
  await context.clearPermissions();
  await context.setOffline(true);
  const {renameSync}=require('node:fs');
  const shellVersion=await page.locator('html').getAttribute('data-shell-version');
  expect(shellVersion).toMatch(/^[a-f0-9]{20}$/);
  await page.evaluate(()=>map.setView([40.629,-76.388],15,{animate:false}));
  await expect.poll(()=>page.evaluate(()=>{
    const key='keystone-last-map-center:'+new URL('./',location.href).pathname;
    return JSON.parse(localStorage.getItem(key))?.[0];
  })).toBeCloseTo(40.629,4);
  renameSync(folder,folder+'-disconnected');
  try{
    const response=await page.reload();
    expect(response.fromServiceWorker()).toBe(true);
    await expect(page.locator('html')).toHaveAttribute('data-shell-version',shellVersion);
    await expect(page.locator('.leaflet-map-pane')).toBeAttached();
    await expect(page.locator('.leaflet-image-layer')).toBeVisible();
    await expect(page.locator('svg path[stroke="#52cbef"]')).toHaveCount(1);
    await expect(page.locator('path.offline-parking')).toHaveCount(1);
    await expect(page.locator('path.offline-gates')).toHaveCount(1);
    expect(hydroAttempts).toBe(2);
    expect([parkingRequests,gateRequests]).toEqual([1,2]);
    await expect(page.locator('path.offline-gameTrails')).toBeInViewport();
    await expect(page.locator('path.offline-forestTrails')).toBeInViewport();
    expect([gameTrailRequests,forestTrailRequests]).toEqual([1,1]);
    await expect(page.locator('path.offline-road-local')).toBeInViewport();
    await expect(page.locator('path.offline-road-state')).toBeInViewport();
    expect([localRoadRequests,stateRoadRequests]).toEqual([2,1]);
    await expect(page.locator('#radius')).toHaveValue('914.4');
    expect(await page.evaluate(()=>map.getZoom())).toBe(15);
    expect(await page.evaluate(()=>[offline.hasOnlineLayer(topo),offline.hasOnlineLayer(hybrid),offline.hasOnlineLayer(usContours)]))
      .toEqual([false,true,true]);

    await expect.poll(()=>page.evaluate(()=>map.getCenter().lat)).toBeCloseTo(40.629,4);
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({...publicCenter,latitude:40.630,accuracy:9});
    expect((await page.reload()).fromServiceWorker()).toBe(true);
    await expect.poll(()=>page.evaluate(()=>map.getCenter().lat)).toBeCloseTo(40.630,4);
    await expect(page.locator('.leaflet-image-layer')).toBeVisible();
    expect(await page.evaluate(()=>gps.active)).toBe(false);
    await fieldTool(page,'#toolsFieldGuide');
    await guidePath(page,'Mushrooms');
    const mushroomGuide=page.locator('#fieldGuide');
    const search=mushroomGuide.getByRole('searchbox');
    await page.locator('#guideSearchToggle').click();
    await search.fill('maitake');
    await expect(guideRows(page).getByRole('button')).toHaveCount(1);
    await guideRows(page).getByRole('button').click();
    await expect(mushroomGuide.getByRole('link',{name:'Poison Control at 1-800-222-1222'})).toBeVisible();
    await expect(page.locator('#mushroomBody')).toContainText('Grifola frondosa');
    await expect.poll(()=>page.locator('#mushroomBody img').evaluateAll(images=>
      images.length===2&&images.every(image=>image.complete&&image.naturalWidth>0))).toBe(true);
    await guideBack(page).click();
    await expect(search).toHaveValue('maitake');
    await search.fill('destroying angel');
    await page.getByLabel('Fruiting season').selectOption('Spring');
    await expect(page.locator('#guideNoResults')).toBeVisible();
    await page.getByLabel('Fruiting season').selectOption('Fall');
    for(const [alias,taxon,warning] of [
      ['destroying angel','Amanita','Deadly poisonous'],
      ['false parasol','Chlorophyllum molybdites','Poisonous'],
      ['pigskin poison puffball','Scleroderma citrinum','Poisonous'],
      ['giant white puffball','Calvatia gigantea','expert'],["lawyer's wig",'Coprinus comatus','expert'],
    ]){
      await search.fill(alias);
      await expect(guideRows(page).getByRole('button')).toHaveCount(1);
      await guideRows(page).getByRole('button').click();
      await expect(page.locator('#mushroomBody')).toContainText(taxon);
      await expect(page.locator('#mushroomBody')).toContainText(warning);
      await expect.poll(()=>page.locator('#mushroomBody img').evaluateAll(images=>
        images.length>0&&images.every(image=>image.complete&&image.naturalWidth>0))).toBe(true);
      await guideBack(page).click();
    }
    await search.fill('');
    await page.getByLabel('Fruiting season').selectOption('');
    const mushrooms=guideRows(page).getByRole('button');
    await expect(mushrooms).toHaveCount(30);
    for(let index=0;index<30;index++){
      await mushrooms.nth(index).click();
      await expect.poll(()=>page.locator('#mushroomBody img').evaluateAll(images=>
        images.length>0&&images.every(image=>image.complete&&image.naturalWidth>0))).toBe(true);
      await guideBack(page).click();
    }
    await guidePath(page);
    await mushroomGuide.getByRole('button',{name:'Back to Field tools'}).click();
    await closeToolsIfOpen(page);
    await page.evaluate(()=>map.setView([40.69,-76.388],14));
    await expect(page.locator('#offlineCoverage')).toHaveText('Downloaded USGS map');
    await page.getByRole('button',{name:'Layers',exact:true}).click();
    const offlineLayers=page.locator('#mapLayersMenu');
    await expect(offlineLayers.getByRole('radio')).toHaveCount(4);
    await expect(offlineLayers.getByRole('checkbox')).toHaveCount(await page.evaluate(()=>Object.keys(overlayChoices).length));
    await expect(offlineLayers.getByText(/bigfoot/i)).toHaveCount(0);
    if(await compact(page))await page.getByRole('button',{name:'Back to map',exact:true}).click();
    else await page.getByRole('button',{name:'Layers',exact:true}).click();
    await gpsOn(page);
    await page.evaluate(coords=>deliverCourse(coords),{...publicCenter,heading:90,speed:2,accuracy:8});
    await expect(page.locator('#gpsStatus')).toContainText('Following');
    await expect.poll(()=>page.evaluate(()=>map.getBearing())).toBeCloseTo(270,0);
    await fieldTool(page,'#offlineOpen');
    await page.locator('#offlineList li').filter({hasText:'40.6280'}).getByRole('button',{name:'Navigate to center'}).click();
    await expect(page.locator('#guideText')).toContainText('straight-line');
    await page.evaluate(()=>map.panBy([3000,0],{animate:false}));
    await expect(page.locator('#offlineCoverage')).toHaveText('No downloaded coverage here');
    await fieldTool(page,'#offlineOpen');
    const downloads=page.locator('#offlineList li');
    await downloads.first().getByRole('button',{name:'Delete',exact:true}).click();
    await expect(downloads).toHaveCount(1);
    await downloads.first().getByRole('button',{name:'Delete',exact:true}).click();
    await expect(page.locator('#offlineStatus')).toContainText('Deleted');
    await expect(downloads).toHaveCount(0);
    await expect(page.locator('.leaflet-image-layer')).toHaveCount(0);
    expect(await page.evaluate(()=>[map.hasLayer(topo),map.hasLayer(hybrid),map.hasLayer(hybridContours),map.hasLayer(usContours)]))
      .toEqual([false,true,false,true]);

    await expect(page.locator('path.offline-parking,path.offline-gates,path.offline-gameTrails,path.offline-forestTrails,path.offline-road-local,path.offline-road-state')).toHaveCount(0);
    await page.getByRole('button',{name:'Back to Field tools',exact:true}).click();
    await closeToolsIfOpen(page);
    await openGuide(page);
    const guide=page.getByRole('dialog',{name:'Field guide'});
    await guidePath(page,'PA Regulations','Deer · archery');
    await guide.getByLabel('Wildlife Management Unit').selectOption('2D');
    await expect(guide.locator('#guideRuleBody')).toContainText('excluding the brow tine');
    await guidePath(page,'Wild Edibles');
    const plants=guideRows(page).getByRole('button');
    const plantBody=guide.locator('#guidePlantBody');
    await expect(plants).toHaveCount(34);
    for(let index=0;index<34;index++){
      await plants.nth(index).click();
      await expect(guide.getByRole('heading',{name:'Identification'})).toBeVisible();
      await expect(guide.getByRole('heading',{name:'Lookalikes and hazards'})).toBeVisible();
      await expect.poll(()=>plantBody.locator('img').evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
      await guideBack(page).click();
    }
    for(const [label,lookalike,license] of [
      ['Allegheny blackberry','Pokeweed is poisonous','CC BY-SA 2.0'],
      ['Highbush blueberry','Virginia creeper','CC BY 2.0'],
      ['Wild strawberry','Poison ivy','CC BY-SA 2.0'],
    ]){
      await guideTopic(page,label);
      await expect(guide.locator('#guideReader')).toContainText(lookalike);
      await expect(guide.locator('#guideReader')).toContainText('A photo or location alone cannot confirm edibility');
      await expect(guide.getByRole('link',{name:'Poison Control at 1-800-222-1222'})).toHaveAttribute('href','tel:18002221222');
      await expect(plantBody.getByRole('link',{name:license,exact:true})).toHaveAttribute('href',/^https:\/\/creativecommons\.org/);
      await expect.poll(()=>plantBody.locator('img').evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
      await guideBack(page).click();
    }
  }finally{
    renameSync(folder+'-disconnected',folder);
  }
});

test('preview install recovers from a temporary shell asset outage',async({page,context},testInfo)=>{
  const {execFileSync}=require('node:child_process');
  const {createServer}=require('node:http');
  const {join}=require('node:path');
  const {readFileSync,mkdirSync}=require('node:fs');
  const source=join(__dirname,'..'),folder=testInfo.outputPath('retry-preview');
  mkdirSync(testInfo.outputDir,{recursive:true});
  execFileSync(process.execPath,[join(source,'scripts/build-preview.cjs'),folder]);
  let attempts=0;
  const server=createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    const asset=url.pathname==='/'?'index.html':url.pathname.slice(1);
    if(asset.includes('..')){res.writeHead(400).end();return}
    if(asset==='field-guide.js'&&req.headers['sec-fetch-dest']==='empty'&&++attempts===1){
      res.writeHead(503).end();return;
    }
    const type=asset.endsWith('.js')?'application/javascript':asset.endsWith('.css')?'text/css':
      asset.endsWith('.html')?'text/html':'application/octet-stream';
    try{res.writeHead(200,{'content-type':type}).end(readFileSync(join(folder,asset)));}
    catch{res.writeHead(404).end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
    await context.route('https://**/*',route=>route.abort());
    await page.goto('http://127.0.0.1:'+server.address().port+'/?mode=Map');
    await page.evaluate(()=>navigator.serviceWorker.register('./preview-offline-worker.js'));
    await expect.poll(()=>attempts,{timeout:10000}).toBe(2);
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await context.setOffline(true);
    expect((await page.reload()).fromServiceWorker()).toBe(true);
    await expect(page.locator('#topo')).toBeVisible();
    await fieldTool(page,'#toolsFieldGuide');
    await guidePath(page,'PA Regulations','Trout · inland waters');
    await expect(page.getByRole('dialog',{name:'Field guide'})).toContainText('7 inches minimum');
    await guideBack(page).click();
    await guideTopic(page,'What’s New');
    await expect(page.locator('#guideRegulationUpdates')).toContainText('Current bundled edition 2026-27');
    await expect(page.locator('#guideRegulationUpdates')).toContainText('Last successful check');
    await expect(page.getByRole('link',{name:'Official PFBC publication'})).toBeVisible();
  }finally{
    server.closeAllConnections();
    await new Promise(resolve=>server.close(resolve));
  }
});

test('tree guide displays 30 searchable profiles and renders credited local photographs',async({page})=>{
  await setup(page,route=>route.abort());
  await page.goto(preview);
  await openGuide(page);
  const guide=page.locator('#fieldGuide');
  await guideRows(page).getByRole('button',{name:'Tree Identification'}).click();
  const trees=await page.evaluate(()=>keystoneTrees.map(({name,photos})=>({name,photo:photos[0].src})));
  await expect(guideRows(page).locator('.guidePhotoThumbnail')).toHaveCount(30);
  for(const {name,photo} of trees){
    const thumbnail=guideRows(page).getByRole('button',{name,exact:true}).locator('img');
    await expect(thumbnail).toHaveAttribute('src',photo);
    await thumbnail.scrollIntoViewIfNeeded();
    await expect.poll(()=>thumbnail.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  }
  await guideRows(page).getByRole('button',{name:'Eastern hemlock'}).click();
  const reader=guide.locator('#guideReader');
  await expect(reader).toContainText('Tsuga canadensis');
  await expect(reader).toContainText('Winter identification');
  await expect(reader).toContainText('Look-alikes');
  const photos=reader.locator('figure img');
  await expect(photos).toHaveCount(3);
  for(const photo of await photos.all()){
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(()=>photo.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(reader.locator('a[href^="https://creativecommons.org/licenses/"]')).toHaveCount(3);
  await guideBack(page).click();
  await guide.locator('#guideSearchToggle').click();
  await guide.getByRole('searchbox',{name:'Search field guide'}).fill('Acer saccharum');
  const treeResult=guideRows(page).getByRole('button',{name:'Sugar maple · Tree Identification',exact:true});
  await expect(treeResult.locator('img')).toHaveAttribute('src',trees.find(tree=>tree.name==='Sugar maple').photo);
  await treeResult.click();
  await expect(reader).toContainText('Acer saccharum');
});

test('Tracks & Signs opens all 18 illustrated profiles and searches by scientific name',async({page})=>{
  await setup(page,route=>route.abort());
  await page.goto(preview);
  await openGuide(page);
  await guideTopic(page,'Tracks & Signs');
  const profiles=await page.evaluate(()=>keystoneTracks.profiles.map(({name,taxon})=>({name,taxon})));
  await expect(guideRows(page).locator('.trackDiagram')).toHaveCount(18);
  const guide=page.locator('#fieldGuide'),reader=guide.locator('#guideReader');
  for(const {name,taxon} of profiles){
    const tile=guideRows(page).getByRole('button',{name,exact:true});
    await expect(tile).toHaveCSS('height','145px');
    await tile.click();
    await expect(reader).toContainText(taxon);
    await expect(reader).toContainText('Track size');
    await expect(reader).toContainText('Walking and running patterns');
    await expect(reader).toContainText('Common look-alikes');
    await expect.poll(()=>reader.locator('img.trackDiagram').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
    await guideBack(page).click();
  }
  await guide.locator('#guideSearchToggle').click();
  await guide.getByRole('searchbox',{name:'Search field guide'}).fill('Urocyon cinereoargenteus');
  const result=guideRows(page).getByRole('button',{name:'Gray fox',exact:false});
  await expect(result.locator('.trackDiagram')).toBeVisible();
  await result.click();
  await expect(reader).toContainText('Urocyon cinereoargenteus');
});

test('field guide tiles open topics, search across categories and restore the previous position',async({page})=>{
  await setup(page,route=>route.abort());
  await page.goto(preview);
  await openGuide(page);
  const guide=page.locator('#fieldGuide');
  const search=guide.getByRole('searchbox',{name:'Search field guide'});
  await expect(guideRows(page).locator('.guideTileLabel')).toHaveText([
    'PA Regulations','Wild Edibles','Mushrooms','Tree Identification','Tracks & Signs','Whitetail Research','Reading Topographic Maps','Wildlife Calls',
  ]);
  await expect(guide.locator('#guideHeader button:visible')).toHaveCount(2);
  await expect(search).toBeHidden();
  const firstTwo=await guideRows(page).getByRole('button').evaluateAll(buttons=>buttons.slice(0,2).map(button=>{
    const {x,y,width,height}=button.getBoundingClientRect();
    return {x,y,width,height};
  }));
  expect(firstTwo[0].x).toBeLessThan(firstTwo[1].x);
  expect(firstTwo[0].y).toBe(firstTwo[1].y);
  expect(firstTwo[0].width).toBeCloseTo(firstTwo[1].width,0);
  expect(firstTwo[0].height).toBe(firstTwo[1].height);
  await expect(guide.locator('#guideReader')).toBeHidden();
  await guidePath(page,'Wild Edibles');
  const plant=guideRows(page).getByRole('button',{name:'Wild strawberry',exact:true});
  await expect(guideRows(page).locator('.guidePhotoThumbnail')).toHaveCount(34);
  await expect(plant).toHaveCSS('height','145px');
  await plant.scrollIntoViewIfNeeded();
  const y=await guide.evaluate(element=>element.scrollTop);
  expect(y).toBeGreaterThan(0);
  await plant.click();
  await expect(guide.locator('#guideReader')).toContainText('Fragaria virginiana');
  await guideBack(page).click();
  await expect(plant).toBeFocused();
  expect(await guide.evaluate(element=>element.scrollTop)).toBeCloseTo(y,0);
  await page.locator('#guideSearchToggle').click();
  await search.fill('open a-frame');
  await expect(guide.locator('#guideNoResults')).toBeVisible();
  await search.fill('wild strawberry');
  await expect(guideRows(page).getByRole('button')).toHaveCount(1);
  await expect(guideRows(page).getByRole('button')).toHaveCSS('height','145px');
  await expect(guideRows(page).locator('.guidePhotoThumbnail')).toHaveAttribute('src','field-guide-photos/wild-strawberry.jpg');
  await guideRows(page).getByRole('button').click();
  await expect(guide.locator('#guideReader')).toContainText('Fragaria virginiana');
  await guideBack(page).click();
  await expect(search).toHaveValue('wild strawberry');
  await search.fill('nothing matches this');
  await expect(guide.locator('#guideNoResults')).toBeVisible();
  await guideBack(page).click();
  await expect(plant).toBeVisible();
  const geometry=await guide.evaluate(element=>({
    fit:element.scrollWidth===element.clientWidth,
    rowHeight:element.querySelector('#guideBrowse button').getBoundingClientRect().height,
  }));
  expect(geometry.fit).toBe(true);
  expect(geometry.rowHeight).toBeGreaterThanOrEqual(48);
  await page.setViewportSize({width:844,height:390});
  expect(await guide.evaluate(element=>element.scrollWidth===element.clientWidth)).toBe(true);
});

test('Field Guide browser Back and the arrow traverse one topic or search screen at a time',async({page})=>{
  await setup(page,route=>route.abort());
  await page.goto(preview);
  await openGuide(page);
  const guide=page.getByRole('dialog',{name:'Field guide'});
  const title=guide.locator('#guidePageTitle');
  await guidePath(page,'PA Regulations','Deer · archery');
  await page.goBack();
  await expect(title).toHaveText('PA Regulations');
  await expect(guideRows(page).getByRole('button',{name:'Deer · archery',exact:true})).toBeFocused();
  await guideBack(page).click();
  await expect(title).toHaveText('Field guide');
  await guideTopic(page,'Mushrooms');
  await expect(guideRows(page).locator('.guidePhotoThumbnail')).toHaveCount(30);
  await guide.getByRole('button',{name:'Search field guide'}).click();
  await guide.getByLabel('Fruiting season').selectOption('Fall');
  const search=guide.getByRole('searchbox');
  await search.fill('maitake');
  const result=guideRows(page).getByRole('button');
  await expect(result).toHaveCount(1);
  await expect(result).toHaveCSS('height','145px');
  const thumbnail=await result.locator('.guidePhotoThumbnail').getAttribute('src');
  await result.click();
  await expect(guide.locator('#mushroomBody img').first()).toHaveAttribute('src',thumbnail);
  await page.goBack();
  await expect(title).toHaveText('Search');
  await expect(search).toHaveValue('maitake');
  await expect(guide.getByLabel('Fruiting season')).toHaveValue('Fall');
  await page.goBack();
  await expect(title).toHaveText('Mushrooms');
  await expect(search).toBeHidden();
  await guideBack(page).click();
  await expect(title).toHaveText('Field guide');
  await page.goBack();
  await expect(page.getByRole('dialog',{name:'Field tools'})).toBeVisible();
});

test('regulations distinguish WMU seasons and water-specific exceptions',async({page})=>{
  await setup(page,route=>route.abort());
  await page.goto(preview);
  await openTools(page);
  await expect(page.getByRole('button',{name:'PA Regulations',exact:true})).toHaveCount(0);
  await page.locator('#toolsFieldGuide').click();
  const guide=page.getByRole('dialog',{name:'Field guide'});
  await guidePath(page,'PA Regulations');
  const selectRule=async name=>{
    if(await guide.locator('#guideReader').isVisible())await guideBack(page).click();
    await guideTopic(page,name);
  };
  const wmu=guide.getByLabel('Wildlife Management Unit');
  await selectRule('Fall wild turkey');
  await wmu.selectOption('5C');
  await expect(guide).toContainText('Closed to fall turkey hunting');
  await wmu.selectOption('4C');
  await expect(guide).toContainText('Oct. 31–Nov. 8, 2026');
  await selectRule('Deer · archery');
  await wmu.selectOption('2B');
  await expect(guide).toContainText('Sept. 19–Nov. 27, 2026');
  await selectRule('Trout · inland waters');
  await expect(wmu).toBeHidden();
  await expect(guide).toContainText('7 inches minimum');
  await expect(guide).toContainText('Special water rules');
  await expect(guide.getByRole('link',{name:'Current PFBC trout stocking calendar'}))
    .toHaveAttribute('href','https://fbweb.pa.gov/TroutStocking');
});

test('Hunting Hours applies the official location bands and supports date planning',async({page})=>{
 await setup(page,route=>route.abort());
 await page.addInitScript(()=>{
  Object.defineProperty(navigator.geolocation,'getCurrentPosition',{value:success=>success({
   coords:{latitude:40.628,longitude:-76.388,accuracy:15},timestamp:Date.now(),
  })});
 });
 await page.clock.setFixedTime(new Date('2027-01-03T04:59:00Z'));
 await page.goto(preview);
 await openGuide(page);
 const guide=page.getByRole('dialog',{name:'Field guide'});
 await guidePath(page,'PA Regulations','Hunting Hours');
 const hours=guide.locator('#guideReader .guideHuntingHours');
 const today=hours.locator('.guideHuntingHoursToday');
 await expect(today).toContainText('Dec. 27–Jan. 2');
 await expect(today).toContainText('GPS location');
 await expect(today).toContainText('+4 min');
 await expect(today.locator('dd')).toHaveText(['6:57 a.m.','5:16 p.m.','4:46 p.m.']);
 await hours.getByText('Meridian adjustments and sources',{exact:true}).click();
 await expect(hours).toContainText('west of 80° W +20');
 await expect(hours.getByRole('link',{name:/Official general table/})).toHaveAttribute('href',/\.pdf#page=12$/);
 await hours.getByText('Species-specific and season exceptions',{exact:true}).click();
 await expect(hours).toContainText('Youth Waterfowl Days');
 await hours.getByText('Full official table · July through June',{exact:true}).click();
 await expect(hours.locator('tbody tr')).toHaveCount(53);
 await expect(hours.locator('[aria-current="date"]')).toContainText('Dec. 27–Jan. 2');
 await expect(hours.getByRole('row').filter({hasText:'Mar. 14–20*'})).toContainText('7:36');
 await expect(hours.getByRole('row').filter({hasText:'Nov. 1–7**'})).toContainText('5:21');
 await hours.getByLabel('Hunt date').fill('2027-01-03');
 await expect(today).toContainText('Jan. 3–9');
 await expect(today.locator('dd')).toHaveText(['6:57 a.m.','5:22 p.m.','4:52 p.m.']);
 await hours.getByLabel('Hunt date').fill('2027-07-01');
 await expect(today).toContainText('Date outside this verified edition.');
 await expect(today.locator('dd')).toHaveCount(0);
 await expect(hours.locator('[aria-current="date"]')).toHaveCount(0);
});

test('Hunting Hours withholds times without GPS or for a point outside Pennsylvania',async({page})=>{
 await setup(page,route=>route.abort());
 await page.addInitScript(()=>{
  Object.defineProperty(navigator.geolocation,'getCurrentPosition',{value:(_success,error)=>error({code:1})});
 });
 await page.clock.setFixedTime(new Date('2026-12-24T17:00:00Z'));
 await page.goto(preview);
 const reopen=async()=>{
  await openGuide(page);
  await guidePath(page,'PA Regulations','Hunting Hours');
 };
 await reopen();
 const hours=page.locator('#guideReader .guideHuntingHours');
 const times=hours.locator('.guideHuntingHoursTimes');
 await expect(hours).toContainText('GPS unavailable');
 await expect(times).toHaveCount(0);
 await hours.getByRole('button',{name:'Choose on map'}).click();
 await expect(page.getByRole('dialog',{name:'Field guide'})).toBeHidden();
 await page.evaluate(()=>{map.setView([39.6,-75.9],14,{animate:false});map.fire('click',{latlng:L.latLng(39.6,-75.9)})});
 await reopen();
 await expect(hours).toContainText('outside Pennsylvania');
 await expect(times).toHaveCount(0);
 await hours.getByRole('button',{name:'Choose on map'}).click();
 await expect(page.getByRole('dialog',{name:'Field guide'})).toBeHidden();
 await page.evaluate(()=>{map.setView([40.628,-76.388],14,{animate:false});map.fire('click',{latlng:L.latLng(40.628,-76.388)})});
 await reopen();
 await expect(hours).toContainText('Selected map point');
 await expect(times.locator('dd')).toHaveText(['6:55 a.m.','5:12 p.m.','4:42 p.m.']);
});

test('regulations show source dates and distinguish expired seasons from annual editions',async({page})=>{
  await setup(page,route=>route.abort());
  await page.clock.setFixedTime(new Date('2026-12-14T04:59:00Z'));
  await page.goto(preview);
  await openGuide(page);
  const guide=page.getByRole('dialog',{name:'Field guide'});
  await guidePath(page,'PA Regulations');
  const selectRule=async name=>{
    if(await guide.locator('#guideReader').isVisible())await guideBack(page).click();
    await guideTopic(page,name);
  };
  const warning=guide.locator('#guideRuleBody [role=status]');
  await selectRule('Deer · regular firearms');
  await expect(guide).toContainText('Source dated November 24, 2026');
  await expect(warning).toBeHidden();
  await page.clock.setFixedTime(new Date('2026-12-14T05:00:00Z'));
  await selectRule('Deer · archery');
  await expect(warning).toBeHidden();
  await selectRule('Deer · regular firearms');
  const unit=guide.locator('#guideWMU');
  await unit.selectOption('');
  await expect(warning).toHaveText('Expired season. The statewide regular firearms season has ended. The extended antlerless firearms season for WMUs 4A, 4C, 4D, 5A has not started.');
  await page.clock.setFixedTime(new Date('2026-12-26T05:00:00Z'));
  await unit.selectOption('2G');
  await expect(warning).toHaveText('Expired season. The statewide regular firearms season has ended.');
  await unit.selectOption('4A');
  await expect(warning).toHaveText('Expired season. The statewide regular firearms season has ended. The extended antlerless firearms season for WMU 4A is open.');
  await unit.selectOption('');
  await expect(warning).toHaveText('Expired season. The statewide regular firearms season has ended. The extended antlerless firearms season for WMUs 4A, 4C, 4D, 5A is open.');
  await page.clock.setFixedTime(new Date('2027-01-19T05:00:00Z'));
  await unit.selectOption('4A');
  await expect(warning).toContainText('The extended antlerless firearms season for WMU 4A has ended.');
  await page.clock.setFixedTime(new Date('2027-01-01T05:00:00Z'));
  await selectRule('Trout · inland waters');
  await expect(guide).toContainText('Source dated February 27, 2026');
  await expect(warning).toContainText('Expired edition.');
  await selectRule('Deer · archery');
  await expect(warning).toBeHidden();
  await page.clock.setFixedTime(new Date('2027-07-01T04:00:00Z'));
  await selectRule('Spring gobbler');
  await expect(warning).toContainText('Expired edition.');
});

test('field guide links to official current information and opens mapped trout layers',async({page})=>{
  const errors=await setup(page,(route,url)=>{
    const id=Number(url.pathname.split('/').at(-2));
    const trout=[3,9,15,25,26,31].includes(id);
    const locations=[[-76.393,40.626],[-76.383,40.630]];
    const line=id===26?locations.map(([lng,lat])=>[lng,lat+.004]):locations;
    const result=trout?[feature('LineString',line,{WtrName:'<b>Test stream</b>',Spec_Reg:'Mapped program',
      County:'Test County',SecNum:'03',SecLower_1:'Lower limit',SecUpper_1:'Upper limit',
      Reg_Link:'https://example.invalid'})]:[];
    if(id===12)result.push(feature('Point',[-76.389,40.634],{WtrName:'Test fishing lake',Walleye:'Yes',
      Smallmouth:'Yes - Smallmouth bass 15 inches and longer BFW Category'}));
    return route.fulfill({json:collection(result)});
  });
  await page.goto(preview);
  await page.evaluate(({latitude,longitude})=>map.setView([latitude,longitude],14),publicCenter);
  const guide=page.getByRole('dialog',{name:'Field guide'});
  await openGuide(page);
  await guidePath(page,'PA Regulations','Trout · inland waters');
  await expect(guide.getByRole('link',{name:'Current PFBC trout stocking calendar'}))
    .toHaveAttribute('href','https://fbweb.pa.gov/TroutStocking');
  await guidePath(page);
  await guide.locator('form button').click();
  await closeToolsIfOpen(page);
  for(const [name,color] of [
    ['Trout — stocked waters','#38baff'],['Trout — stocked sections','#74d8fc'],['Trout — Class A wild streams','#97e175'],
    ['Trout — natural reproduction','#ae9cec'],['Trout — wilderness streams','#69e4d1'],
    ['Fishing special regulations','#ffd26b'],
  ]){
    await toggleLayer(page,name);
    const line=page.locator('svg path[stroke="'+color+'"]').first();
    await expect(line).toBeVisible();
    await expect(line).toHaveAttribute('stroke-width',name.startsWith('Trout')?'6':'3');
    if(name.startsWith('Trout')){
      await expect(line).toHaveCSS('filter',/drop-shadow/);
      const swatch=page.getByLabel(name,{exact:true}).locator('..').locator('.trout-swatch');
      const rgb=color.slice(1).match(/../g).map(digit=>parseInt(digit,16)).join(', ');
      await expect(swatch).toHaveCSS('background-color','rgb('+rgb+')');
      await expect(swatch).toHaveCSS('filter',/drop-shadow/);
    }
  }
  await toggleLayer(page,'Best Fishing Waters — Lakes');
  await page.locator('svg path[fill="#87a9fd"]').first().click();
  const best=page.locator('.leaflet-popup');
  await expect(best).toContainText('Mapped species: Smallmouth bass, Walleye');
  await best.getByRole('button',{name:'Close popup'}).click();
  await expect(best).toHaveCount(0);
  await page.locator('svg path[stroke="#74d8fc"]').first().click();
  const stocked=page.locator('.leaflet-popup');
  await expect(stocked).toContainText('Test County · Section 03');
  await expect(stocked).toContainText('Mapped section limits: Lower limit to Upper limit');
  await expect(stocked.getByRole('link',{name:'Open current PFBC stocking schedule'}))
    .toHaveAttribute('href','https://fbweb.pa.gov/TroutStocking');
  await stocked.getByRole('button',{name:'Close popup'}).click();
  await expect(stocked).toHaveCount(0);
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
  const habitatType=await page.evaluate(()=>{
    const shape=overlayChoices['State Forest openings'].getLayers()[0];
    shape.fire('click',{latlng:map.getCenter()});
    return shape.feature.properties.Habitat_Type;
  });
  expect(habitatType).toMatch(/Meadows.*Other Herb\. Openings/);
  const popup=page.locator('.leaflet-popup');
  await expect(popup).toContainText('The specific opening type is unverified.');
  await expect(popup.getByRole('link',{name:'Official DCNR habitat layer'}))
    .toHaveAttribute('href',/HuntStateForest\/MapServer\/4$/);
  await page.evaluate(()=>map.closePopup());
  await toggleLayer(page,'USGS land cover (2021)');
  await expect.poll(()=>page.evaluate(()=>Object.values(landCover._tiles)
    .some(tile=>tile.el.complete&&tile.el.naturalWidth===256)),{timeout:35000}).toBe(true);
  await page.evaluate(()=>map.setView([39.89467,-78.2121],14));
  await toggleLayer(page,'PGC pheasant allocation sites');
  await expect(page.locator('svg path[fill="#eecd67"]').first()).toBeInViewport({timeout:25000});
  expect(errors).toEqual([]);
});

test('official Weiser State Forest boundary and Michaux trail access render',async({page})=>{
  test.skip(!process.env.KEYSTONE_LIVE_MAP,'Run the live provider test explicitly');
  const errors=await setup(page,route=>route.continue(),{tiles:true});
  await page.goto(preview);
  await page.evaluate(()=>map.setView([40.83326,-76.39508],13,{animate:false}));
  await toggleLayer(page,'PA State Forests');
  await expect(page.locator('svg path[stroke="#369766"]').first()).toBeInViewport({timeout:20000});
  await expect(page.locator('.forestLabel').filter({hasText:'Weiser State Forest'}).first()).toBeInViewport();
  await page.evaluate(()=>map.setView([39.975,-77.445],14,{animate:false}));
  await toggleLayer(page,'DCNR State Forest trails and access');
  await expect(page.locator('svg path[stroke="#65c9a8"]').first()).toBeInViewport({timeout:20000});
  await expect(page.locator('svg path[fill="#65c9a8"][stroke="#fff"]').first()).toBeInViewport();
  expect(errors).toEqual([]);
});

test('official motorized routes and public campsites render with designation details',async({page})=>{
  test.skip(!process.env.KEYSTONE_LIVE_MAP,'Run the live provider test explicitly');
  test.setTimeout(85000);
  const errors=await setup(page,route=>route.continue());
  await page.goto(preview);
  const cases=[
    ['DCNR deer-season access roads',41.32,-79.046,'stroke','#caacff','Published seasonal access'],
    ['USFS full-size vehicle roads',41.605,-79.0422,'stroke','#e2a35d',/vehicle|Truck/i],
    ['USFS designated ATV trails',41.5435,-78.97554,'stroke','#a9dd79','ATV'],
    ['DCNR designated motorized campsites',41.1991,-78.15182,'fill','#ffbe71',/Roadside|Motorized|Equestrian/i],
    ['DCNR designated primitive sites',40.4391,-76.98328,'fill','#9ed9ee','Primitive'],
  ];
  for(const [name,lat,lng,attribute,color,detail] of cases){
    await page.evaluate(([lat,lng])=>map.setView([lat,lng],13,{animate:false}),[lat,lng]);
    await toggleLayer(page,name==='DCNR designated motorized campsites'?'DCNR roadside & hike-in campsites':name);
    await expect.poll(()=>page.locator('svg path['+attribute+'="'+color+'"]').evaluateAll(paths=>
      paths.some(path=>{
        const b=path.getBoundingClientRect(),m=document.getElementById('topo').getBoundingClientRect();
        return b.right>m.left&&b.left<m.right&&b.bottom>m.top&&b.top<m.bottom;
      })),{timeout:18000,message:name+' renders official geometry inside the map'}).toBe(true);
    const flags=await page.evaluate(name=>{
      const active=overlayChoices[name];
      const bounds=map.getBounds().pad(-.15);
      const inView=item=>(item.getLatLng?[item.getLatLng()]:item.getLatLngs().flat(Infinity))
        .find(point=>bounds.contains(point));
      const shape=active.getLayers().find(inView);
      shape.fire('click',{latlng:inView(shape)});
      return shape.feature.properties;
    },name);
    await expect(page.locator('.leaflet-popup')).toContainText(detail);
    if(name.includes('campsites')||name.includes('primitive sites'))expect(flags.ShowOnPublicMap).toBe('Yes');
    if(name.includes('deer-season'))expect(flags.Date_Opened).toBeTruthy();
    if(name.includes('full-size'))expect([flags.passengervehicle,flags.highclearancevehicle,flags.truck]).toContain('open');
    if(name.includes('ATV'))expect(flags.atv).toBe('open');
    await expect(page.locator('.leaflet-popup')).toBeInViewport();
    await page.evaluate(()=>map.closePopup());
    await expect(page.locator('.leaflet-popup')).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test('DCNR campsite rendering recovers from a temporary server response',async({page})=>{
  let requests=0;
  const errors=await setup(page,(route,url)=>{
    if(url.pathname.endsWith('/Camping/MapServer/0/query')){
      requests++;
      if(requests===1)return route.fulfill({status:503,body:'Temporarily unavailable'});
      expect(url.searchParams.get('where')).toBe("ShowOnPublicMap='Yes' AND Type='Motorized'");
      return route.fulfill({json:collection([feature('Point',[-78.15182,41.1991],{
        OBJECTID:1,Name:'Fixture campsite',Type:'Motorized',Permit:'Yes',LastEditedDate:'2022.12.20 07:33',ShowOnPublicMap:'Yes',
      })])});
    }
    return route.fulfill({json:collection([])});
  });
  await page.goto(preview);
  await page.evaluate(()=>map.setView([41.1991,-78.15182],13,{animate:false}));
  await toggleLayer(page,'DCNR roadside & hike-in campsites');
  const campsite=page.locator('svg path[fill="#ffbe71"]');
  await expect(campsite).toBeInViewport();
  expect(requests).toBeGreaterThanOrEqual(2);
  await campsite.click();
  const popup=page.locator('.leaflet-popup');
  await expect(popup).toContainText('Map permit field: Yes');
  await expect(popup).toContainText('Site record last edited 2022-12-20');
  expect(errors).toEqual([]);
});

test('Greenland roadside and hike-in campsites show the official access type and booking link',async({page})=>{
  const sites=[
    ['G001',23651,-76.59111077,40.57067894,'Roadside'],
    ['G002',23659,-76.61892081,40.56181146,'Roadside Hike-in'],
    ['G003',23652,-76.61117430,40.55868933,'Roadside'],
    ['G004',23660,-76.59316861,40.56122772,'Roadside Hike-in'],
  ];
  const errors=await setup(page,(route,url)=>{
    const roadside=url.pathname.endsWith('/Camping/MapServer/0/query')&&url.searchParams.get('where').includes("Type='Motorized'");
    return route.fulfill({json:collection(roadside?sites.map(([name,id,lon,lat],index)=>feature('Point',[lon,lat],{
      OBJECTID:9000+index,Name:name,Type:'Motorized',ShowOnPublicMap:'Yes',
      ParkResForestName:'weiser-state-forest',ParkRes_ParkID:'880253',ParkRes_SiteID:String(id),
    })):[])});
  });
  await page.goto(preview);
  await page.evaluate(()=>map.setView([40.565,-76.605],13,{animate:false}));
  await toggleLayer(page,'DCNR roadside & hike-in campsites');
  const pins=page.locator('svg path[fill="#ffbe71"]');
  await expect(pins).toHaveCount(4);
  for(const [name,id,,,type] of sites){
    const pin=page.locator('svg path[fill="#ffbe71"]').nth(sites.findIndex(site=>site[0]===name));
    await expect(pin).toBeInViewport();
    await pin.click();
    const popup=page.locator('.leaflet-popup').filter({hasText:name});
    await expect(popup).toContainText(type+' · Weiser State Forest');
    await expect(popup.getByRole('link',{name:'Official site reservations'})).toHaveAttribute('href',new RegExp('siteId='+id+'$'));
    await popup.locator('.leaflet-popup-close-button').click();
    await expect(popup).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test('primitive campsite layer reads subsequent pages and includes public camping areas at overview zoom',async({page})=>{
  const offsets=[];
  const errors=await setup(page,(route,url)=>{
    if(!url.pathname.endsWith('/Camping/MapServer/0/query'))return route.fulfill({json:collection([])});
    const query=url.searchParams;
    expect(query.get('where')).toContain("ShowOnPublicMap='Yes'");
    expect(query.get('where')).toContain("'Camping Area'");
    expect(query.get('orderByFields')).toBe('OBJECTID ASC');
    expect(query.get('resultRecordCount')).toBe('200');
    const offset=Number(query.get('resultOffset'));
    offsets.push(offset);
    const data=collection([feature('Point',offset?[-78.87,41.55]:[-78.82,41.56],{
      OBJECTID:offset?201:1,Name:offset?'Fixture area':'Fixture trail site',ShowOnPublicMap:'Yes',
      Type:offset?'Camping Area':'Primitive',Permit:'Yes',ParkRes_ParkID:'123',ParkRes_SiteID:'345',
    })]);
    if(!offset)data.properties={exceededTransferLimit:true};
    return route.fulfill({json:data});
  });
  await page.goto(preview);
  await page.evaluate(()=>map.setView([41.55,-78.87],9,{animate:false}));
  await toggleLayer(page,'DCNR designated primitive sites');
  const markers=page.locator('svg path[fill="#9ed9ee"]');
  await expect(markers).toHaveCount(2);
  expect(offsets.slice(0,2)).toEqual([0,200]);
  await page.evaluate(()=>{
    const area=overlayChoices['DCNR designated primitive sites'].getLayers().find(x=>x.feature.properties.OBJECTID===201);
    area.fire('click',{latlng:area.getLatLng()});
  });
  await expect(page.locator('.leaflet-popup')).toContainText('Camping Area');
  await expect(page.locator('.leaflet-popup')).toContainText('reservation inventory');
  expect(errors).toEqual([]);
});

test('a raster layer reports an outage and clears the error after fresh tiles load',async({page})=>{
  let outage=true;
  const errors=await setup(page,(route,url)=>{
    if(url.pathname.endsWith('/WMSServer')&&!outage)return route.fulfill({path:require('node:path').join(__dirname,'../icon-192.png')});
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

test('Wind shows current NWS winds and preserves the layer preference',async({page,context})=>{
  const errors=await setup(page,route=>route.fulfill({json:collection([])}));
  await page.clock.setFixedTime(new Date('2026-12-14T16:30:00Z'));
  let pointRequests=0,hourlyRequests=0,unavailable=false;
  await page.route('https://api.weather.gov/**',route=>{
    const path=new URL(route.request().url()).pathname;
    if(path.startsWith('/points/')){
      pointRequests++;
      if(unavailable)return route.fulfill({status:503});
      const grid=Number(path.split('/').at(-1).split(',')[0])>41?90:85;
      return route.fulfill({json:{properties:{forecastHourly:'https://api.weather.gov/gridpoints/CTP/'+grid+',56/forecast/hourly'}}});
    }
    hourlyRequests++;
    const moved=path.includes('/90,56/');
    return route.fulfill({json:{properties:{
      updateTime:'2026-12-14T15:45:00Z',
      periods:[{startTime:'2026-12-14T16:00:00Z',endTime:'2026-12-14T17:00:00Z',
        windDirection:moved?'N':'W',windSpeed:moved?'5 to 10 mph':'12 mph'}],
    }}});
  });
  await page.goto(preview);
  await page.evaluate(()=>map.setView([40.628,-76.388],14,{animate:false}));
  expect(pointRequests).toBe(0);
  await toggleLayer(page,'Wind');
  const markers=page.locator('.wind-marker');
  await expect(markers).toHaveCount(3);
  await expect(markers.first()).toContainText('12 mph');
  await expect(markers.first().locator('.wind-arrow')).toHaveAttribute('data-bearing','90');
  expect([pointRequests,hourlyRequests]).toEqual([3,1]);
  await markers.nth(1).click();
  const popup=page.locator('.leaflet-popup');
  await expect(popup).toContainText('W → E');
  await expect(popup).toContainText('Forecast: Dec 14, 11:00 AM EST to Dec 14, 12:00 PM EST');
  await expect(popup).toContainText('NWS updated: Dec 14, 10:45 AM EST');
  await expect(popup).toContainText('Checked: Dec 14, 11:30 AM EST');
  await page.evaluate(()=>{map.closePopup();map.setBearing(90)});
  await expect(markers.first().locator('.wind-arrow')).toHaveAttribute('style',/rotate\(180deg\)/);
  unavailable=true;
  await page.evaluate(()=>map.panTo([40.6291,-76.387],{animate:false}));
  await expect(page.locator('#layerStatus')).toContainText('Showing previous valid markers.');
  await expect(markers).toHaveCount(3);
  unavailable=false;
  const countBeforeMove=pointRequests;
  await page.evaluate(()=>{map.setBearing(0);map.setView([41.2,-76.388],14,{animate:false})});
  await expect(markers.first()).toContainText('5–10 mph');
  await expect(markers.first().locator('.wind-arrow')).toHaveAttribute('data-bearing','180');
  expect([pointRequests,hourlyRequests]).toEqual([countBeforeMove+3,2]);
  await fieldTool(page,'#settingsOpen');
  await page.getByRole('button',{name:'Save All Settings'}).click();
  await expect(page.locator('#settingsStatus')).toContainText('saved as defaults');
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('keystone-field-settings:/')).overlays)).toContain('Wind');
  await page.reload();
  await expect(markers).toHaveCount(3);
  await context.setOffline(true);
  await expect(markers).toHaveCount(0);
  await expect(page.locator('#layerStatus')).toContainText('Wind: offline');
  await context.setOffline(false);
  await expect(markers).toHaveCount(3);
  await page.getByRole('button',{name:'Layers',exact:true}).click();
  await page.getByLabel('Wind',{exact:true}).uncheck();
  await expect(markers).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Wind renders an attributed fallback forecast after an NWS 403',async({page})=>{
  const errors=await setup(page,route=>route.fulfill({json:collection([])}));
  await page.clock.setFixedTime(new Date('2026-12-14T16:32:00Z'));
  await page.route('https://api.weather.gov/**',route=>route.fulfill({status:403}));
  await page.route('https://api.open-meteo.com/v1/forecast?*',route=>route.fulfill({json:{
    current_units:{wind_speed_10m:'mp/h',wind_direction_10m:'°'},
    current:{time:Date.parse('2026-12-14T16:30:00Z')/1000,interval:900,wind_speed_10m:8.3,wind_direction_10m:203},
  }}));
  await page.goto(preview);
  await toggleLayer(page,'Wind');
  const marker=page.locator('.wind-marker').first();
  await expect(marker).toContainText('8 mph');
  await expect(marker.locator('.wind-arrow')).toHaveAttribute('data-bearing','23');
  await marker.click();
  await expect(page.locator('.leaflet-popup')).toContainText('Open-Meteo forecast wind · SSW → NNE');
  await expect(page.getByRole('link',{name:'Weather data by Open-Meteo'})).toBeVisible();
  expect(errors).toEqual([]);
});

test('Forecast shows details, caches locations and stays independent of Wind',async({page,context})=>{
  const errors=await setup(page,route=>route.fulfill({json:collection([])}));
  const now=Date.parse('2026-12-14T16:30:00Z')/1000;
  await page.clock.setFixedTime(now*1000);
  const times=Array.from({length:48},(_,i)=>now-1800+i*3600);
  const dayStart=Date.parse('2026-12-14T05:00:00Z')/1000;
  const dailyTimes=Array.from({length:7},(_,i)=>dayStart+i*86400);
  const forecast={
    timezone:'America/New_York',
    current:{time:now,interval:900,temperature_2m:40,apparent_temperature:36,weather_code:61,
      wind_speed_10m:8,wind_direction_10m:270,wind_gusts_10m:14,precipitation_probability:65,
      relative_humidity_2m:80,pressure_msl:1014.2},
    hourly:{time:times,temperature_2m:times.map(()=>40),weather_code:times.map(()=>61),precipitation_probability:times.map(()=>65)},
    daily:{time:dailyTimes,weather_code:dailyTimes.map(()=>61),temperature_2m_max:dailyTimes.map(()=>45),
      temperature_2m_min:dailyTimes.map(()=>35),precipitation_probability_max:dailyTimes.map(()=>65),
      sunrise:dailyTimes.map(t=>t+7*3600),sunset:dailyTimes.map(t=>t+17*3600)},
  };
  let requests=0;
  await page.route('https://api.open-meteo.com/v1/forecast?*',route=>{
    requests++;
    const count=new URL(route.request().url()).searchParams.get('latitude').split(',').length;
    return route.fulfill({json:count===1?forecast:Array(count).fill(forecast)});
  });
  await page.goto(preview);
  await toggleLayer(page,'Forecast');
  const markers=page.locator('.forecast-marker');
  await expect(markers.first()).toContainText('40°F · Light rain');
  await expect(page.locator('.wind-marker')).toHaveCount(0);
  await markers.first().click();
  const popup=page.locator('.forecast-popup');
  await expect(popup).toContainText(/Feels like 36°F.*Gusts 14 mph.*65%.*Type Light rain.*80%.*1014\.2 hPa.*Sunrise.*Sunset.*Valid.*Retrieved/s);
  await popup.getByText('24-hour forecast',{exact:true}).click();
  await expect(popup.locator('details').first().locator('li')).toHaveCount(24);
  await popup.getByText('7-day forecast',{exact:true}).click();
  await expect(popup.locator('details').last().locator('li')).toHaveCount(7);
  await expect(popup.getByRole('link',{name:'Open-Meteo forecast'})).toHaveCount(1);
  await context.setOffline(true);
  await expect(markers.first()).toContainText('Stale');
  await context.setOffline(false);
  await expect(markers.first()).not.toContainText('Stale');
  expect(requests).toBe(1);
  await fieldTool(page,'#settingsOpen');
  await page.getByRole('button',{name:'Save All Settings'}).click();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('keystone-field-settings:/')).overlays)).toContain('Forecast');
  await page.reload();
  await expect(markers.first()).toContainText('40°F');
  expect(errors).toEqual([]);
});

test('legacy browser draws available PGC roads during a trail source outage',async({page})=>{
 const errors=await setup(page,(route,url)=>{
  if(url.pathname.includes('PennsylvaniaGameCommission/MapServer/8/query')){
   return route.fulfill({json:collection([feature('LineString',[[-76.400,40.623],[-76.374,40.627]])])});
  }
  if(url.pathname.includes('PennsylvaniaGameCommission/MapServer/13/query'))return route.fulfill({status:503});
  return route.fulfill({json:collection([])});
 });
 await page.addInitScript(()=>{
  Object.defineProperty(AbortSignal,'any',{value:undefined});
  Object.defineProperty(AbortSignal,'timeout',{value:undefined});
  Object.defineProperty(AbortSignal.prototype,'throwIfAborted',{value:undefined});
 });
 await page.goto(preview);
 await page.evaluate(()=>map.setView([40.625,-76.388],14,{animate:false}));
 await toggleLayer(page,'PGC roads and trails (preview)');
 await expect(page.locator('#topo path[stroke="#d59d63"]')).toBeVisible();
 await expect(page.locator('#layerStatus')).toContainText('Incomplete coverage: a source layer is unavailable.');
 expect(errors).toEqual([]);
});

test('Hybrid draws one contour layer and preserves the standalone choice',async({page})=>{
 await setup(page,route=>route.abort());
 await page.goto(preview);
 const menu=page.getByRole('button',{name:'Layers',exact:true});
 await menu.click();
 const contours=page.getByLabel('USGS contours',{exact:true});
 const hybridOption=page.getByLabel('Hybrid',{exact:true});
 const states=()=>page.evaluate(()=>[map.hasLayer(usContours),map.hasLayer(hybridContours)]);
 await hybridOption.check();
 expect(await states()).toEqual([false,true]);
 await contours.check();
 expect(await states()).toEqual([true,false]);
 await page.getByLabel('Topographic',{exact:true}).check();
 expect(await states()).toEqual([true,false]);
 await hybridOption.check();
 await contours.uncheck();
 expect(await states()).toEqual([false,true]);
 await page.getByLabel('Street',{exact:true}).check();
 expect(await states()).toEqual([false,false]);
 await expect(page.locator('.leaflet-control-attribution a[href="https://www.openstreetmap.org/copyright"]')).toBeAttached();
});

test('official contour and hydrography tiles load',async({page})=>{
  test.skip(!process.env.KEYSTONE_LIVE_MAP,'Run the live provider test explicitly');
  test.setTimeout(110000);
  const errors=await setup(page,route=>route.continue(),{tiles:true});
  const failures=new Set();
  page.on('response',response=>{
    const url=new URL(response.url());
    if((url.pathname.endsWith('/WMSServer')||url.pathname.includes('/USGSHydroCached/'))&&response.status()>=400)failures.add(url.hostname+' HTTP '+response.status());
  });
  await page.goto(preview);
  await page.evaluate(()=>map.setView([40.62,-76.38],13,{animate:false}));
  const hasTile=name=>page.evaluate(name=>Object.values(overlayChoices[name]?._tiles??topo._tiles)
    .some(tile=>tile.el.complete&&tile.el.naturalWidth===256),name);
  await expect.poll(()=>hasTile('Topographic'),{timeout:25000}).toBe(true);
  for(const name of ['USGS contours','USGS hydrography']){
    await toggleLayer(page,name);
    if(name==='USGS contours'){
      const scaleLayers=await page.evaluate(()=>[8,10,12,14].map(z=>
        new URL(usContours.getTileUrl(Object.assign(L.point(0,0),{z}))).searchParams.get('layers')));
      expect(scaleLayers).toEqual(['34,35','23,24,25,26','18,19,20,21','11,12,15,16']);
    }
    try{
      await expect.poll(()=>hasTile(name),{timeout:12000}).toBe(true);
    }catch{
      console.warn(name+' timed out on the first tile load. '+[...failures].join(', '));
      await page.evaluate(name=>overlayChoices[name].redraw(),name);
      await expect.poll(()=>hasTile(name),{timeout:20000,message:name+' must render a live tile after redraw'}).toBe(true);
    }
  }
  const layers=page.getByRole('button',{name:'Layers',exact:true});
  await layers.click();
  await page.getByLabel('Hybrid',{exact:true}).check();
  expect(await page.getByLabel('USGS contours',{exact:true}).isChecked()).toBe(true);
  expect(await page.evaluate(()=>[map.hasLayer(usContours),map.hasLayer(hybridContours)])).toEqual([true,false]);
  await page.getByLabel('USGS contours',{exact:true}).uncheck();
  await expect.poll(()=>page.evaluate(()=>{
    const loaded=layer=>Object.values(layer._tiles).some(tile=>tile.el.complete&&tile.el.naturalWidth===256);
    return [loaded(hybrid),loaded(hybridContours),map.hasLayer(usContours)];
  }),{timeout:25000}).toEqual([true,true,false]);
  await expect(page.locator('.hybrid-contours .leaflet-tile-loaded').first()).toHaveCSS('filter',/drop-shadow/);
  expect(await page.evaluate(()=>hybridContours.getPane().parentNode===map.getPane('tilePane').parentNode)).toBe(true);
  await page.getByLabel('Satellite',{exact:true}).check();
  expect(await page.evaluate(()=>[map.hasLayer(satellite),map.hasLayer(hybrid),map.hasLayer(hybridContours)]))
    .toEqual([true,false,false]);
  expect(errors).toEqual([]);
});

test('forest and combined boundary filters union parcels and exclude mapped private inholdings',async({page,context})=>{
  let outage=false;
  const errors=await setup(page,(route,url)=>{
    if(url.pathname.includes('/State_Forests/MapServer/4/query')){
      expect(url.searchParams.get('where')).toBe('SubType=1 OR SubType=4');
      if(outage)return route.fulfill({status:503,json:{error:'fixture outage'}});
      return route.fulfill({json:collection([
        feature('Polygon',[box(-76.41,40.61,-76.39,40.65)],{SubType:1}),
        feature('Polygon',[box(-76.39,40.61,-76.37,40.65)],{SubType:1}),
        feature('Polygon',[box(-76.393,40.625,-76.386,40.631)],{SubType:4}),
      ])});
    }
    return route.fulfill({json:collection([feature('Polygon',[box(-76.42,40.61,-76.405,40.65)],{SGL:229})])});
  });
  await page.goto(preview);
  async function check(mode){
    return page.evaluate(async value=>{
      const [east,north]=proj4('EPSG:4326',projection,[-76.39,40.628]);
      const bbox=[east-500,north-500,east+500,north+500];
      const inside=await scanLand({bbox},value,new AbortController().signal);
      return [[40.635,-76.39],[40.628,-76.39],[40.635,-76.415],[40.635,-76.36]].map(point=>inside(...point));
    },mode);
  }
  expect(await check('forest')).toEqual([true,false,false,false]);
  expect(await check('public')).toEqual([true,false,true,false]);
  outage=true;
  await expect(check('public')).rejects.toThrow('No public-land recommendations issued');
  await context.setOffline(true);
  await expect(check('forest')).rejects.toThrow('State Forest boundaries do not cover this offline scouting area');
  expect(errors).toEqual([]);
});

test('live Weiser State Forest boundary screen uses public elevation and mapped forest data',async({page})=>{
  test.skip(!process.env.KEYSTONE_LIVE_MAP,'Run the live provider test explicitly');
  test.setTimeout(70000);
  const errors=await setup(page,route=>route.continue(),{tiles:true});
  const point=[40.8387,-76.3976];
  await page.goto('/huntscout-preview.html?embedded=1&mode=Scout');
  await page.evaluate(point=>map.setView(point,15),point);
  await toggleLayer(page,'PA State Forests');
  await expect(page.locator('svg path[stroke="#369766"]').first()).toBeInViewport({timeout:18000});
  await scoutStep(page,'area');
  await page.locator('#changeArea').click();
  await page.evaluate(point=>map.fire('click',{latlng:L.latLng(point)}),point);
  await expect(page.locator('#selected')).toContainText('Scouting area set');
  await scoutStep(page,'area');
  await page.getByText('Optional search settings').click();
  await page.locator('#landMode').selectOption('forest');
  await expect(page.locator('#scoutLandNotice')).toContainText('Check local hunting closures');
  const source=page.waitForResponse(r=>r.ok()&&r.url().includes('State_Forests/MapServer/4/query')&&
    new URL(r.url()).searchParams.get('where')==='SubType=1 OR SubType=4');
  await scoutStep(page,'results');
  await page.locator('#run').click();
  await expect(page.locator('#status')).toContainText(/Decoded 101 × 101 cells/, {timeout:55000});
  const boundaries=await (await source).json();
  expect(boundaries.features.some(f=>f.properties.SubType===1)).toBe(true);
  const mask=await page.evaluate(features=>({
    allowed:activeScan.allows(50,50),
    constrained:rankedResults.every(p=>activeScan.allows(p.x,p.y)&&
      landContains(features.filter(f=>f.properties.SubType===1),...p.ll)&&
      !landContains(features.filter(f=>f.properties.SubType===4),...p.ll)),
  }),boundaries.features);
  expect(mask).toEqual({allowed:true,constrained:true});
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
  await page.goto('/huntscout-preview.html?embedded=1&mode=Scout');
  await page.evaluate(({lat,lng})=>map.setView([lat,lng],15),{lat,lng});
  await scoutStep(page,'area');
  await page.locator('#changeArea').click();
  await tapMap(page,.5,.5);
  await expect(page.locator('#selected')).toContainText('Scouting area set');
  await scoutStep(page,'start');
  await page.locator('#start').click();
  await tapMap(page,.43,.45);
  await expect(page.locator('#selected')).toContainText('Starting point set');
  await scoutStep(page,'area');
  await page.getByText('Optional search settings').click();
  await page.locator('#landMode').selectOption('sgl');
  const boundaryResponse=page.waitForResponse(r=>r.ok()&&r.url().includes('/PennsylvaniaGameCommission/MapServer/4/query'));
  await scoutStep(page,'results');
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
  await expect(cards.first()).toContainText('yd straight-line');
  await expect(cards.first()).toContainText('Potential use:');
  if(id===229){
    const names=await cards.locator('strong').allTextContents();
    const fixedUse=await cards.first().locator('span').first().textContent();
    await cards.first().click();
    await page.getByText('Filter results and whitetail profile',{exact:true}).click();
    for(const [profile,evidence] of [['early','current feed'],['preRut','between use areas'],['rut','used by does'],
      ['postRut','Cover-to-feed'],['firearms','security terrain'],['late','Lower-effort travel']]){
      await page.getByLabel('Scouting season').selectOption(profile);
      await expect(cards.first().locator('span').first()).toHaveText(fixedUse);
      await cards.first().click();
      await expect(page.locator('#candidateDetails')).toContainText('Seasonal hypothesis:');
      await expect(page.locator('#candidateDetails')).toContainText(evidence);
    }
    await page.getByLabel('Landscape context').selectOption('plateau');
    await page.locator('#accessPreference').selectOption('potential');
    await expect(page.locator('#potentialNote')).toContainText('experimental terrain weights');
    const expected=await page.evaluate(()=>[...rankedResults].sort((a,b)=>keystoneWhitetail.potential(b)-keystoneWhitetail.potential(a))[0].marker.getTooltip().getContent());
    await cards.first().click();
    expect(await page.evaluate(()=>openCandidate.marker.getTooltip().getContent())).toBe(expected);
    await page.locator('#accessPreference').selectOption('species');
    await cards.first().click();
    await expect(page.locator('#candidateDetails')).toContainText('branching drainages');
    await expect(page.locator('#candidateDetails')).toContainText('Measured from the DEM');
    await page.getByRole('button',{name:'Check mapped access',exact:true}).click();
    await expect(page.locator('#scoutAccessStatus')).toHaveText(/Mapped access context loaded/, {timeout:18000});
    await expect(page.locator('#candidateDetails')).toContainText('Mapped parking');
    await expect(page.locator('#candidateDetails')).toContainText('Estimated pressure context');
    await expect(page.locator('#candidateDetails')).toContainText('Mapped gate');
    await page.locator('#scoutWind').selectOption('270');
    await page.getByLabel('Slope conditions').selectOption('cooling');
    await expect(page.locator('#candidateDetails')).toContainText('Wind scenario');
    await expect(page.locator('#candidateDetails')).toContainText('air may drain downslope');
    await page.getByText('Modeled terrain links',{exact:true}).click();
    await page.getByRole('button',{name:'Compare on map',exact:true}).click();
    await expect(page.locator('.scout-terrain-link').first()).toBeVisible();
    expect(await cards.locator('strong').allTextContents()).toEqual(names);
  }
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

test('point scouting needs no start and recomputes optional access without refetching terrain',async({page})=>{
  let requests=0, hold=true, shiftRaster=false, roadGrid=false, release;
  const wait=new Promise(resolve=>{release=resolve});
  const errors=await setup(page,async(route,url)=>{
    if(roadGrid&&url.pathname.includes('/PennDOT/MapServer/3/query')){
      const lines=Array.from({length:41},(_,i)=>{
        const lon=-76.396+i*.0004;
        return [[lon,40.61],[lon,40.65]];
      });
      return route.fulfill({json:collection([feature('MultiLineString',lines)])});
    }
    if(roadGrid&&/EDW_MVUM_0[12]\/MapServer\/1\/query/.test(url.pathname))return route.abort('failed');
    if(url.pathname.includes('State_Forests/MapServer/1/query')){
      expect(url.searchParams.get('outFields')).toContain('UPDATE_');
      return route.fulfill({json:collection([feature('Point',[-76.388,40.628],{
        NAME01:'Fixture forest trail',UPDATE_:Date.UTC(2010,8,20),Skill_Level:'Moderate',MGMT:'Fixture forest',
      })])});
    }
    if(url.pathname.includes('HuntStateForest/MapServer/9/query')){
      if(url.searchParams.get('outFields')==='OBJECTID')return route.fulfill({json:collection([])});
      expect(url.searchParams.get('outFields')).toContain('Date_Opened');
      return route.fulfill({json:collection([feature('LineString',[[-76.389,40.628],[-76.387,40.628]],{
        Name:'Season road fixture',Date_Opened:Date.UTC(2026,8,18),Date_Closed:Date.UTC(2027,3,9),
        LastEditedDate:'2026.08.11 08:34',
      })])});
    }
    if(url.pathname.includes('PennsylvaniaGameCommission/MapServer/9/query'))
      return route.fulfill({json:collection([-.001,0,.001].map(dx=>feature('Point',[-76.388+dx,40.628])))});
    if(!url.pathname.endsWith('/exportImage'))return route.fulfill({json:collection([])});
    requests++;
    if(hold)await wait;
    const [size]=url.searchParams.get('size').split(',').map(Number);
    const bounds=url.searchParams.get('bbox').split(',').map(Number);
    if(shiftRaster){bounds[0]+=10;bounds[2]+=10}
    await route.fulfill({json:{size,bounds}});
  });
  let weatherRequests=0,weatherOutage=false;
  await page.route('https://api.weather.gov/**',route=>{
    weatherRequests++;
    const url=new URL(route.request().url());
    if(weatherOutage)return route.fulfill({status:503,json:{}});
    const now=Date.now();
    return route.fulfill({json:{properties:url.pathname.startsWith('/points/')?
      {forecastHourly:'https://api.weather.gov/gridpoints/CTP/120,56/forecast/hourly'}:
      {periods:[{startTime:new Date(now-60000).toISOString(),endTime:new Date(now+1800000).toISOString(),windDirection:'WNW',windSpeed:'9 mph'}]},
    }});
  });
  await page.goto(preview);
  await page.evaluate(()=>{
    window.GeoTIFF={fromArrayBuffer:async bytes=>{
      const {size,bounds}=JSON.parse(new TextDecoder().decode(bytes));
      const middle=(size-1)/2;
      const values=Array.from({length:size*size},(_,i)=>{
        const x=i%size-middle,y=Math.floor(i/size)-middle;
        return 400+35*Math.exp(-((x+6)**2+(y-2)**2)/45)+25*Math.exp(-((x-10)**2+(y+6)**2)/30);
      });
      return {getImage:async()=>({getWidth:()=>size,getHeight:()=>size,getGDALNoData:()=>null,getBoundingBox:()=>bounds,
        getResolution:()=>[10,-10],getGeoKeys:()=>({ProjectedCSTypeGeoKey:26918,GTRasterTypeGeoKey:1}),readRasters:async()=>values})};
    }};
    map.setView([40.628,-76.388],16);
  });
  const mobile=await compact(page);
  await tapMap(page,.51,.43);
  if(mobile)await page.locator('#mobileScout').tap();
  else{
    await page.locator('#modeToggle').click();
    await page.locator('#run').click();
  }
  await expect(page.locator('#scoutProgress')).toContainText('Downloading elevation');
  await expect.poll(()=>requests).toBe(1);
  await page.locator('#cancelScan').click();
  hold=false;
  release();
  await expect(page.locator('#habitatStatus')).toHaveText('Analysis cancelled.');
  await expect(page.locator('.scoutResult')).toHaveCount(0);
  shiftRaster=true;
  await page.locator('#run').click();
  await expect(page.locator('#habitatStatus')).toContainText('elevation grid does not align');
  await expect(page.locator('.scoutResult')).toHaveCount(0);
  shiftRaster=false;
  await page.locator('#run').click();
  const card=page.locator('.scoutResult').first();
  await expect(card).toContainText('from scouting center');
  await expect(card).not.toContainText(/approach|Access difficulty/);
  await expect(page.locator('#roadScoutStatus')).toHaveText('No mapped road centerlines were returned. No mapped road exclusion was applied.');
  expect(requests).toBe(3);
  await card.click();
  await page.getByText('Filter results and whitetail profile',{exact:true}).click();
  await page.getByRole('button',{name:'Check mapped access'}).click();
  const details=page.locator('#candidateDetails');
  await expect(details).toContainText('Alternative mapped parking');
  await expect(details).toContainText('Listed 2026-09-18 to 2027-04-09');
  await expect(details).toContainText('Verify current openings and gates with DCNR');
  await expect(details).toContainText('DCNR hiking trail access · Fixture forest trail');
  await expect(details).toContainText('Provider record date 2010-09-20');
  expect(weatherRequests).toBe(0);
  await page.getByRole('button',{name:'Load NWS wind forecast'}).click();
  await expect(details).toContainText('NWS hourly forecast · WNW at 9 mph');
  expect(weatherRequests).toBe(2);
  await page.locator('#scoutWind').selectOption('270');
  await expect(details).not.toContainText('NWS hourly forecast');
  await page.locator('#scoutWind').selectOption('');
  await expect(details).toContainText('NWS hourly forecast');
  weatherOutage=true;
  await page.getByRole('button',{name:'Load NWS wind forecast'}).click();
  await expect(page.locator('#scoutWindStatus')).toContainText('Current NWS wind unavailable');
  await expect(details).not.toContainText('NWS hourly forecast');
  await scoutStep(page,'start');
  await page.locator('#start').click();
  await expect(page.locator('#selected')).toContainText('Tap map to set starting point');
  await page.waitForFunction(()=>!map._panAnim?._inProgress&&!map._animatingZoom);
  await expect(page.locator('.leaflet-popup')).toHaveCount(0);
  await tapMap(page,.48,.32);
  await expect(page.locator('#selected')).toContainText('Starting point set');
  if(mobile)await page.locator('#mobileScout').tap();
  await expect(card).toContainText('from starting point');
  await expect(card).toContainText('approach');
  await scoutStep(page,'start');
  await page.locator('#clearStart').click();
  await scoutStep(page,'results');
  await expect(card).toContainText('from scouting center');
  expect(requests).toBe(3);
  roadGrid=true;
  await page.locator('#run').click();
  await expect(page.locator('#roadScoutStatus')).toContainText('Road coverage incomplete');
  await expect(page.locator('#roadScoutStatus')).toContainText('USFS motor vehicle roads');
  await expect(page.locator('#roadScoutStatus')).toContainText('Candidates within 25 m of known mapped roads were excluded');
  await expect(page.locator('.scoutResult')).toHaveCount(0);
  await expect(page.locator('#resultsList')).toHaveText(/All [1-9]\d* eligible terrain candidates were within the selected mapped-road buffer\./);
  expect(errors).toEqual([]);
});

test('Settings sections default closed and preserve navigation and SOS test',async({page})=>{
 await setup(page,route=>route.abort());
 await page.goto(preview);
 await fieldTool(page,'#settingsOpen');
 const settings=page.locator('#mobileSettingsScreen');
 await expect(settings).toBeVisible();
 await expect(settings.locator('.settingsSection[open]')).toHaveCount(0);
 await expect(settings.locator('#settingsSave')).toBeVisible();
 await settings.getByText('GPS & Navigation',{exact:true}).click();
 await expect(settings.getByLabel('Opening map location')).toBeVisible();
 const before=await settings.locator('#settingsOrientation').textContent();
 await settings.locator('#settingsOrientation').click();
 await expect(settings.locator('#settingsOrientation')).not.toHaveText(before);
 await settings.getByText('GPS & Navigation',{exact:true}).click();
 await settings.getByText('Emergency SOS',{exact:true}).click();
 await settings.getByLabel('Your name').fill('Settings test');
 await settings.getByLabel('Emergency contact numbers, one per line').fill('2025550100');
 await settings.locator('#sosSave').click();
 await settings.locator('#sosTest').click();
 const sos=page.locator('#sosScreen');
 await expect(sos).toBeVisible();
 await expect(sos.locator('#sosMessage')).toHaveValue(/TEST/i);
 await sos.getByRole('button',{name:'Back to Settings'}).click();
 await expect(settings).toBeVisible();
 await expect(settings.getByLabel('Your name')).toHaveValue('Settings test');
});

test('saved defaults survive reload and retired layers without saving temporary changes',async({page})=>{
  const errors=await setup(page,route=>route.fulfill({json:collection([])}));
  await page.goto(preview);
  await page.evaluate(()=>{
    localStorage.setItem('keystone-map-orientation:/','north');
    localStorage.setItem('pahuntscout1','production sentinel');
  });
  await page.reload();
  await expect(page.locator('#northIndicator')).toHaveAttribute('aria-label',/^North up/);
  await page.getByRole('button',{name:'Layers',exact:true}).click();
  await page.getByLabel('Satellite',{exact:true}).click();
  await page.getByLabel('PA State Game Lands',{exact:true}).click();
  if(await compact(page))await page.getByRole('button',{name:'Back to map',exact:true}).click();
  else await page.getByRole('button',{name:'Layers',exact:true}).click();
  const values={radius:'914.4',whitetailSeason:'rut',whitetailLandscape:'plateau',accessFilter:'Moderate',
    accessPreference:'easy',landMode:'forest',filter:'ridge',offlineRadius:'2',offlineQuality:'detail'};
  await page.evaluate(values=>{
    for(const [id,value] of Object.entries(values))document.getElementById(id).value=value;
    document.getElementById('openingMapLocation').value='last';
    document.getElementById('offlineHydrography').checked=true;
    document.getElementById('roadBuffer').value='100';
    document.getElementById('offlineBoundaries').checked=true;
    document.getElementById('avoidRoads').checked=false;
    document.getElementById('scoutWind').value='90';
    map.setZoom(16,{animate:false});
  },values);
  await fieldTool(page,'#settingsOpen');
  await page.getByRole('button',{name:'Save All Settings'}).click();
  await expect(page.locator('#settingsStatus')).toContainText('saved as defaults');
  const key='keystone-field-settings:/';
  await page.evaluate(async key=>{
    const prefs=JSON.parse(localStorage.getItem(key));
    prefs.overlays.push('Retired layer');
    prefs.showBigfoot=true;
    localStorage.setItem('keystone-personal-bigfoot-v1:/','legacy import sentinel');
    localStorage.setItem(key,JSON.stringify(prefs));
    document.getElementById('radius').value='228.6';
    map.setZoom(12,{animate:false});
  },key);
  await page.reload();
  await expect(page.locator('#northIndicator')).toHaveAttribute('aria-label',/^North up/);
  expect(await page.evaluate(()=>[map.getZoom(),map.hasLayer(satellite),map.hasLayer(gameLands)])).toEqual([16,true,true]);
  for(const [id,value] of Object.entries(values))await expect(page.locator('#'+id)).toHaveValue(value);
  await expect(page.locator('#offlineHydrography')).toBeChecked();
  await expect(page.locator('#roadBuffer')).toHaveValue('100');
  await expect(page.locator('#offlineBoundaries')).toBeChecked();
  await expect(page.locator('#avoidRoads')).not.toBeChecked();
  await expect(page.locator('#openingMapLocation')).toHaveValue('last');
  await expect(page.locator('#scoutWind')).toHaveValue('');
  await fieldTool(page,'#settingsOpen');
  await page.getByRole('button',{name:'Save All Settings'}).click();
  expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).showBigfoot,key)).toBeUndefined();
  expect(await page.evaluate(()=>localStorage.getItem('keystone-personal-bigfoot-v1:/'))).toBe('legacy import sentinel');
  await page.getByText('About & Maintenance',{exact:true}).click();
  await page.getByRole('button',{name:'Restore Defaults'}).click();
  await expect(page.locator('#settingsStatus')).toHaveText('App defaults restored.');
  expect(await page.evaluate(()=>[map.getZoom(),map.hasLayer(topo),map.hasLayer(gameLands),localStorage.pahuntscout1])).toEqual([14,true,false,'production sentinel']);
  await page.reload();
  await expect(page.locator('#radius')).toHaveValue('457.2');
  await expect(page.locator('#offlineHydrography')).not.toBeChecked();
  await expect(page.locator('#roadBuffer')).toHaveValue('25');
  await expect(page.locator('#offlineBoundaries')).not.toBeChecked();
  await expect(page.locator('#offlineQuality')).toHaveValue('standard');
  await expect(page.locator('#northIndicator')).toHaveAttribute('aria-label',/^Heading up/);
  expect(errors).toEqual([]);
});

test('saved GPS and WMU preferences survive shell upgrade without restoring location history',async({page,context},testInfo)=>{
  const {execFileSync}=require('node:child_process');
  const {join,relative}=require('node:path');
  const fs=require('node:fs');
  const source=join(__dirname,'..'),folder=testInfo.outputPath('prefs-preview');
  fs.mkdirSync(testInfo.outputDir,{recursive:true});
  execFileSync(process.execPath,[join(source,'scripts/build-preview.cjs'),folder,'--scout-test-fixture']);
  // The fixture server sends Last-Modified at whole-second precision.
  const priorTimestamp=new Date(Date.now()-5000);
  fs.utimesSync(join(folder,'preview-offline-worker.js'),priorTimestamp,priorTimestamp);
  await simulateCourse(page);
  await setup(page,(route,url)=>url.pathname.includes('PGC_PUBLIC')&&url.pathname.endsWith('/21/query')
    ?route.fulfill({json:collection([feature('Point',[-76.388,40.628],{WMU_ID:'4C'})])})
    :route.fulfill({json:collection([])}));
  await page.goto('/'+relative(source,folder)+'/?mode=Map');
  await page.evaluate(()=>navigator.serviceWorker.register('./preview-offline-worker.js'));
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await gpsOn(page);
  await page.evaluate(point=>deliverCourse({...point,accuracy:8}),publicCenter);
  await gpsOption(page,'#gpsTrail','check');
  // Resume explicitly after any automatic suspension, then pause explicitly.
  if(await page.locator('#gpsFollow').textContent()!=='Pause follow')await gpsOption(page,'#gpsFollow','click');
  await gpsOption(page,'#gpsFollow','click');
  await gpsOption(page,'#gpsLookup','click');
  await expect(page.locator('#currentWMU')).toHaveText('GPS location: WMU 4C');
  await page.evaluate(()=>{
    document.getElementById('guideWMU').value='4C';
    document.getElementById('scoutWind').value='270';
    document.getElementById('openingMapLocation').value='last';
  });
  await fieldTool(page,'#settingsOpen');
  await page.getByRole('button',{name:'Save All Settings'}).click();
  await expect(page.getByText('Current preferences saved as defaults.')).toBeVisible();
  const old=await page.locator('html').getAttribute('data-shell-version');
  expect(fs.existsSync(join(folder,'field-bigfoot.js'))).toBe(false);
  await page.evaluate(async old=>{
    const scope=new URL('./',location.href);
    const shell=await caches.open('keystone-field-preview-shell:'+scope.pathname+':'+old);
    await shell.put(new URL('field-bigfoot.js',scope),new Response('retired shell asset'));
    const audio=await caches.open('keystone-preview-audio:'+scope.pathname);
    await audio.put(new URL('field-call-audio/test.mp3',scope),new Response('offline audio sentinel'));
  },old);
  const retired=testInfo.outputPath('retired-preview');
  execFileSync(process.execPath,[join(source,'scripts/build-preview.cjs'),retired]);
  fs.cpSync(retired,folder,{recursive:true});
  await page.evaluate(async()=>{
    const registration=await navigator.serviceWorker.ready;
    await new Promise((resolve,reject)=>{
      navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true});
      registration.update().catch(reject);
    });
  });
  await context.setOffline(true);
  expect((await page.reload()).fromServiceWorker()).toBe(true);
  await expect(page.locator('html')).toHaveAttribute('data-scout-retired','');
  expect(await page.locator('html').getAttribute('data-shell-version')).not.toBe(old);
  await expect(page.locator('#mobileScout')).toBeHidden();
  await expect(page.locator('#modeToggle')).toBeHidden();
  const cached=await page.evaluate(async()=>{
    const scope=new URL('./',location.href);
    const retired=await caches.match(new URL('field-bigfoot.js',scope));
    const media=await caches.match(new URL('field-call-audio/test.mp3',scope));
    return [Boolean(retired),await media?.text()];
  });
  expect(cached).toEqual([true,"offline audio sentinel"]);
  await expect(page.locator('#currentWMU')).toHaveText(/^Map center: WMU (?:4C|unavailable)$/);
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('keystone-field-settings:'+new URL('./',location.href).pathname)).lastWMU)).toBe('WMU 4C');
  await expect(page.locator('#guideWMU')).toHaveValue('4C');
  await expect(page.locator('#scoutWind')).toHaveValue('');
  await expect(page.locator('#gpsTrail')).toBeChecked();
  expect(await page.evaluate(()=>gps.active)).toBe(false);
  const trailPoints=()=>page.evaluate(()=>{
    let points;
    map.eachLayer(layer=>{if(layer.options.className==='gps-breadcrumbs')points=layer.getLatLngs().flat();});
    return points;
  });
  expect(await trailPoints()).toEqual([]);
  await gpsOn(page);
  await page.evaluate(point=>deliverCourse({...point,accuracy:8}),publicCenter);
  await expect(page.locator('#gpsStatus')).toContainText('Follow paused');
  await page.evaluate(point=>deliverCourse({...point,latitude:point.latitude+.001,accuracy:8}),publicCenter);
  await expect.poll(async()=> (await trailPoints()).length).toBe(2);
  await fieldTool(page,'#settingsOpen');
  await page.getByText('About & Maintenance',{exact:true}).click();
  await page.getByRole('button',{name:'Restore Defaults'}).click();
  await expect(page.locator('#gpsTrail')).not.toBeChecked();
  await expect(page.locator('#guideWMU')).toHaveValue('');
  await expect(page.locator('#currentWMU')).toHaveText(/^GPS location: WMU (?:4C|unavailable)$/);
});

for(const joins of [false,true])test('optional stored elevation supports a bounded terrain scan after a disconnected reload'+(joins?' with adjacent boundaries and roads':''),async({page,context},testInfo)=>{
  const {execFileSync}=require('node:child_process');
  const {join,relative}=require('node:path');
  const fs=require('node:fs');
  const source=join(__dirname,'..'),folder=testInfo.outputPath('terrain-offline');
  fs.mkdirSync(testInfo.outputDir,{recursive:true});
  execFileSync(process.execPath,[join(source,'scripts/build-preview.cjs'),folder,'--scout-test-fixture']);
  const forestPath='/State_Forests/MapServer/4/query';
  const gameLandsPath='/PennsylvaniaGameCommission/MapServer/4/query';
  let forestIncomplete=true,gameLandsRequests=0,forestRequests=0,roadRequests=0;
  const inholding=box(-76.3890,40.6278,-76.3884,40.6286);
  const errors=await setup(page,(route,url)=>{
    if(url.pathname.includes(gameLandsPath)&&url.searchParams.get('outFields')==='OBJECTID'){
      gameLandsRequests++;
      return route.fulfill({json:collection(joins&&gameLandsRequests>1?[]:[
        feature('Polygon',[box(-76.42,40.60,-76.3935,40.65)],{OBJECTID:1}),
        feature('Polygon',[box(-76.378,40.625,-76.375,40.632)],{OBJECTID:2}),
      ])});
    }
    if(url.pathname.includes(forestPath)){
      forestRequests++;
      const features=[
        feature('Polygon',[box(-76.396,40.60,-76.35,40.65)],{SubType:1}),
        feature('Polygon',[inholding],{SubType:4}),
        feature('Polygon',[box(-76.397,40.626,-76.395,40.628)],{SubType:4}),
      ];
      return route.fulfill({json:{...collection(features),exceededTransferLimit:forestIncomplete}});
    }
    if(url.pathname.endsWith('/PennDOT/MapServer/3/query')){
      roadRequests++;
      const [west,south,east,north]=url.searchParams.get('geometry').split(',').map(Number);
      return route.fulfill({json:collection(Array.from({length:65},(_,i)=>{
        const latitude=south+(north-south)*(i+.5)/65;
        return feature('LineString',[[west-.005,latitude],[east+.005,latitude]]);
      }))});
    }
    if(url.pathname.includes('/HuntStateForest/MapServer/9/query'))
      return route.fulfill({json:{...collection([]),exceededTransferLimit:true}});
    if(!url.pathname.endsWith('exportImage'))return route.fulfill({json:collection([])});
    const size=Number(url.searchParams.get('size').split(',')[0]);
    return route.fulfill({json:{size,bounds:url.searchParams.get('bbox').split(',').map(Number)}});
  });
  await page.goto('/'+relative(source,folder)+'/?mode=Map');
  const jpeg=await page.evaluate(({latitude,longitude})=>{
    map.setView([latitude,longitude],16,{animate:false});
    window.GeoTIFF={fromArrayBuffer:async bytes=>{
      const {size,bounds}=JSON.parse(new TextDecoder().decode(bytes));
      const middle=(size-1)/2;
      const values=Array.from({length:size*size},(_,i)=>{
        const x=i%size-middle,y=Math.floor(i/size)-middle;
        return 400+35*Math.exp(-((x+6)**2+(y-2)**2)/45)+25*Math.exp(-((x-10)**2+(y+6)**2)/30);
      });
      return {getImage:async()=>({getWidth:()=>size,getHeight:()=>size,getGDALNoData:()=>null,getBoundingBox:()=>bounds,
        getResolution:()=>[10,-10],getGeoKeys:()=>({ProjectedCSTypeGeoKey:26918,GTRasterTypeGeoKey:1}),readRasters:async()=>values})};
    }};
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1440;
    return canvas.toDataURL('image/jpeg').split(',')[1];
  },publicCenter);
  await page.route('**/USGSTopo/MapServer/export?*',route=>route.fulfill({contentType:'image/jpeg',body:Buffer.from(jpeg,'base64')}));
  await fieldTool(page,'#offlineOpen');
  await page.getByLabel('Include 10 m elevation',{exact:false}).check();
  await page.locator('#offlineDownload').click();
  await expect(page.locator('#offlineStatus')).toContainText('plus scouting elevation');
  await expect(page.locator('#offlineList li')).toContainText('scouting elevation');
  const originalLabel=(await page.locator('#offlineList li span').innerText()).split(' px wide')[0];
  await page.getByLabel('Include State Game Lands and State Forest boundaries',{exact:false}).check();
  await page.locator('#offlineDownload').click();
  await expect(page.locator('#offlineStatus')).toContainText('State Forest boundaries were unavailable');
  await expect(page.locator('#offlineList li')).toContainText('State Game Lands boundaries downloaded');
  await expect(page.locator('#offlineList li')).not.toContainText('State Forest boundaries downloaded');
  forestIncomplete=false;
  await page.locator('#offlineDownload').click();
  await expect(page.locator('#offlineStatus')).toContainText('plus public-land boundaries');
  await expect(page.locator('#offlineList li')).toContainText('State Forest boundaries downloaded');
  await expect(page.locator('#offlineStorage')).toContainText('1 of 6 areas saved');
  expect([gameLandsRequests,forestRequests]).toEqual([1,2]);
  await page.getByLabel('Include State Game Lands and State Forest boundaries',{exact:false}).uncheck();
  await page.getByLabel('Include mapped roads').check();
  await page.locator('#offlineDownload').click();
  await expect(page.locator('#offlineStatus')).toContainText('DCNR seasonal roads were unavailable');
  await expect(page.locator('#offlineList li')).toContainText('PennDOT local roads downloaded');
  await page.getByLabel('Include mapped roads').uncheck();
  await page.getByRole('button',{name:'Show area'}).click();
  const seam=await page.evaluate(({latitude,longitude})=>{
    const [east,north]=proj4('EPSG:4326',projection,[longitude,latitude]);
    map.setView(toLL(east+1900,north),16,{animate:false});
    return toLL(east+950,north);
  },publicCenter);
  await fieldTool(page,'#offlineOpen');
  if(joins){
    await page.getByLabel('Include State Game Lands and State Forest boundaries',{exact:false}).check();
    await page.getByLabel('Include mapped roads').check();
  }
  await page.locator('#offlineDownload').click();
  await expect(page.locator('#offlineStatus')).toContainText(joins?'DCNR seasonal roads were unavailable':'plus scouting elevation');
  await expect(page.locator('#offlineStorage')).toContainText('2 of 6 areas saved');
  await expect(page.locator('#offlineList li').first()).toContainText('scouting elevation');
  await page.locator('#offlineList li').filter({hasText:originalLabel}).getByRole('button',{name:'Show area'}).click();
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.leaflet-image-layer')).toBeVisible();
  const mobile=await compact(page);
  await page.evaluate(()=>{
    document.getElementById('landMode').value='public';
    document.getElementById('avoidRoads').checked=false;
  });
  const screened=await page.evaluate(async()=>{
    const ll=map.getCenter();
    const [east,north]=proj4('EPSG:4326',projection,[ll.lng,ll.lat]);
    const result={bbox:[east-250,north-250,east+250,north+250]};
    const points=[[40.629,-76.397],[40.629,-76.385],[40.627,-76.3955],[40.629,-76.375]];
    return Promise.all(['sgl','forest','public'].map(async mode=>{
      const contains=await scanLand(result,mode,new AbortController().signal);
      return points.map(point=>contains(...point));
    }));
  });
  expect(screened).toEqual([[true,false,true,false],[false,true,false,false],[true,true,false,false]]);
  await tapMap(page,.5,.48);
  if(mobile)await page.locator('#mobileScout').tap();
  else{
    await page.locator('#modeToggle').click();
    await page.locator('#run').click();
  }
  await expect(page.locator('#status')).toContainText('Decoded downloaded USGS elevation');
  await expect(page.locator('.scoutResult').first()).toContainText('from scouting center');
  await expect(page.locator('#habitatStatus')).toContainText('Filtered using downloaded boundaries');
  expect(await page.evaluate(ring=>rankedResults.every(p=>!ringContains(ring,p.ll[1],p.ll[0])),inholding)).toBe(true);
  const baselineCount=await page.locator('.scoutResult').count();
  expect(baselineCount).toBeGreaterThan(0);
  await page.evaluate(()=>{
    document.getElementById('avoidRoads').checked=true;
    document.getElementById('roadBuffer').value='50';
    document.getElementById('run').click();
  });
  await expect(page.locator('#roadScoutStatus')).toContainText('Unavailable: DCNR seasonal roads');
  await expect(page.locator('#roadScoutStatus')).toContainText('Candidates within 50 m of downloaded roads were excluded');
  await expect(page.locator('.scoutResult')).toHaveCount(0);
  expect(roadRequests).toBe(joins?2:1);
  if(mobile)await page.getByRole('button',{name:'Back to map',exact:true}).click();
  else await page.locator('#modeToggle').click();
  await page.evaluate(seam=>map.setView(seam,16,{animate:false}),seam);
  await tapMap(page,.5,.5);
  if(mobile)await page.locator('#mobileScout').tap();
  else{
    await page.locator('#modeToggle').click();
    await page.locator('#run').click();
  }
  if(joins){
    await expect(page.locator('#habitatStatus')).toContainText('Filtered using downloaded boundaries');
    expect(await page.evaluate(()=>activeScan.allows(50,50))).toBe(true);
    expect(await page.evaluate(async ll=>{
      const mask=await scanLand(activeScan,'sgl',new AbortController().signal);
      return mask(...ll);
    },seam)).toBe(false);
  }else{
    await expect(page.locator('#habitatStatus')).toContainText('boundaries do not cover this offline scouting area');
    await expect(page.locator('.scoutResult')).toHaveCount(0);
    await page.evaluate(()=>{
      document.getElementById('landMode').value='any';
      document.getElementById('run').click();
    });
  }
  await expect(page.locator('#status')).toContainText('Decoded downloaded USGS elevation · 2 areas');
  if(joins){
    await expect(page.locator('#roadScoutStatus')).toContainText('Unavailable: DCNR seasonal roads');
    await expect(page.locator('#roadScoutStatus')).toContainText('Candidates within 50 m of downloaded roads were excluded');
    await expect(page.locator('.scoutResult')).toHaveCount(0);
    const [covered,gap]=await page.evaluate(async seam=>{
      const [east,north]=proj4('EPSG:4326',projection,[seam[1],seam[0]]);
      const near=geographicRoadExtent([east-400,north-400,east+400,north+400],50);
      const wide=geographicRoadExtent([east-900,north-980,east+900,north+980],100);
      return Promise.all([offline.findRoads(near),offline.findRoads(wide)]);
    },seam);
    expect(covered.missing).toEqual(['DCNR seasonal roads']);
    expect(covered.lines.some(line=>line.some(([,lon])=>lon<seam[1]-.003))).toBe(true);
    expect(covered.lines.some(line=>line.some(([,lon])=>lon>seam[1]+.003))).toBe(true);
    expect(gap.lines).toHaveLength(0);
    expect(gap.missing).toHaveLength(5);
  }else{
    await expect(page.locator('#roadScoutStatus')).toContainText('No downloaded road coverage for the full scouting area and buffer');
    await expect(page.locator('#roadScoutStatus')).toContainText('Results are unscreened for roads');
  }
  if(mobile)await page.getByRole('button',{name:'Back to map',exact:true}).click();
  else await page.locator('#modeToggle').click();
  await page.evaluate(()=>map.panBy([2100,0],{animate:false}));
  await tapMap(page,.5,.48);
  if(mobile)await page.locator('#mobileScout').tap();
  else{
    await page.locator('#modeToggle').click();
    await page.locator('#run').click();
  }
  await expect(page.locator('#habitatStatus')).toContainText('No downloaded elevation covers this scouting area');
  await expect(page.locator('.scoutResult')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('location lookup submits explicitly, prioritizes Pennsylvania and leaves marking optional',async({page})=>{
  await setup(page,route=>route.fulfill({json:collection([])}));
  let calls=0;
  await page.route('https://photon.komoot.io/**',route=>{
    calls++;
    return route.fulfill({json:collection([
      feature('Point',[-121.49,38.58],{name:'Sacramento',state:'California',country:'United States'}),
      feature('Point',[-76.61,40.64],{name:'Sacramento',state:'Pennsylvania',country:'United States'}),
    ])});
  });
  await page.goto(preview);
  await fieldTool(page,'#locationOpen');
  const screen=page.getByRole('dialog',{name:'Find location'});
  await screen.getByRole('searchbox').fill('Sacramento');
  expect(calls).toBe(0);
  await screen.getByRole('button',{name:'Search',exact:true}).click();
  await expect(screen.locator('#locationResults button').first()).toContainText('Pennsylvania');
  await screen.locator('#locationResults button').first().click();
  await expect(page.locator('.search-location-marker')).toBeInViewport();
  expect(await page.evaluate(()=>map.getCenter().lat)).toBeCloseTo(40.64,4);
  expect(await page.evaluate(()=>gps.active)).toBe(false);
  await fieldTool(page,'#locationOpen');
  await screen.getByRole('button',{name:'Use as scout area'}).click();
  expect(await page.evaluate(()=>Boolean(explorePoint||areaChosen))).toBe(true);
  await fieldTool(page,'#locationOpen');
  await screen.getByRole('searchbox').fill('40.628, -76.388');
  await screen.getByRole('button',{name:'Search',exact:true}).click();
  expect(await page.evaluate(()=>map.getCenter().lng)).toBeCloseTo(-76.388,4);
  expect(calls).toBe(1);
  await fieldTool(page,'#locationOpen');
  await screen.getByRole('button',{name:'Clear search marker'}).click();
  await expect(page.locator('.search-location-marker')).toHaveCount(0);
});

test('location lookup handles missing results, rate limits and disconnected coordinates',async({page,context})=>{
  await setup(page,route=>route.fulfill({json:collection([])}));
  let calls=0;
  await page.route('https://photon.komoot.io/**',route=>{
    calls++;
    return calls===1?route.fulfill({json:collection([])}):
      route.fulfill({status:429,headers:{'Retry-After':'30'}});
  });
  const now=Date.UTC(2026,11,13,12);
  await page.clock.setFixedTime(now);
  await page.goto(preview);
  await fieldTool(page,'#locationOpen');
  const query=page.getByRole('searchbox'),submit=page.getByRole('button',{name:'Search',exact:true});
  const status=page.locator('#locationStatus');
  await query.fill('zzzzzz nonexistent fixture');
  await submit.click();
  await expect(status).toHaveText('No locations matched.');
  await page.clock.setFixedTime(now+1200);
  await query.fill('Harrisburg');
  await submit.click();
  await expect(status).toContainText('Search provider is busy');
  await query.fill('Philadelphia');
  await submit.click();
  await expect(status).toContainText('Please wait before searching again');
  expect(calls).toBe(2);
  await context.setOffline(true);
  await submit.click();
  await expect(status).toContainText('Online search is unavailable');
  await query.fill('99, -76.388');
  await submit.click();
  await expect(status).toContainText('outside the map range');
  await query.fill('40.628, -76.388');
  await submit.click();
  await expect(page.locator('.search-location-marker')).toBeInViewport();
  expect(calls).toBe(2);
});

test('location lookup recovers from incomplete results and respects dated provider backoff',async({page})=>{
  const errors=await setup(page,route=>route.fulfill({json:collection([])}));
  let calls=0;
  const postal=feature('Point',[-76.39,40.63],{name:'Tremont',postcode:'17981',state:'Pennsylvania'});
  await page.route('https://photon.komoot.io/**',route=>{
    calls++;
    if(calls===1)return route.fulfill({json:collection([])});
    if(calls===3)return route.fulfill({status:429,headers:{'Retry-After':'Sun, 13 Dec 2026 12:02:00 GMT','Access-Control-Expose-Headers':'Retry-After'}});
    return route.fulfill({json:collection([null,{geometry:{type:'Point'}},postal,postal])});
  });
  await page.clock.install({time:new Date('2026-12-13T12:00:00Z')});
  await page.goto(preview);
  await fieldTool(page,'#locationOpen');
  const query=page.getByRole('searchbox'),submit=page.getByRole('button',{name:'Search',exact:true});
  const status=page.locator('#locationStatus'),matches=page.locator('#locationResults button');
  await query.fill('17981');
  await submit.click();
  await expect(status).toHaveText('No locations matched.');
  await page.clock.fastForward(1200);
  await submit.click();
  await expect(matches).toHaveText(['Tremont, Pennsylvania, 17981']);
  await query.fill('Weiser State Forest');
  await page.clock.fastForward(1200);
  await submit.click();
  await expect(status).toContainText('Search provider is busy');
  await page.clock.fastForward(35000);
  await submit.click();
  await expect(status).toContainText('Please wait before searching again');
  expect(calls).toBe(3);
  await page.clock.fastForward(90000);
  await submit.click();
  await expect(matches).toHaveCount(1);
  expect(calls).toBe(4);
  expect(errors).toEqual([]);
});

test('one-shot opening GPS uses saved zoom and ignores a fix after search',async({page},testInfo)=>{
  const {execFileSync}=require('node:child_process'),{join,relative}=require('node:path');
  const fs=require('node:fs'),source=join(__dirname,'..'),folder=testInfo.outputPath('opening-location');
  fs.mkdirSync(testInfo.outputDir,{recursive:true});
  execFileSync(process.execPath,[join(source,'scripts/build-preview.cjs'),folder]);
  const path='/'+relative(source,folder)+'/';
  await page.addInitScript(path=>{
    localStorage.setItem('keystone-field-settings:'+path,JSON.stringify({version:1,zoom:16,openingLocation:location.search.includes('last=1')?'last':'gps'}));
    localStorage.setItem('keystone-last-map-center:'+path,JSON.stringify([40.628,-76.388]));
    Object.defineProperty(navigator.geolocation,'getCurrentPosition',{value:(callback,failure)=>{window.openingFix=callback;window.openingFailure=failure}});
    Object.defineProperty(navigator.geolocation,'watchPosition',{value:()=>{throw Error('Unexpected continuous GPS')}});
  },path);
  await setup(page,route=>route.fulfill({json:collection([])}));
  await page.goto(path+'?mode=Map');
  const locate=()=>page.evaluate(()=>openingFix({coords:{latitude:40.65,longitude:-76.39,accuracy:8},timestamp:Date.now()}));
  expect(await page.evaluate(()=>map.getCenter().lat)).toBeCloseTo(40.628,4);
  await locate();
  expect(await page.evaluate(()=>map.getCenter().lat)).toBeCloseTo(40.65,4);
  expect(await page.evaluate(()=>[map.getZoom(),gps.active])).toEqual([16,false]);
  await page.reload();
  await fieldTool(page,'#locationOpen');
  await page.getByRole('searchbox').fill('40.61, -76.41');
  await page.getByRole('button',{name:'Search',exact:true}).click();
  await locate();
  expect(await page.evaluate(()=>map.getCenter().lat)).toBeCloseTo(40.61,4);
  expect(await page.evaluate(()=>[map.getZoom(),gps.active])).toEqual([16,false]);
  for(const [accuracy,age] of [[150,0],[8,45000]]){
    await page.reload();
    await page.evaluate(([accuracy,age])=>openingFix({
      coords:{latitude:40.65,longitude:-76.39,accuracy},timestamp:Date.now()-age,
    }),[accuracy,age]);
    expect(await page.evaluate(()=>map.getCenter().lat)).toBeCloseTo(40.628,4);
  }
  await page.reload();
  await page.evaluate(()=>openingFailure({code:1,message:'Permission denied'}));
  expect(await page.evaluate(()=>map.getCenter().lat)).toBeCloseTo(40.628,4);
  await page.goto(path+'?mode=Map&last=1');
  expect(await page.evaluate(()=>typeof window.openingFix)).toBe('undefined');
  expect(await page.evaluate(()=>[map.getZoom(),gps.active])).toEqual([16,false]);
  expect(await page.evaluate(()=>map.getCenter().lat)).toBeCloseTo(40.628,4);
});

test('temporary map and address selections navigate without scanning or saving',async({page,context},testInfo)=>{
  const errors=await setup(page,route=>route.fulfill({json:collection([])}));
  await page.addInitScript(()=>{
    const stub=window.navigationFixture={watches:0,cleared:[]};
    Object.defineProperty(navigator.geolocation,'watchPosition',{value:(fix,fail)=>{
      Object.assign(stub,{fix,fail});return ++stub.watches;
    }});
    Object.defineProperty(navigator.geolocation,'clearWatch',{value:id=>stub.cleared.push(id)});
  });
  await page.route('https://photon.komoot.io/**',route=>route.fulfill({json:collection([
    feature('Point',[-76.405,40.635],{name:'Fixture address',state:'Pennsylvania',housenumber:'500',street:'Test Road'}),
  ])}));
  const paths=testInfo.project.name==='mobile'?[{width:390,height:844},{width:915,height:412}]:[{width:1280,height:900}];
  for(const viewport of paths){
    await page.setViewportSize(viewport);
    await context.setOffline(false);
    await page.goto(preview);
    const before=await page.evaluate(()=>JSON.stringify(localStorage));
    await expect(page.locator('#navigateSelected')).toBeHidden();
    await tapMap(page,.49,.51);
    const selected=await page.evaluate(()=>[fieldPoint.lat,fieldPoint.lng]);
    expect(await page.evaluate(()=>navigationFixture.watches)).toBe(0);
    await page.locator('#navigateSelected').click();
    expect(await page.evaluate(()=>[guideTarget.lat,guideTarget.lng])).toEqual(selected);
    await page.evaluate(()=>navigationFixture.fail({code:1}));
    await expect(page.locator('#guideText')).toContainText('Location permission denied');
    await page.locator('#guideStop').click();
    await fieldTool(page,'#locationOpen');
    await page.getByRole('searchbox').fill('500 Test Road Pennsylvania');
    await page.getByRole('button',{name:'Search',exact:true}).click();
    await page.getByRole('button',{name:/500 Test Road/}).click();
    await fieldTool(page,'#locationOpen');
    await page.locator('#locationNavigate').click();
    expect(await page.evaluate(()=>[guideTarget.lat,guideTarget.lng])).toEqual([40.635,-76.405]);
    const userZoom=await page.evaluate(()=>{map.setZoom(map.getZoom()+1,{animate:false});return map.getZoom()});
    await page.evaluate(coords=>navigationFixture.fix({coords:{...coords,accuracy:5},timestamp:Date.now()}),publicCenter);
    await expect(page.locator('#guideText')).toContainText(/straight-line.*°/);
    expect(await page.evaluate(()=>map.getZoom())).toBe(userZoom);
    await context.setOffline(true);
    await tapMap(page,.28,.75);
    await page.locator('#navigateSelected').click();
    expect(await page.evaluate(()=>[guideTarget.lat,guideTarget.lng])).not.toEqual([40.635,-76.405]);
    expect(await page.evaluate(()=>navigationFixture.watches)).toBe(2);
    await expect(page.locator('#guideText')).toContainText('straight-line');
    await page.locator('#guideStop').click();
    await expect(page.locator('#guideBox')).toBeHidden();
    expect(await page.evaluate(()=>navigationFixture.cleared)).toEqual([1,2]);
    expect(await page.evaluate(()=>JSON.stringify(localStorage))).toBe(before);
    expect(await page.evaluate(()=>rankedResults.length)).toBe(0);
    await fieldTool(page,'#startSelected');
    await expect(page.getByText('Starting point',{exact:true})).toBeVisible();
    await page.locator((await compact(page))?'#mobileMark':'#markSelected').click();
    await page.getByRole('button',{name:'Mark selected location'}).click();
    await page.getByRole('button',{name:'Navigate here'}).click();
    expect(await page.evaluate(()=>navigationFixture.watches)).toBe(3);
    await page.locator('#guideStop').click();

  }
  expect(errors).toEqual([]);
});

test('Mark Location requires a selection or a fresh accurate GPS fix',async({page})=>{
  await setup(page,route=>route.fulfill({json:collection([])}));
  await page.addInitScript(()=>{
    window.markFixtures={reads:0,state:'denied'};
    navigator.geolocation.getCurrentPosition=(success,fail)=>{
      markFixtures.reads++;
      const moving={latitude:40.62723,longitude:-76.41237};
      const state=markFixtures.state;
      if(state==='denied')return fail({code:1});
      success({coords:{...moving,accuracy:state==='weak'?100:8},timestamp:Date.now()-(state==='stale'?45000:0)});
    };
  });
  await page.goto(preview);
  const mark=async()=>{
    if(await compact(page))await page.locator('#mobileMark').click();
    else await fieldTool(page,'#toolsMark');
  };
  const dialog=page.getByRole('dialog',{name:'Mark a location'});
  for(const [state,message] of [['denied','Location permission denied'],['weak','GPS accuracy is too low'],['stale','No recent valid GPS fix']]){
    await page.evaluate(value=>{markFixtures.state=value},state);
    await mark();
    await expect(dialog).toContainText(message);
    await expect(dialog.locator('#mobileMarkSave')).toBeDisabled();
    await dialog.getByRole('button',{name:/Back to/}).click();
  }
  await page.evaluate(()=>{markFixtures.state='good'});
  await mark();
  await expect(dialog).toContainText('Current GPS: 40.62723, -76.41237');
  await dialog.getByRole('button',{name:'Mark current GPS location'}).click();
  await expect(page.locator('.leaflet-popup').filter({hasText:'Mark 1'})).toBeVisible();
  expect(await page.evaluate(()=>gps.active)).toBe(false);
  await page.evaluate(()=>map.closePopup());
  await tapMap(page,.43,.68);
  const selected=await page.evaluate(()=>fieldPoint.lat.toFixed(5)+', '+fieldPoint.lng.toFixed(5));
  const before=await page.evaluate(()=>markFixtures.reads);
  await mark();
  await expect(dialog).toContainText('Selected point: '+selected);
  expect(await page.evaluate(()=>markFixtures.reads)).toBe(before);
  await dialog.getByRole('button',{name:'Mark selected location'}).click();
  await expect(page.locator('.leaflet-popup').filter({hasText:'Mark 2'})).toBeVisible();
});

test('USFS vehicle roads recover from a transient ArcGIS operation error',async({page})=>{
  await setup(page,route=>route.fulfill({json:collection([])}));
  let requests=0;
  await page.route('**/EDW_MVUM_02/MapServer/1/query?*',route=>{
    if(++requests===1)return route.fulfill({json:{error:{code:400,extendedCode:-2147467261,message:'Unable to complete operation.'}}});
    return route.fulfill({json:collection([feature('LineString',[[-79.046,41.603],[-79.038,41.609]],{name:'Synthetic road',passengervehicle:'open'})])});
  });
  await page.goto(preview);
  await page.evaluate(()=>map.setView([41.605,-79.0422],13,{animate:false}));
  await toggleLayer(page,'USFS full-size vehicle roads');
  await expect(page.locator('svg path[stroke="#e2a35d"]')).toBeInViewport();
  expect(requests).toBe(2);
});

test('USFS ATV overlay falls back on an HTML outage and recovers when reconnected',async({page,context})=>{
  await setup(page,route=>route.fulfill({json:collection([])}));
  let primaryAvailable=false;
  const paths=[];
  await page.route('**/EDW_MVUM_*/MapServer/2/query?*',route=>{
    const primary=route.request().url().includes('MVUM_02');
    paths.push(primary?'primary':'alternate');
    if(primary&&!primaryAvailable)return route.fulfill({status:500,contentType:'text/html',body:'<html>ArcGIS operation error</html>'});
    return route.fulfill({json:collection([feature('LineString',[[-78.981,41.541],[-78.971,41.546]],{
      name:primary?'Recovered official trail':'Alternate official trail',atv:'open'
    })])});
  });
  await page.goto(preview);
  await page.evaluate(()=>map.setView([41.5435,-78.97554],13,{animate:false}));
  await toggleLayer(page,'USFS designated ATV trails');
  const shape=page.locator('svg path[stroke="#a9dd79"]');
  await expect(shape).toBeInViewport();
  expect(paths).toEqual(['primary','primary','alternate']);
  await context.setOffline(true);
  await expect(page.locator('#layerStatus')).toContainText('offline; showing previous results');
  await expect(shape).toBeInViewport();
  primaryAvailable=true;
  await context.setOffline(false);
  await expect.poll(()=>paths.at(-1)).toBe('primary');
  await expect.poll(()=>page.evaluate(()=>overlayChoices['USFS designated ATV trails'].getLayers()[0].feature.properties.name))
    .toBe('Recovered official trail');
});

test('categorized Tools returns to the previous screen with Android-style and in-app Back',async({page})=>{
  await setup(page,route=>route.fulfill({json:collection([])}));
  await page.goto(preview);
  await tapMap(page,.46,.65);
  const mapState=()=>page.evaluate(()=>[
    map.getCenter(),map.getZoom(),map.getBearing(),fieldPoint,
    Object.keys(overlayChoices).filter(name=>map.hasLayer(overlayChoices[name])),
  ]);
  const before=await mapState();
  await openTools(page);
  const tools=page.getByRole('dialog',{name:'Field tools'});
  for(const name of ['Map and GPS','Field guides','Downloads and settings'])
    await expect(tools.getByRole('region',{name,exact:true})).toBeVisible();
  await expect(tools.getByRole('button',{name:'Bushcraft',exact:true})).toHaveCount(0);
  await expect(tools.getByRole('button',{name:'Field guide',exact:true})).toHaveCount(1);
  await expect(tools.getByRole('region',{name:'Field guides',exact:true}).getByRole('button')).toHaveText(['Field guide']);
  await expect(page.locator('#fieldNav button')).toHaveText(['Map','Saved','Journal']);
  if(await compact(page))await expect(tools.locator('#toolsMark')).toBeHidden();
  else await expect(tools.locator('#toolsMark')).toBeVisible();
  await tools.getByRole('button',{name:'Field guide',exact:true}).click();
  const guide=page.getByRole('dialog',{name:'Field guide'});
  await guidePath(page,'PA Regulations');
  await page.goBack();
  await expect(guide.locator('#guidePageTitle')).toHaveText('Field guide');
  await page.goBack();
  await expect(tools).toBeVisible();
  await tools.getByRole('button',{name:'Settings'}).click();
  const settings=page.getByRole('dialog',{name:'Settings'});
  await expect(settings).toBeVisible();
  // Android browser Back traverses this same-document history entry.
  await page.goBack();
  await expect(tools).toBeVisible();
  await expect(settings).toBeHidden();
  await tools.getByRole('button',{name:'Field guide',exact:true}).click();
  await expect(guide.locator('#guidePageTitle')).toHaveText('Field guide');
  await page.goBack();
  await expect(tools).toBeVisible();
  await page.goBack();
  await expect(tools).toBeHidden();
  expect(await mapState()).toEqual(before);
  if(await compact(page))await page.setViewportSize({width:915,height:412});
  await fieldTool(page,'#locationOpen');
  const search=page.getByRole('dialog',{name:'Find location'});
  await search.getByRole('searchbox').fill('40.63, -76.41');
  await search.getByRole('button',{name:'Search',exact:true}).click();
  await expect(search).toBeHidden();
  await fieldTool(page,'#locationOpen');
  await search.getByRole('button',{name:'Mark this location'}).click();
  const mark=page.getByRole('dialog',{name:'Mark a location'});
  await mark.getByRole('button',{name:'Back to Find location'}).click();
  await expect(search).toBeVisible();
  await page.goBack();
  await expect(tools).toBeVisible();
});

test('Slope Angle shows discrete degree bands with transparent missing data',async({page})=>{
 const errors=await setup(page,(route)=>route.fulfill({status:503}));
 await page.route('**/geotiff@2.1.3/dist-browser/geotiff.js',route=>route.fulfill({
  contentType:'application/javascript',
  body:`window.GeoTIFF={async fromArrayBuffer(bytes){
   const {bbox,width,height,elevation}=JSON.parse(new TextDecoder().decode(bytes));
   return {async getImage(){return {
    getWidth:()=>width,getHeight:()=>height,getBoundingBox:()=>bbox,
    getGeoKeys:()=>({ProjectedCSTypeGeoKey:3857,GTRasterTypeGeoKey:1}),
    getGDALNoData:()=>-9999,getSamplesPerPixel:()=>1,
    readRasters:async()=>Float32Array.from({length:width*height},(_,i)=>elevation?100+Math.floor(i/width):[0,10,20,30,40,-9999][i%6])
   }}};
  }};`,
 }));
 let requests=0,providerUnavailable=false,elevationUnavailable=false;
 await page.route(url=>url.pathname.endsWith('/exportImage')&&url.searchParams.has('renderingRule'),route=>{
  const query=new URL(route.request().url()).searchParams;
  const elevation=JSON.parse(query.get('renderingRule')).rasterFunction==='None';
  if(!elevation)requests++;
  if(elevation?elevationUnavailable:providerUnavailable)return route.fulfill({status:503});
  const [width,height]=query.get('size').split(',').map(Number);
  expect(Math.max(width,height)).toBeLessThanOrEqual(384);
  return route.fulfill({json:{bbox:query.get('bbox').split(',').map(Number),width,height,elevation}});
 });
 await page.goto(preview);
 await page.evaluate(()=>{
  // Older Android browsers provide AbortController without these newer methods.
  Object.defineProperty(AbortSignal,'any',{value:undefined});
  Object.defineProperty(AbortSignal,'timeout',{value:undefined});
  Object.defineProperty(AbortSignal.prototype,'throwIfAborted',{value:undefined});
 });
 await expect(page.locator('.slope-angle-legend')).toHaveCount(0);
 expect(requests).toBe(0);
 await page.evaluate(()=>map.setZoom(10,{animate:false}));
 await toggleLayer(page,'Slope Angle');
 const legend=page.locator('.slope-angle-legend:not(.slope-aspect-legend)');
 await expect(legend).toContainText('Not a safety rating');
 await expect(legend).toContainText('Zoom in to level 11.');
 expect(requests).toBe(0);
 await page.evaluate(()=>map.setZoom(11,{animate:false}));
 const image=page.locator('.slope-angle-raster');
 await expect(image).toHaveCSS('opacity','0.45');
 const pixels=await image.evaluate(async raster=>{
  await raster.decode();
  const canvas=document.createElement('canvas');
  canvas.width=6;
  canvas.height=1;
  const context=canvas.getContext('2d');
  context.drawImage(raster,0,0);
  return Array.from(context.getImageData(0,0,6,1).data);
 });
 expect(pixels).toEqual([51,159,80,255,130,140,43,255,247,213,63,255,245,135,45,255,210,49,48,255,0,0,0,0]);
 await page.getByRole('button',{name:'Layers',exact:true}).click();
 await page.getByLabel('Slope Angle',{exact:true}).uncheck();
 await expect(image).toHaveCount(0);
 await expect(page.locator('.slope-angle-legend')).toHaveCount(0);
 if(await compact(page))await page.getByRole('button',{name:'Back to map',exact:true}).click();
 else await page.getByRole('button',{name:'Layers',exact:true}).click();
 providerUnavailable=true;
 await page.evaluate(()=>map.setZoom(15,{animate:false}));
 await toggleLayer(page,'Slope Angle');
 await expect(page.locator('#layerStatus')).toContainText('USGS slope unavailable for this view');
 await expect(image).toHaveCount(0);
 await toggleLayer(page,'Slope Aspect');
 const aspect=page.locator('.slope-aspect-raster');
 await expect(aspect).toBeVisible();
 const angle=page.locator('.slope-angle-raster:not(.slope-aspect-raster)');
 providerUnavailable=false;
 await page.evaluate(()=>map.panBy([22,0],{animate:false}));
 await expect(angle).toBeVisible();
 const oldAngle=await angle.getAttribute('src'),oldAspect=await aspect.getAttribute('src');
 providerUnavailable=elevationUnavailable=true;
 await page.evaluate(()=>map.panBy([24,0],{animate:false}));
 await expect(legend).toContainText('Showing previous coverage.');
 await expect(page.locator('.slope-aspect-legend')).toContainText('Showing previous coverage.');
 await expect(angle).toHaveAttribute('src',oldAngle);
 await expect(aspect).toHaveAttribute('src',oldAspect);
 await page.evaluate(()=>map.panTo([41.2,-76.388],{animate:false}));
 await expect(angle).toHaveCount(0);
 await expect(aspect).toHaveCount(0);
 expect(errors).toEqual([]);
});

test('Wildlife Habitat switches mapped features, handles unsupported species and clears on disable',async({page})=>{
 const requested=[];
 await setup(page,(route,url)=>{
  if(/HuntStateForest\/MapServer\/[3456]\/query$/.test(url.pathname)){
   requested.push(Number(url.pathname.split('/').at(-2)));
   expect(url.searchParams.get('geometryType')).toBe('esriGeometryEnvelope');
   expect(url.searchParams.get('outFields')).toBe('OBJECTID');
   return route.fulfill({json:collection([boundary({OBJECTID:1})])});
  }
  return route.fulfill({status:503});
 });
 await page.goto(preview);
 await page.evaluate(()=>map.setView([40.628,-76.388],14,{animate:false}));
 await expect(page.locator('.wildlife-habitat-legend')).toHaveCount(0);
 expect(requested).toEqual([]);
 const layers=page.getByRole('button',{name:'Layers',exact:true});
 const toggle=page.getByLabel('Wildlife Habitat',{exact:true});
 const picker=page.getByLabel('Habitat species');
 await layers.click();
 await expect(picker).toBeHidden();
 await toggle.check();
 await expect(picker).toBeVisible();
 await expect(page.locator('label:has(input:checked):has-text("Wildlife Habitat") + .wildlife-habitat-settings select')).toHaveValue('0');
 await expect(picker.locator('option')).toHaveText(['Whitetail Deer','Wild turkey','Ruffed grouse','Black bear','Squirrel','Eastern cottontail rabbit (unsupported)','Ring-necked pheasant (unsupported)','American woodcock (unsupported)']);
 const legend=page.locator('.wildlife-habitat-legend');
 const shapes=page.locator('.leaflet-wildlifeHabitat-pane path');
 await expect(shapes).toHaveCount(3);
 await expect(legend).toContainText('mature oak stands');
 expect(requested.sort()).toEqual([3,4,5]);
 await picker.selectOption({label:'Ruffed grouse'});
 await expect(shapes).toHaveCount(1);
 await expect(legend).toContainText('young aspen stands');
 await page.getByRole('slider',{name:/Habitat opacity/}).press('ArrowRight');
 await expect(page.locator('.leaflet-wildlifeHabitat-pane')).toHaveCSS('opacity','0.45');
 expect(requested.at(-1)).toBe(6);
 await page.getByLabel('Habitat species').selectOption({label:'American woodcock (unsupported)'});
 await expect(shapes).toHaveCount(0);
 await expect(legend).toContainText('No supported habitat layer');
 expect(requested).toHaveLength(4);
 await page.getByLabel('Wildlife Habitat',{exact:true}).uncheck();
 await expect(picker).toBeHidden();
 await expect(legend).toHaveCount(0);
 await expect(shapes).toHaveCount(0);
});

test('Deer forecast shows seven days, preserves the tools back path, and reopens cached weather',async({page})=>{
 await setup(page,route=>route.abort());
 const weather='https://api.weather.gov';
 const anchor=Math.floor(Date.now()/3600000)*3600000;
 const periods=Array.from({length:168},(_,i)=>({
  startTime:new Date(anchor+i*3600000).toISOString(),endTime:new Date(anchor+(i+1)*3600000).toISOString(),
  temperature:44,temperatureUnit:'F',windDirection:'NW',windSpeed:'8 mph',shortForecast:'Light Rain',
  probabilityOfPrecipitation:{value:60},
 }));
 await page.route(weather+'/points/**',route=>route.fulfill({json:{properties:{
  forecastHourly:weather+'/gridpoints/CTP/1,1/forecast/hourly',forecastGridData:weather+'/gridpoints/CTP/1,1',
 }}}));
 await page.route(weather+'/gridpoints/**',route=>route.fulfill({json:{properties:{
  periods,windGust:{values:[{validTime:new Date(anchor).toISOString()+'/P7D',value:32.18688}]},updateTime:new Date(anchor).toISOString(),
 }}}));
 await page.goto(preview);
 await tapMap(page,.48,.44);
 await fieldTool(page,'#deerForecastOpen');
 const forecast=page.getByRole('dialog',{name:'Deer Movement Forecast'});
 await expect(forecast.getByText(/Selected map point/)).toBeVisible();
 await expect(page.locator('#deerForecastStatus')).toContainText('NWS forecast');
 await expect(forecast.getByText(/44°F/)).toBeVisible();
 await expect(forecast.getByText(/gusts 20 mph/)).toBeVisible();
 const days=page.locator('#deerForecastDays button');
 await expect(days).toHaveCount(7);
 for(let i=0;i<7;i++){
  await days.nth(i).click();
  await expect(days.nth(i)).toHaveAttribute('aria-pressed','true');
  await expect(forecast.getByText('Moonrise / moonset')).toBeVisible();
  await expect(forecast.locator('.deer-activity span').first()).toBeVisible();
 }
 await forecast.getByRole('button',{name:'Back to Field tools'}).click();
 await expect(page.locator('#toolsDialog')).toBeVisible();
 await page.route(weather+'/**',route=>route.fulfill({status:403}));
 await page.reload();
 await fieldTool(page,'#deerForecastOpen');
 await expect(forecast.getByText(/Last forecast location/)).toBeVisible();
 await expect(page.locator('#deerForecastStatus')).toContainText('Cached NWS forecast');
 await expect(forecast.getByText('Moonrise / moonset')).toBeVisible();
});

test('deer antler rules follow the existing WMU selector',async({page})=>{
 await setup(page,route=>route.abort());
 await page.goto(preview);
 await openGuide(page);
 await guidePath(page,'PA Regulations','Deer · archery');
 const unit=page.locator('#guideWMU'),rules=page.locator('#guideRuleBody');
 await expect(rules).toContainText('Choose your WMU');
 await unit.selectOption('2D');
 await expect(rules).toContainText('excluding the brow tine');
 await unit.selectOption('2C');
 await expect(rules).toContainText('A qualifying brow tine counts');
 await expect(rules).toContainText('main beam tip counts regardless of length');
 await expect(rules).toContainText('Senior license holders follow the standard WMU rule');
 await expect(rules.getByRole('link',{name:/antler restrictions/})).toHaveAttribute('href',/digest%2026-27\.pdf/);
 await guidePath(page,'PA Regulations','Deer · regular firearms');
 await unit.selectOption('1A');
 await expect(rules).toContainText('excluding the brow tine');
 await expect(rules).toContainText('mentored youth');
});

test('Moon Phases is a direct map tool and does not need weather',async({page})=>{
 await setup(page,route=>route.abort());
 await page.goto(preview);
 await fieldTool(page,'#moonPhasesOpen');
 const moon=page.getByRole('dialog',{name:'Moon Phases'});
 const day=moon.getByLabel('Day',{exact:true});
 await expect(day.locator('option')).toHaveCount(7);
 await day.selectOption('6');
 await expect(moon).toContainText('Moonrise / moonset');
 await expect(moon).toContainText('Upcoming full / new moon');
 await moon.getByRole('button',{name:'Back to Field tools'}).click();
 await expect(page.locator('#deerForecastOpen')).toBeVisible();
});

test('Slope Aspect works over downloaded UTM elevation with independent overlays',async({page,context},testInfo)=>{
 const {join}=require('node:path');
 require('node:fs').mkdirSync(testInfo.outputDir,{recursive:true});
 const folder=testInfo.outputPath('preview');
 require('node:child_process').execFileSync(process.execPath,[join(__dirname,'../scripts/build-preview.cjs'),folder]);
 await setup(page,route=>route.fulfill({status:503}));
 await page.route('**/aspect-preview/**',route=>{
  const path=new URL(route.request().url()).pathname.slice('/aspect-preview/'.length);
  return route.fulfill({path:join(folder,path||'index.html')});
 });
 await page.goto('/aspect-preview/index.html?embedded=1&mode=Map');
 await expect(page.getByRole('button',{name:'Layers',exact:true})).toBeVisible();
 await page.evaluate(async()=>{
  map.setView([40.628,-76.388],17,{animate:false});
  const [east,north]=proj4('EPSG:4326',projection,[-76.388,40.628]);
  const n=201;
  const db=await new Promise((resolve,reject)=>{
   const request=indexedDB.open('keystone-field-preview-maps:/aspect-preview/',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('maps',{keyPath:'id'});
   request.onerror=()=>reject(request.error);
   request.onsuccess=()=>resolve(request.result);
  });
  await new Promise((resolve,reject)=>{
   const tx=db.transaction('maps','readwrite');
   tx.objectStore('maps').put({id:'aspect-fixture',created:1,elevation:{
    bbox:[east-1005,north-1005,east+1005,north+1005],spacing:10,n,
    samples:Float32Array.from({length:n*n},(_,i)=>100+Math.floor(i/n)),
   }});
   tx.oncomplete=resolve;
   tx.onerror=()=>reject(tx.error);
  });
  db.close();
 });
 await context.setOffline(true);
 await expect(page.locator('.slope-aspect-legend')).toHaveCount(0);
 await toggleLayer(page,'Slope Aspect');
 const image=page.locator('.slope-aspect-raster');
 await expect(image).toHaveCSS('opacity','0.55');
 const center=await image.evaluate(async raster=>{
  await raster.decode();
  const canvas=document.createElement('canvas');
  canvas.width=raster.naturalWidth;canvas.height=raster.naturalHeight;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(raster,0,0);
  return [...ctx.getImageData(canvas.width>>1,canvas.height>>1,1,1).data];
 });
 expect(center).toEqual([91,143,255,255]);
 await toggleLayer(page,'Slope Angle');
 await toggleLayer(page,'Wind');
 await expect(image).toHaveCount(1);
 await page.getByRole('button',{name:'Layers',exact:true}).click();
 await expect(page.getByLabel('Wind',{exact:true})).toBeChecked();
 await expect(page.getByLabel('Slope Angle',{exact:true})).toBeChecked();
 await page.getByRole('slider',{name:'Slope Aspect opacity'}).fill('30');
 await expect(image).toHaveCSS('opacity','0.3');
 await page.getByLabel('Slope Aspect',{exact:true}).uncheck();
 await expect(image).toHaveCount(0);
 await expect(page.locator('.slope-aspect-legend')).toHaveCount(0);
});

test('Remoteness buffers edge access and withholds distant bands on a failed source',async({page})=>{
 let failed=false,extents=[];
 await setup(page,(route,url)=>{
  if(!url.searchParams.has('resultRecordCount')||url.searchParams.get('resultRecordCount')!=='750')return route.abort();
  extents.push(url.searchParams.get('geometry').split(',').map(Number));
  if(url.pathname.includes('/PennDOT/MapServer/3/')){
   return route.fulfill({json:collection([feature('LineString',[[-76.402,40.60],[-76.402,40.66]])])});
  }
  if(failed&&url.pathname.includes('/PennDOT/MapServer/4/'))return route.fulfill({status:503});
  if(url.pathname.includes('/PennsylvaniaGameCommission/MapServer/9/')){
   return route.fulfill({json:collection([feature('Point',[-76.389,40.628])])});
  }
  return route.fulfill({json:collection([])});
 });
 await page.goto(preview);
 await page.evaluate(()=>map.setView([40.628,-76.388],14,{animate:false}));
 await expect(page.locator('.remoteness-legend')).toHaveCount(0);
 expect(extents).toHaveLength(0);
 await toggleLayer(page,'Remoteness');
 const image=page.locator('.remoteness-raster'),legend=page.locator('.remoteness-legend');
 await expect(legend).toContainText('Pennsylvania mapped roads and access.');
 await expect(image).toHaveCSS('opacity','0.55');
 const colors=()=>image.evaluate(async raster=>{
  await raster.decode();
  const canvas=document.createElement('canvas');
  canvas.width=raster.naturalWidth;canvas.height=raster.naturalHeight;
  const context=canvas.getContext('2d');
  context.drawImage(raster,0,0);
  const pixels=context.getImageData(0,0,canvas.width,canvas.height).data;
  const unique=new Set();
  for(let i=0;i<pixels.length;i+=4)if(pixels[i+3])unique.add(pixels.slice(i,i+3).join(','));
  return [...unique].sort();
 });
 expect((await colors()).length).toBe(5);
 const view=await page.evaluate(()=>map.getBounds().getWest());
 expect(extents.every(extent=>extent[0]<view-.01)).toBe(true);
 failed=true;
 await page.evaluate(()=>map.panBy([10,0],{animate:false}));
 await expect(legend).toContainText('Only confirmed 0–250 yd areas are shaded.');
 expect(await colors()).toEqual(['240,174,76']);
 await toggleLayer(page,'Slope Angle');
 await toggleLayer(page,'Slope Aspect');
 await toggleLayer(page,'Wind');
 await page.getByRole('button',{name:'Layers',exact:true}).click();
 await expect(page.getByLabel('Slope Aspect',{exact:true})).toBeChecked();
 await expect(page.getByLabel('Slope Angle',{exact:true})).toBeChecked();
 await expect(page.getByLabel('Wind',{exact:true})).toBeChecked();
 await page.getByRole('slider',{name:'Remoteness opacity'}).fill('35');
 await expect(image).toHaveCSS('opacity','0.35');
 await page.getByLabel('Remoteness',{exact:true}).uncheck();
 await expect(image).toHaveCount(0);
 await expect(legend).toHaveCount(0);
});

test('Timber Harvest shows reported completion and planned areas separately',async({page})=>{
 let requests=0;
 await setup(page,(route,url)=>{
  if(!url.pathname.includes('EDW_TimberHarvest_01'))return route.abort();
  requests++;
  const completed=Date.UTC(new Date().getUTCFullYear()-2,0,1);
  return route.fulfill({json:collection([
   feature('Polygon',[box(-76.40,40.62,-76.39,40.635)],{
    stage:3,stage_desc:'Accomplished',date_completed:completed,activity_name:'Commercial Thin',
    nbr_units_accomplished:22,uom:'ACRES',admin_forest_name:'Allegheny National Forest'}),
   feature('Polygon',[box(-76.385,40.62,-76.375,40.635)],{
    date_planned:Date.UTC(2027,0,1),activity_name:'Shelterwood Cut',nbr_units_planned:12,uom:'ACRES'}),
  ])});
 });
 await page.goto(preview);
 await page.evaluate(()=>map.setView([40.628,-76.388],14,{animate:false}));
 expect(requests).toBe(0);
 await toggleLayer(page,'Timber Harvest');
 await expect(page.locator('.timber-harvest-legend')).toContainText('USFS, PA DCNR and PGC');
 const completed=page.locator('path[stroke="#ffdc43"]'),planned=page.locator('path[stroke="#cb91f4"]');
 await expect(completed).toHaveCount(1);
 await expect(planned).toHaveAttribute('stroke-dasharray','6 4');
 await planned.click();
 const mobile=await compact(page);
 const details=mobile?page.getByRole('dialog',{name:'Timber Harvest'}):page.locator('.leaflet-popup');
 const close=()=>mobile?details.getByRole('button',{name:'Close popup'}).click():details.locator('.leaflet-popup-close-button').click();
 await expect(details).toContainText('Completion unconfirmed');
 await expect(details).toContainText('12 ac (planned)');
 await close();
 await expect(details).toHaveCount(0);
 await completed.click();
 await expect(details).toContainText('Commercial Thin');
 await expect(details).toContainText('Years since completion: 2');
 await expect(details).toContainText('22 ac (reported accomplished)');
 await close();
 await page.getByRole('button',{name:'Layers',exact:true}).click();
 await page.getByRole('slider',{name:'Timber Harvest opacity'}).fill('35');
 await expect(completed).toHaveAttribute('stroke-opacity','0.35');
 await page.getByLabel('Timber Harvest',{exact:true}).uncheck();
 await expect(completed).toHaveCount(0);
});

test('Wind and Scent uses current weather and preserves offline manual planning',async({page,context})=>{
 let unavailable=false;
 await setup(page,route=>route.abort());
 await page.route('https://api.weather.gov/**',route=>{
  if(unavailable)return route.fulfill({status:503});
  const url=new URL(route.request().url());
  if(url.pathname.startsWith('/points/'))return route.fulfill({json:{properties:{
   forecastHourly:'https://api.weather.gov/gridpoints/CTP/1,2/forecast/hourly',
  }}});
  return route.fulfill({json:{properties:{periods:[{
   startTime:new Date(Date.now()-60000).toISOString(),endTime:new Date(Date.now()+1800000).toISOString(),
   windSpeed:'7 mph',windDirection:'NW',
  }]}}});
 });
 await page.route('https://api.open-meteo.com/**',route=>route.fulfill({status:503}));
 await page.goto(preview);
 await page.evaluate(()=>map.setView([40.628,-76.388],15,{animate:false}));
 await fieldTool(page,'#scentOpen');
 const panel=page.getByRole('region',{name:'Wind and Scent'});
 const cone=page.locator('.scent-cone'),stand=page.locator('.scent-stand');
 const add=point=>page.evaluate(point=>map.fire('click',{latlng:L.latLng(point)}),point);
 await expect(panel.getByLabel('Distance')).toHaveValue('200');
 await add([40.628,-76.388]);
 await expect(panel).toContainText('NW wind → SE downwind · 7 mph');
 await expect(panel.getByRole('status')).toContainText('ET');
 await expect(cone).toHaveCount(1);
 unavailable=true;
 await add([40.628,-76.386]);
 await expect(panel).toContainText('Weather unavailable');
 await expect(cone).toHaveCount(0);
 await context.setOffline(true);
 await panel.getByLabel('Wind from').selectOption('90');
 await expect(panel).toContainText('E wind → W downwind');
 await expect(cone).toHaveCount(1);
 const old=await cone.getAttribute('d');
 await panel.getByLabel('Distance').selectOption('500');
 await expect(cone).not.toHaveAttribute('d',old);
 await panel.getByRole('button',{name:'Clear'}).click();
 await expect(stand).toHaveCount(0);
 await expect(cone).toHaveCount(0);
 await add([40.627,-76.387]);
 await expect(cone).toHaveCount(1);
 await panel.getByRole('button',{name:'Close'}).click();
 await expect(panel).toBeHidden();
 await expect(stand).toHaveCount(0);
 await expect(cone).toHaveCount(0);
 expect(await page.evaluate(()=>measuring)).toBe(false);
});

test('Terrain Visibility renders downloaded terrain and supports height, radius and clearing',async({page,context},testInfo)=>{
 const {join}=require('node:path');
 require('node:fs').mkdirSync(testInfo.outputDir,{recursive:true});
 const folder=testInfo.outputPath('preview');
 require('node:child_process').execFileSync(process.execPath,[join(__dirname,'../scripts/build-preview.cjs'),folder]);
 await setup(page,route=>route.abort());
 await page.route('**/visibility-preview/**',route=>{
  const path=new URL(route.request().url()).pathname.slice('/visibility-preview/'.length);
  return route.fulfill({path:join(folder,path||'index.html')});
 });
 await page.goto('/visibility-preview/index.html?embedded=1&mode=Map');
 await expect(page.getByRole('button',{name:'Layers',exact:true})).toBeVisible();
 await page.evaluate(async()=>{
  map.setView([40.628,-76.388],16,{animate:false});
  const [east,north]=slopeAspectProjection.forward([-76.388,40.628]);
  const n=201;
  const db=await new Promise((resolve,reject)=>{
   const request=indexedDB.open('keystone-field-preview-maps:/visibility-preview/',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('maps',{keyPath:'id'});
   request.onerror=()=>reject(request.error);
   request.onsuccess=()=>resolve(request.result);
  });
  await new Promise((resolve,reject)=>{
   const tx=db.transaction('maps','readwrite');
   tx.objectStore('maps').put({id:'visibility-fixture',created:1,elevation:{
    bbox:[east-1005,north-1005,east+1005,north+1005],spacing:10,n,
    samples:Float32Array.from({length:n*n},(_,i)=>[105,106].includes(i%n)?120:100),
   }});
   tx.oncomplete=resolve;
   tx.onerror=()=>reject(tx.error);
  });
  db.close();
 });
 await context.setOffline(true);
 await fieldTool(page,'#visibilityOpen');
 const panel=page.getByRole('region',{name:'Terrain Visibility'}),image=page.locator('.visibility-raster');
 const add=point=>page.evaluate(point=>map.fire('click',{latlng:L.latLng(point)}),point);
 await expect(panel.getByLabel('Eye height')).toHaveValue('6');
 await add([40.628,-76.388]);
 await expect(panel).toContainText('Downloaded USGS 3DEP');
 await expect(image).toBeVisible();
 const old=await image.getAttribute('src');
 await panel.getByLabel('Eye height').selectOption('20');
 await panel.getByLabel('Radius').selectOption('500');
 await expect(image).not.toHaveAttribute('src',old);
 await expect(panel).toContainText('Missing elevation');
 await add([40.629,-76.385]);
 await expect(page.locator('.visibility-point')).toHaveCount(1);
 await panel.getByRole('button',{name:'Clear'}).click();
 await expect(image).toHaveCount(0);
 await expect(page.locator('.visibility-point')).toHaveCount(0);
 await panel.getByRole('button',{name:'Close'}).click();
 await expect(panel).toBeHidden();
 expect(await page.evaluate(()=>measuring)).toBe(false);
});

test('Whitetail Research opens the quick reference and all ten sourced articles and searches their topics',async({page})=>{
 await setup(page,route=>route.abort());
 await page.goto(preview);
 await openGuide(page);
 const guide=page.locator('#fieldGuide');
 await guideTopic(page,'Whitetail Research');
 const rows=guideRows(page).getByRole('button');
 const quick='Whitetail Research — Quick Reference';
 await expect(rows).toHaveCount(12);
 await expect(rows.first()).toHaveAccessibleName(quick);
 await rows.first().click();
 const sections=guide.locator('#guideReader .guide-whitetail-quick details');
 await expect(sections).toHaveCount(12);
 await expect(guide.locator('#guideReader details[open]')).toHaveCount(0);
 const labels=['Bedding','Feeding','Movement','Terrain','Rut','Hunting pressure','Wind and thermals',
  'Weather','Moon phases','Seasonal behavior','Scouting','Mature bucks'];
 for(const [i,label] of labels.entries()){
  const section=sections.nth(i),summary=section.locator('summary');
  await expect(summary).toHaveText(label);
  await summary.click();
  for(const name of ['What the research shows','Why it matters','In the field','Common misconceptions'])
   await expect(section.getByText(name,{exact:true})).toBeVisible();
  await expect(section.getByRole('link').first()).toHaveAttribute('href',/^https:\/\//);
  await summary.click();
 }
 await guideBack(page).click();
  await expect(rows.nth(1)).toHaveAccessibleName('Research-Based Scouting Checklist');
 await rows.nth(1).click();
 await expect(guide.locator('#guideReader').getByRole('checkbox')).toHaveCount(9);
 await guide.getByRole('checkbox',{name:'Fresh deer sign'}).check();
 await expect(guide.getByRole('checkbox',{name:'Fresh deer sign'})).toBeChecked();
 await expect(guide.locator('#guideReader')).toContainText('other observed evidence');
 await guideBack(page).click();
 for(let i=2;i<12;i++){
  await rows.nth(i).click();
  const reader=guide.locator('#guideReader');
  for(const label of ['Research findings','Pennsylvania mountain application','Field considerations','Research limitations'])
   await expect(reader.getByText(label,{exact:true})).toBeVisible();
  expect(await reader.getByRole('link').count()).toBeGreaterThan(0);
  await guideBack(page).click();
 }
 await guideBack(page).click();
 await guide.getByRole('button',{name:'Search field guide'}).click();
 await guide.getByRole('searchbox',{name:'Search field guide'}).fill('downslope');
 await expect(guideRows(page).getByRole('button',{name:quick,exact:true})).toBeVisible();
 await expect(rows.getByText('Cover Funnels',{exact:true})).toBeVisible();
 await rows.getByText('Wind, thermals and scent',{exact:true}).click();
 await expect(guide.locator('#guidePageTitle')).toHaveText('Wind, thermals and scent');
});

test('topographic guide preserves seven lessons and adds five illustrated terrain chapters',async({page})=>{
 await setup(page,route=>route.abort());
 await page.goto(preview);
 await openGuide(page);
 await guideTopic(page,'Reading Topographic Maps');
 const guide=page.locator('#fieldGuide');
 const lessons=guideRows(page).getByRole('button');
 await expect(lessons).toHaveCount(12);
 for(let i=0;i<7;i++){
  await lessons.nth(i).click();
  const reader=guide.locator('#guideReader');
  await expect(reader.locator('figure svg').first()).toBeVisible();
  await expect(reader.getByRole('link').first()).toBeVisible();
  await guideBack(page).click();
 }
 for(const title of ['Cover Funnels','Ridge Lines','Edges','Saddles','Points and Spurs']){
  await lessons.getByText(title,{exact:true}).click();
  const reader=guide.locator('#guideReader');
  await expect(reader.locator('.guide-terrain-section').first()).toBeVisible();
  const maps=reader.locator('figure.guide-terrain-photo');
  await expect(maps.first()).toHaveClass(/guide-terrain-concept/);
  const firstMap=maps.filter({hasNot: page.locator('img[src$=".svg"]')}).first();
  await expect(maps).toHaveCount(title==='Points and Spurs'?10:5);
  await firstMap.scrollIntoViewIfNeeded();
  await expect.poll(()=>firstMap.locator('img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(1500);
  await expect(firstMap.getByRole('link',{name:'Open full-size image'})).toHaveAttribute('href',/field-guide-photos\/terrain-.*-topo\.jpg/);
  await guideBack(page).click();
 }
 await guideBack(page).click();
 await guide.getByRole('button',{name:'Search field guide'}).click();
 await guide.getByRole('searchbox',{name:'Search field guide'}).fill('hachures');
 await guideRows(page).getByRole('button',{name:'Recognizing landforms',exact:true}).click();
 await expect(guide.locator('#guideReader')).toContainText('Hachures');
 await guideBack(page).click();
 await guide.getByRole('searchbox',{name:'Search field guide'}).fill('short steep point');
 await expect(guideRows(page).getByRole('button',{name:'Points and Spurs',exact:true})).toBeVisible();
});

test('SOS short activation requires confirmation and missing GPS stays missing',async({page})=>{
 await setup(page,route=>route.abort());
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'geolocation',{value:{
   getCurrentPosition(_success,error){error({code:1})},
  }});
 });
 await page.goto(preview);
 const button=page.getByRole('button',{name:'SOS emergency options'});
 await button.click();
 const screen=page.locator('#sosScreen');
 await expect(screen.getByRole('link',{name:'Call 911'})).toHaveAttribute('href','tel:911');
 await expect(screen.locator('#sosMessagePanel')).toBeHidden();
 await screen.getByRole('button',{name:'Prepare emergency message'}).click();
 await expect(screen.locator('#sosLocationStatus')).toHaveText('No GPS fix available. ');
 await expect(screen.locator('#sosMessage')).toHaveValue(/GPS location unavailable/);
 expect(await screen.locator('#sosMessage').inputValue()).not.toContain('google.com/maps');
});

test('Wildlife Calls keeps saved audio and exposes personal imports without source links',async({page})=>{
 await setup(page,route=>route.abort());
 await page.goto(preview);
 await page.evaluate(()=>new Promise((resolve,reject)=>{
  const request=indexedDB.open('keystone-wildlife-calls',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('recordings',{keyPath:'id'});
  request.onsuccess=()=>{
   const db=request.result, tx=db.transaction('recordings','readwrite');
   tx.objectStore('recordings').put({id:'catalog:existing',name:'Existing saved call',category:'Whitetail Deer',
    audio:new Blob(['fixture'],{type:'audio/mpeg'}),credit:'Fixture author',source:'https://example.test/source',
    license:['CC BY 4.0','https://creativecommons.org/licenses/by/4.0/']});
   tx.oncomplete=()=>{db.close();resolve()};
   tx.onabort=()=>reject(tx.error);
  };
  request.onerror=()=>reject(request.error);
 }));
 await openGuide(page);
 await guideTopic(page,'Wildlife Calls');
 await expect(guideRows(page).getByRole('button')).toHaveCount(7);
 await guideTopic(page,'Whitetail Deer');
 const reader=page.locator('#guideReader');
 await expect(reader.getByRole('heading',{name:'Existing saved call'})).toBeVisible();
 await expect(reader.getByRole('link')).toHaveCount(1);
 await expect(reader.getByRole('link',{name:'PGC 2026–27 hunting digest'})).toBeVisible();
 await reader.locator('input[type=file]').setInputFiles({name:'Personal.wav',mimeType:'audio/wav',buffer:Buffer.from('fixture')});
 await expect(reader.getByRole('heading',{name:'Personal',exact:true})).toBeVisible();
 await expect(reader).toContainText('2 recordings.');
});

test('Saved waypoint Locate returns to a visible popup with the selected layers',async({page},testInfo)=>{
 const points=[
  {name:'First waypoint',site:'Synthetic property',lat:40.628,lon:-76.388},
  {name:'Second waypoint',site:'Synthetic property',lat:40.64,lon:-76.4},
 ];
 await page.addInitScript(points=>{
  if(!localStorage.getItem('pahuntscout1'))localStorage.setItem('pahuntscout1',JSON.stringify({points,logs:[]}));
 },points);
 await setup(page,route=>route.abort());
 await page.goto('/');
 const field=page.frameLocator('#sharedMap');
 const frame=await (await field.locator('#topo').elementHandle()).ownerFrame();
 await frame.waitForFunction(()=>typeof showSavedWaypoint==='function');
 await frame.evaluate(()=>{
  map.removeLayer(topo);
  map.addLayer(satellite);
  map.addLayer(gameLands);
  map.setZoom(15);
 });
 const mobile=testInfo.project.name==='mobile';
 const press=locator=>mobile?locator.tap():locator.click();
 const tools=field.locator(mobile?'#mobileTools':'#toolsOpen');
 const popup=field.locator('.leaflet-popup');
 await press(tools);
 await expect(field.locator('#toolsDialog')).toBeVisible();
 let previous;
 for(const index of [0,1,0]){
  const point=points[index];
  await press(page.locator('#nav [data-tab="Waypoints"]'));
  const group=page.locator('details[data-waypoint-group="Synthetic property"]');
  await expect(group).not.toHaveAttribute('open');
  await press(group.locator('summary'));
  await press(group.getByRole('button',{name:'Locate',exact:true}).nth(index));
  await expect(page.locator('#sharedMap')).toBeVisible();
  await expect(page.locator('#map')).toHaveCount(0);
  await expect(field.locator('#toolsDialog')).toBeHidden();
  const selected=popup.filter({hasText:point.name});
  await expect(selected).toBeInViewport();
  await expect(selected.getByText(point.name,{exact:true})).toBeVisible();
  await expect(selected.getByRole('button',{name:'Navigate here',exact:true})).toBeInViewport();
  if(previous)await expect(popup.filter({hasText:previous})).toHaveCount(0);
  await expect(popup).toHaveCount(1);
  previous=point.name;
  await expect.poll(()=>frame.evaluate(()=>{
   const centered=locatedWaypoint&&map.distance(map.getCenter(),locatedWaypoint.getLatLng())<5;
   return {centered,zoom:map.getZoom(),satellite:map.hasLayer(satellite),gameLands:map.hasLayer(gameLands),
    marker:locatedWaypoint?.getLatLng()};
  })).toEqual({centered:true,zoom:15,satellite:true,gameLands:true,marker:{lat:point.lat,lng:point.lon}});
 }
});
