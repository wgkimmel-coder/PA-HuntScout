const {test}=require('node:test');
const assert=require('node:assert/strict');
const {sampleRoute,interpolate,summarize}=require('../field-elevation-profile.js');

test('route sampling retains bends, measures along the route, and includes both ends',()=>{
 const points=[[0,0],[50,0],[50,25]];
 const samples=sampleRoute(points,point=>point,(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]));
 assert.deepEqual(samples[3],{east:50,north:0,meters:50});
 assert.deepEqual(samples.at(-1),{east:50,north:25,meters:75});
 assert.ok(samples.slice(1).every((point,index)=>point.meters-samples[index].meters<=20));
});

test('elevation interpolation respects raster cell centers, orientation and missing cells',()=>{
 const raster={bbox:[0,0,20,20],spacing:10,grid:[[10,20],[30,40]]};
 assert.equal(interpolate(raster,{east:10,north:10}),25);
 assert.equal(interpolate(raster,{east:5,north:15}),10);
 assert.equal(interpolate(raster,{east:2,north:10}),null);
 raster.grid[0][1]=null;
 assert.equal(interpolate(raster,{east:10,north:10}),null);
});

test('gain ignores noise while retaining sustained climbs and descents',()=>{
 assert.deepEqual(summarize([100,101,99,101,100]),{start:100,end:100,high:101,low:99,ascent:0,descent:0,missing:0});
 const profile=summarize([100,105,110,110,105,100]);
 assert.equal(profile.ascent,10);
 assert.equal(profile.descent,10);
 const incomplete=summarize([null,100,null,110]);
 assert.equal(incomplete.start,null);
 assert.equal(incomplete.end,110);
 assert.equal(incomplete.missing,2);
});
