const {test}=require('node:test');
const assert=require('node:assert/strict');
const {classify,normalizeState}=require('../field-timber-harvest.js');
const now=new Date('2026-12-20');
const completed={stage:3,stage_desc:'Accomplished'};
test('completed records use full elapsed years at every age boundary',()=>{
 for(const [age,band] of [[0,'recent'],[2,'recent'],[3,'young'],[5,'young'],[6,'developing'],
  [10,'developing'],[11,'mature'],[20,'mature'],[21,'old']]){
  const year=2026-age;
  assert.deepEqual(classify({...completed,date_completed:Date.UTC(year,11,20)},now),{band,year,age});
 }
 const record={...completed,date_completed:Date.UTC(2023,11,21)};
 assert.equal(classify(record,now).band,'recent');
 assert.equal(classify(record,new Date('2026-12-21')).band,'young');
 assert.deepEqual(classify({...completed,fy_completed:'2005',date_planned:Date.UTC(2004,0,1)},now),
  {band:'unknown',year:null,age:null});
 assert.equal(classify({...completed,date_completed:Date.UTC(2027,0,1)},now).band,'unknown');
});
test('only an explicit dated plan without completion evidence is planned',()=>{
 const plan={date_planned:Date.UTC(2027,0,1),nbr_units_planned:12};
 assert.equal(classify(plan,now).band,'planned');
 assert.equal(classify({...plan,fy_completed:'2024'},now),null);
 assert.equal(classify({...plan,nbr_units_accomplished:8},now),null);
 assert.equal(classify({date_planned:plan.date_planned},now),null);
});
test('Pennsylvania sources distinguish reported years, verified dates and proposed work',()=>{
 const dcnr=normalizeState('DCNR',{YearHarvested:'2007',Treatment:'Removal',TreatmentDetails:'Overstory Removal'});
 assert.equal(dcnr.activity_name,'Overstory Removal');
 assert.deepEqual(classify(dcnr,now),{band:'mature',year:2007,age:19,yearOnly:true});
 assert.equal(classify(normalizeState('DCNR',{YearHarvested:'Unknown'}),now).band,'unknown');
 assert.equal(classify(normalizeState('PGC',{TREAT_DATE:Date.UTC(2020,0,1)}),now).status,'Completion status unverified');
 const pgc=normalizeState('PGC',{TREATMENT:6,COMPLETION_DATE:Date.UTC(2018,4,2)});
 assert.equal(pgc.activity_name,'Clearcut');
 assert.equal(classify(pgc,now).age,8);
 assert.equal(classify({...pgc,status:'proposed'},now).band,'planned');
});
