const test=require('node:test');
const assert=require('node:assert/strict');
const {band,request}=require('../field-slope.js');

test('slope classes use exact degree boundaries and exclude missing or invalid pixels',()=>{
 assert.deepEqual([0,9.999,10,19.999,20,29.999,30,39.999,40,90].map(value=>band(value)),[0,0,1,1,2,2,3,3,4,4]);
 assert.deepEqual([-9999,NaN,Infinity,-1,91].map(value=>band(value)),[-1,-1,-1,-1,-1]);
});

test('slope requests are bounded and use the numeric USGS raster function',()=>{
 const result=request([0,0,7680,3840],13);
 const query=new URL(result.url).searchParams;
 assert.equal(query.get('size'),'384,192');
 assert.equal(query.get('imageSR'),'3857');
 assert.equal(query.get('pixelType'),'F32');
 assert.equal(query.get('noData'),'-9999');
 assert.deepEqual(JSON.parse(query.get('renderingRule')),{rasterFunction:'Slope Degrees'});
});
