const assert=require('node:assert/strict');
const proj4=require('proj4');

const source='https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1m/Projects/PA_17County_D24/TIFF/USGS_1M_18_x38y450_PA_17County_D24.tif';
const projection='+proj=utm +zone=18 +datum=NAD83 +units=m +no_defs';

async function run(){
  const {fromCustomClient,fromArrayBuffer}=await import('geotiff');
  const signal=AbortSignal.timeout(30000);
  const limit=8*1024*1024;
  let bytes=0,requests=0;
  const client={
    async request({headers}){
      const range=new Headers(headers).get('range')?.match(/^bytes=(\d+)-(\d+)$/);
      assert.ok(range,'Native DEM access requires a single byte range');
      const reserved=Number(range[2])-Number(range[1])+1;
      assert.ok(reserved>0&&bytes+reserved<=limit,'Native DEM byte budget exceeded');
      bytes+=reserved;
      requests++;
      const response=await fetch(source,{headers,signal});
      const actual=response.headers.get('content-range');
      if(response.status!==206||!actual?.startsWith('bytes '+range[1]+'-')||
        Number(response.headers.get('content-length'))>reserved){
        await response.body?.cancel();
        throw Error('Provider did not serve the requested byte range');
      }
      return {ok:true,status:206,getHeader:name=>response.headers.get(name),async getData(){
        const data=await response.arrayBuffer();
        assert.ok(data.byteLength<=reserved,'Range response exceeded requested bytes');
        return data;
      }};
    },
  };
  const tiff=await fromCustomClient(client,{allowFullFile:false,blockSize:65536,cacheSize:32},signal);
  const image=await tiff.getImage();
  const [west,south,east,north]=image.getBoundingBox();
  const [dx,dy]=image.getResolution();
  assert.equal(image.getGeoKeys().ProjectedCSTypeGeoKey,26918);
  assert.equal(image.getGeoKeys().GTRasterTypeGeoKey,1);
  assert.deepEqual([dx,dy],[1,-1]);
  const [e,n]=proj4('EPSG:4326',projection,[-76.39,40.624]);
  const size=180,half=size/2;
  const x=Math.floor(e-west)-half,y=Math.floor(north-n)-half;
  assert.ok(x>=0&&y>=0&&west+x+size<=east&&north-y-size>=south);
  const bbox=[west+x,north-y-size,west+x+size,north-y];
  const native=await image.readRasters({window:[x,y,x+size,y+size],samples:[0],interleave:true,signal});
  const params=new URLSearchParams({f:'image',bbox:bbox.join(','),bboxSR:'26918',imageSR:'26918',
    size:size+','+size,pixelType:'F32',format:'tiff',renderingRule:'{"rasterFunction":"None"}',
    mosaicRule:'{"mosaicMethod":"esriMosaicLockRaster","lockRasterIds":[130700]}'});
  const exportResponse=await fetch('https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?'+params,{signal});
  assert.ok(exportResponse.ok,'Native-source locked USGS export failed');
  const exportBytes=await exportResponse.arrayBuffer();
  const exportImage=await (await fromArrayBuffer(exportBytes)).getImage();
  assert.deepEqual(exportImage.getBoundingBox(),bbox);
  const exported=await exportImage.readRasters({samples:[0],interleave:true});
  assert.equal(exported.length,native.length);
  let sumSquares=0,maxDifference=0;
  const nativeNoData=image.getGDALNoData(),exportNoData=exportImage.getGDALNoData();
  for(let i=0;i<native.length;i++){
    assert.ok(Number.isFinite(native[i])&&native[i]!==nativeNoData);
    assert.ok(Number.isFinite(exported[i])&&exported[i]!==exportNoData);
    const difference=Math.abs(native[i]-exported[i]);
    sumSquares+=difference*difference;
    maxDifference=Math.max(maxDifference,difference);
  }
  console.log(JSON.stringify({source,bbox,originalWidth:image.getWidth(),originalHeight:image.getHeight(),
    nativeSpacing:[dx,dy],rangeRequests:requests,rangeBytesAtMost:bytes,exportBytes:exportBytes.byteLength,
    comparedSamples:native.length,rootMeanSquareDifferenceM:Math.sqrt(sumSquares/native.length),maxDifferenceM:maxDifference},null,2));
}
run().catch(error=>{console.error(error);process.exitCode=1});
