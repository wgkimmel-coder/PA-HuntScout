const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {createContext,runInContext}=require('node:vm');

const script=readFileSync(join(__dirname,'../preview-offline-worker.js'),'utf8');
const scope='https://example.test/PA-HuntScout/field/';

const requests=readFileSync(join(__dirname,'../field-layer-requests.js'),'utf8');
function runWorker(code,globals){
 const context=createContext({...globals,AbortController,DOMException,clearTimeout,setTimeout});
 context.importScripts=url=>{
  assert.equal(new URL(url).pathname,'/PA-HuntScout/field/field-layer-requests.js');
  assert(url.includes('?v='));
  runInContext(requests,context);
 };
 runInContext(code,context);
}

function worker(version){
 const listeners=new Map();
 const offline=new Response('<html data-shell-version="'+version+'">');
 runWorker(script.replaceAll('__SHELL_VERSION__',version),{
  self:{registration:{scope},addEventListener:(name,callback)=>listeners.set(name,callback)},
  URL,Response,
  fetch:async()=>{throw Error('Offline')},
  caches:{open:async()=>({match:async key=>key===scope+'index.html'?offline:undefined})},
 });
 return path=>{
  let response;
  listeners.get('fetch')({
   request:{method:'GET',mode:'navigate',url:new URL(path,scope).href},
   respondWith:pending=>{response=pending},
  });
  return response;
 };
}

test('a field worker bypasses another release map entry',()=>{
 assert.equal(worker('older')('map-newer.html?embedded=1&v=newer&mode=Map'),undefined);
});

test('a field worker serves the matching map entry from its shell offline',async()=>{
 const response=await worker('newer')('map-newer.html?embedded=1&v=newer&mode=Map');
 assert.match(await response.text(),/data-shell-version="newer"/);
});

test('the existing field index and directory remain available offline',async()=>{
 for(const path of ['', 'index.html?embedded=1']){
  const response=await worker('newer')(path);
  assert.match(await response.text(),/data-shell-version="newer"/);
 }
});

test('a failed guide photo cannot prevent core installation or offline map loading',async()=>{
 const handlers=new Map(),entries=new Map(),network=[];
 let activated=false;
 const code=script.replaceAll('__SHELL_VERSION__','release').replace('/* GUIDE_PHOTOS */',"'field-guide-photos/blocked.jpg','guide-pdfs/test.pdf'");
 runWorker(code,{
  self:{registration:{scope},addEventListener:(name,callback)=>handlers.set(name,callback),
   skipWaiting:async()=>{activated=true}},
  URL,Response,Request,AbortSignal,Set,Array,setTimeout,
  fetch:async url=>{
   network.push(url);
   if(url.endsWith('blocked.jpg'))throw Error('Simulated outage');
   return new Response(url.endsWith('index.html')?'<html data-shell-version="release">':'PDF');
  },
  caches:{open:async()=>({
   addAll:async requests=>{
    for(const request of requests){
     assert(!request.url.includes('field-guide-photos'));
     entries.set(request.url,new Response('module'));
    }
   },
   put:async(key,value)=>entries.set(key,value),
   match:async key=>entries.get(key),
  })},
 });
 let outcome;
 const waitUntil=value=>{outcome=value};
 handlers.get('install')({waitUntil});
 await outcome;
 assert(activated);
 assert(network.every(url=>!url.endsWith('blocked.jpg')));
 handlers.get('message')({data:'cache-guide-media',waitUntil});
 await outcome;
 assert(entries.has(scope+'guide-pdfs/test.pdf'));
 assert(!entries.has(scope+'field-guide-photos/blocked.jpg'));

 handlers.get('fetch')({request:{method:'GET',mode:'navigate',url:scope+'map-release.html?v=release'},
  respondWith:waitUntil});
 assert.match(await (await outcome).text(),/data-shell-version="release"/);
 const before=network.length;
 handlers.get('fetch')({request:{method:'GET',mode:'cors',url:scope+'scouting-geometry.js'},respondWith:waitUntil});
 assert.equal(await (await outcome).text(),'module');
 assert.equal(network.length,before);
});
