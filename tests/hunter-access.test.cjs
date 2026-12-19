const {test}=require('node:test');
const assert=require('node:assert/strict');
const {groupAgreements}=require('../field-hunter-access');
const category={label:'Big or small game'};
const other={label:'Waterfowl'};
function shape(tier,unit=1002115,west=-76.4){
 return {
  type:'Feature',
  geometry:{type:'Polygon',coordinates:[[[west,40.62],[-76.38,40.62],[-76.38,40.64],[west,40.62]]]},
  properties:{GISUnitID:unit,TierType:tier},
 };
}
test('groups only identical property geometry and preserves activity-specific access tiers',()=>{
 const results=groupAgreements([
  [category,[shape('Tier 1'),shape('Tier 1'),shape('unknown'),shape('Tier 3',null)]],
  [other,[shape('Tier 2'),shape('Tier 3',1002115,-76.41)]],
 ]);
 assert.equal(results.length,2);
 assert.deepEqual(results[0].activities.map(({tier})=>tier),['Tier 1','Tier 2']);
 assert.deepEqual(results[1].activities.map(({tier})=>tier),['Tier 3']);
});
