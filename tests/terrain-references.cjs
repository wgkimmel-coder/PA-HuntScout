const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const proj4=require('proj4');
const {setTimeout:delay}=require('node:timers/promises');

const references=[
  [1187869,'Smith Gap','Gap'],
  [1191563,'Wind Gap','Gap'],
  [1173129,'Delaware Water Gap','Gap'],
  [588057,'Warrior Ridge','Ridge'],
  [1168250,'Amberson Ridge','Ridge'],
  [1168037,'Aces Ridge','Ridge'],
];
const types=['saddle','bench','ridge','drainage'];
const radius=457.2;

async function publicFetch(url,options){
  let error;
  for(let attempt=0;attempt<3;attempt++){
    try{
      const response=await fetch(url,{...options,signal:AbortSignal.timeout(20000)});
      if(response.ok||response.status<500&&response.status!==429)return response;
      error=Error('HTTP '+response.status);
      await response.body?.cancel();
    }catch(cause){error=cause}
    if(attempt<2)await delay(750*(attempt+1));
  }
  throw new Error('Public service unavailable', {cause:error});
}

async function run(){
  const html=readFileSync(new URL('../huntscout-preview.html','file://'+__filename),'utf8');
  const terrain=html.slice(html.indexOf('const terrainContextCells='),html.indexOf('function terrainReason('));
  const {detectFeatures,loadElevation}=runInNewContext(terrain+';({detectFeatures,loadElevation})',{fetch:publicFetch});
  const {fromArrayBuffer}=await import('geotiff');
  const options=new URLSearchParams({
    where:"state_alpha = 'PA' AND gaz_id IN ("+references.map(([id])=>id).join(',')+")",
    outFields:'gaz_id,gaz_name,gaz_featureclass',outSR:4326,f:'geojson',
  });
  const response=await publicFetch('https://carto.nationalmap.gov/arcgis/rest/services/geonames/MapServer/5/query?'+options);
  assert.ok(response.ok,'GNIS HTTP '+response.status);
  const gazetteer=await response.json();
  assert.equal(gazetteer.type,'FeatureCollection');
  let evaluated=0;
  for(const [id,name,kind] of references){
    const matches=gazetteer.features.filter(f=>Number(f.properties.gaz_id)===id);
    assert.ok(matches.length,'Missing GNIS '+id);
    const [match]=matches;
    assert.equal(match.properties.gaz_name,name);
    assert.equal(match.properties.gaz_featureclass,kind);
    const location=match.geometry.type==='MultiPoint'?match.geometry.coordinates[0]:match.geometry.coordinates;
    const [east,north]=proj4('EPSG:4326','+proj=utm +zone=18 +datum=NAD83 +units=m +no_defs',location);
    async function decode(bytes){
      const image=await (await fromArrayBuffer(bytes)).getImage();
      return {width:image.getWidth(),height:image.getHeight(),values:await image.readRasters({samples:[0],interleave:true}),
        noData:image.getGDALNoData()};
    }
    let result;
    try{
      result=await loadElevation({east,north,radius},decode);
    }catch(error){
      if(error.message!=='Public service unavailable')throw error;
      // Add one aligned cell of context per side while preserving the comparison radius.
      console.warn(name+' nominal elevation export failed. Retrying the aligned expanded export. '+error.cause?.message);
      result=await loadElevation({east,north,radius:radius+10},decode);
    }
    const middle=(result.n-1)/2;
    const nearest=Object.fromEntries(types.map(type=>[type,null]));
    for(const feature of detectFeatures(result.grid,result.spacing)){
      const distance=Math.hypot(feature.x-middle,feature.y-middle)*result.spacing;
      if(distance<=radius&&(nearest[feature.type]===null||distance<nearest[feature.type]))nearest[feature.type]=distance;
    }
    evaluated++;
    console.log(name+' (GNIS '+id+', '+kind+') '+types.map(type=>type+': '+(nearest[type]===null?'none':Math.round(nearest[type])+' m')).join(' | '));
    if(kind==='Ridge')assert.ok(Number.isFinite(nearest.ridge)&&nearest.ridge<=200,'No ridge detection within 200 m of '+name);
  }
  console.log(evaluated+'/'+references.length+' independent references evaluated');
}

run().catch(error=>{console.error(error);process.exitCode=1});
