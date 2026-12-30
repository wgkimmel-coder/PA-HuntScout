const scope=new URL(self.registration.scope);
const release='86a0a8a22598c248';
const cachePrefix='huntscout-shell-';
const cacheName=cachePrefix+release;
const index=new URL('index.html',scope).href;
const fieldScope=new URL('field/',scope);
const fieldCache=version=>'keystone-field-preview-shell:'+fieldScope.pathname+':'+version;
const appAssets=['journal-patterns.js','local-backup.js','field/field-sos.js','supabase-2.49.4.js','leaflet.js','leaflet.css','manifest.webmanifest'];
const staticUrls=[...appAssets.map(file=>file+'?v='+release),'icon.svg','icon-192.png','icon-512.png'];

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const response=await fetch(index,{cache:'reload'});
  if(!response.ok||!(await response.clone().text()).includes('sw.js?v='+release))throw Error('App release still updating');
  const cache=await caches.open(cacheName);
  try{
   await cache.addAll(staticUrls);
   await cache.put(index,response);
  }catch(error){await caches.delete(cacheName);throw error}
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const previous=(await caches.keys()).filter(key=>key.startsWith(cachePrefix)&&key!==cacheName);
  await Promise.all(previous.slice(0,-1).map(key=>caches.delete(key)));
  await self.clients.claim();
 })());
});
async function offlineEntry(){
 const latest=await caches.match(index,{cacheName});
 const names=(await caches.keys()).filter(name=>name.startsWith(cachePrefix)&&name!==cacheName).reverse();
 for(const name of [cacheName,...names]){
  const stored=await caches.match(index,{cacheName:name});
  if(!stored)continue;
  const html=await stored.clone().text();
  const version=html.match(/field\/map-([\da-f]+)\.html/);
  const readyUrl=name===cacheName?'ready':'index.html';
  if(version&&await caches.match(new URL(readyUrl,fieldScope).href,{cacheName:fieldCache(version[1])}))return stored;
 }
 return latest||new Response('Offline: this page has not been cached.',{status:503});
}
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==scope.origin)return;
 if(event.request.mode==='navigate'&&[scope.pathname,new URL(index).pathname].includes(url.pathname)){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),8000);
  event.respondWith(fetch(event.request,{cache:'no-store',signal:controller.signal})
   .then(response=>response.ok?response:offlineEntry()).catch(offlineEntry)
   .finally(()=>clearTimeout(timer)));
  return;
 }
 if(url.pathname.startsWith(fieldScope.pathname)){
  const path=url.pathname.slice(fieldScope.pathname.length);
  const mapVersion=/^map-([a-f\d]+)\.html$/.exec(path);
  if(event.request.mode==='navigate'&&mapVersion){
   event.respondWith(caches.match(new URL('index.html',fieldScope).href,{cacheName:fieldCache(mapVersion[1])})
    .then(cached=>cached||fetch(event.request)));
  }else if(event.request.mode!=='navigate'){
   event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request)));
  }
  return;
 }
 if(appAssets.some(file=>url.pathname===new URL(file,scope).pathname)||
    staticUrls.some(file=>url.href===new URL(file,scope).href))
  event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request)));
});
