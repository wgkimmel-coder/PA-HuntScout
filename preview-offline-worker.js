const scope = new URL(self.registration.scope);
const cachePrefix = 'keystone-field-preview-shell:' + scope.pathname + ':';
const cacheName = cachePrefix + '__SHELL_VERSION__';
const version = '__SHELL_VERSION__';
const versioned = new Set([/* VERSIONED_FILES */]);
const marker='data-shell-version="'+version+'"';
const versionEntry=scope.pathname+'map-'+version+'.html';
const shell = [
  'index.html', 'field-deer-forecast.js','vendor/astronomy-engine-2.1.19.js','field-layout.css', 'field-layout.js', 'field-gps.js','field-tracks-recording.js','field-location.js', 'field-orientation.js', 'vendor/leaflet-rotate.js', 'field-regulation-update.js','field-shelters.js','field-trees.js','field-tracks.js','field-guide.js','field-whitetail-research.js',  'field-plants.js','field-mushrooms.js',
  'field-slope.js','field-slope-aspect.js','field-remoteness.js','field-timber-harvest.js','remoteness-pa-boundary.json','field-offline.js', 'field-records.js','field-drive.js','field-attractions.js','field-stream-conditions.js','field-hunter-access.js','field-elevation-profile.js','field-wind-scent.js','field-terrain-visibility.js','field-historical-imagery.js','outdoor-waterfalls.json','field-kml.js', 'scouting-geometry.js', 'whitetail-scouting.js', 'assets/leaflet.css', 'assets/leaflet.js',
  'assets/proj4.js', 'assets/geotiff.js', 'assets/images/layers.png',
  'assets/images/layers-2x.png', 'assets/images/marker-icon.png',
  'assets/images/marker-icon-2x.png', 'assets/images/marker-shadow.png',
  /* GUIDE_PHOTOS */
].map(file => new URL(file+(versioned.has(file)?'?v='+version:''),scope).href);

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
      const response=await fetch(shell[0],{cache:'reload',signal:AbortSignal.timeout(7000)});
      if(!response.ok||!(await response.clone().text()).includes(marker))
        throw new Error('Preview release files are still updating');
      return response;
    });
    const cache=await caches.open(cacheName);
    try{
      for(let start=1;start<shell.length;start+=12){
        const urls=shell.slice(start,start+12);
        await retryShell(()=>cache.addAll(urls.map(url=>new Request(url,{cache:'reload',signal:AbortSignal.timeout(7000)}))));
      }
      await cache.put(shell[0],index);
    }catch(error){
      await caches.delete(cacheName);
      throw error;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>(key.startsWith(cachePrefix)&&key!==cacheName)||key==='keystone-preview-audio:'+scope.pathname)
    .map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== scope.origin) return;
  const navigation=event.request.mode==='navigate'&&
    [scope.pathname,scope.pathname+'index.html',versionEntry].includes(url.pathname);
  const entry=navigation?shell[0]:url.href;
  if (!shell.includes(entry)) return;
  event.respondWith((async () => {
    const cache=await caches.open(cacheName);
    if(url.pathname.endsWith('.pdf')){
      const cached=await cache.match(entry);
      if(cached)return cached;
    }
    try {
      const live=await fetch(event.request,{cache:'no-store'});
      if(live.ok&&(!navigation||(await live.clone().text()).includes(marker)))return live;
    }catch{}
    const cached=await cache.match(entry);
    return cached||Response.error();
  })());
});
