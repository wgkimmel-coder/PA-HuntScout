// Laboratory only. Use along-centerline distance rather than pixel adjacency.
function nearestReachPoint([x,y],reaches){
  let best=null;
  for(const [reach,line] of reaches.entries()){
    let walked=0;
    for(let i=1;i<line.length;i++){
      const [ax,ay]=line[i-1], [bx,by]=line[i];
      const dx=bx-ax,dy=by-ay,length=Math.hypot(dx,dy);
      if(!length)continue;
      const fraction=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(length*length)));
      const distance=Math.hypot(x-ax-fraction*dx,y-ay-fraction*dy);
      if(!best||distance<best.distance)best={reach,station:walked+fraction*length,distance};
      walked+=length;
    }
  }
  return best;
}

function groupAlongReaches(cells,spacing){
  const reaches=new Map();
  for(const cell of cells){
    const points=reaches.get(cell.reach)||[];
    if(!reaches.has(cell.reach))reaches.set(cell.reach,points);
    points.push(cell);
  }
  const runs=[];
  const gap=2*spacing; // Allow a single missing sample along a nominal grid step.
  for(const points of reaches.values()){
    points.sort((a,b)=>a.station-b.station||a.distance-b.distance||a.index-b.index);
    let run=[];
    for(const point of points){
      if(run.length&&point.station-run.at(-1).station>gap){
        runs.push(run);
        run=[];
      }
      run.push(point);
    }
    if(run.length)runs.push(run);
  }
  return runs.map(run=>{
    const first=run[0],last=run.at(-1),length=last.station-first.station,mid=first.station+length/2;
    const nearest=run.reduce((best,cell)=>Math.abs(cell.station-mid)<Math.abs(best.station-mid)?cell:best);
    return {reach:first.reach,lengthMeters:length,representative:nearest.index,
      cells:run.length,members:run.map(cell=>cell.index)};
  });
}
module.exports={nearestReachPoint,groupAlongReaches};
