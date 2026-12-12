// Experimental contour connectivity. Four-connected components avoid treating
// a diagonal corner contact as a measured connection. All limits are in meters.
function connectedLobes(grid,x,y,spacing,steps,sign){
  const size=2*steps+1,visited=new Uint8Array(size*size),origin=grid[y][x];
  const relief=(i,j)=>sign*(grid[y+j][x+i]-origin);
  const lobes=[];
  for(let row=-steps;row<=steps;row++)for(let col=-steps;col<=steps;col++){
    const idx=(row+steps)*size+col+steps;
    if(visited[idx]||Math.hypot(col,row)>steps||relief(col,row)<.5)continue;
    const queue=[[col,row]];
    visited[idx]=1;
    let near=Infinity,outerX=0,outerY=0,outerCount=0,depth=0;
    for(let head=0;head<queue.length;head++){
      const [i,j]=queue[head],distance=Math.hypot(i,j);
      near=Math.min(near,distance*spacing);
      const height=relief(i,j);
      if(distance>=.7*steps&&height>=4){outerX+=i;outerY+=j;outerCount++;depth=Math.max(depth,height)}
      for(const [ni,nj] of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){
        if(Math.hypot(ni,nj)>steps||relief(ni,nj)<.5)continue;
        const next=(nj+steps)*size+ni+steps;
        if(visited[next])continue;
        visited[next]=1;
        queue.push([ni,nj]);
      }
    }
    if(near<=30&&outerCount>=2&&Math.hypot(outerX,outerY)>0){
      lobes.push({sign,angle:Math.atan2(outerY,outerX),depth,near,cells:queue.length});
    }
  }
  return lobes;
}

function alternatingLobes(high,low){
  const difference=(a,b)=>Math.acos(Math.cos(a.angle-b.angle));
  let best;
  for(const [i,h1] of high.entries())for(const h2 of high.slice(i+1)){
    if(difference(h1,h2)<Math.PI*.6)continue;
    for(const [j,l1] of low.entries())for(const l2 of low.slice(j+1)){
      if(difference(l1,l2)<Math.PI*.6)continue;
      const ordered=[h1,h2,l1,l2].sort((a,b)=>a.angle-b.angle);
      const alternating=ordered.every((lobe,k)=>{
        const next=ordered[(k+1)%4];
        return lobe.sign!==next.sign&&difference(lobe,next)>=Math.PI/6;
      });
      if(!alternating)continue;
      const strength=Math.min(...ordered.map(lobe=>lobe.depth));
      if(!best||strength>best.strength)best={strength,lobes:ordered};
    }
  }
  return best;
}

function addConnectedCols(grid,spacing,original){
  const steps=Math.round(80/spacing),width=grid[0].length,height=grid.length;
  if(steps<4)return original;
  const priorSaddles=new Set(original.filter(p=>p.type==='saddle').map(p=>p.y*width+p.x));
  const added=[];
  for(let y=steps;y<height-steps;y++)for(let x=steps;x<width-steps;x++){
    if(priorSaddles.has(y*width+x))continue;
    const elevation=grid[y][x];
    const grade=50*Math.hypot(grid[y][x+1]-grid[y][x-1],grid[y+1][x]-grid[y-1][x])/spacing;
    if(grade>25)continue;
    const high=connectedLobes(grid,x,y,spacing,steps,1);
    if(high.length<2)continue;
    const result=alternatingLobes(high,connectedLobes(grid,x,y,spacing,steps,-1));
    if(!result)continue;
    added.push({x,y,type:'saddle',form:'Connected col hypothesis',grade,elevation,strength:result.strength,
      terrain:{lobes:result.lobes,reach:steps*spacing}});
  }
  return original.concat(added);
}

module.exports={addConnectedCols};
