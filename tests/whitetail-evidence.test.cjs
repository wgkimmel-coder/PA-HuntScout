const assert = require('node:assert/strict');
const {test} = require('node:test');
const knowledge = require('../research/whitetail-knowledge.json');
const {assembleEvidence,summarizeSyntheticVisits} = require('../research/whitetail-evidence.cjs');

test('knowledge records are unique, sourced, and explicitly gated for use',()=>{
  const all = knowledge.findings;
  assert.equal(new Set(all.map(row=>row.id)).size, all.length);
  assert.equal(new Set(all.map(row=>row.id[0])).size, 9);
  for (const row of all) {
    assert.equal(new URL(row.source.url).protocol,'https:');
    assert.ok(row.source.title && row.source.authors.length && row.population.description);
    assert.ok(row.limitations && row.validationRequirements && row.applicationUse);
    assert.equal(row.implementationStatus,'research-only');
  }
});

test('terrain measurements and potential behavior retain distinct provenance and unknowns',()=>{
  const result=assembleEvidence({
    terrainDetection:{status:'available',source:'Synthetic raster',observedAt:'2026-12-12'},
    habitatStructure:{status:'partial',source:'Synthetic canopy inventory',observedAt:'2024-05-01'},
  });
  assert.equal(result.channels.terrainDetection.category,'measurement');
  assert.equal(result.channels.potentialBedding.status,'unavailable');
  assert.equal(result.channels.potentialBedding.scope,'unvalidated');
  assert.equal(result.dataCompleteness.habitatStructure,'partial');
  assert.equal(result.channels.potentialBedding.source,null);
  assert.equal(Object.hasOwn(result,'deerProbability'),false);
  assert.throws(()=>assembleEvidence({wind:{status:'available',source:'Synthetic wind'}}),/source and source date/);
});

test('synthetic field feedback preserves uncertainty and observation effort',()=>{
  const visits=[
    {synthetic:true,id:'a',detections:[]},
    {synthetic:true,id:'b',effortMinutes:30,detections:[]},
    {synthetic:true,id:'c',effortMinutes:40,detections:[{type:'track',confidence:'low'}]},
  ];
  assert.deepEqual(summarizeSyntheticVisits(visits).map(row=>row.outcome),[
    'unknown','no-detection-with-recorded-effort','observations-recorded',
  ]);
  assert.throws(()=>summarizeSyntheticVisits([visits[0],visits[0]]),/synthetic visits/);
  assert.throws(()=>summarizeSyntheticVisits([{...visits[0],synthetic:false}]),/synthetic visits/);
});

test('Scout field checks distinguish bedding, feeding and movement observations',()=>{
  require('../whitetail-scouting.js');
  const {terrainFieldCheck}=globalThis.keystoneWhitetail;
  for(const type of ['bench','ridge']){
    assert.match(terrainFieldCheck(type),/screening cover and fresh beds separately/);
    assert.match(terrainFieldCheck(type),/repeated bedding use/);
  }
  assert.match(terrainFieldCheck('drainage'),/available now.*fresh feeding sign/);
  assert.match(terrainFieldCheck('drainage'),/Tracks alone may indicate travel/);
  assert.match(terrainFieldCheck('saddle'),/tracks on nearby alternatives.*Repeat visits/);
});
