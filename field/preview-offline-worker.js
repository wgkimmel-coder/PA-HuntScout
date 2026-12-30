const scope = new URL(self.registration.scope);
const cachePrefix = 'keystone-field-preview-shell:' + scope.pathname + ':';
const cacheName = cachePrefix + 'bcb76ae84dc83ef9e97c';
const version = 'bcb76ae84dc83ef9e97c';
importScripts(new URL('field-layer-requests.js?v='+version,scope).href);
const {withDeadline}=keystoneLayerRequests;
const versioned = new Set(["field-layer-requests.js", "field-deer-forecast.js", "vendor/astronomy-engine-2.1.19.js", "field-slope.js", "field-slope-aspect.js", "field-remoteness.js", "field-timber-harvest.js", "field-offline.js", "field-records.js", "field-drive.js", "field-reference-layers.js","field-habitat-access.js","forest-stand-age.js","tree-species-distribution.js","field-attractions.js", "field-stream-conditions.js", "field-hunter-access.js", "field-elevation-profile.js", "field-wind-scent.js", "field-terrain-visibility.js", "field-historical-imagery.js", "field-kml.js", "field-layout.js", "field-layout.css", "field-regulation-update.js", "field-shelters.js", "field-trees.js", "field-tracks.js", "field-guide.js", "field-wildlife-calls.js", "field-whitetail-research.js", "field-topo-guide.js", "field-plants.js", "field-mushrooms.js", "field-gps.js", "field-sos.js", "field-tracks-recording.js", "field-location.js", "field-orientation.js", "vendor/leaflet-rotate.js", "scouting-geometry.js", "whitetail-scouting.js", "assets/leaflet.css", "assets/leaflet.js", "assets/proj4.js", "assets/geotiff.js", "guide-pdfs/keystone-mushrooms.pdf", "guide-pdfs/keystone-reading-topographic-maps.pdf", "guide-pdfs/keystone-tree-identification.pdf", "guide-pdfs/keystone-whitetail-research.pdf", "guide-pdfs/keystone-wild-edibles.pdf",]);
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
const media=["field-guide-photos/acer-saccharum.jpg", "field-guide-photos/allegheny-blackberry.jpg", "field-guide-photos/alliaria-petiolata.webp", "field-guide-photos/amelanchier-arborea.jpg", "field-guide-photos/amelanchier-canadensis.jpg", "field-guide-photos/amelanchier-laevis.jpg", "field-guide-photos/asimina-triloba.jpg", "field-guide-photos/carya-laciniosa.jpg", "field-guide-photos/carya-ovata.jpg", "field-guide-photos/carya-tomentosa.jpg", "field-guide-photos/chenopodium-album.webp", "field-guide-photos/corylus-americana.jpg", "field-guide-photos/corylus-cornuta.jpg", "field-guide-photos/diospyros-virginiana.jpg", "field-guide-photos/gaylussacia-baccata.jpg", "field-guide-photos/helianthus-tuberosus.jpg", "field-guide-photos/highbush-blueberry.jpg", "field-guide-photos/juglans-nigra.jpg", "field-guide-photos/malva-neglecta.jpg", "field-guide-photos/morus-rubra.jpg", "field-guide-photos/mushroom-artists-conk.webp", "field-guide-photos/mushroom-bears-head-tooth.webp", "field-guide-photos/mushroom-berkeleys-polypore-detail.webp", "field-guide-photos/mushroom-berkeleys-polypore.webp", "field-guide-photos/mushroom-black-staining-polypore.webp", "field-guide-photos/mushroom-black-trumpet.webp", "field-guide-photos/mushroom-cauliflower-mushroom.webp", "field-guide-photos/mushroom-chicken-of-the-woods.webp", "field-guide-photos/mushroom-cinnabar-chanterelle.webp", "field-guide-photos/mushroom-common-earthball.webp", "field-guide-photos/mushroom-common-ink-cap.webp", "field-guide-photos/mushroom-coral-tooth.webp", "field-guide-photos/mushroom-destroying-angel.webp", "field-guide-photos/mushroom-false-morel.webp", "field-guide-photos/mushroom-funeral-bell.webp", "field-guide-photos/mushroom-giant-puffball.webp", "field-guide-photos/mushroom-green-spored-parasol-detail.webp", "field-guide-photos/mushroom-green-spored-parasol.webp", "field-guide-photos/mushroom-half-free-morel.webp", "field-guide-photos/mushroom-honey-mushroom.webp", "field-guide-photos/mushroom-hoof-fungus.webp", "field-guide-photos/mushroom-jack-o-lantern.webp", "field-guide-photos/mushroom-lions-mane.webp", "field-guide-photos/mushroom-oyster.webp", "field-guide-photos/mushroom-rams-head-cluster.webp", "field-guide-photos/mushroom-rams-head.webp", "field-guide-photos/mushroom-shaggy-mane.webp", "field-guide-photos/mushroom-smooth-chanterelle.webp", "field-guide-photos/mushroom-sulfur-tuft.webp", "field-guide-photos/mushroom-summer-oyster.webp", "field-guide-photos/mushroom-turkey-tail.webp", "field-guide-photos/mushroom-white-pored-chicken.webp", "field-guide-photos/mushroom-yellow-morel.webp", "field-guide-photos/plantago-major.jpg", "field-guide-photos/portulaca-oleracea.jpg", "field-guide-photos/rubus-idaeus.jpg", "field-guide-photos/rubus-occidentalis.jpg", "field-guide-photos/stellaria-media.jpg", "field-guide-photos/taraxacum-officinale.jpg", "field-guide-photos/terrain-cover-funnels-annotated.jpg", "field-guide-photos/terrain-cover-funnels-concept.svg", "field-guide-photos/terrain-cover-funnels-hybrid.jpg", "field-guide-photos/terrain-cover-funnels-topo.jpg", "field-guide-photos/terrain-cover-funnels-variation.jpg", "field-guide-photos/terrain-edges-annotated.jpg", "field-guide-photos/terrain-edges-concept.svg", "field-guide-photos/terrain-edges-hybrid.jpg", "field-guide-photos/terrain-edges-topo.jpg", "field-guide-photos/terrain-edges-variation.jpg", "field-guide-photos/terrain-points-and-spurs-annotated.jpg", "field-guide-photos/terrain-points-and-spurs-branches.svg", "field-guide-photos/terrain-points-and-spurs-comparison.svg", "field-guide-photos/terrain-points-and-spurs-concept.svg", "field-guide-photos/terrain-points-and-spurs-detail-annotated.jpg", "field-guide-photos/terrain-points-and-spurs-detail-hybrid.jpg", "field-guide-photos/terrain-points-and-spurs-detail-topo.jpg", "field-guide-photos/terrain-points-and-spurs-hybrid.jpg", "field-guide-photos/terrain-points-and-spurs-profiles.jpg", "field-guide-photos/terrain-points-and-spurs-topo.jpg", "field-guide-photos/terrain-ridge-lines-annotated.jpg", "field-guide-photos/terrain-ridge-lines-concept.svg", "field-guide-photos/terrain-ridge-lines-hybrid.jpg", "field-guide-photos/terrain-ridge-lines-topo.jpg", "field-guide-photos/terrain-ridge-lines-variation.jpg", "field-guide-photos/terrain-saddles-annotated.jpg", "field-guide-photos/terrain-saddles-concept.svg", "field-guide-photos/terrain-saddles-hybrid.jpg", "field-guide-photos/terrain-saddles-topo.jpg", "field-guide-photos/terrain-saddles-variation.jpg", "field-guide-photos/tree-acer-negundo-7680.webp", "field-guide-photos/tree-acer-negundo-7682.webp", "field-guide-photos/tree-acer-negundo-commons-bark.webp", "field-guide-photos/tree-acer-rubrum-10379.webp", "field-guide-photos/tree-acer-rubrum-5612.webp", "field-guide-photos/tree-acer-rubrum-5615.webp", "field-guide-photos/tree-acer-saccharum-12321.webp", "field-guide-photos/tree-acer-saccharum-16745.webp", "field-guide-photos/tree-acer-saccharum-3889.webp", "field-guide-photos/tree-betula-alleghaniensis-9345.webp", "field-guide-photos/tree-betula-alleghaniensis-9347.webp", "field-guide-photos/tree-betula-alleghaniensis-commons-fruit.webp", "field-guide-photos/tree-betula-lenta-12265.webp", "field-guide-photos/tree-betula-lenta-12269.webp", "field-guide-photos/tree-betula-lenta-9595.webp", "field-guide-photos/tree-betula-nigra-11633.webp", "field-guide-photos/tree-betula-nigra-11634.webp", "field-guide-photos/tree-betula-nigra-commons-fruit.webp", "field-guide-photos/tree-carya-ovata-16718.webp", "field-guide-photos/tree-carya-ovata-29964.webp", "field-guide-photos/tree-carya-ovata-7183.webp", "field-guide-photos/tree-carya-tomentosa-16697.webp", "field-guide-photos/tree-carya-tomentosa-29988.webp", "field-guide-photos/tree-carya-tomentosa-33984.webp", "field-guide-photos/tree-cercis-canadensis-13899.webp", "field-guide-photos/tree-cercis-canadensis-13905.webp", "field-guide-photos/tree-cercis-canadensis-13915.webp", "field-guide-photos/tree-cornus-florida-27388.webp", "field-guide-photos/tree-cornus-florida-5617.webp", "field-guide-photos/tree-cornus-florida-7251.webp", "field-guide-photos/tree-fagus-grandifolia-17031.webp", "field-guide-photos/tree-fagus-grandifolia-7956.webp", "field-guide-photos/tree-fagus-grandifolia-7958.webp", "field-guide-photos/tree-fraxinus-americana-20428.webp", "field-guide-photos/tree-fraxinus-americana-9325.webp", "field-guide-photos/tree-fraxinus-americana-9326.webp", "field-guide-photos/tree-juglans-nigra-26704.webp", "field-guide-photos/tree-juglans-nigra-29034.webp", "field-guide-photos/tree-juglans-nigra-29036.webp", "field-guide-photos/tree-juniperus-virginiana-34100.webp", "field-guide-photos/tree-juniperus-virginiana-42461.webp", "field-guide-photos/tree-juniperus-virginiana-42462.webp", "field-guide-photos/tree-liriodendron-tulipifera-24107.webp", "field-guide-photos/tree-liriodendron-tulipifera-42128.webp", "field-guide-photos/tree-liriodendron-tulipifera-commons-bark.webp", "field-guide-photos/tree-nyssa-sylvatica-17290.webp", "field-guide-photos/tree-nyssa-sylvatica-17297.webp", "field-guide-photos/tree-nyssa-sylvatica-19250.webp", "field-guide-photos/tree-picea-rubens-23714.webp", "field-guide-photos/tree-picea-rubens-23716.webp", "field-guide-photos/tree-picea-rubens-23718.webp", "field-guide-photos/tree-pinus-rigida-29935.webp", "field-guide-photos/tree-pinus-rigida-29938.webp", "field-guide-photos/tree-pinus-rigida-29939.webp", "field-guide-photos/tree-pinus-strobus-10290.webp", "field-guide-photos/tree-pinus-strobus-10291.webp", "field-guide-photos/tree-pinus-strobus-10292.webp", "field-guide-photos/tree-platanus-occidentalis-27930.webp", "field-guide-photos/tree-platanus-occidentalis-8867.webp", "field-guide-photos/tree-platanus-occidentalis-8868.webp", "field-guide-photos/tree-populus-tremuloides-24180.webp", "field-guide-photos/tree-populus-tremuloides-28016.webp", "field-guide-photos/tree-populus-tremuloides-commons-catkins.webp", "field-guide-photos/tree-prunus-serotina-11678.webp", "field-guide-photos/tree-prunus-serotina-35756.webp", "field-guide-photos/tree-prunus-serotina-4671.webp", "field-guide-photos/tree-quercus-alba-29068.webp", "field-guide-photos/tree-quercus-alba-36186.webp", "field-guide-photos/tree-quercus-alba-7241.webp", "field-guide-photos/tree-quercus-prinus-8620.webp", "field-guide-photos/tree-quercus-prinus-8621.webp", "field-guide-photos/tree-quercus-prinus-commons-fruit.webp", "field-guide-photos/tree-quercus-rubra-29842.webp", "field-guide-photos/tree-quercus-rubra-36498.webp", "field-guide-photos/tree-quercus-rubra-8713.webp", "field-guide-photos/tree-quercus-velutina-37077.webp", "field-guide-photos/tree-quercus-velutina-37078.webp", "field-guide-photos/tree-quercus-velutina-37079.webp", "field-guide-photos/tree-robinia-pseudoacacia-36499.webp", "field-guide-photos/tree-robinia-pseudoacacia-commons-bark.webp", "field-guide-photos/tree-robinia-pseudoacacia-commons-fruit.webp", "field-guide-photos/tree-sassafras-albidum-16627.webp", "field-guide-photos/tree-sassafras-albidum-16629.webp", "field-guide-photos/tree-sassafras-albidum-1847.webp", "field-guide-photos/tree-thuja-occidentalis-19846.webp", "field-guide-photos/tree-thuja-occidentalis-32130.webp", "field-guide-photos/tree-thuja-occidentalis-commons-bark.webp", "field-guide-photos/tree-tsuga-canadensis-27080.webp", "field-guide-photos/tree-tsuga-canadensis-27081.webp", "field-guide-photos/tree-tsuga-canadensis-27082.webp", "field-guide-photos/urtica-dioica.jpg", "field-guide-photos/vaccinium-angustifolium.jpg", "field-guide-photos/vaccinium-macrocarpon.jpg", "field-guide-photos/vaccinium-pallidum.jpg", "field-guide-photos/viburnum-prunifolium.webp", "field-guide-photos/viola-sororia.webp", "field-guide-photos/vitis-riparia.jpg", "field-guide-photos/wild-strawberry.jpg", "guide-pdfs/keystone-mushrooms.pdf", "guide-pdfs/keystone-reading-topographic-maps.pdf", "guide-pdfs/keystone-tree-identification.pdf", "guide-pdfs/keystone-whitetail-research.pdf", "guide-pdfs/keystone-wild-edibles.pdf"].map(assetUrl);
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
