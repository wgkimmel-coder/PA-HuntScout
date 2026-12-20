const {test}=require('node:test');
const assert=require('node:assert/strict');
const {direction,sample,shade}=require('../field-slope-aspect.js');

test('all eight compass classes represent downhill and use both pixel dimensions',()=>{
 for(let i=0;i<8;i++){
  const angle=i*Math.PI/4,east=Math.sin(angle),north=Math.cos(angle);
  assert.equal(direction(100,100+10*east,100-10*east,100-20*north,100+20*north,10,20),i);
 }
 assert.equal(direction(100,100,100,100,100,10,20),-1);
 assert.equal(direction(100,100.01,100,100,100,10,20),-1);
 assert.equal(direction(100,-9999,100,100,100,10,20),-1);
});

test('offline data is sampled at UTM cell centers with missing coverage kept empty',()=>{
 const tile={bbox:[0,0,20,20],spacing:10,n:2,samples:[10,20,30,40]};
 assert.equal(sample([tile],10,10),25);
 assert.ok(Number.isNaN(sample([tile],21,10)));
});

test('rendered pixels point north and suppress flat and invalid elevation',()=>{
 const geometry={bbox:[0,0,30,30],width:3,height:3};
 for(const [row,expected] of [
  [[100,100,100,110,110,110,120,120,120],[91,143,255,255]],
  [[100,100,100,100,100,100,100,100,100],[0,0,0,0]],
  [[100,-9999,100,110,110,110,120,120,120],[0,0,0,0]],
 ]){
  const pixels=new Uint8ClampedArray(36);
  shade(row,geometry,pixels);
  assert.deepEqual([...pixels.slice(16,20)],expected);
 }
});
