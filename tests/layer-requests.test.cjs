const test=require('node:test');
const assert=require('node:assert/strict');
const {withDeadline}=require('../field-layer-requests.js');

test('layer deadline rejects cancelled, expired and stale operations', async()=>{
 const prior=new AbortController();
 prior.abort();
 await assert.rejects(withDeadline(()=>assert.fail('Cancelled requests must not start'),prior.signal,100),{name:'AbortError'});
 await assert.rejects(withDeadline(
  ()=>new Promise(resolve=>setTimeout(()=>resolve('late response'),30)),null,5),{name:'TimeoutError'});
 const active=new AbortController();
 const response=withDeadline(async()=>{
  active.abort();
  return 'stale response';
 },active.signal,100);
 await assert.rejects(response,{name:'AbortError'});
 assert.equal(await withDeadline(async()=>42,null,100),42);
});
