const assert=require('node:assert/strict');
const {coordinates,detector}=require('./terrain-benchmark.cjs');
const maps=require('./terrain-lab-references.json');
const references=require('./terrain-corridor-references.json');
require('../whitetail-scouting');

function summarize(route,reference,bbox,spacing,buffer){
  if(!route)return null;
  const near=globalThis.keystoneWhitetail.nearest;
  const offsets=route.points.map(([x,y])=>near([bbox[0]+(x+.5)*spacing,bbox[3]-(y+.5)*spacing],[[reference]]).distance);
  offsets.sort((a,b)=>a-b);
  return {
    pathMeters:Math.round(route.distance),
    vertexCount:offsets.length,
    verticesInsideBuffer:offsets.filter(value=>value<=buffer).length,
    medianOffsetM:offsets[Math.floor(offsets.length/2)],
    p90OffsetM:offsets[Math.floor(.9*(offsets.length-1))],
  };
}

async function run(){
  const {fromArrayBuffer}=await import('geotiff');
  const engine=detector(new URL('../huntscout-preview.html','file://'+__filename));
  const {terrainLink,terrainAlternatives}=globalThis.keystoneWhitetail;
  for(const {site,name,pixels,bufferMeters} of references){
    const map=maps.find(item=>item.id===site);
    assert.ok(map,'Missing reference map');
    const reference=pixels.map(pixel=>coordinates(map,pixel));
    const east=(Math.min(...reference.map(p=>p[0]))+Math.max(...reference.map(p=>p[0])))/2;
    const north=(Math.min(...reference.map(p=>p[1]))+Math.max(...reference.map(p=>p[1])))/2;
    const radius=Math.ceil(Math.max(...reference.map(([x,y])=>Math.hypot(x-east,y-north))))+100;
    const {grid,bbox,spacing}=await engine.loadElevation({east,north,radius},async bytes=>{
      const image=await (await fromArrayBuffer(bytes)).getImage();
      return {width:image.getWidth(),height:image.getHeight(),values:await image.readRasters({samples:[0],interleave:true}),
        noData:image.getGDALNoData()};
    });
    const cell=([e,n])=>[Math.round((e-bbox[0])/spacing-.5),Math.round((bbox[3]-n)/spacing-.5)];
    const start=cell(reference[0]),end=cell(reference.at(-1));
    const allowed=(x,y)=>Math.hypot(bbox[0]+(x+.5)*spacing-east,bbox[3]-(y+.5)*spacing-north)<=radius;
    const compare=route=>summarize(route,reference,bbox,spacing,bufferMeters);
    console.log(JSON.stringify({
      name,bufferMeters,
      lowerGrade:compare(terrainLink(grid,spacing,start,end,allowed)),
      sameElevation:compare(terrainLink(grid,spacing,start,end,allowed,true)),
      displayed:terrainAlternatives(grid,spacing,start,end,allowed).map(compare),
    },null,2));
  }
}
run().catch(error=>{console.error(error);process.exitCode=1});
