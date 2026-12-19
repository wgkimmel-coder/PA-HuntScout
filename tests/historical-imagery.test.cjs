const {test}=require('node:test');
const assert=require('node:assert/strict');
const {coverage,requestUrl}=require('../field-historical-imagery.js');

test('transparent pixels distinguish missing imagery from valid black pixels',()=>{
 assert.equal(coverage(new Uint8ClampedArray([0,0,0,255])),'full');
 assert.equal(coverage(new Uint8ClampedArray([255,255,255,0])),'none');
 assert.equal(coverage(new Uint8ClampedArray([0,0,0,255,0,0,0,0])),'partial');
});

test('export preserves projected extent and caps rendered image size',()=>{
 const bounds={getSouthWest:()=>({x:100,y:200}),getNorthEast:()=>({x:2100,y:1200})};
 const map={options:{crs:{project:point=>point,scale:()=>256*2**19}},getZoom:()=>19};
 const url=new URL(requestUrl('2004',bounds,map));
 assert.match(url.pathname,/NAIP2004_WEB\/MapServer\/export$/);
 assert.equal(url.searchParams.get('bbox'),'100,200,2100,1200');
 assert.equal(url.searchParams.get('size'),'800,400');
 assert.equal(url.searchParams.get('bboxSR'),'3857');
 assert.equal(url.searchParams.get('adjustAspectRatio'),'false');
});
