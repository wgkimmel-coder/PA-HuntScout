// Experimental closed-crest detector for the benchmark. Distances are in meters.
const rays=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);

function addBroadCrests(grid,spacing,original){
  const reach=80,inner=40,peakRadius=20;
  const padding=Math.ceil(reach/spacing);
  const width=grid[0].length,height=grid.length;
  const existing=new Set(original.map(p=>p.y*width+p.x));
  const added=[];
  function sample(x,y){
    const left=Math.floor(x),top=Math.floor(y);
    const right=Math.min(left+1,width-1),bottom=Math.min(top+1,height-1);
    const dx=x-left,dy=y-top;
    return (grid[top][left]*(1-dx)+grid[top][right]*dx)*(1-dy)+
      (grid[bottom][left]*(1-dx)+grid[bottom][right]*dx)*dy;
  }
  for(let y=padding;y<height-padding;y++)for(let x=padding;x<width-padding;x++){
    if(existing.has(y*width+x))continue;
    const elevation=grid[y][x];
    const grade=100*Math.hypot(grid[y][x+1]-grid[y][x-1],grid[y+1][x]-grid[y-1][x])/(2*spacing);
    if(grade>12)continue;
    if(rays.some(([dx,dy])=>sample(x+dx*peakRadius/spacing,y+dy*peakRadius/spacing)>elevation+.5))continue;
    const drops=rays.map(([dx,dy])=>elevation-sample(x+dx*reach/spacing,y+dy*reach/spacing));
    // Require a mainly enclosed crown and a clear average relative elevation.
    const relative=drops.reduce((sum,value)=>sum+value,0)/drops.length;
    if(relative<3||drops.filter(drop=>drop>=2).length<6||Math.min(...drops)<-1)continue;
    const innerDrops=rays.map(([dx,dy])=>elevation-sample(x+dx*inner/spacing,y+dy*inner/spacing));
    if(innerDrops.filter(drop=>drop>0).length<5)continue;
    added.push({x,y,grade,elevation,type:'ridge',form:'Broad crown',strength:relative,terrain:{broadSupport:true,tpi80:relative}});
  }
  return original.concat(added);
}

module.exports={addBroadCrests};
