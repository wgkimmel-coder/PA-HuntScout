// Experimental bounded D8 accumulation. Flats and pits stay as terminal cells.
// Edge inflow is unknown and watershed area is a within-window lower bound.
const neighbors=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
function flowNetwork(grid,spacing){
  const width=grid[0].length,height=grid.length,count=width*height;
  const elevations=grid.flat();
  const downstream=new Int32Array(count).fill(-1);
  const area=new Float64Array(count).fill(spacing*spacing);
  for(let i=0;i<count;i++){
    const x=i%width,y=Math.floor(i/width),origin=elevations[i];
    let grade=0;
    for(const [dx,dy] of neighbors){
      const nx=x+dx,ny=y+dy;
      if(nx<0||nx>=width||ny<0||ny>=height)continue;
      const to=ny*width+nx;
      const descent=(origin-elevations[to])/Math.hypot(dx,dy);
      if(descent>grade){grade=descent;downstream[i]=to}
    }
  }
  // Strict descent makes the graph acyclic. Process every donor before its receiver.
  const ordered=elevations.map((_,index)=>index).sort((a,b)=>elevations[b]-elevations[a]);
  for(const i of ordered)if(downstream[i]>=0)area[downstream[i]]+=area[i];
  return {area,downstream};
}

function addFlowAxes(grid,spacing,original){
  const width=grid[0].length,height=grid.length,reach=Math.max(1,Math.round(20/spacing));
  const {area,downstream}=flowNetwork(grid,spacing);
  const existing=new Set(original.filter(p=>p.type==='drainage').map(p=>p.y*width+p.x));
  const added=[];
  for(let y=reach;y<height-reach;y++)for(let x=reach;x<width-reach;x++){
    const i=y*width+x,to=downstream[i];
    if(to<0||area[i]<3000||existing.has(i))continue;
    const dx=to%width-x,dy=Math.floor(to/width)-y;
    const z=grid[y][x],left=grid[y-dx*reach][x+dy*reach]-z,right=grid[y+dx*reach][x-dy*reach]-z;
    if(Math.min(left,right)<1.5)continue;
    const grade=100*(z-grid[y+dy][x+dx])/(spacing*Math.hypot(dx,dy));
    if(grade>35)continue;
    added.push({x,y,type:'drainage',form:'Accumulated flow axis hypothesis',grade,elevation:z,
      strength:Math.min(left,right),axis:Math.atan2(dy,dx),terrain:{areaWithinWindow:area[i],leftRelief:left,rightRelief:right}});
  }
  return original.concat(added);
}
module.exports={flowNetwork,addFlowAxes};
