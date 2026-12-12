// Experimental closed-crest detector for the benchmark. Distances are in meters.
const rays=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);

function makeSampler(grid){
  const width=grid[0].length,height=grid.length;
  return (x,y)=>{
    const left=Math.floor(x),top=Math.floor(y);
    const right=Math.min(left+1,width-1),bottom=Math.min(top+1,height-1);
    const dx=x-left,dy=y-top;
    return (grid[top][left]*(1-dx)+grid[top][right]*dx)*(1-dy)+
      (grid[bottom][left]*(1-dx)+grid[bottom][right]*dx)*dy;
  };
}

function addBroadCrests(grid,spacing,original){
  const reach=80,inner=40,peakRadius=20;
  const padding=Math.ceil(reach/spacing);
  const width=grid[0].length,height=grid.length;
  const existing=new Set(original.map(p=>p.y*width+p.x));
  const added=[];
  const sample=makeSampler(grid);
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


// Experimental convergent valley axis. A broad cross-section must persist
// upstream and downstream before a location can enter the candidate pool.
function addValleyAxes(grid,spacing,original){
  const padding=Math.ceil(90/spacing);
  const width=grid[0].length,height=grid.length;
  const existing=new Set(original.map(p=>p.y*width+p.x));
  const added=[];
  const sample=makeSampler(grid);
  for(let y=padding;y<height-padding;y++)for(let x=padding;x<width-padding;x++){
    if(existing.has(y*width+x))continue;
    const elevation=grid[y][x];
    const grade=100*Math.hypot(grid[y][x+1]-grid[y][x-1],grid[y+1][x]-grid[y-1][x])/(2*spacing);
    if(grade>35)continue;
    let best;
    for(const [dx,dy] of rays.slice(0,4)){
      const pair=(cx,cy,meters)=>[-1,1].map(sign=>sample(
        cx+sign*dy*meters/spacing,cy-sign*dx*meters/spacing)-sample(cx,cy));
      const local=pair(x,y,20),far=pair(x,y,80);
      if(Math.min(...local)<-.75||Math.min(...far)<1.5||(far[0]+far[1])/2<5)continue;
      const stations=[-20,0,20].map(delta=>[x+dx*delta/spacing,y+dy*delta/spacing]);
      const heights=stations.map(([cx,cy])=>sample(cx,cy));
      const rise=heights[1]-heights[0],fall=heights[2]-heights[1];
      if(rise*fall<0||Math.abs(heights[2]-heights[0])<1)continue;
      const crossSections=stations.map(([cx,cy])=>pair(cx,cy,40));
      if(crossSections.some(row=>Math.min(...row)<1.5||row[0]+row[1]<6))continue;
      const strength=Math.min(...crossSections.map(([left,right])=>(left+right)/2));
      if(!best||strength>best.strength)best={strength,axis:Math.atan2(dy,dx)};
    }
    if(best)added.push({x,y,grade,elevation,type:'drainage',form:'Continuous valley axis',...best,terrain:{broadSupport:true}});
  }
  return original.concat(added);
}

// Experimental crest col with perpendicular, multiscale relief checks.
function addSaddles(grid,spacing,original){
  const padding=Math.ceil(80/spacing);
  const width=grid[0].length,height=grid.length,sample=makeSampler(grid);
  const existing=new Set(original.map(p=>p.y*width+p.x));
  const added=[];
  for(let y=padding;y<height-padding;y++)for(let x=padding;x<width-padding;x++){
    if(existing.has(y*width+x))continue;
    const elevation=grid[y][x];
    const grade=100*Math.hypot(grid[y][x+1]-grid[y][x-1],grid[y+1][x]-grid[y-1][x])/(2*spacing);
    if(grade>25)continue;
    let best;
    for(const [dx,dy] of rays.slice(0,4)){
      const offsets=(meters,perpendicular)=>{
        const [u,v]=perpendicular?[-dy,dx]:[dx,dy];
        return [-1,1].map(sign=>sample(x+sign*u*meters/spacing,y+sign*v*meters/spacing)-elevation);
      };
      if(Math.min(...offsets(20,false))<-.25||Math.max(...offsets(20,true))>.5)continue;
      const rise=Math.min(...offsets(40,false)),drop=-Math.max(...offsets(40,true));
      if(rise<1.5||drop<2)continue;
      const flankRelief=Math.min(...offsets(80,false)),sideRelief=-Math.max(...offsets(80,true));
      if(flankRelief<4||sideRelief<4)continue;
      const strength=Math.min(rise,drop);
      if(best&&best.strength>=strength)continue;
      const widthBySide=[null,null];
      for(let meters=spacing;meters<=80;meters+=spacing){
        offsets(meters,true).forEach((height,i)=>{
          if(widthBySide[i]===null&&height<=-2)widthBySide[i]=meters;
        });
        if(widthBySide.every(value=>value!==null))break;
      }
      const crossSpan=widthBySide.every(value=>value!==null)?widthBySide[0]+widthBySide[1]:null;
      best={strength,axis:Math.atan2(dy,dx),terrain:{broadSupport:true,flankRelief,sideRelief,crossSpan}};
    }
    if(best)added.push({x,y,grade,elevation,type:'saddle',form:'Broad crest col',...best});
  }
  return original.concat(added);
}

// Experimental local quadratic model: compare opposing curvature across
// scales, then check actual elevations rather than trusting the fitted surface.
function addCurvatureCols(grid,spacing,original){
  const inner=Math.round(30/spacing),outer=Math.round(80/spacing);
  if(inner<2||outer<=inner)return original;
  const sample=makeSampler(grid),width=grid[0].length,height=grid.length;
  const existing=new Set(original.map(p=>p.y*width+p.x));
  const added=[];
  for(let y=outer;y<height-outer;y++)for(let x=outer;x<width-outer;x++){
    if(existing.has(y*width+x))continue;
    const z=grid[y][x];
    const grade=50*Math.hypot(grid[y][x+1]-grid[y][x-1],grid[y+1][x]-grid[y-1][x])/spacing;
    if(grade>25)continue;
    const dxx=grid[y][x-inner]+grid[y][x+inner]-2*z;
    const dyy=grid[y-inner][x]+grid[y+inner][x]-2*z;
    const dxy=(grid[y+inner][x+inner]+grid[y-inner][x-inner]-
      grid[y-inner][x+inner]-grid[y+inner][x-inner])/4;
    const mean=(dxx+dyy)/2;
    const spread=Math.hypot((dxx-dyy)/2,dxy);
    if(mean+spread<4||mean-spread>-4)continue;
    const axis=Math.atan2(2*dxy,dxx-dyy)/2;
    const dx=Math.cos(axis),dy=Math.sin(axis);
    const relief=(steps,sign)=>Math.min(
      sign*(sample(x+steps*(sign>0?dx:-dy),y+steps*(sign>0?dy:dx))-z),
      sign*(sample(x-steps*(sign>0?dx:-dy),y-steps*(sign>0?dy:dx))-z));
    const local=Math.min(relief(inner,1),relief(inner,-1));
    if(local<2)continue;
    const flankRelief=relief(outer,1),sideRelief=relief(outer,-1);
    if(Math.min(flankRelief,sideRelief)<4)continue;
    added.push({x,y,grade,elevation:z,type:'saddle',form:'Curvature col',strength:local,axis,
      terrain:{broadSupport:true,flankRelief,sideRelief}});
  }
  return original.concat(added);
}

function balancedShortlist(points,n,spacing,radius){
  const threshold={saddle:3,bench:7,ridge:5,drainage:5};
  const center=(n-1)/2;
  const score=p=>Math.min(2,Math.log2(1+Math.max(0,p.strength)/threshold[p.type]))+
    (p.terrain?.broadSupport ? .25 : 0);
  const ranked=points.filter(p=>Math.hypot(p.x-center,p.y-center)*spacing<=radius).sort((a,b)=>score(b)-score(a));
  const selected=[];
  for(const p of ranked){
    if(selected.length>=5)break;
    if(selected.filter(q=>q.type===p.type).length>=3)continue;
    if(selected.some(q=>{
      const dx=(q.x-p.x)*spacing,dy=(q.y-p.y)*spacing;
      const distance=Math.hypot(dx,dy);
      if(distance<80)return true;
      if(distance>=160||q.type!==p.type||!Number.isFinite(q.axis)||!Number.isFinite(p.axis))return false;
      const angle=Math.atan2(dy,dx);
      return Math.abs(Math.sin(angle-p.axis))*distance<25&&Math.abs(Math.cos(angle-q.axis))>.92;
    }))continue;
    selected.push(p);
  }
  return selected;
}

module.exports={addBroadCrests,addValleyAxes,addSaddles,addCurvatureCols,balancedShortlist};
