const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {runInNewContext}=require('node:vm');

test('offline app uses the newest shell whose matching map is installed',async()=>{
 const script=readFileSync(join(__dirname,'../scripts/production-worker.js'),'utf8');
 const scope='https://example.test/PA-HuntScout/',handlers={};
 const index=scope+'index.html',map=scope+'field/index.html';
 const stores=new Map([
  ['huntscout-shell-old',new Map([[index,'old field/map-aaaa.html']])],
  ['huntscout-shell-new',new Map([[index,'new field/map-bbbb.html']])],
  ['keystone-field-preview-shell:/PA-HuntScout/field/:aaaa',new Map([[map,'old map']])],
 ]);
 runInNewContext(script.replaceAll('__APP_RELEASE__','new'),{
  URL,AbortController,setTimeout,clearTimeout,Response,self:{registration:{scope},addEventListener:(name,fn)=>{handlers[name]=fn}},
  fetch:async()=>{throw Error('Offline')},
  caches:{keys:async()=>[...stores.keys()],match:async(key,{cacheName})=>{
   const response=stores.get(cacheName)?.get(String(key));
   return response?new Response(response):undefined;
  }},
 });
 function navigate(url=scope){
  let result;
  handlers.fetch({request:{url,method:'GET',mode:'navigate'},respondWith:promise=>{result=promise}});
  return result.then(response=>response.text());
 }
 assert.equal(await navigate(),'old field/map-aaaa.html');
 assert.equal(await navigate(scope+'field/map-aaaa.html?v=aaaa'),'old map');
 stores.set('keystone-field-preview-shell:/PA-HuntScout/field/:bbbb',new Map([[scope+'field/ready','bbbb']]));
 assert.equal(await navigate(),'new field/map-bbbb.html');
});
