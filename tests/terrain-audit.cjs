// Development-only diagnostics. Render measured raster values without smoothing.
const {writeFileSync}=require('node:fs');
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;',
})[c]);

function rejection(row,type){
  if(row.reason==='grade-over-35')return 'Grade above 35%';
  if(type&&row.type===type)return 'Candidate generated';
  if(type==='saddle'){
    if(row.extendedSaddle)return 'Candidate generated at extended saddle scale';
    if(row.grade>25)return 'Saddle grade above 25%';
    if(row.high<3||row.low<3)return 'Opposing relief below 3 m or inner shoulders fail';
    if(!row.crossing)return 'High and low axes insufficiently transverse';
  }
  if(type==='bench'){
    if(row.grade>12)return 'Bench grade above 12%';
    if(row.bench<7)return 'Shelf shoulders or relief fail';
    if(!row.shelfLengths?.every(length=>length>=20))return 'Shelf continuity fails';
    if(row.type==='saddle')return 'Saddle takes precedence';
  }
  if(type==='ridge'){
    if(row.low<5)return 'Paired drop below 5 m or inner shoulders fail';
    if(row.low<=row.high)return 'Paired drop does not dominate paired rise';
  }
  if(type==='drainage'&&row.high<5)return 'Paired rise below 5 m or inner shoulders fail';
  return row.type?'Classified as '+row.type:'No eligible profile';
}

function measurements(grid,spacing){
  return grid.map((line,y)=>line.map((z,x)=>{
    if(x===0||y===0||x===line.length-1||y===grid.length-1)return {z};
    const east=grid[y][x+1],west=grid[y][x-1],north=grid[y-1][x],south=grid[y+1][x];
    const dx=(east-west)/(2*spacing),dy=(south-north)/(2*spacing);
    const slope=100*Math.hypot(dx,dy);
    return {z,slope,aspect:slope>=1?(Math.atan2(-dx,dy)*180/Math.PI+360)%360:null,
      curvature:(east+west+north+south-4*z)/(spacing*spacing)};
  }));
}

function stage(result,reference){
  if(!reference.type)return 'Control';
  if(result.matched)return 'Displayed';
  if(result.rawNearest===null)return 'No same-class candidate in search area';
  if(result.rawNearest>reference.toleranceMeters)return 'Same-class candidates outside tolerance';
  const reasons=result.trace.selection.filter(row=>row.type===reference.type).map(row=>row.decision);
  return reasons.length?'Shortlist: '+[...new Set(reasons)].join(', '):'Shortlist: no tracked decision';
}

function auditWindow({site,reference,sample,result,raster,radius}){
  const {n,spacing,grid}=sample;
  const {decisions,raw,displayed,columns}=result.trace;
  const reasons={};
  for(const row of decisions){
    const reason=rejection(row,reference.type);
    reasons[reason]=(reasons[reason]||0)+1;
  }
  const center=(n-1)/2;
  const expectedCells=grid.flatMap((line,y)=>line.map((_,x)=>[x,y]))
    .filter(([x,y])=>Math.hypot(x-center,y-center)*spacing<=reference.toleranceMeters).length;
  if(expectedCells>decisions.length)reasons['Outside detector neighborhood']=expectedCells-decisions.length;
  return {site:site.id,split:site.split,reference,source:site.source,sourceSize:site.size,
    sourceHash:site.sha256,spacing,center,radius,raster,referenceUTM:[
      sample.bbox?.[0]+(center+.5)*spacing,sample.bbox?.[3]-(center+.5)*spacing,
    ],stage:stage(result,reference),
    score:{matched:result.matched,offset:result.offset,rawNearest:result.rawNearest,duration:result.duration},
    reasons,measurements:measurements(grid,spacing),raw,displayed,columns};
}

function heatmap(window,key,title){
  const {measurements:grid,center,spacing,reference,raw,displayed,radius}=window;
  const values=grid.flatMap(line=>line.map(cell=>cell[key]).filter(Number.isFinite));
  const low=Math.min(...values),high=Math.max(...values),size=grid.length;
  const color=value=>{
    if(!Number.isFinite(value))return '#ddd';
    if(key==='aspect')return 'hsl('+value+',70%,65%)';
    const intensity=100-77*(value-low)/(high-low||1);
    return 'hsl('+(key==='curvature'?270:210)+',48%,'+intensity+'%)';
  };
  const pixels=grid.map((line,y)=>line.map((cell,x)=>
    '<rect x="'+x+'" y="'+y+'" width="1.01" height="1.01" fill="'+color(cell[key])+'"/>').join('')).join('');
  const circles=[radius,reference.toleranceMeters].map((r,i)=>'<circle cx="'+(center+.5)+'" cy="'+(center+.5)+
    '" r="'+r/spacing+'" fill="none" stroke="'+(i?'#ffbd28':'#222')+'" stroke-width=".2"/>').join('');
  const candidates=key==='z'?raw.filter(p=>Math.hypot(p.x-center,p.y-center)*spacing<=radius)
    .map(p=>'<circle cx="'+(p.x+.5)+'" cy="'+(p.y+.5)+'" r=".25" fill="'+
    (p.type===reference.type?'#18e36c':'#e799cc')+'"/>').join(''):'';
  const picks=key==='z'?displayed.map((p,i)=>'<text x="'+(p.x+.5)+'" y="'+(p.y+.5)+
    '" font-size="1.8" fill="#fffa8a" stroke="#222" stroke-width=".25" paint-order="stroke">'+(i+1)+'</text>').join(''):'';
  return '<figure><svg role="img" aria-label="'+title+'" viewBox="0 0 '+size+' '+size+'">'+pixels+circles+candidates+picks+
    '</svg><figcaption>'+title+' · '+low.toFixed(2)+' to '+high.toFixed(2)+'</figcaption></figure>';
}

function profiles(columns){
  const all=columns.flatMap(column=>column.series).map(p=>p[1]).filter(Number.isFinite);
  const low=Math.min(...all),high=Math.max(...all);
  return columns.map(({angle,series})=>{
    const points=series.filter(p=>Number.isFinite(p[1])).map(([x,z])=>
      (100+x)+','+(92-82*(z-low)/(high-low||1))).join(' ');
    return '<figure><svg role="img" aria-label="Profile '+angle+' degrees" viewBox="0 0 200 100">'+
      '<path d="M100 5V95" stroke="#b57310" stroke-dasharray="3 3"/><polyline points="'+points+
      '" fill="none" stroke="#18395c" stroke-width="2"/></svg><figcaption>'+angle+
      '° clockwise from east · −80 to 80 m</figcaption></figure>';
  }).join('');
}

function writeAudit(file,windows){
  const sections=windows.map(w=>{
    const r=w.reference;
    const dimensions=r.contourDimensionsMeters?Object.entries(r.contourDimensionsMeters)
      .map(([name,m])=>escape(name)+' '+escape(m)+' m').join(', '):'Extent unmeasured';
    const cross=r.pixel.map((p,i)=>100*(p+.5)/w.sourceSize+'%').join(' ');
    return '<section><h2>'+escape(r.label)+'</h2><p>'+escape(w.split)+' · '+escape(w.stage)+' · '+escape(dimensions)+
      '</p><p>'+escape(r.reason)+' '+escape(r.confidence)+' confidence.</p><p><a href="'+escape(w.source)+
      '">USGS reference map</a> · pixel '+escape(r.pixel.join(', '))+' · NAD83 / UTM 18N '+
      escape(w.referenceUTM.map(value=>value.toFixed(1)).join(', '))+' m · '+escape(w.raster?.bytes)+
      ' raster bytes</p><details><summary>Show USGS map at reference</summary><div class="topo" style="background-position:'+cross+
      '"><img loading="lazy" src="'+escape(w.source)+'" alt="USGS topographic reference map">'+
      '<span style="left:'+cross.split(' ')[0]+';top:'+cross.split(' ')[1]+'">⊕</span></div></details><div class="tiles">'+
      heatmap(w,'z','Elevation (m) and candidates')+heatmap(w,'slope','Slope (%)')+heatmap(w,'aspect','Downslope aspect (° clockwise from north)')+
      heatmap(w,'curvature','Laplacian (1/m)')+'</div><p>Cross sections share a '+Math.min(...w.columns.flatMap(c=>c.series.map(p=>p[1])).filter(Number.isFinite)).toFixed(1)+
      ' m lower elevation bound. Axes are sampled bearings, measured feature orientation is listed only where annotated.</p><div class="tiles">'+profiles(w.columns)+
      '</div><table>'+Object.entries(w.reasons).map(([reason,count])=>'<tr><td>'+escape(reason)+'</td><td>'+count+'</td></tr>').join('')+
      '</table></section>';
  });
  const css='body{font:16px system-ui;margin:2rem;max-width:1200px}section{border-top:1px solid #bbb;margin-bottom:2rem}.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}figure{margin:0}svg{width:100%;background:#f3f1ed}td{padding:2px 12px}.topo{position:relative;max-width:33rem}.topo img{width:100%;display:block}.topo span{position:absolute;transform:translate(-50%,-50%);color:#b31215;font-size:2rem;background:#fffa}';
  writeFileSync(file,'<!doctype html><html lang="en"><meta charset="utf-8"><title>Terrain candidate audit</title><style>'+css+
    '</style><h1>Terrain candidate audit</h1><p>Orange rings show localization tolerance. Dark rings show the search radius. Green dots are same-class candidates. Pink dots are other classes. Numbers identify displayed picks. Each table reports the first failed gate per scored cell. Topographic maps load from the official source.</p>'+
    sections.join('')+'</html>');
}

module.exports={auditWindow,writeAudit,rejection,measurements};
