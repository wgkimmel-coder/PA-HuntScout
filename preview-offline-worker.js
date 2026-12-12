const scope = new URL(self.registration.scope);
const cachePrefix = 'keystone-field-preview-shell:' + scope.pathname + ':';
const cacheName = cachePrefix + '__SHELL_VERSION__';
const version = '__SHELL_VERSION__';
const versioned = new Set([/* VERSIONED_FILES */]);
const marker='data-shell-version="'+version+'"';
const shell = [
  'index.html', 'field-layout.css', 'field-layout.js', 'field-gps.js','field-location.js', 'field-orientation.js', 'vendor/leaflet-rotate.js', 'field-guide.js', 'field-calls.js', 'field-plants.js','field-mushrooms.js',
  'field-offline.js', 'field-records.js','field-bigfoot.js', 'scouting-geometry.js', 'whitetail-scouting.js', 'assets/leaflet.css', 'assets/leaflet.js',
  'assets/proj4.js', 'assets/geotiff.js', 'assets/images/layers.png',
  'assets/images/layers-2x.png', 'assets/images/marker-icon.png',
  'assets/images/marker-icon-2x.png', 'assets/images/marker-shadow.png',
  /* GUIDE_PHOTOS */
].map(file => new URL(file+(versioned.has(file)?'?v='+version:''),scope).href);

self.addEventListener('install', event => {
  event.waitUntil((async()=>{
    const index=await fetch(shell[0],{cache:'reload'});
    if(!index.ok||!(await index.clone().text()).includes(marker))
      throw new Error('Preview release files are still updating');
    const cache=await caches.open(cacheName);
    await cache.addAll(shell.slice(1).map(url=>new Request(url,{cache:'reload'})));
    await cache.put(shell[0],index);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(cachePrefix)&&key!==cacheName)
    .map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== scope.origin) return;
  const navigation=event.request.mode==='navigate'&&
    [scope.pathname,scope.pathname+'index.html'].includes(url.pathname);
  const entry=navigation?shell[0]:url.href;
  if (!shell.includes(entry)) return;
  event.respondWith((async () => {
    try {
      const live=await fetch(event.request,{cache:'no-store'});
      if(live.ok&&(!navigation||(await live.clone().text()).includes(marker)))return live;
    }catch{}
    const cached=await (await caches.open(cacheName)).match(entry);
    return cached||Response.error();
  })());
});
