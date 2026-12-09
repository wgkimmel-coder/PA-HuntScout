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
