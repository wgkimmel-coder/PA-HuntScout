const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {test}=require('node:test');
const {runInNewContext}=require('node:vm');

const html=readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const code=html.slice(html.indexOf('const ownerKey='),html.indexOf('function action(id,fn)'));
const sosScript=readFileSync(require('node:path').join(__dirname,'../field-sos.js'),'utf8');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function device(cloud=new Map()){
 const ui=new Map(),events=new Map(),store=new Map(),downloads=[];
 const initial={properties:['Home'],points:[{name:'Oak',lat:40,lon:-76,waypointObservationId:'fixture-link'}],logs:[{note:'Old journal'},{kind:'Mast',mastAbundance:'Low',mastSpecies:'White oak',date:'2026-10-01',waypointObservationId:'fixture-link'}]};
 const context={
  data:structuredClone(initial),storage:true,navigator:{onLine:true},document:{visibilityState:'visible'},
  $:id=>{if(!ui.has(id))ui.set(id,{parentElement:{},replaceChildren(){}});return ui.get(id)},
  window:{addEventListener:(event,fn)=>events.set(event,fn)},
  setInterval(){},clearTimeout(){},setTimeout:fn=>{context.pending=fn},confirm:()=>true,
  status(){},render(){},syncStatus:text=>{context.message=text},
  localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},
  persist:()=>store.set('pahuntscout1',JSON.stringify(context.data)),
  download:(name,payload)=>downloads.push({name,payload}),
  client:{auth:{onAuthStateChange:fn=>{context.auth=fn}},from(table){
   let patch,operation='read',uid,revision;
   return {select(){return this},eq(k,v){if(k==='user_id')uid=v;else revision=v;return this},
    maybeSingle:async()=>({data:cloud.get(uid)||null}),update(value){patch=value;operation='update';return this},
    insert(value){patch=value;uid=value.user_id;operation='insert';return this},
    then(resolve){
     if(table==='backup_snapshots')return resolve({error:null});
     const current=cloud.get(uid);
     if(operation==='update'&&current?.revision!==revision)return resolve({data:[]});
     if(operation==='insert'&&current)return resolve({error:Error('Conflict')});
     const row={revision:patch.revision||1,payload:structuredClone(patch.payload),sos_payload:structuredClone(patch.sos_payload)};
     cloud.set(uid,row);resolve({data:[{revision:row.revision}]});
    }};
  }},
 };
 runInNewContext(sosScript+';window.keystoneSOS=keystoneSOS;let user=null,busy=false,timer=null;\n'+code,context);
 return {context,cloud,events,store,initial,downloads,signIn:id=>context.auth('SIGNED_IN',{user:{id}})};
}
test('legacy records require one link and survive automatic offline and reconnect sync',async()=>{
 const d=device(),c=d.context;
 d.store.set('pahuntscout1',JSON.stringify(d.initial));
 d.signIn('A');await flush();
 assert.equal(d.cloud.size,0);
 c.$('syncEnable').onclick();await flush();
 assert.deepEqual(d.cloud.get('A').payload,d.initial);
 c.navigator.onLine=false;
 c.data.logs.push({note:'Offline edit'});
 c.persist();await c.pending();
 assert.equal(JSON.parse(d.store.get('pahuntscout1')).logs.length,3);
 assert.equal(d.cloud.get('A').payload.logs.length,2);
 c.navigator.onLine=true;
 await d.events.get('online')();
 assert.equal(d.cloud.get('A').payload.logs.length,3);
 d.signIn('B');
 c.$('syncEnable').onclick();await flush();
 assert.equal(d.cloud.has('B'),false);
 assert.match(c.message,/different account/);
});
test('a newer cloud revision and local edits produce a conflict with both copies intact',async()=>{
 const d=device(),c=d.context;
 d.signIn('A');c.$('syncEnable').onclick();await flush();
 const remote={...d.initial,logs:[...d.initial.logs,{note:'Newer remote edit'}]};
 d.cloud.set('A',{revision:2,payload:remote});
 c.data.logs.push({note:'Local edit'});c.persist();await c.pending();
 assert.match(c.message,/Records conflict/);
 assert.deepEqual(d.cloud.get('A'),{revision:2,payload:remote});
 assert.equal(JSON.parse(d.store.get('pahuntscout1')).logs.at(-1).note,'Local edit');
 c.$('syncCloud').onclick();await flush();
 assert.equal(JSON.parse(d.downloads.at(-1).payload).logs.at(-1).note,'Local edit');
 assert.deepEqual(JSON.parse(d.store.get('pahuntscout1')),remote);
});

test('linked devices adopt deletions from newer revisions without resurrecting old records',async()=>{
 const first=device(),second=device(first.cloud);
 first.signIn('A');first.context.$('syncEnable').onclick();await flush();
 second.context.data={properties:[],points:[],logs:[]};
 second.signIn('A');second.context.$('syncEnable').onclick();await flush();
 assert.deepEqual(JSON.parse(second.store.get('pahuntscout1')),first.initial);
 first.context.data.points=[];
 first.context.persist();await first.context.pending();
 await second.events.get('focus')();
 assert.equal(second.context.data.points.length,0);
 assert.equal(first.cloud.get('A').payload.points.length,0);
});
