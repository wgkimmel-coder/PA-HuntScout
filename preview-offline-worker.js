const scope = new URL(self.registration.scope);
const cachePrefix = 'keystone-field-preview-shell:' + scope.pathname + ':';
const cacheName = cachePrefix + '__SHELL_VERSION__';
const version = '__SHELL_VERSION__';
importScripts(new URL('field-layer-requests.js?v='+version,scope).href);
const {withDeadline}=keystoneLayerRequests;
const versioned = new Set([/* VERSIONED_FILES */]);
const marker='data-shell-version="'+version+'"';
const versionEntry=scope.pathname+'map-'+version+'.html';
const assetUrl=file=>new URL(file+(versioned.has(file)?'?v='+version:''),scope).href;
const shell = [
  'index.html', 'field-layer-requests.js', 'field-deer-forecast.js','vendor/astronomy-engine-2.1.19.js','field-layout.css', 'field-layout.js', 'field-gps.js','field-sos.js','field-tracks-recording.js','field-location.js', 'field-orientation.js', 'vendor/leaflet-rotate.js', 'field-regulation-update.js','field-shelters.js','field-trees.js','field-tracks.js','field-guide.js','field-wildlife-calls.js','field-whitetail-research.js','field-topo-guide.js',  'field-plants.js','field-mushrooms.js',
  'field-slope.js','field-slope-aspect.js','field-remoteness.js','field-timber-harvest.js','remoteness-pa-boundary.json','field-offline.js', 'field-records.js','field-drive.js','field-reference-layers.js','field-habitat-access.js','forest-stand-age.js','tree-species-distribution.js','field-attractions.js','field-stream-conditions.js','field-hunter-access.js','field-elevation-profile.js','field-wind-scent.js','field-terrain-visibility.js','field-historical-imagery.js','outdoor-waterfalls.json','field-kml.js', 'scouting-geometry.js', 'whitetail-scouting.js', 'assets/leaflet.css', 'assets/leaflet.js',
  'assets/proj4.js', 'assets/geotiff.js', 'assets/images/layers.png',
  'assets/images/layers-2x.png', 'assets/images/marker-icon.png',
  'assets/images/marker-icon-2x.png', 'assets/images/marker-shadow.png',
].map(assetUrl);
const media=[/* GUIDE_PHOTOS */].map(assetUrl);
const assets=new Set([...shell,...media]);

async function retryShell(operation){
  try{return await operation()}
  catch{
    await new Promise(resolve=>setTimeout(resolve,400));
    return operation();
  }
}

self.addEventListener('install', event => {
  event.waitUntil((async()=>{
    const index=await retryShell(async()=>{
      const response=await withDeadline(signal=>fetch(shell[0],{cache:'reload',signal}),null,7000);
      if(!response.ok||!(await response.clone().text()).includes(marker))
        throw new Error('Preview release files are still updating');
      return response;
    });
    const cache=await caches.open(cacheName);
    try{
      for(let start=1;start<shell.length;start+=12){
        const urls=shell.slice(start,start+12);
        await retryShell(()=>withDeadline(signal=>cache.addAll(urls.map(url=>new Request(url,{cache:'reload',signal}))),null,7000));
      }
      await cache.put(shell[0],index.clone());
      await cache.put(new URL(versionEntry,scope).href,index);
    }catch(error){
      await caches.delete(cacheName);
      throw error;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async()=>{
    // Keep the preceding release available to tabs that have yet to reload.
    const previous=(await caches.keys()).filter(key=>key.startsWith(cachePrefix)&&key!==cacheName);
    await Promise.all(previous.slice(0,-1).map(key=>caches.delete(key)));
    await self.clients.claim();
    const cache=await caches.open(cacheName);
    await cache.put(new URL('ready',scope).href,new Response(version));
  })());
});

let warming;
async function warmMedia(){
  const cache=await caches.open(cacheName);
  const queue=[...media.filter(url=>url.includes('/guide-pdfs/')),...media.filter(url=>!url.includes('/guide-pdfs/'))];
  await Promise.all(Array.from({length:4},async()=>{
    while(queue.length){
      const url=queue.shift();
      if(await cache.match(url))continue;
      try{
        const response=await withDeadline(signal=>fetch(url,{signal}),null,15000);
        if(response.ok)await cache.put(url,response);
      }catch{}
    }
  }));
}
self.addEventListener('message',event=>{
  if(event.data!=='cache-guide-media')return;
  if(!warming)warming=warmMedia().finally(()=>{warming=undefined});
  event.waitUntil(warming);
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== scope.origin) return;
  const navigation=event.request.mode==='navigate'&&
    [scope.pathname,scope.pathname+'index.html',versionEntry].includes(url.pathname);
  const entry=navigation?shell[0]:url.href;
  if(!assets.has(entry)){
    // An open tab from the preceding release can still fetch its exact cached assets.
    if(url.pathname.startsWith(scope.pathname)&&url.searchParams.has('v')&&!navigation&&event.request.mode!=='navigate')
      event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request)));
    return;
  }
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    // Release-specific HTML and versioned assets are immutable within this cache.
    if(!navigation||url.pathname===versionEntry){
      const cached=await cache.match(entry);
      if(cached)return cached;
    }
    try{
      const live=await fetch(event.request,navigation?{cache:'no-store'}:{});
      if(live.ok&&(!navigation||(await live.clone().text()).includes(marker))){
        if(!navigation)await cache.put(entry,live.clone()).catch(()=>{});
        return live;
      }
    }catch{}
    const cached=await cache.match(entry);
    return cached||Response.error();
  })());
});
