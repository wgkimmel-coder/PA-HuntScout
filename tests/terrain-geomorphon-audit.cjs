// Optional laboratory adapter for WhiteboxTools and GDAL. Neither is shipped.
const {execFileSync}=require('node:child_process');
const {mkdtempSync,writeFileSync,rmSync}=require('node:fs');
const {join}=require('node:path');
const {tmpdir}=require('node:os');
const {performance}=require('node:perf_hooks');
require('../whitetail-scouting');
const {nearest:nearestLine}=globalThis.keystoneWhitetail;
const {nearestReachPoint,groupAlongReaches}=require('./terrain-channel-reaches.cjs');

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

// Compare shared-edge connectivity with allowing shared corners.
function groupChannelCells(cells,n,spacing,diagonal=false){
  const remaining=new Set(cells);
  const groups=[];
  while(remaining.size){
    const origin=remaining.values().next().value;
    const members=[origin];
    remaining.delete(origin);
    let sumX=0,sumY=0,minX=n,minY=n,maxX=0,maxY=0;
    for(let cursor=0;cursor<members.length;cursor++){
      const index=members[cursor],x=index%n,y=Math.floor(index/n);
      sumX+=x;sumY+=y;
      minX=Math.min(minX,x);minY=Math.min(minY,y);
      maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
      const neighbors=[index-n,index+n,x>0?index-1:-1,x<n-1?index+1:-1];
      if(diagonal){
        if(x>0)neighbors.push(index-n-1,index+n-1);
        if(x<n-1)neighbors.push(index-n+1,index+n+1);
      }
      for(const neighbor of neighbors)if(remaining.delete(neighbor))members.push(neighbor);
    }
    const centerX=sumX/members.length,centerY=sumY/members.length;
    const distance=index=>Math.hypot(index%n-centerX,Math.floor(index/n)-centerY);
    const representative=members.reduce((best,index)=>distance(index)<distance(best)?index:best);
    groups.push({representative,members,cellCount:members.length,
      extentMeters:[(maxX-minX+1)*spacing,(maxY-minY+1)*spacing]});
  }
  return groups;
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
      let closest=null;
      const supported=[],stationed=[],mappedPoints=new Map();
      const reaches=hydro.projected.flat();
      for(const [i,form] of forms.entries()){
        if(form!==9)continue;
        const x=i%n,y=Math.floor(i/n),offset=Math.hypot(x-center,y-center)*spacing;
        if(offset>180)continue;
        const cell=[sample.bbox[0]+(x+.5)*spacing,sample.bbox[3]-(y+.5)*spacing];
        const mapped=nearestLine(cell,hydro.projected);
        if(!mapped||mapped.distance>20)continue;
        supported.push(i);
        mappedPoints.set(i,mapped.point);
        const reach=nearestReachPoint(cell,reaches);
        if(reach)stationed.push({index:i,...reach});
        if(closest===null||offset<closest)closest=offset;
      }
      const offset=i=>Math.hypot(i%n-center,Math.floor(i/n)-center)*spacing;
      const describe=groups=>groups.map(group=>({
        cells:group.cellCount,extentMeters:group.extentMeters,
        nearestMember:Math.min(...group.members.map(offset)),offset:offset(group.representative),
      }));
      const representatives=describe(groupChannelCells(supported,n,spacing));
      const diagonalCells=groupChannelCells(supported,n,spacing,true);
      const diagonalGroups=describe(diagonalCells);
      // Project only the existing representative. This changes placement, not membership.
      const centerEast=sample.bbox[0]+(center+.5)*spacing;
      const centerNorth=sample.bbox[3]-(center+.5)*spacing;
      const snappedGroups=diagonalCells.map(({representative})=>{
        const [east,north]=mappedPoints.get(representative);
        return {offset:Math.hypot(east-centerEast,north-centerNorth)};
      });
      const reachesGroups=groupAlongReaches(stationed,spacing).map(({members,representative,...group})=>({
        ...group,nearestMember:Math.min(...members.map(offset)),offset:offset(representative),
      }));
      hybrid={nearest:closest,supportedCells:supported.length,
        withinTolerance:closest!==null&&closest<=reference.toleranceMeters,
        groups:representatives,diagonalGroups,snappedGroups,reachGroups:reachesGroups,
        representativeWithinTolerance:representatives.some(item=>item.offset<=reference.toleranceMeters)};
    }
    return {reach,elapsedMs,hybrid,centerClass:formNames[forms[center*n+center]]||'no data',
      equivalentClasses:allowed?.map(i=>formNames[i])||[],nearest,
      covered:allowed?nearest!==null&&nearest<=reference.toleranceMeters:null};
  });
}

module.exports={auditGeomorphons,groupChannelCells};
