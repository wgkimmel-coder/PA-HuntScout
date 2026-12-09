// USGS experimental adapter. Decoder injected; no storage or production access.
function elevationRequest({east,north,radius=457.2,spacing=10}){
 if(![east,north,radius,spacing].every(Number.isFinite)||radius<=0||radius>1000||spacing<5||spacing>30)throw Error('Invalid grid bounds');
 const n=2*Math.ceil(radius/spacing)+1,half=n*spacing/2,bbox=[east-half,north-half,east+half,north+half];
 const params={bbox:bbox.join(','),bboxSR:'26918',imageSR:'26918',size:n+','+n,format:'tiff',pixelType:'F32',renderingRule:JSON.stringify({rasterFunction:'None'}),f:'image'};
 const q=Object.entries(params).map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(v)).join('&');
 return {url:'https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?'+q,n,bbox,spacing};
}
function validateElevation(values,n,noData){
 if(!Number.isInteger(n)||n<5||values.length!==n*n)throw Error('Unexpected raster dimensions');
 if(Array.from(values).some(v=>!Number.isFinite(v)||v===noData||v< -500||v>9000))throw Error('Incomplete or invalid elevation raster');
 return Array.from({length:n},(_,y)=>Array.from(values.slice(y*n,(y+1)*n)));
}
async function loadElevation(bounds,decode,signal){
 const req=elevationRequest(bounds),response=await fetch(req.url,{signal});
 if(!response.ok)throw Error('Elevation service unavailable');
 const raster=await decode(await response.arrayBuffer());
 if(raster.width!==req.n||raster.height!==req.n)throw Error('Unexpected raster dimensions');
 return {...req,grid:validateElevation(raster.values,req.n,raster.noData)};
}
function testAdapter(){
 const a=elevationRequest({east:400000,north:4500000}),throws=f=>{try{f();return false}catch{return true}};
 return [a.n===93,a.bbox[2]-a.bbox[0]===930,validateElevation(new Float32Array(25).fill(200),5,-9999).length===5,throws(()=>validateElevation([1],5)),throws(()=>validateElevation(new Float32Array(25).fill(-9999),5,-9999)),throws(()=>elevationRequest({east:0,north:0,radius:2000}))];
}
