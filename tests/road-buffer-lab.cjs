const proj4=require('proj4');
const {coordinates}=require('./terrain-benchmark.cjs');
const sites=[...require('./terrain-lab-references.json'),...require('./terrain-lab-expansion.json')];
const controls=require('./road-buffer-references.json');
require('../whitetail-scouting');
const projection='+proj=utm +zone=18 +datum=NAD83 +units=m +no_defs';
const {roadSources:roads}=globalThis.keystoneWhitetail;
async function distances(point){
 const [x,y]=point;
 const corners=[[-125,-125],[-125,125],[125,-125],[125,125]].map(([dx,dy])=>proj4(projection,'EPSG:4326',[x+dx,y+dy]));
 const lons=corners.map(p=>p[0]),lats=corners.map(p=>p[1]);
 const geometry=[Math.min(...lons),Math.min(...lats),Math.max(...lons),Math.max(...lats)].join(',');
 const params=new URLSearchParams({f:'geojson',where:'1=1',geometry,geometryType:'esriGeometryEnvelope',inSR:'4326',
   outSR:'4326',returnGeometry:'true',outFields:'OBJECTID',spatialRel:'esriSpatialRelIntersects'});
 const data=await Promise.allSettled(roads.map(async([root,id])=>{
  const response=await fetch(root+'/'+id+'/query?'+params,{signal:AbortSignal.timeout(10000)});
  const js=await response.json();
  if(!response.ok||js.type!=='FeatureCollection'||js.exceededTransferLimit||js.properties?.exceededTransferLimit)
   throw Error('unavailable');
  const projected=js.features.flatMap(({geometry:g})=>{
   if(g?.type==='LineString')return [[g.coordinates.map(p=>proj4('EPSG:4326',projection,p.slice(0,2)))]];
   if(g?.type==='MultiLineString')return [g.coordinates.map(a=>a.map(p=>proj4('EPSG:4326',projection,p.slice(0,2))))];
   return [];
  });
  return globalThis.keystoneWhitetail.nearest(point,projected)?.distance??Infinity;
 }));
 const available=data.flatMap((result,i)=>result.status==='fulfilled'&&Number.isFinite(result.value)
   ?[{source:roads[i][2],distance:result.value}]:[]);
 return {distance:Math.min(...available.map(result=>result.distance)),nearbySources:available,
  unavailable:data.flatMap((result,i)=>result.status==='rejected'?[roads[i][2]]:[])};
}
(async()=>{
 const references=[
  ...sites.filter(s=>s.split==='validation').flatMap(s=>s.points.filter(p=>p.scored!==false&&p.type).map(p=>({...p,site:s.id}))),
  ...controls,
 ];
 const rows=[];
 for(const reference of references){
  const site=sites.find(s=>s.id===reference.site);
  const result=await distances(coordinates(site,reference.pixel));
  rows.push({...result,label:reference.label,positive:Boolean(reference.type)});
  console.log(rows.at(-1));
 }
 for(const buffer of [25,50,100]) console.log({buffer,
  positiveExcluded:rows.filter(r=>r.positive&&r.distance<=buffer).length,
  negativeExcluded:rows.filter(r=>!r.positive&&r.distance<=buffer).length,
  positives:rows.filter(r=>r.positive).length,negatives:controls.length,
  incomplete:rows.filter(r=>r.unavailable.length).length,
  controlsWithoutCenterlines:rows.filter(r=>!r.positive&&!Number.isFinite(r.distance)).length});
})().catch(error=>{console.error(error);process.exitCode=1});
