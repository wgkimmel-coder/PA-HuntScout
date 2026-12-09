// Experimental terrain detector. Elevations in metres; regular square grid.
// No network, storage or production integration.
function detectTerrain(grid, spacing=10, threshold=3) {
 const results=[];
 for(let y=2;y<grid.length-2;y++) for(let x=2;x<grid[y].length-2;x++){
  const z=grid[y][x], pairs=[[1,0],[0,1],[1,1],[1,-1]].map(([dx,dy])=>{
   const a=grid[y+2*dy][x+2*dx]-z,b=grid[y-2*dy][x-2*dx]-z;
   return {high:a>=threshold&&b>=threshold,low:a<=-threshold&&b<=-threshold};
  });
  const high=pairs.filter(p=>p.high).length,low=pairs.filter(p=>p.low).length;
  const grade=100*Math.hypot(grid[y][x+1]-grid[y][x-1],grid[y+1][x]-grid[y-1][x])/(2*spacing);
  const type=high&&low?'saddle':low&&!high?'ridge':high&&!low?'drainage':null;
  if(type)results.push({x,y,type,grade,elevation:z});
 }
 return results;
}
function testTerrain(){
 const make=f=>Array.from({length:9},(_,y)=>Array.from({length:9},(_,x)=>100+f(x-4,y-4)));
 const cases=[['saddle',(x,y)=>2*x*x-2*y*y],['ridge',(x,y)=>-2*x*x],['drainage',(x,y)=>2*x*x],[null,(x,y)=>2*x+3*y],[null,()=>0]];
 return cases.map(([expected,f])=>{const actual=detectTerrain(make(f)).find(p=>p.x===4&&p.y===4)?.type||null;return {expected,actual,pass:expected===actual}});
}

// Group adjacent detections of the same type into connected features.
// Choose a real sampled cell nearest the component centroid.
function groupTerrain(points, spacing=10){
 const remaining=new Map(points.map(p=>[p.type+':'+p.x+':'+p.y,p])), groups=[];
 while(remaining.size){
  const [key,first]=remaining.entries().next().value;remaining.delete(key);
  const cells=[first];
  for(let i=0;i<cells.length;i++){
   const p=cells[i];
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const k=p.type+':'+(p.x+dx)+':'+(p.y+dy);
    if(remaining.has(k)){cells.push(remaining.get(k));remaining.delete(k)}
   }
  }
  const cx=cells.reduce((s,p)=>s+p.x,0)/cells.length,cy=cells.reduce((s,p)=>s+p.y,0)/cells.length;
  const representative=cells.reduce((a,b)=>Math.hypot(b.x-cx,b.y-cy)<Math.hypot(a.x-cx,a.y-cy)?b:a);
  groups.push({...representative,sampleCount:cells.length,sampledAreaM2:cells.length*spacing*spacing});
 }
 return groups;
}
function testGrouping(){
 const p=(x,y,type='ridge')=>({x,y,type,grade:0,elevation:100});
 const a=groupTerrain([p(0,0),p(1,0),p(2,0),p(8,8),p(1,1,'saddle')]);
 return [{name:'Adjacent ridge cells merge',pass:a.some(g=>g.type==='ridge'&&g.sampleCount===3&&g.x===1)},{name:'Separate ridge retained',pass:a.filter(g=>g.type==='ridge').length===2},{name:'Different terrain types remain separate',pass:a.some(g=>g.type==='saddle'&&g.sampleCount===1)},{name:'Empty input safe',pass:groupTerrain([]).length===0},{name:'Diagonal neighbors merge',pass:groupTerrain([p(0,0),p(1,1)]).length===1}];
}
