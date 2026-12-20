const {test}=require('node:test');
const assert=require('node:assert/strict');
const {analyze}=require('../journal-patterns.js');
const deer={kind:'Deer sighting',site:'North',date:'2025-11-01T08:30',lat:'40.628',lon:'-76.388'};
test('recorded counts, dates, locations and explicit weather are separate samples',()=>{
 const logs=[{...deer,count:'3',notes:'Bucks: 1\nDoes: 2\nWind: NW\nWeather: Cloudy'},
  {...deer,date:'2025-11-02',count:'',notes:'A windy morning, maybe a buck'},
  {...deer,kind:'Tracks / rubs',count:22},
  {...deer,site:'South',lat:'',lon:'',date:'2025-12-03T19:00',sex:'buck',count:1}];
 const r=analyze(logs);
 assert.deepEqual([r.sightings,r.deer,r.counted,r.bucks,r.buckRows,r.does,r.doeRows],[3,4,2,2,2,2,1]);
 assert.deepEqual(r.periods,[0,1,0,1]);
 assert.equal(r.months[10],2);
 assert.equal(r.months[11],1);
 assert.deepEqual([...r.wind],[['NW',1]]);
 assert.deepEqual([...r.weather],[['cloudy',1]]);
 assert.equal([...r.markers.values()][0].count,2);
 assert.equal([...r.markers.values()].length,1);
 const filtered=analyze(logs,{from:'2025-11-02',to:'2025-11-02',site:'North'});
 assert.equal(filtered.sightings,1);
 assert.equal(filtered.counted,0);
 assert.deepEqual(filtered.periods,[0,0,0,0]);
});
test('invalid dates and coordinates and absent samples are never inferred',()=>{
 const r=analyze([{...deer,date:'2025-02-31',lat:null,lon:'0',count:false}]);
 assert.equal(r.sightings,1);
 assert.equal(r.months.reduce((a,b)=>a+b),0);
 assert.equal(r.markers.size,0);
 assert.equal(r.counted,0);
 assert.equal(r.buckRows,0);
});
