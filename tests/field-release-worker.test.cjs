const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {runInNewContext}=require('node:vm');

const script=readFileSync(join(__dirname,'../preview-offline-worker.js'),'utf8');
const scope='https://example.test/PA-HuntScout/field/';

function worker(version){
 const listeners=new Map();
 const offline=new Response('<html data-shell-version="'+version+'">');
 runInNewContext(script.replaceAll('__SHELL_VERSION__',version),{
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
