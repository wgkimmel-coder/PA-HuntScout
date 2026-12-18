const {test}=require('node:test');
const assert=require('node:assert/strict');
const {reading,shownValue,trend}=require('../field-stream-conditions');
const now=Date.parse('2026-05-15T16:00:00Z');
function input(value,offset=0,more={}){
 return {parameter_code:'00060',unit_of_measure:'ft^3/s',statistic_id:'00011',time_series_id:'same',
  value,time:new Date(now+offset).toISOString(),...more};
}
test('stream readings preserve reported zero and reject missing, incompatible or sentinel values',()=>{
 assert.equal(reading(input('0'),now).value,0);
 for(const value of ['',null,undefined,'Ice','-999999','-9999'])
  assert.equal(reading(input(value),now),null);
 assert.equal(reading(input('70',0,{unit_of_measure:'m3/s'}),now),null);
 assert.equal(shownValue(reading(input('10',0,{parameter_code:'00010',unit_of_measure:'degC'}),now)),'50.0');
});
test('trend uses the same recent series and gives no result for stale readings or gaps',()=>{
 const old=(value,offset=-3600000,extra)=>({properties:input(value,offset,extra)});
 assert.deepEqual(trend(reading(input('120'),now),[old('100')],now),{direction:'Rising',minutes:60});
 assert.equal(trend(reading(input('85'),now),[old('100')],now).direction,'Falling');
 assert.equal(trend(reading(input('105'),now),[old('100')],now).direction,'Steady');
 assert.equal(trend(reading(input('85'),now),[old('100',-3600000,{time_series_id:'other'})],now),null);
 assert.equal(trend(reading(input('85'),now),[old('100',-600000)],now),null);
 assert.equal(trend(reading(input('85',-10800000),now),[old('100',-14400000)],now),null);
});
