const {test}=require('node:test');
const assert=require('node:assert/strict');
const {band,index,paddedBounds}=require('../field-remoteness.js');
test('all yard bands and incomplete coverage',()=>{
 const m=.9144;
 assert.deepEqual([0,250,251,500,501,750,751,1000,1001].map(yd=>band(yd*m,true)),[0,0,1,1,2,2,3,3,4]);
 assert.equal(band(100,false),0);
 assert.equal(band(300,false),-1);
 assert.equal(band(Infinity,false),-1);
});
test('closest point uses the centerline segment and an access point outside the viewport',()=>{
 const distance=index([[[0,0],[1000,0]],[[1100,550]]],935,[0,0,1000,800]);
 assert.equal(distance(500,200),200);
 assert.equal(distance(980,550),120);
 assert(Math.abs(distance(980,800)-Math.hypot(120,250))<1e-9);
 const [w,s,e,n]=paddedBounds([-76.39,40.62,-76.38,40.63]);
 assert(w< -76.402&&s<40.611&&e> -76.368&&n>40.639);
});
