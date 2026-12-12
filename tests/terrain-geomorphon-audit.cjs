// Optional laboratory adapter for WhiteboxTools and GDAL. Neither is shipped.
const {execFileSync}=require('node:child_process');
const {mkdtempSync,writeFileSync,rmSync}=require('node:fs');
const {join}=require('node:path');
const {tmpdir}=require('node:os');
const {performance}=require('node:perf_hooks');
require('../whitetail-scouting');
const {nearest:nearestLine}=globalThis.keystoneWhitetail;

const formNames=['unknown','flat','peak','ridge','shoulder','spur','slope','hollow','footslope','valley','pit'];
const equivalents={'closed-crest':[2],'ridge-end':[3,5],'mapped-channel':[9]};

function classify(executable,{grid,n,spacing,bbox},meters){
  const folder=mkdtempSync(join(tmpdir(),'keystone-geomorphons-'));
  const dem=join(folder,'terrain.asc'),output=join(folder,'forms.tif');
  const start=performance.now();
  try{
    writeFileSync(dem,[
      'ncols '+n,'nrows '+n,'xllcorner '+bbox[0],'yllcorner '+bbox[1],'cellsize '+spacing,'NODATA_value -9999',
      ...grid.map(row=>row.join(' ')),
    ].join('\n')+'\n');
    execFileSync(executable,['-r=Geomorphons','--dem='+dem,'--output='+output,'--forms',
      '--search='+Math.round(meters/spacing),'--threshold=1.5','--max_procs=2'],{timeout:15000});
    const xyz=execFileSync('gdal_translate',['-q','-of','XYZ',output,'/vsistdout/'],{encoding:'utf8',timeout:15000});
    const rows=xyz.trim().split('\n').map(line=>line.trim().split(/\s+/).map(Number));
    if(rows.length!==n*n||rows.some(([east,north],i)=>Math.abs(east-(bbox[0]+(i%n+.5)*spacing))>.01||
      Math.abs(north-(bbox[3]-(Math.floor(i/n)+.5)*spacing))>.01))throw Error('Geomorphon output grid registration changed');
    return {forms:rows.map(row=>row[2]),elapsedMs:performance.now()-start};
  }finally{rmSync(folder,{recursive:true,force:true})}
}

function auditGeomorphons(binary,sample,reference,hydro){
  const allowed=equivalents[reference.category];
  const {n,spacing}=sample,center=(n-1)/2;
  return [40,80].map(reach=>{
    const {forms,elapsedMs}=classify(binary,sample,reach);
    const matches=allowed?forms.flatMap((form,i)=>allowed.includes(form)?
      [Math.hypot(i%n-center,Math.floor(i/n)-center)*spacing]:[]):[];
    const nearest=matches.length?Math.min(...matches):null;
    let hybrid;
    if(reach===80&&hydro){
      let closest=null,supportedCells=0;
      for(const [i,form] of forms.entries()){
        if(form!==9)continue;
        const x=i%n,y=Math.floor(i/n),offset=Math.hypot(x-center,y-center)*spacing;
        if(offset>180)continue;
        const cell=[sample.bbox[0]+(x+.5)*spacing,sample.bbox[3]-(y+.5)*spacing];
        const mapped=nearestLine(cell,hydro.projected);
        if(!mapped||mapped.distance>20)continue;
        supportedCells++;
        if(closest===null||offset<closest)closest=offset;
      }
      hybrid={nearest:closest,supportedCells,withinTolerance:closest!==null&&closest<=reference.toleranceMeters};
    }
    return {reach,elapsedMs,hybrid,centerClass:formNames[forms[center*n+center]]||'no data',
      equivalentClasses:allowed?.map(i=>formNames[i])||[],nearest,
      covered:allowed?nearest!==null&&nearest<=reference.toleranceMeters:null};
  });
}

module.exports={auditGeomorphons};
