const scope = new URL(self.registration.scope);
const cachePrefix = 'keystone-field-preview-shell:' + scope.pathname + ':';
const cacheName = cachePrefix + '32ab088c3666a0bbb545';
const version = '32ab088c3666a0bbb545';
const versioned = new Set(["field-deer-forecast.js", "vendor/astronomy-engine-2.1.19.js", "field-slope.js", "field-offline.js", "field-records.js", "field-layout.js", "field-layout.css", "field-regulation-update.js", "field-shelters.js", "field-guide.js", "field-plants.js", "field-mushrooms.js", "field-gps.js", "field-location.js", "field-orientation.js", "vendor/leaflet-rotate.js", "scouting-geometry.js", "whitetail-scouting.js", "assets/leaflet.css", "assets/leaflet.js", "assets/proj4.js", "assets/geotiff.js",]);
const marker='data-shell-version="'+version+'"';
const shell = [
  'index.html', 'field-deer-forecast.js','vendor/astronomy-engine-2.1.19.js','field-layout.css', 'field-layout.js', 'field-gps.js','field-location.js', 'field-orientation.js', 'vendor/leaflet-rotate.js', 'field-regulation-update.js','field-shelters.js','field-guide.js',  'field-plants.js','field-mushrooms.js',
  'field-slope.js','field-offline.js', 'field-records.js', 'scouting-geometry.js', 'whitetail-scouting.js', 'assets/leaflet.css', 'assets/leaflet.js',
  'assets/proj4.js', 'assets/geotiff.js', 'assets/images/layers.png',
  'assets/images/layers-2x.png', 'assets/images/marker-icon.png',
  'assets/images/marker-icon-2x.png', 'assets/images/marker-shadow.png',
  "field-guide-photos/acer-saccharum.jpg", "field-guide-photos/allegheny-blackberry.jpg", "field-guide-photos/amelanchier-arborea.jpg", "field-guide-photos/amelanchier-canadensis.jpg", "field-guide-photos/amelanchier-laevis.jpg", "field-guide-photos/asimina-triloba.jpg", "field-guide-photos/carya-laciniosa.jpg", "field-guide-photos/carya-ovata.jpg", "field-guide-photos/carya-tomentosa.jpg", "field-guide-photos/corylus-americana.jpg", "field-guide-photos/corylus-cornuta.jpg", "field-guide-photos/diospyros-virginiana.jpg", "field-guide-photos/gaylussacia-baccata.jpg", "field-guide-photos/helianthus-tuberosus.jpg", "field-guide-photos/highbush-blueberry.jpg", "field-guide-photos/juglans-nigra.jpg", "field-guide-photos/malva-neglecta.jpg", "field-guide-photos/morus-rubra.jpg", "field-guide-photos/mushroom-artists-conk.webp", "field-guide-photos/mushroom-bears-head-tooth.webp", "field-guide-photos/mushroom-berkeleys-polypore-detail.webp", "field-guide-photos/mushroom-berkeleys-polypore.webp", "field-guide-photos/mushroom-black-staining-polypore.webp", "field-guide-photos/mushroom-black-trumpet.webp", "field-guide-photos/mushroom-cauliflower-mushroom.webp", "field-guide-photos/mushroom-chicken-of-the-woods.webp", "field-guide-photos/mushroom-cinnabar-chanterelle.webp", "field-guide-photos/mushroom-common-earthball.webp", "field-guide-photos/mushroom-common-ink-cap.webp", "field-guide-photos/mushroom-coral-tooth.webp", "field-guide-photos/mushroom-destroying-angel.webp", "field-guide-photos/mushroom-false-morel.webp", "field-guide-photos/mushroom-funeral-bell.webp", "field-guide-photos/mushroom-giant-puffball.webp", "field-guide-photos/mushroom-green-spored-parasol-detail.webp", "field-guide-photos/mushroom-green-spored-parasol.webp", "field-guide-photos/mushroom-half-free-morel.webp", "field-guide-photos/mushroom-honey-mushroom.webp", "field-guide-photos/mushroom-hoof-fungus.webp", "field-guide-photos/mushroom-jack-o-lantern.webp", "field-guide-photos/mushroom-lions-mane.webp", "field-guide-photos/mushroom-oyster.webp", "field-guide-photos/mushroom-rams-head-cluster.webp", "field-guide-photos/mushroom-rams-head.webp", "field-guide-photos/mushroom-shaggy-mane.webp", "field-guide-photos/mushroom-smooth-chanterelle.webp", "field-guide-photos/mushroom-sulfur-tuft.webp", "field-guide-photos/mushroom-summer-oyster.webp", "field-guide-photos/mushroom-turkey-tail.webp", "field-guide-photos/mushroom-white-pored-chicken.webp", "field-guide-photos/mushroom-yellow-morel.webp", "field-guide-photos/plantago-major.jpg", "field-guide-photos/portulaca-oleracea.jpg", "field-guide-photos/rubus-idaeus.jpg", "field-guide-photos/rubus-occidentalis.jpg", "field-guide-photos/stellaria-media.jpg", "field-guide-photos/taraxacum-officinale.jpg", "field-guide-photos/urtica-dioica.jpg", "field-guide-photos/vaccinium-angustifolium.jpg", "field-guide-photos/vaccinium-macrocarpon.jpg", "field-guide-photos/vaccinium-pallidum.jpg", "field-guide-photos/vitis-riparia.jpg", "field-guide-photos/wild-strawberry.jpg",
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
