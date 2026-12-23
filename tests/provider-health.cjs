const assert=require('node:assert/strict');
const {setTimeout:delay}=require('node:timers/promises');

const pgc='https://pgcmaps.pa.gov/arcgis/rest/services/PGC/PGC_PUBLIC/MapServer';
const pasda='https://mapservices.pasda.psu.edu/server/rest/services/pasda';
const pgcPasda=pasda+'/PennsylvaniaGameCommission/MapServer';
const fish=pasda+'/PAFishBoat/MapServer';
const stateForest='https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/HuntStateForest/MapServer';
const stateForestTrails='https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/State_Forests/MapServer';
const pheasant='https://services1.arcgis.com/k8yxvICm95iIFicb/arcgis/rest/services/Pheasant_Hunting_Pennsylvania/FeatureServer';
const fishMirror='https://services.pasda.psu.edu/arcgis/rest/services/pasda/PAFishBoat/MapServer';
const mvum='https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_MVUM_02/MapServer';
const mvumFallback=mvum.replace('MVUM_02','MVUM_01');
class ProviderFailure extends Error {
  constructor(kind,message){
    super(message);
    this.kind=kind;
  }
}

const camping='https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/Camping/MapServer';
const fishLayers=[
  [0,/^Access /,'Point','ACC_NAME',true],
  [1,/^Stocked Trout Waterbodies pt /,'Point','GNIS_NAME'],
  [2,/^Stocked Trout Waterbodies /,'Polygon','GNIS_NAME'],
  [3,/^Stocked Trout Waters /,'Polyline','GNIS_Name',true],
  [9,/^Class A Streams /,'Polyline','WtrName'],
  [11,/^Best Fishing Waters Streams /,'Polyline','Smallmouth'],
  [12,/^Best Fishing Waters Lakes /,'Point','Walleye'],
  [26,/^Trout Stocked Sections /,'Polyline','StockingYe',true],
  [13,/^Fishing Special Regulation Lakes Point /,'Point','Spec_Reg'],
  [14,/^Fishing Special Regulation Lakes /,'Polygon','Spec_Reg'],
  [15,/^Fishing Special Regulation Streams /,'Polyline','Spec_Reg'],
  [25,/^Trout Natural Reproduction /,'Polyline','WtrName'],
  [31,/^Wilderness Trout Streams /,'Polyline','WtrName'],
];
const contracts=[
  [mvum,1,/^Motor Vehicle Use Map: Roads$/,'Polyline','passengervehicle',true,'-79.1,41.56,-78.96,41.68'],
  [mvum,2,/^Motor Vehicle Use Map: Trails$/,'Polyline','atv_datesopen',true,'-79.04,41.48,-78.84,41.7'],
  [mvumFallback,1,/^Motor Vehicle Use Map: Roads$/,'Polyline','passengervehicle',true,'-79.1,41.56,-78.96,41.68'],
  [mvumFallback,2,/^Motor Vehicle Use Map: Trails$/,'Polyline','atv_datesopen',true,'-79.04,41.48,-78.84,41.7'],
  [camping,0,/^Designated Campsites$/,'Point','ShowOnPublicMap',true,'-78.2,41.12,-77.85,41.4'],
  [pgc,21,/^Wildlife Management Units$/,'Polygon','WMU_ID',true],
  [pgcPasda,4,/^PGC State Gameland /,'Polygon','SGL',true],
  [pgcPasda,5,/^PGC BND Wildlife Management Units /,'Polygon','WMU_ID',true],
  [pgcPasda,9,/^PGC Parking Areas /,'Point','SGL',true],
  [pgcPasda,12,/^PGC Gates /,'Point','SGL',true],
  [pgcPasda,8,/^PGC Gameland Roads /,'Polyline','STNAME',true],
  [pgcPasda,13,/^PGC Gameland Trails /,'Polyline','TRAIL_TYPE',true],
  [pgc,12,/^Wetland$/,'Polygon','WETLD_TYPE',true],
  [pgc,13,/^Impoundment or Pond$/,'Polygon','IMPD_TYPE',true],
  [stateForestTrails,4,/^State Forests$/,'Polygon','SF_Name',true,'-76.48,40.55,-76.31,40.69','SubType=1'],
  [stateForestTrails,2,/^State Forest Hiking Trails$/,'Polyline','UPDATE_',true,'-77.46,39.96,-77.43,39.99'],
  [stateForestTrails,1,/^State Forest Hiking Trails Access$/,'Point','UPDATE_',true,'-77.46,39.96,-77.43,39.99'],
  [stateForest,9,/^Roads Opened for Deer Season$/,'Polyline','Date_Opened',true,'-79.09,41.29,-79.03,41.34'],
  [stateForest,4,/^Meadows, Food Plots, and Other Herb\. Openings$/,'Polygon','Habitat_Type',true,'-78.07,39.73,-78.02,39.76'],
  [pheasant,100,/^Pheasant Stocking Point Locations$/,'Point','property_name',true,'-78.24,39.87,-78.18,39.92'],
  ...[fish,fishMirror].flatMap(root=>fishLayers.map(layer=>[root,...layer])),
];

async function json(url){
  const attempts=3;
  for(let attempt=1;attempt<=attempts;attempt++){
    let response;
    let failure;
    try{
      response=await fetch(url,{signal:AbortSignal.timeout(15000)});
    }catch(error){
      failure=error.cause?.code??error.message;
    }
    if(response?.status===429||response?.status>=500){
      failure='HTTP '+response.status;
      await response.body?.cancel();
    }
    if(failure){
      if(attempt===attempts)throw new ProviderFailure('external request failure',failure+' after '+attempts+' attempts');
      console.warn(new URL(url).pathname,failure+'; retry '+attempt+'/'+(attempts-1));
      const retryAfter=Number(response?.headers.get('Retry-After')??NaN);
      await delay(Number.isFinite(retryAfter)?Math.min(5000,1000*retryAfter):500*attempt);
      continue;
    }
    if(!response.ok)throw new ProviderFailure('external HTTP failure','HTTP '+response.status);
    const body=await response.json();
    if([mvum,mvumFallback].some(root=>url.startsWith(root+'/1/query?')||url.startsWith(root+'/2/query?'))&&body.error?.code===400&&body.error.extendedCode===-2147467261&&attempt<attempts){
      console.warn('USFS MVUM query returned a transient ArcGIS operation error; retry '+attempt);
      await delay(500*attempt);
      continue;
    }
    if(body.error)throw new ProviderFailure('external ArcGIS failure',JSON.stringify(body.error));
    return body;
  }
}

async function checkSource([root,id,name,geometry,field,probe,extent='-76.48,40.55,-76.31,40.69',where='1=1']){
  const url=root+'/'+id;
  const metadata=await json(url+'?f=json');
  assert.match(metadata.name,name);
  assert.equal(metadata.geometryType,'esriGeometry'+geometry);
  assert.ok(metadata.fields.some(f=>f.name.toLowerCase()===field.toLowerCase()),'Missing field '+field);
  if(probe){
    const query=new URLSearchParams({f:'geojson',where,geometry:extent,
      geometryType:'esriGeometryEnvelope',inSR:'4326',outSR:'4326',outFields:field,returnGeometry:'true'});
    let empty=false;
    for(let attempt=1;attempt<=3;attempt++){
      const data=await json(url+'/query?'+query);
      assert.equal(data.type,'FeatureCollection');
      assert.ok(Array.isArray(data.features),'Missing features array');
      assert.ok(!data.exceededTransferLimit&&!data.properties?.exceededTransferLimit,'Partial feature results');
      if(data.features.length){
        if(empty)console.warn(url,'intermittent empty response recovered on attempt '+attempt);
        console.log(url,metadata.name,data.features.length+' public reference features');
        return;
      }
      empty=true;
      if(attempt<3)await delay(500*attempt);
    }
    throw new ProviderFailure('external empty response','No features near public reference area after 3 attempts');
  }else console.log(url,metadata.name,field);
}

const groups=new Map([
  [mvum,'USFS primary'],
  [mvumFallback,'USFS fallback'],
  [fish,'PASDA fishing primary'],
  [fishMirror,'PASDA fishing fallback'],
]);

(async()=>{
  const totals=new Map();
  let failures=0;
  // Keep requests bounded to avoid overwhelming public provider services.
  for(let start=0;start<contracts.length;start+=5){
    const batch=contracts.slice(start,start+5);
    const results=await Promise.allSettled(batch.map(checkSource));
    results.forEach((result,i)=>{
      const [root,id]=batch[i];
      const group=groups.get(root)??'Other official providers';
      const tally=totals.get(group)??{passed:0,total:0};
      totals.set(group,tally);
      tally.total++;
      if(result.status==='fulfilled'){
        tally.passed++;
        return;
      }
      failures++;
      const error=result.reason;
      const kind=error instanceof ProviderFailure?error.kind
        :error instanceof assert.AssertionError?'provider contract mismatch':'probe error';
      console.error(group,root+'/'+id,kind,error.message);
    });
  }
  for(const [group,{passed,total}] of totals)console.log(group,passed+'/'+total+' contracts passed');
  console.log(contracts.length-failures+'/'+contracts.length+' provider layer contracts passed');
  process.exitCode=failures?1:0;
})();
