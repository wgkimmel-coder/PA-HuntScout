const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const {setTimeout:delay}=require('node:timers/promises');
const {performance}=require('node:perf_hooks');
const proj4=require('proj4');
const references=require('./terrain-benchmark-references.json');

const projection='+proj=utm +zone=18 +datum=NAD83 +units=m +no_defs';
const current=new URL('../huntscout-preview.html','file://'+__filename);
const radius=180;
async function publicFetch(url,options){
  for(let attempt=0;attempt<3;attempt++){
    try{
      const response=await fetch(url,{...options,signal:AbortSignal.timeout(15000)});
      if(response.ok)return response;
      await response.body?.cancel();
    }catch{}
    if(attempt<2)await delay(750*(attempt+1));
  }
  throw Error('USGS terrain export unavailable after retries');
}
function detector(source){
  const html=readFileSync(source,'utf8');
  const terrain=html.slice(html.indexOf('const terrainContextCells='),html.indexOf('function terrainReason('));
  return runInNewContext(terrain+';({detectFeatures,shortlist,loadElevation})',{fetch:publicFetch});
}
function coordinates(site,[x,y]){
  const [west,south,east,north]=site.extent3857;
  return proj4('EPSG:3857',projection,[west+(east-west)*(x+.5)/site.size,north-(north-south)*(y+.5)/site.size]);
}
function evaluate(engine,sample,reference){
  const start=performance.now();
  const raw=engine.detectFeatures(sample.grid,sample.spacing);
  const picks=engine.shortlist(raw,sample.n,sample.spacing,radius).slice(0,5);
  const duration=performance.now()-start;
  const center=(sample.n-1)/2;
  const distance=p=>Math.hypot(p.x-center,p.y-center)*sample.spacing;
  const nearest=points=>{
    const distances=points.filter(p=>p.type===reference.type).map(distance).filter(d=>d<=radius);
    return distances.length?Math.min(...distances):null;
  };
  const window=picks.map(p=>({type:p.type,distance:distance(p)}))
    .filter(p=>p.distance<=reference.toleranceMeters).sort((a,b)=>a.distance-b.distance);
  const matches=reference.type?window.filter(p=>p.type===reference.type):[];
  return {matched:matches.length>0,offset:matches[0]?.distance??null,
    unsupported:window.length-matches.length,duplicates:Math.max(0,matches.length-1),
    rawNearest:nearest(raw),shortlistNearest:nearest(picks),duration};
}
function summary(rows){
  const positives=rows.filter(row=>row.reference.type);
  const matches=positives.filter(row=>row.matched);
  const unsupported=rows.reduce((sum,row)=>sum+row.unsupported,0);
  const duplicates=rows.reduce((sum,row)=>sum+row.duplicates,0);
  const precision=matches.length+unsupported+duplicates>0?matches.length/(matches.length+unsupported+duplicates):null;
  const d=rows.map(row=>row.duration).sort((a,b)=>a-b);
  const offsets=matches.map(row=>row.offset);
  return {trueMatches:matches.length,misses:positives.length-matches.length,unsupported,duplicates,
    precision,recall:matches.length/positives.length,
    duplicateRate:matches.length+unsupported+duplicates>0?duplicates/(matches.length+unsupported+duplicates):null,
    meanOffsetM:offsets.length?offsets.reduce((sum,x)=>sum+x,0)/offsets.length:null,
    medianMs:d.length?d[Math.floor(d.length/2)]:null};
}
(async()=>{
  const {fromArrayBuffer}=await import('geotiff');
  const next=detector(current);
  const baseline=process.argv[2]?detector(process.argv[2]):null;
  const nextRows=[],baselineRows=[];
  for(const site of references){
    for(const reference of site.points){
      const [east,north]=coordinates(site,reference.pixel);
      const sample=await next.loadElevation({east,north,radius},async bytes=>{
        const image=await (await fromArrayBuffer(bytes)).getImage();
        return {width:image.getWidth(),height:image.getHeight(),values:await image.readRasters({samples:[0],interleave:true}),
          noData:image.getGDALNoData()};
      });
      const nextResult=evaluate(next,sample,reference);
      nextRows.push({...nextResult,reference});
      if(baseline)baselineRows.push({...evaluate(baseline,sample,reference),reference});
      console.log(site.landscape,reference.label,reference.type||'control',nextResult);
    }
  }
  if(baseline)console.log('Baseline benchmark',summary(baselineRows));
  console.log('Current benchmark',summary(nextRows));
})().catch(error=>{console.error(error.message);process.exitCode=1});
