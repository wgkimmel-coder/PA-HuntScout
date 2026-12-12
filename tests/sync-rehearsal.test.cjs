const assert=require('node:assert/strict');
const {createServer}=require('node:http');
const {randomUUID}=require('node:crypto');
const {once}=require('node:events');
const {test}=require('node:test');

function validSnapshot(value){
  return value&&typeof value==='object'&&!Array.isArray(value)&&
    ['properties','points','logs'].every(key=>Array.isArray(value[key]));
}

function rehearsal(tokens){
  const records=new Map();
  return createServer(async(req,res)=>{
    function reply(status,record,etag){
      res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store',
        ...(etag?{ETag:etag}:{})});
      res.end(JSON.stringify(record));
    }
    const actor=tokens.get(req.headers.authorization);
    if(!actor)return reply(401,{error:'Synthetic token required'});
    const account=/^\/synthetic\/(a|b)$/.exec(req.url)?.[1];
    if(account!==actor)return reply(404,{error:'Test record unavailable'});
    const current=()=>records.get(account)||{revision:0,snapshot:null};
    const tag=record=>'"'+record.revision+'"';
    if(req.method==='GET')return reply(200,current(),tag(current()));
    if(req.method!=='PUT')return reply(405,{error:'Unsupported method'});
    if(!req.headers['if-match'])return reply(428,{error:'Revision precondition required'});
    try{
      const chunks=[];
      let bytes=0;
      for await(const chunk of req){
        bytes+=chunk.length;
        if(bytes>16384)return reply(413,{error:'Synthetic snapshot too large'});
        chunks.push(chunk);
      }
      const snapshot=JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if(!validSnapshot(snapshot))return reply(400,{error:'Invalid synthetic snapshot'});
      // Read the revision again after the full body arrives. This in-memory
      // compare-and-set has no asynchronous step between the check and write.
      const previous=current();
      if(req.headers['if-match']!==tag(previous))return reply(412,previous,tag(previous));
      const saved={revision:previous.revision+1,snapshot};
      records.set(account,saved);
      reply(200,saved,tag(saved));
    }catch{
      if(!res.destroyed)reply(400,{error:'Synthetic request failed'});
    }
  });
}

test('isolated sync checks owner, preconditions, simultaneous edits and rollback using fixtures',async t=>{
  const tokenA='Bearer '+randomUUID(),tokenB='Bearer '+randomUUID();
  const server=rehearsal(new Map([[tokenA,'a'],[tokenB,'b']]));
  server.listen(0,'127.0.0.1');
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  await once(server,'listening');
  const url='http://127.0.0.1:'+server.address().port+'/synthetic/';
  const get=(id,token)=>fetch(url+id,{headers:token?{Authorization:token}:{}});
  const put=(id,token,etag,body)=>fetch(url+id,{method:'PUT',headers:{Authorization:token,
    'Content-Type':'application/json',...(etag?{'If-Match':etag}:{})},body:typeof body==='string'?body:JSON.stringify(body)});
  const legacy={properties:['Synthetic location'],points:[{name:'Fixture',lat:'40.1',lon:'-77.1',external:'preserve'}],
    logs:[{localDate:'2026-12-12',unknown:{retain:true}}],other:'legacy fixture'};
  const archived=JSON.parse(JSON.stringify(legacy));
  assert.equal((await get('a')).status,401);
  assert.equal((await get('a',tokenB)).status,404);
  assert.equal((await put('b',tokenA,'"0"',legacy)).status,404);
  assert.equal((await put('a',tokenA,null,legacy)).status,428);
  const initial=await put('a',tokenA,'"0"',legacy);
  assert.equal(initial.headers.get('etag'),'"1"');
  assert.deepEqual((await initial.json()).snapshot,archived);
  const newA={...legacy,settings:{radius:'457.2'}};
  const newB={...legacy,logs:[...legacy.logs,{note:'second synthetic editor'}]};
  const concurrent=await Promise.all([put('a',tokenA,'"1"',newA),put('a',tokenA,'"1"',newB)]);
  assert.deepEqual(concurrent.map(response=>response.status).sort(),[200,412]);
  const saved=await concurrent.find(response=>response.status===200).json();
  assert.deepEqual(await concurrent.find(response=>response.status===412).json(),saved);
  const invalid=await put('a',tokenA,'"2"','{');
  assert.equal(invalid.status,400);
  await invalid.arrayBuffer();
  const afterFailure=await get('a',tokenA);
  assert.equal(afterFailure.headers.get('etag'),'"2"');
  assert.deepEqual(await afterFailure.json(),saved);
  const other=await get('b',tokenB);
  assert.deepEqual(await other.json(),{revision:0,snapshot:null});
  const rollback=await put('a',tokenA,'"2"',archived);
  assert.equal(rollback.headers.get('etag'),'"3"');
  assert.deepEqual((await rollback.json()).snapshot,legacy);
});
