const {readFileSync,writeFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const {setTimeout:delay}=require('node:timers/promises');
const {performance}=require('node:perf_hooks');
const proj4=require('proj4');
const {createHash}=require('node:crypto');
const pilot=require('./terrain-benchmark-references.json');
const lab=require('./terrain-lab-references.json');
const extension=require('./terrain-lab-expansion.json');

const projection='+proj=utm +zone=18 +datum=NAD83 +units=m +no_defs';
const current=new URL('../huntscout-preview.html','file://'+__filename);
const radius=180;
const diagnostic=process.env.KEYSTONE_TERRAIN_TRACE;
const audit=process.env.KEYSTONE_TERRAIN_AUDIT;
const geomorphon=process.env.KEYSTONE_GEOMORPHON_BIN;
const {auditWindow,writeAudit}=require('./terrain-audit.cjs');
const split=process.env.KEYSTONE_TERRAIN_SPLIT||'pilot';
const spacing=Number(process.env.KEYSTONE_TERRAIN_SPACING||10);
const selected=process.env.KEYSTONE_TERRAIN_SITE;
const selectedReference=process.env.KEYSTONE_TERRAIN_REFERENCE;
const model=process.env.KEYSTONE_TERRAIN_MODEL;
const context=Number(process.env.KEYSTONE_TERRAIN_CONTEXT||40);
const rank=process.env.KEYSTONE_TERRAIN_RANK;
const corpus=process.env.KEYSTONE_TERRAIN_CORPUS||'original';

function resolvedSites(){
  if(!['original','extended'].includes(corpus))throw Error('Unknown terrain corpus '+corpus);
  const partitions=['development','validation','test','reserve'];
  const sources=corpus==='extended'?[...lab,...extension]:lab;
  for(const [i,a] of sources.entries()){
    if(!partitions.includes(a.split))throw Error('Invalid site partition '+a.id);
    for(const b of sources.slice(i+1)){
      if(a.split===b.split)continue;
      const [w,s,e,n]=a.extent3857,[w2,s2,e2,n2]=b.extent3857;
      if(Math.hypot(Math.max(0,w-e2,w2-e),Math.max(0,s-n2,s2-n))<1200)
        throw Error('Insufficient separation between site partitions '+a.id+' and '+b.id);
    }
  }
  if(split==='pilot')return pilot;
  if(split==='bench-funnel'){
    const features=require('./terrain-bench-funnel-references.json');
    return [...lab,...extension].filter(site=>(!selected||site.id===selected)&&
      features.some(reference=>reference.site===site.id))
      .map(site=>({...site,points:features.filter(reference=>reference.site===site.id)}));
  }
  if(!['all',...partitions].includes(split))throw Error('Unknown terrain partition '+split);
  const subset=sources.filter(site=>(split==='all'?site.split!=='reserve':site.split===split)&&(!selected||site.id===selected));
  if(!subset.length)throw Error('No matching terrain sites');
  return subset;
}
async function publicFetch(url,options){
  for(let attempt=0;attempt<3;attempt++){
    try{
      const response=await fetch(url,{...options,signal:AbortSignal.timeout(15000)});
      if(response.ok)return response;
      await response.body?.cancel();
    }catch{}
    if(attempt<2)await delay(750*(attempt+1));
  }
  throw Error('USGS terrain export unavailable after retries: '+new URL(url).searchParams.get('bbox'));
}
function detector(source){
  const html=readFileSync(source,'utf8');
  const terrain=html.slice(html.indexOf('const terrainContextCells='),html.indexOf('function terrainReason('));
  return runInNewContext(terrain+';({detectFeatures,shortlist,loadElevation,elevationRequest,validateElevation})',{fetch:publicFetch});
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
  if(diagnostic||audit){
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
        const step=(i-8)*10/sample.spacing,x=center+Math.round(Math.cos(rad)*step),y=center+Math.round(Math.sin(rad)*step);
        return [Math.hypot(x-center,y-center)*sample.spacing*Math.sign(step),sample.grid[y]?.[x]??null];
      })};
    });
    trace={decisions,selection,columns,displayed:picks,raw};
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
    rawNearest:nearest(raw),shortlistNearest:nearest(picks),candidateCount:raw.length,displayedCount:picks.length,
    unscoredPicks:picks.length-window.length,duration,trace};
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
    unscoredPicks:rows.reduce((sum,row)=>sum+row.unscoredPicks,0),
    rawMatches:positives.filter(row=>row.rawNearest!==null&&row.rawNearest<=row.reference.toleranceMeters).length,
    precision,recall:positives.length?matches.length/positives.length:null,
    f1:positives.length+matches.length+unsupported+duplicates?2*matches.length/(positives.length+matches.length+unsupported+duplicates):null,
    duplicateRate:matches.length+unsupported+duplicates>0?duplicates/(matches.length+unsupported+duplicates):null,
    meanOffsetM:offsets.length?offsets.reduce((sum,x)=>sum+x,0)/offsets.length:null,
    medianMs:d.length?d[Math.floor(d.length/2)]:null};
}
async function acquire(engine,east,north,decode){
  if(spacing===10&&context===40)return engine.loadElevation({east,north,radius},decode);
  if(![40,80,90].includes(context))throw Error('Comparison context must be 40, 80 or 90 meters');
  if(![1,3,10].includes(spacing))throw Error('Comparison spacing must be 1, 3 or 10 meters');
  const request=engine.elevationRequest({east,north,radius});
  const n=2*(Math.ceil(radius/spacing)+Math.ceil(context/spacing))+1,half=n*spacing/2;
  const bbox=[east-half,north-half,east+half,north+half],url=new URL(request.url);
  url.searchParams.set('bbox',bbox.join(','));
  url.searchParams.set('size',n+','+n);
  const res=await publicFetch(url);
  const raster=await decode(await res.arrayBuffer());
  if(raster.width!==n||raster.height!==n)throw Error('Unexpected comparison dimensions');
  return {n,bbox,spacing,url:url.href,grid:engine.validateElevation(raster.values,n,raster.noData)};
}
function grouped(rows,key){
  const groups=new Map();
  for(const row of rows){
    const tag=key(row);
    if(!groups.has(tag))groups.set(tag,[]);
    groups.get(tag).push(row);
  }
  return Object.fromEntries([...groups].map(([tag,results])=>[tag,summary(results)]));
}
if(require.main===module)(async()=>{
  const {fromArrayBuffer}=await import('geotiff');
  const next=detector(process.env.KEYSTONE_TERRAIN_CANDIDATE||current);
  if(model||rank){
    if(diagnostic)throw Error('Use the ordinary detector and ranker for candidate-level traces');
    const {addBroadCrests,addValleyAxes,addSaddles,addCurvatureCols,balancedShortlist}=require('./terrain-lab-model.cjs');
    const original=next.detectFeatures;
    if(model==='broad-crest'&&context>=80)
      next.detectFeatures=(grid,resolution)=>addBroadCrests(grid,resolution,original(grid,resolution));
    else if(model==='valley-axis'&&context>=90)
      next.detectFeatures=(grid,resolution)=>addValleyAxes(grid,resolution,original(grid,resolution));
    else if(model==='saddle-shape'&&context>=80)
      next.detectFeatures=(grid,resolution)=>addSaddles(grid,resolution,original(grid,resolution));
    else if(model==='curvature-col'&&context>=80)
      next.detectFeatures=(grid,resolution)=>addCurvatureCols(grid,resolution,original(grid,resolution));
    else if(model==='connected-col'&&context>=80){
      const {addConnectedCols}=require('./terrain-connected-col.cjs');
      next.detectFeatures=(grid,resolution)=>addConnectedCols(grid,resolution,original(grid,resolution));
    }
    else if(model==='flow-axis'&&context>=80){
      const {addFlowAxes}=require('./terrain-flow.cjs');
      next.detectFeatures=(grid,resolution)=>addFlowAxes(grid,resolution,original(grid,resolution));
    }
    else if(model==='prominence-tree'){
      const {addProminenceFeatures}=require('./terrain-prominence.cjs');
      next.detectFeatures=(grid,resolution)=>addProminenceFeatures(grid,resolution,original(grid,resolution));
    }
    else if(model)throw Error('Unknown model or insufficient terrain context');
    if(rank==='balanced')next.shortlist=balancedShortlist;
    else if(rank)throw Error('Unknown experimental ranking '+rank);
  }
  const baseline=process.argv[2]?detector(process.argv[2]):null;
  const nextRows=[],baselineRows=[],audits=[];
  const sites=resolvedSites();
  for(const site of sites){
    for(const reference of site.points){
      if(reference.scored===false||(selectedReference&&reference.label!==selectedReference))continue;
      const [east,north]=coordinates(site,reference.pixel);
      let raster;
      const sample=await acquire(next,east,north,async bytes=>{
        const image=await (await fromArrayBuffer(bytes)).getImage();
        raster={bytes:bytes.byteLength,sha256:createHash('sha256').update(Buffer.from(bytes)).digest('hex'),
          origin:image.getOrigin(),resolution:image.getResolution(),bounds:image.getBoundingBox(),geoKeys:image.getGeoKeys()};
        return {width:image.getWidth(),height:image.getHeight(),values:await image.readRasters({samples:[0],interleave:true}),
          noData:image.getGDALNoData()};
      });
      if(raster&&(raster.geoKeys.ProjectedCSTypeGeoKey!==26918||
        raster.geoKeys.GTRasterTypeGeoKey!==1||
        raster.bounds.some((edge,i)=>Math.abs(edge-sample.bbox[i])>.01)||
        Math.abs(raster.resolution[0]-sample.spacing)>.001||Math.abs(raster.resolution[1]+sample.spacing)>.001))
        throw Error('Unexpected USGS alignment for '+reference.label);
      const nextResult=evaluate(next,sample,reference);
      if(geomorphon){
        let hydro;
        if(process.env.KEYSTONE_TERRAIN_HYBRID){
          const {flowlines,sources}=require('./hydrography-audit.cjs');
          try{
            hydro=await flowlines([east,north],sources[1],radius+30);
          }catch(error){
            throw Error('USGS 3DHP unavailable for '+reference.label+': '+error.message,{cause:error});
          }
        }
        nextResult.geomorphons=require('./terrain-geomorphon-audit.cjs').auditGeomorphons(geomorphon,sample,reference,hydro);
      }
      if(audit)audits.push(auditWindow({site,reference,sample,result:nextResult,raster,radius}));
      nextRows.push({...nextResult,reference,site:site.id,split:site.split,landscape:site.landscape,center:[east,north],sample:{n:sample.n,bbox:sample.bbox,spacing:sample.spacing,url:sample.url,raster}});
      if(baseline)baselineRows.push({...evaluate(baseline,sample,reference),reference,site:site.id,split:site.split,landscape:site.landscape});
      const {trace,...result}=nextResult;
      console.log(site.landscape,reference.label,reference.type||'control',result);
    }
  }
  if(!nextRows.length)throw Error('No matching scored terrain references');
  const summarize=rows=>({overall:summary(rows),byLandscape:grouped(rows,row=>row.landscape),
    byCategory:grouped(rows,row=>row.reference.category||row.reference.type||'control')});
  if(baseline)console.log('Baseline benchmark',summary(baselineRows));
  console.log('Current benchmark',summary(nextRows));
  if(split!=='pilot'){
    if(baseline)console.log('Baseline groups',JSON.stringify(summarize(baselineRows)));
    console.log('Current groups',JSON.stringify(summarize(nextRows)));
  }
  if(audit)writeAudit(audit,audits);
  const output=diagnostic||process.env.KEYSTONE_TERRAIN_RESULTS;
  if(output)writeFileSync(output,JSON.stringify({split,corpus,model:model||'current',rank:rank||'current',spacing,context,
    current:nextRows,baseline:baselineRows,currentSummary:summarize(nextRows),baselineSummary:summarize(baselineRows)},null,2)+'\n');
})().catch(error=>{console.error(error.message);process.exitCode=1});

module.exports={coordinates,detector};
