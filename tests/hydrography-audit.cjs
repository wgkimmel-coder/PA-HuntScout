// Compare map annotations with two official USGS vector layers. Map annotations
// and USGS vectors can share lineage, so this measures agreement and coverage.
const {readFileSync}=require('node:fs');
const proj4=require('proj4');
require('../whitetail-scouting');
const {nearest}=globalThis.keystoneWhitetail;
const projection='+proj=utm +zone=18 +datum=NAD83 +units=m +no_defs';
const sources=[
  ['Legacy NHD','nhd/MapServer/6','gnis_name'],
  ['3DHP','3DHP_all/MapServer/50','gnisidlabel'],
];

async function flowlines(center,[label,path,nameField],padding=180){
  const [east,north]=center;
  const corners=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([dx,dy])=>
    proj4(projection,'EPSG:4326',[east+padding*dx,north+padding*dy]));
  const lon=corners.map(point=>point[0]),lat=corners.map(point=>point[1]);
  const geometry=[Math.min(...lon),Math.min(...lat),Math.max(...lon),Math.max(...lat)].join(',');
  const query=new URLSearchParams({f:'geojson',geometry,geometryType:'esriGeometryEnvelope',
    inSR:'4326',outSR:'4326',where:'1=1',returnGeometry:'true',outFields:nameField,
    spatialRel:'esriSpatialRelIntersects'});
  const response=await fetch('https://hydro.nationalmap.gov/arcgis/rest/services/'+path+'/query?'+query,
    {signal:AbortSignal.timeout(15000)});
  const data=await response.json();
  if(!response.ok||data.type!=='FeatureCollection'||!Array.isArray(data.features)||
     data.exceededTransferLimit||data.properties?.exceededTransferLimit)throw Error('Provider returned invalid or incomplete flowlines');
  const projected=data.features.map(({geometry:g})=>{
    if(!['LineString','MultiLineString'].includes(g?.type))throw Error('Unexpected flowline geometry');
    const lines=g.type==='LineString'?[g.coordinates]:g.coordinates;
    return lines.map(line=>line.map(point=>proj4('EPSG:4326',projection,point.slice(0,2))));
  });
  const match=nearest(center,projected);
  return {source:label,projected,segments:data.features.length,nearestM:match?.distance??null,
    names:[...new Set(data.features.map(f=>f.properties?.[nameField]).filter(Boolean))]};
}

async function main(paths){
  const records=paths.flatMap(path=>JSON.parse(readFileSync(path,'utf8')).current)
    .filter(row=>row.reference.category==='mapped-channel');
  if(!records.length)throw Error('Provide benchmark result files with mapped-channel references');
  const results=[];
  for(const row of records){
    const probes=await Promise.all(sources.map(async source=>{
      try{const {projected,...result}=await flowlines(row.center,source);return result}catch(error){return {source:source[0],unavailable:error.message}}
    }));
    results.push({reference:row.reference.label,tolerance:row.reference.toleranceMeters,probes});
  }
  console.log(JSON.stringify(results,null,2));
  for(const [source] of sources){
    const probes=results.map(row=>({...row.probes.find(p=>p.source===source),tolerance:row.tolerance}));
    console.error(source,{
      references:probes.length,unavailable:probes.filter(p=>p.unavailable).length,
      empty:probes.filter(p=>p.segments===0).length,
      withinTolerance:probes.filter(p=>Number.isFinite(p.nearestM)&&p.nearestM<=p.tolerance).length,
    });
  }
}
if(require.main===module)main(process.argv.slice(2)).catch(error=>{console.error(error.message);process.exitCode=1});
module.exports={flowlines,sources};
