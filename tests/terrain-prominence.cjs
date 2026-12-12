// Experimental superlevel merge tree on the measured raster. Enter each cell
// once in descending height order and identify the lower summit at each merge.
// Four-neighbor connectivity avoids creating a pass at diagonal corner contact.
function prominenceEvents(grid){
  const height=grid.length,width=grid[0].length;
  const values=grid.flat(),length=values.length;
  const order=values.map((_,i)=>i).sort((a,b)=>values[b]-values[a]||a-b);
  const parent=new Int32Array(length).fill(-1);
  const cells=new Int32Array(length);
  const events=[];
  function root(index){
    while(parent[index]!==index){
      parent[index]=parent[parent[index]];
      index=parent[index];
    }
    return index;
  }
  for(const index of order){
    const x=index%width,y=Math.floor(index/width);
    const around=[];
    if(x>0)around.push(index-1);
    if(x<width-1)around.push(index+1);
    if(y>0)around.push(index-width);
    if(y<height-1)around.push(index+width);
    const branches=[...new Set(around.filter(i=>parent[i]>=0).map(root))]
      .sort((a,b)=>values[b]-values[a]||a-b);
    const high=branches.shift();
    if(high===undefined){
      parent[index]=index;
      cells[index]=1;
      continue;
    }
    parent[index]=high;
    cells[high]++;
    for(const low of branches){
      events.push({pass:[x,y],peak:[low%width,Math.floor(low/width)],higherPeak:[high%width,Math.floor(high/width)],
        elevation:values[index],prominence:values[low]-values[index],branchCells:cells[low]});
      parent[low]=high;
      cells[high]+=cells[low];
    }
  }
  return events;
}

function addProminenceFeatures(grid,spacing,original){
  const width=grid[0].length,height=grid.length;
  const inside=([x,y])=>x>0&&x<width-1&&y>0&&y<height-1;
  const seen=new Set(original.map(({x,y,type})=>x+','+y+':'+type));
  const added=[];
  for(const event of prominenceEvents(grid)){
    const {pass,peak,higherPeak,prominence,branchCells}=event;
    if(prominence<4||branchCells*spacing*spacing<1200||!inside(pass)||!inside(peak)||!inside(higherPeak))continue;
    for(const [[x,y],type,form] of [[peak,'ridge','Prominent summit hypothesis'],[pass,'saddle','Ridge merge hypothesis']]){
      const key=x+','+y+':'+type;
      if(seen.has(key))continue;
      seen.add(key);
      const grade=50*Math.hypot(grid[y][x+1]-grid[y][x-1],grid[y+1][x]-grid[y-1][x])/spacing;
      added.push({x,y,type,form,grade,elevation:grid[y][x],strength:prominence,
        terrain:{prominence,componentArea:branchCells*spacing*spacing,pass,higherPeak}});
    }
  }
  return original.concat(added);
}
module.exports={prominenceEvents,addProminenceFeatures};
