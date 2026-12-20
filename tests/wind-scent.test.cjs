const {test}=require('node:test');
const assert=require('node:assert/strict');
const {downwind,cone}=require('../field-wind-scent.js');

test('meteorological from direction reverses to downwind in all eight compass directions',()=>{
 assert.deepEqual([0,45,90,135,180,225,270,315,360].map(downwind),[180,225,270,315,0,45,90,135,180]);
 for(const invalid of [null,undefined,NaN,-1,361])assert.equal(downwind(invalid),null);
});

test('cone midpoint follows the reversed bearing at each selectable ground distance',()=>{
 const origin={lat:40.628,lng:-76.388},rad=Math.PI/180;
 for(const from of [0,45,90,135,180,225,270,315])for(const yards of [100,200,300,500]){
  const polygon=cone(origin,from,yards);
  assert.deepEqual(polygon[0],[origin.lat,origin.lng]);
  const [lat,lng]=polygon[7],delta=(lng-origin.lng)*rad,l1=origin.lat*rad,l2=lat*rad;
  const y=Math.sin(delta)*Math.cos(l2),x=Math.sin(l2)*Math.cos(l1)-Math.cos(l2)*Math.sin(l1)*Math.cos(delta);
  const direction=(Math.atan2(y,x)/rad+360)%360;
  assert(Math.abs(((direction-downwind(from)+540)%360)-180)<1e-7);
  const h=Math.sin((l2-l1)/2)**2+Math.cos(l1)*Math.cos(l2)*Math.sin(delta/2)**2;
  assert(Math.abs(2*6371000*Math.asin(Math.sqrt(h))/.9144-yards)<1e-6);
 }
 assert.deepEqual(cone(origin,null,200),[]);
});
