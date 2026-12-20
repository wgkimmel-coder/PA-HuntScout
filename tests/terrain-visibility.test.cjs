const {test}=require('node:test');
const assert=require('node:assert/strict');
const {sightline}=require('../field-terrain-visibility.js');

test('flat ground is visible in every compass direction',()=>{
 for(const [x,y] of [[100,0],[100,100],[0,100],[-100,100],[-100,0],[-100,-100],[0,-100],[100,-100]])
  assert.equal(sightline(()=>100,x,y,101.8288,[0,0],10),1);
});
test('a crest blocks a valley, and raising the eye can clear a low obstruction',()=>{
 const ridge=x=>x>=40&&x<=60?110:100;
 assert.equal(sightline(ridge,100,0,101.8288,[0,0],10),2);
 assert.equal(sightline(ridge,40,0,101.8288,[0,0],10),1);
 const berm=x=>x>=40&&x<=60?101.9:100;
 assert.equal(sightline(berm,100,0,101.8288,[0,0],10),2);
 assert.equal(sightline(berm,100,0,106.096,[0,0],10),1);
});
test('missing observation, target, and intervening data are not painted visible',()=>{
 const gap=x=>x>=40&&x<=60?null:100;
 assert.equal(sightline(gap,100,0,101.8288,[0,0],10),3);
 assert.equal(sightline(gap,50,0,101.8288,[0,0],10),3);
 assert.equal(sightline(gap,100,0,NaN,[0,0],10),3);
});
