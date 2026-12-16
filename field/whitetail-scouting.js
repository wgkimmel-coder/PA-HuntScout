(function(root){
 const seasons={
  early:{
   use:'Travel between current feed and possible security cover',
   check:'Verify mast, forage or crop condition and look for repeated travel evidence at the terrain feature.',
  },
  preRut:{
   use:'Travel between use areas',
   check:'Check for current rubs, scrapes and tracks near several connections. Sign alone gives no time of use.',
  },
  rut:{
   use:'Travel between areas used by does',
   check:'Compare more than one terrain connection. Verify repeated doe use and the direction of tracks.',
  },
  postRut:{
   use:'Cover-to-feed travel after nearby pressure or weather changes',
   check:'Check fresh tracks around available cover and food. Compare observations across visits.',
  },
  firearms:{
   use:'Potential security terrain or an alternate travel line',
   check:'Verify current access and hunter activity. Check fresh deer sign on more than one approach.',
  },
  late:{
   use:'Lower-effort travel between verified food and shelter',
   check:'Check fresh tracks, exposure, snow and actual forage. An easy walking line gives no evidence of deer use.',
  },
 };
 const landscapes={
  ridgeValley:'Compare this feature with adjacent saddles, side slopes and parallel ridges.',
  plateau:'Check how branching drainages and their steep sides affect nearby alternatives.',
  rolling:'Compare smaller slope breaks and verify continuity on the ground.',
  agriculture:'Check actual cover and crop edges, and confirm access before scouting any transition.',
 };
 function profile(season,landscape){
  const entry=seasons[season];
  return {use:entry?.use,check:entry?.check,landscape:landscapes[landscape]};
 }
 function terrainFieldCheck(type){
  if(type==='bench'||type==='ridge'){
   // B-DFS-COVER. Individual PA GPS examples support checking cover and disturbance.
   return 'Check screening cover and fresh beds separately. Revisit to distinguish repeated bedding use from a single bed.';
  }
  if(type==='drainage'){
   // C-PA-FORAGE. Seasonal forage must be observed.
   return 'Check whether mast, browse or crops are available now, then look for fresh feeding sign. Tracks alone may indicate travel.';
  }
  // H-FL-CAMERA-TELEMETRY: observations depend on sampling location and effort.
  return 'Compare fresh tracks on both sides of the crossing with tracks on nearby alternatives. Repeat visits before assuming regular use.';
 }
 function nearest([x,y],features){
  let closest;
  for(const feature of features)for(const line of feature)for(let i=0;i<line.length;i++){
   const a=line[i],b=line[i+1]||a;
   const dx=b[0]-a[0],dy=b[1]-a[1],length=dx*dx+dy*dy;
   const t=length?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/length)):0;
   const point=[a[0]+t*dx,a[1]+t*dy];
   const distance=Math.hypot(x-point[0],y-point[1]);
   if(Number.isFinite(distance)&&(!closest||distance<closest.distance))closest={point,distance};
  }
  return closest;
 }
 const separation=(a,b)=>Math.abs((a-b+540)%360-180);
 function windHint(aspect,from,approachBearing,thermal,drainageAxis){
  const result=[];
  if(Number.isFinite(from)){
   if(Number.isFinite(aspect)){
    const angle=separation(aspect,from);
    const orientation=angle<=45?'Windward-facing':angle>=135?'Leeward-facing':'Crosswind-facing';
    result.push(orientation+' slope relative to the entered wind. Verify local flow.');
   }else result.push('Slope orientation is unavailable at the candidate.');
   if(Number.isFinite(drainageAxis)){
    const bearing=(90+drainageAxis*180/Math.PI+360)%360;
    const difference=Math.min(separation(from,bearing),separation(from,(bearing+180)%360));
    const relation=difference<=30?'roughly along':difference>=60?'across':'obliquely across';
    result.push('Regional wind is '+relation+' the measured drainage axis. Check for local channeling or sheltered air.');
   }
   if(Number.isFinite(approachBearing)&&separation((from+180)%360,approachBearing)<=45)
    result.push('Wind could carry scent from the starting side toward the candidate along the straight-line bearing.');
   else if(Number.isFinite(approachBearing))
    result.push('Check for local wind shifts along the approach. The straight line gives a bearing only.');
  }
  if(thermal==='warming')result.push('On a sun-warmed slope in light wind, air may move upslope. Cloud and terrain can change the flow.');
  if(thermal==='cooling')result.push('On a cooling slope in light wind, air may drain downslope. Check at the slope and in the drainage.');
  return result;
 }
 function terrainLink(grid,spacing,start,end,allowed,contour=false,penalty){
  const width=grid[0].length,height=grid.length,total=width*height;
  const index=(x,y)=>y*width+x;
  const startIndex=index(...start),endIndex=index(...end);
  if(startIndex===endIndex||!allowed(...start)||!allowed(...end))return null;
  const cost=new Float64Array(total).fill(Infinity),previous=new Int32Array(total).fill(-1);
  const steps=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
  const frontier=[];
  function push(item){
   let i=frontier.length;
   frontier.push(item);
   while(i>0){
    const parent=(i-1)>>1;
    if(frontier[parent].priority<=item.priority)break;
    frontier[i]=frontier[parent];i=parent;
   }
   frontier[i]=item;
  }
  function pop(){
   const best=frontier[0],last=frontier.pop();
   if(frontier.length){
    let i=0;
    while(i*2+1<frontier.length){
     const left=i*2+1,right=left+1;
     const child=right<frontier.length&&frontier[right].priority<frontier[left].priority?right:left;
     if(frontier[child].priority>=last.priority)break;
     frontier[i]=frontier[child];i=child;
    }
    frontier[i]=last;
   }
   return best;
  }
  const goalElevation=(grid[start[1]][start[0]]+grid[end[1]][end[0]])/2;
  const estimate=(x,y)=>Math.hypot(end[0]-x,end[1]-y)*spacing;
  cost[startIndex]=0;
  push({index:startIndex,cost:0,priority:estimate(...start)});
  while(frontier.length){
   const current=pop(),i=current.index;
   if(current.cost!==cost[i])continue;
   if(i===endIndex)break;
   const x=i%width,y=Math.floor(i/width),z=grid[y][x];
   for(const [dx,dy] of steps){
    const u=x+dx,v=y+dy;
    if(u<0||u>=width||v<0||v>=height||!allowed(u,v)||!allowed((u+x)/2,(v+y)/2))continue;
    if(dx&&dy&&(!allowed(u,y)||!allowed(x,v)))continue;
    const distance=spacing*(dx&&dy?Math.SQRT2:1),nextZ=grid[v][u];
    const grade=Math.abs(nextZ-z)/distance;
    if(!Number.isFinite(grade)||grade>.55)continue;
    if(dx&&dy){
     // Along a diagonal, the bilinear surface can rise and fall between equal endpoints.
     const shoulders=grid[y][u]+grid[v][x];
     const peakGrade=Math.max(Math.abs(shoulders-2*z),Math.abs(2*nextZ-shoulders))/distance;
     if(!Number.isFinite(peakGrade)||peakGrade>.55)continue;
    }

    const deviation=contour?Math.min(3,Math.abs(nextZ-goalElevation)/20):0;
    const next=current.cost+distance*(1+5*grade+deviation+(penalty?.(u,v)||0)),j=index(u,v);
    if(next>=cost[j])continue;
    cost[j]=next;previous[j]=i;
    push({index:j,cost:next,priority:next+estimate(u,v)});
   }
  }
  if(previous[endIndex]<0)return null;
  const points=[];
  for(let i=endIndex;i>=0;i=previous[i])points.push([i%width,Math.floor(i/width)]);
  points.reverse();
  const distance=points.slice(1).reduce((meters,[x,y],i)=>meters+spacing*Math.hypot(x-points[i][0],y-points[i][1]),0);
  return {points,distance};
 }
 function terrainAlternatives(grid,spacing,start,end,allowed){
  const primary=terrainLink(grid,spacing,start,end,allowed);
  if(!primary)return [];
  const strip=new Set();
  for(const [x,y] of primary.points.slice(2,-2)){
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)strip.add((x+dx)+','+(y+dy));
  }
  const nearEnd=(x,y)=>Math.min(Math.hypot(x-start[0],y-start[1]),Math.hypot(x-end[0],y-end[1]))<=2;
  const acceptable=route=>route&&route.distance<=primary.distance*1.5&&
   route.points.filter(([x,y])=>!nearEnd(x,y)&&!strip.has(x+','+y)).length>=Math.max(3,Math.ceil(30/spacing));
  let alternate=terrainLink(grid,spacing,start,end,allowed,true);
  if(!acceptable(alternate)){
   alternate=terrainLink(grid,spacing,start,end,allowed,true,(x,y)=>
    !nearEnd(x,y)&&strip.has(x+','+y)?1.5:0);
  }
  return acceptable(alternate)?[primary,alternate]:[primary];
 }
 function potential(candidate){
  const relief=Math.min(2,Math.log2(1+Math.max(0,candidate.strength))/2);
  return relief+(candidate.terrain?.broadSupport ? .6 : 0)+(candidate.form ? .2 : 0);
 }
 const roadSources=[
 ['https://mapservices.pasda.psu.edu/server/rest/services/pasda/PennDOT/MapServer',3,'PennDOT local roads','road-local'],
 ['https://mapservices.pasda.psu.edu/server/rest/services/pasda/PennDOT/MapServer',4,'PennDOT state roads','road-state'],
 ['https://mapservices.pasda.psu.edu/server/rest/services/pasda/PennsylvaniaGameCommission/MapServer',8,'PGC Game Lands roads','road-pgc'],
 ['https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/HuntStateForest/MapServer',9,'DCNR seasonal roads','road-dcnr'],
 ['https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_MVUM_01/MapServer',1,'USFS motor vehicle roads','road-usfs'],
];
 function screenRoads(candidate,coordinate,lines,buffer=25){
  const distance=nearest(coordinate,lines)?.distance;
  if(distance===undefined)return true;
  if(distance<=buffer)return false;
  candidate.roadDistance=distance;
  candidate.roadRankStrength=candidate.strength*(.75+.25*Math.min(1,(distance-buffer)/75));
  return true;
 }
 root.keystoneWhitetail={profile,terrainFieldCheck,nearest,windHint,terrainLink,terrainAlternatives,potential,roadSources,screenRoads};
})(globalThis);
