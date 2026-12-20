const {test}=require('node:test');
const assert=require('node:assert/strict');
const {classify}=require('../field-timber-harvest.js');
const now=new Date('2026-12-20');
const completed={stage:3,stage_desc:'Accomplished'};
test('completed records use calendar completion years across every boundary',()=>{
 for(const [year,band] of [[2026,'recent'],[2023,'recent'],[2022,'young'],[2019,'young'],[2018,'mature'],[2011,'mature'],[2010,'old']])
  assert.deepEqual(classify({...completed,date_completed:Date.UTC(year,0,1)},now),{band,year});
 assert.deepEqual(classify({...completed,fy_completed:'2005',date_planned:Date.UTC(2004,0,1)},now),{band:'unknown',year:null});
 assert.equal(classify({...completed,date_completed:Date.UTC(2027,0,1)},now).band,'unknown');
});
test('only an explicit dated plan without completion evidence is planned',()=>{
 const plan={date_planned:Date.UTC(2027,0,1),nbr_units_planned:12};
 assert.equal(classify(plan,now).band,'planned');
 assert.equal(classify({...plan,fy_completed:'2024'},now),null);
 assert.equal(classify({...plan,nbr_units_accomplished:8},now),null);
 assert.equal(classify({date_planned:plan.date_planned},now),null);
});
