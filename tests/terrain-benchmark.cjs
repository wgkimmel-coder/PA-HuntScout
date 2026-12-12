const {readFileSync,writeFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const {setTimeout:delay}=require('node:timers/promises');
const {performance}=require('node:perf_hooks');
const proj4=require('proj4');
const {createHash}=require('node:crypto');
const references=require('./terrain-benchmark-references.json');

const projection='+proj=utm +zone=18 +datum=NAD83 +units=m +no_defs';
const current=new URL('../huntscout-preview.html','file://'+__filename);
const radius=180;
const diagnostic=process.env.KEYSTONE_TERRAIN_TRACE;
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
  let trace;
  if(diagnostic){
    const decisions=[],selection=[];
    const measured=engine.detectFeatures(sample.grid,sample.spacing,row=>{
      if(distance(row)<=reference.toleranceMeters)decisions.push(row);
    });
    const traced=engine.shortlist(measured,sample.n,sample.spacing,radius,'all',(row,decision,suppressedBy)=>{
      if(distance(row)<=reference.toleranceMeters)selection.push({x:row.x,y:row.y,type:row.type,decision,suppressedBy});
    }).slice(0,5);
    if(JSON.stringify(traced)!==JSON.stringify(picks))throw Error('Tracing changed the shortlist');
    const columns=[0,45,90,135].map(angle=>{
      const rad=angle*Math.PI/180;
      return {angle,series:Array.from({length:17},(_,i)=>{
        const step=i-8,x=center+Math.round(Math.cos(rad)*step),y=center+Math.round(Math.sin(rad)*step);
        return [Math.hypot(x-center,y-center)*sample.spacing*Math.sign(step),sample.grid[y]?.[x]??null];
      })};
    });
    trace={decisions,selection,columns,displayed:picks};
  }
  const nearest=points=>{
    const distances=points.filter(p=>p.type===reference.type).map(distance).filter(d=>d<=radius);
    return distances.length?Math.min(...distances):null;
  };
  const window=picks.map(p=>({type:p.type,distance:distance(p)}))
    .filter(p=>p.distance<=reference.toleranceMeters).sort((a,b)=>a.distance-b.distance);
  const matches=reference.type?window.filter(p=>p.type===reference.type):[];
  return {matched:matches.length>0,offset:matches[0]?.distance??null,
    unsupported:window.length-matches.length,duplicates:Math.max(0,matches.length-1),
    rawNearest:nearest(raw),shortlistNearest:nearest(picks),duration,trace};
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
    precision,recall:positives.length?matches.length/positives.length:null,
    f1:positives.length+matches.length+unsupported+duplicates?2*matches.length/(positives.length+matches.length+unsupported+duplicates):null,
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
      let raster;
      const sample=await next.loadElevation({east,north,radius},async bytes=>{
        const image=await (await fromArrayBuffer(bytes)).getImage();
        if(diagnostic)raster={bytes:bytes.byteLength,sha256:createHash('sha256').update(Buffer.from(bytes)).digest('hex'),
          origin:image.getOrigin(),resolution:image.getResolution(),bounds:image.getBoundingBox(),geoKeys:image.getGeoKeys()};
        return {width:image.getWidth(),height:image.getHeight(),values:await image.readRasters({samples:[0],interleave:true}),
          noData:image.getGDALNoData()};
      });
      if(raster&&(raster.geoKeys.ProjectedCSTypeGeoKey!==26918||
        raster.geoKeys.GTRasterTypeGeoKey!==1||
        raster.bounds.some((edge,i)=>Math.abs(edge-sample.bbox[i])>.01)))
        throw Error('Unexpected USGS alignment for '+reference.label);
      const nextResult=evaluate(next,sample,reference);
      nextRows.push({...nextResult,reference,landscape:site.landscape,center:[east,north],sample:{n:sample.n,bbox:sample.bbox,spacing:sample.spacing,url:sample.url,raster}});
      if(baseline)baselineRows.push({...evaluate(baseline,sample,reference),reference,landscape:site.landscape});
      const {trace,...result}=nextResult;
      console.log(site.landscape,reference.label,reference.type||'control',result);
    }
  }
  if(baseline)console.log('Baseline benchmark',summary(baselineRows));
  console.log('Current benchmark',summary(nextRows));
  if(diagnostic)writeFileSync(diagnostic,JSON.stringify({current:nextRows,baseline:baselineRows},null,2)+'\n');
})().catch(error=>{console.error(error.message);process.exitCode=1});
