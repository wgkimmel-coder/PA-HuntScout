const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const {validHuntRing,ringContains,visiblePolygonLabel}=require('../scouting-geometry');

const square=[[0,0],[20,0],[20,20],[0,20]];
test('validates area and rejects repeating or intersecting boundaries',()=>{
  assert.ok(validHuntRing(square));
  assert.ok(validHuntRing([...square].reverse()));
  assert.ok(!validHuntRing([[0,0],[20,20],[20,0],[0,15]]));
  assert.ok(!validHuntRing([...square,[0,0]]));
  assert.ok(!validHuntRing([[0,0],[20,0],[20,1],[0,1]]));
});

test('contains edge points and excludes a concavity',()=>{
  const concave=[[0,0],[20,0],[20,20],[10,10],[0,20]];
  assert.ok(ringContains(concave,10,5));
  assert.ok(ringContains(concave,20,5));
  assert.ok(!ringContains(concave,10,15));
});

test('centers labels over visible polygon interior and avoids holes',()=>{
  const hole=[[8,8],[12,8],[12,12],[8,12]];
  assert.deepEqual(visiblePolygonLabel([[square]],[15,0,25,20]),[17.5,10]);
  const point=visiblePolygonLabel([[square,hole]],[7,7,13,13]);
  assert.ok(ringContains(square,...point));
  assert.ok(!ringContains(hole,...point));
  assert.equal(visiblePolygonLabel([[square]],[25,0,30,20]),undefined);
});

const html=readFileSync(new URL('../huntscout-preview.html','file://'+__filename),'utf8');
const adapter=html.slice(html.indexOf('const terrainContextCells='),html.indexOf('function validateElevation('));
const terrain=html.slice(html.indexOf('function detectFeatures('),html.indexOf('function terrainReason('));
const access=html.slice(html.indexOf('function approach('),html.indexOf('function renderResults('));
const {elevationRequest,validateElevationAlignment,detectFeatures,shortlist,approach,angularTerrain}=runInNewContext(adapter+terrain+access+';({elevationRequest,validateElevationAlignment,detectFeatures,shortlist,approach,angularTerrain})');
const grid=fn=>Array.from({length:21},(_,y)=>Array.from({length:21},(_,x)=>200+fn(x-10,y-10)));

test('production preview detector distinguishes flat ground, ridges, drainages and saddles',()=>{
  for(const [fn,type] of [[()=>0,undefined],[(x,y)=>x+y,undefined],[(x)=>-x*x,'ridge'],[(x)=>x*x,'drainage'],[(x,y)=>x*x-y*y,'saddle']]){
    assert.equal(detectFeatures(grid(fn)).find(p=>p.x===10&&p.y===10)?.type,type);
  }
});

test('extended saddle detection accepts shallow asymmetric relief and rejects one-sided flanks',()=>{
  const surface=fn=>Array.from({length:31},(_,y)=>Array.from({length:31},(_,x)=>200+fn(x-15,y-15)));
  const shallow=(x,y)=>(x<0?.065:.04)*x*x-(y<0?.035:.02)*y*y;
  const centerSaddle=values=>detectFeatures(values).find(p=>p.x===15&&p.y===15&&p.type==='saddle');
  const saddle=centerSaddle(surface(shallow));
  assert.ok(saddle&&saddle.strength>=2&&saddle.strength<3);
  assert.equal(centerSaddle(surface((x,y)=>.04*x*x+.02*y*y)),undefined);
  assert.equal(centerSaddle(surface((x,y)=>.04*x*x-y)),undefined);
  const nearEdge=surface(shallow).slice(4);
  assert.equal(detectFeatures(nearEdge).find(p=>p.x===15&&p.y===11&&p.type==='saddle'),undefined);
  require('../whitetail-scouting.js');
  const road=[[[[0,0],[100,0]]]];
  for(const buffer of [25,50,100]){
    assert.equal(globalThis.keystoneWhitetail.screenRoads({...saddle},[50,buffer],road,buffer),false);
    assert.equal(globalThis.keystoneWhitetail.screenRoads({...saddle},[50,buffer+1],road,buffer),true);
  }
});

test('shortlist returns actual eligible raster cells and spaces them apart',()=>{
  const polygon=[[5,5],[15,5],[15,15],[10,10],[5,15]];
  const pool=detectFeatures(grid(x=>-x*x)).filter(p=>ringContains(polygon,p.x,p.y));
  const picks=shortlist(pool,21,10,100);
  assert.ok(picks.length);
  for(const [i,p] of picks.entries()){
    assert.ok(pool.includes(p));
    assert.ok(picks.slice(0,i).every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=8));
  }
});

test('approach estimates stay finite at zero distance and require elevation coverage',()=>{
  const slope=grid(x=>x);
  assert.equal(approach(slope,10,10,10,10,10).maxGrade,0);
  assert.equal(approach(slope,10,10,12,10,10).gain,2);
  assert.equal(approach(slope,10,10,22,10,10),null);
});

test('elevation context allows detection at the requested radius without widening candidate eligibility',()=>{
  const radius=50,spacing=10;
  const {n,bbox}=elevationRequest({east:400000,north:4500000,radius,spacing});
  const center=(n-1)/2,edge=center+radius/spacing;
  assert.equal(bbox[2]-bbox[0],n*spacing);
  const ridge=Array.from({length:n},()=>Array.from({length:n},(_,x)=>200-(x-edge)**2));
  const terrain=detectFeatures(ridge,spacing);
  assert.equal(terrain.find(p=>p.x===edge&&p.y===center)?.type,'ridge');
  const picks=shortlist(terrain,n,spacing,radius);
  assert.ok(picks.length);
  assert.ok(picks.every(p=>Math.hypot(p.x-center,p.y-center)*spacing<=radius));
});

test('a shelf needs a sustained low-grade center and steep shoulders',()=>{
  const shelf=x=>Math.sign(x)*Math.max(0,Math.abs(x)-2)*5;
  assert.equal(detectFeatures(grid(shelf)).find(p=>p.x===10&&p.y===10)?.type,'bench');
  const spike=(x,y)=>x===0&&y===0?8:0;
  assert.equal(detectFeatures(grid(spike)).find(p=>p.x===10&&p.y===10)?.type,undefined);
});

test('rotated profiles distinguish saddles, ridges and drainages',()=>{
  const angle=Math.PI/7;
  for(const [fn,type] of [[(u,v)=>u*u-v*v,'saddle'],[(u)=>-u*u,'ridge'],[(u)=>u*u,'drainage']]){
    const rotated=(x,y)=>fn(x*Math.cos(angle)+y*Math.sin(angle),-x*Math.sin(angle)+y*Math.cos(angle));
    assert.equal(detectFeatures(grid(rotated)).find(p=>p.x===10&&p.y===10)?.type,type);
  }
});

test('multiscale measurements distinguish a broad saddle and an isolated knoll',()=>{
  const saddle=detectFeatures(grid((x,y)=>x*x-y*y)).find(p=>p.x===10&&p.y===10);
  assert.equal(saddle.form,'Broad saddle');
  assert.ok(Number.isFinite(saddle.terrain.tpi80));
  assert.equal(saddle.terrain.aspect,null);
  const knoll=detectFeatures(grid((x,y)=>-x*x-y*y)).find(p=>p.x===10&&p.y===10);
  assert.equal(knoll.form,'Isolated knoll');
  assert.ok(knoll.terrain.tpi80>knoll.terrain.tpi40);
  assert.ok(knoll.terrain.curvature<0);
});

test('along-axis suppression distinguishes a redundant ridge point from a parallel feature',()=>{
  const points=[
    {x:20,y:20,type:'ridge',strength:20,axis:0},
    {x:30,y:20,type:'ridge',strength:19,axis:0},
    {x:30,y:24,type:'ridge',strength:18,axis:0},
  ];
  const result=shortlist(points,41,10,200);
  assert.ok(result.includes(points[0]));
  assert.ok(!result.includes(points[1]));
  assert.ok(result.includes(points[2]));
});

test('modeled terrain links use connected cells and reject steep or excluded crossings',()=>{
  require('../whitetail-scouting');
  const {terrainLink}=globalThis.keystoneWhitetail;
  const grid=Array.from({length:11},(_,y)=>Array.from({length:11},(_,x)=>x===5&&y!==3?120:100));
  const allowed=(x,y)=>x>=1&&x<=9&&y>=1&&y<=9;
  for(const contour of [false,true]){
    const result=terrainLink(grid,10,[2,5],[8,5],allowed,contour);
    assert.ok(result);
    assert.ok(result.points.some(([x,y])=>x===5&&y===3));
    assert.ok(result.points.every(([x,y])=>allowed(x,y)));
    assert.ok(result.distance>60);
  }
  assert.equal(terrainLink(grid,10,[2,5],[8,5],(x,y)=>allowed(x,y)&&y>=4),null);
});

test('angular terrain uses full raster rays and marks incomplete neighborhoods unavailable',()=>{
  const at=fn=>angularTerrain(grid(fn),10,10,10,80);
  assert.equal(at((x,y)=>-x*x-y*y).lower,8);
  assert.equal(at((x,y)=>x*x+y*y).higher,8);
  assert.equal(at(()=>0).level,8);
  assert.equal(at((x,y)=>x*x-y*y).higher,2);
  assert.equal(at((x,y)=>x*x-y*y).lower,2);
  assert.equal(angularTerrain(grid(()=>0),3,10,10,80),null);
});

test('bench dimensions require uninterrupted low cross-slope in both directions',()=>{
  const shelf=x=>Math.sign(x)*Math.max(0,Math.abs(x)-2)*5;
  const continuous=detectFeatures(grid(shelf)).find(p=>p.x===10&&p.y===10);
  assert.equal(continuous.terrain.benchSpan,160);
  const interrupted=detectFeatures(grid((x,y)=>y===1?x*5:shelf(x))).find(p=>p.x===10&&p.y===10);
  assert.notEqual(interrupted?.type,'bench');
  const ramp=detectFeatures(grid((x,y)=>shelf(x)+(y>=2?4:0))).find(p=>p.x===10&&p.y===10);
  assert.notEqual(ramp?.type,'bench');

});

test('rejects a diagonal terrain link with a steep grade between equal endpoints',()=>{
  const {terrainLink}=globalThis.keystoneWhitetail;
  const start=[0,0],end=[1,1],allowed=()=>true;
  assert.equal(terrainLink([[100,120],[120,100]],10,start,end,allowed),null);
  assert.deepEqual(terrainLink([[100,102],[102,100]],10,start,end,allowed).points,[start,end]);
});

test('modeled alternatives require distinct ground and retain narrow-boundary fallback',()=>{
  const {terrainAlternatives}=globalThis.keystoneWhitetail;
  const level=grid(()=>0);
  const wide=terrainAlternatives(level,10,[3,10],[17,10],()=>true);
  assert.equal(wide.length,2);
  assert.ok(wide[1].points.filter(([x,y])=>x>5&&x<15&&Math.abs(y-10)>1).length>=3);
  const narrow=terrainAlternatives(level,10,[3,10],[17,10],(x,y)=>y===10);
  assert.equal(narrow.length,1);
});

test('experimental broad crests need an enclosed local high with full context',()=>{
  const {addBroadCrests}=require('./terrain-lab-model.cjs');
  const broad=grid((x,y)=>(-x*x-y*y)/10);
  const flat=grid(()=>0),tilted=grid(x=>x/2);
  const center=rows=>rows.find(p=>p.x===10&&p.y===10);
  assert.equal(center(addBroadCrests(broad,10,[]))?.form,'Broad crown');
  assert.equal(addBroadCrests(flat,10,[]).length,0);
  assert.equal(addBroadCrests(tilted,10,[]).length,0);
  assert.equal(addBroadCrests(broad.slice(0,15),10,[]).length,0);
  const existing={x:10,y:10,type:'ridge'};
  assert.equal(center(addBroadCrests(broad,10,[existing])),existing);
});

test('experimental valley axis follows a sustained valley and rejects a plane or isolated bowl',()=>{
  const {addValleyAxes}=require('./terrain-lab-model.cjs');
  const valley=grid((x,y)=>x*x/5+y);
  const plane=grid((x,y)=>x+y);
  const bowl=grid((x,y)=>(x*x+y*y)/3);
  const center=rows=>rows.find(p=>p.x===10&&p.y===10);
  assert.equal(center(addValleyAxes(valley,10,[]))?.type,'drainage');
  assert.equal(center(addValleyAxes(plane,10,[])),undefined);
  assert.equal(center(addValleyAxes(bowl,10,[])),undefined);
});

test('shortlist favors measured support across classes and keeps road penalties effective',()=>{
  const saddle={x:12,y:12,type:'saddle',strength:3};
  const drainage={x:11,y:11,type:'drainage',strength:8,terrain:{broadSupport:true}};
  const ridge={x:23,y:23,type:'ridge',strength:5};
  assert.deepEqual(Array.from(shortlist([saddle,drainage,ridge],41,10,300)),[drainage,ridge]);
  const penalized={...drainage,roadRankStrength:3};
  assert.deepEqual(Array.from(shortlist([saddle,penalized,ridge],41,10,300)),[saddle,ridge]);
  assert.deepEqual(Array.from(shortlist([saddle,drainage,ridge],41,10,300,'saddle')),[saddle]);
});

test('check projected TIFF registration and signed spacing before trusting terrain coordinates',()=>{
  const request=elevationRequest({east:400000,north:4500000});
  const aligned={bounds:request.bbox,resolution:[10,-10],geoKeys:{ProjectedCSTypeGeoKey:26918,GTRasterTypeGeoKey:1}};
  assert.doesNotThrow(()=>validateElevationAlignment(request,aligned));
  for(const changed of [
    {bounds:aligned.bounds.map(x=>x+5)},
    {resolution:[10,10]},
    {geoKeys:{...aligned.geoKeys,ProjectedCSTypeGeoKey:4326}},
    {geoKeys:{...aligned.geoKeys,GTRasterTypeGeoKey:2}},
  ])assert.throws(()=>validateElevationAlignment(request,{...aligned,...changed}),/does not align/);
});

test('experimental saddle shape requires opposing high and low axes at two scales',()=>{
  const {addSaddles}=require('./terrain-lab-model.cjs');
  const local=fn=>addSaddles(grid(fn),10,[]).find(p=>p.x===10&&p.y===10);
  const saddle=local((x,y)=>(x*x-y*y)/8);
  assert.equal(saddle?.type,'saddle');
  assert.equal(saddle.terrain.flankRelief,8);
  assert.equal(saddle.terrain.sideRelief,8);
  assert.equal(saddle.terrain.crossSpan,80);
  assert.equal(local((x,y)=>x+y),undefined);
  assert.equal(local((x,y)=>-(x*x+y*y)),undefined);
  assert.equal(local((x,y)=>(x*x-y*y)/80),undefined);
});

test('curvature col finds a rotated saddle and rejects a dome, plane and weak relief',()=>{
  const {addCurvatureCols}=require('./terrain-lab-model.cjs');
  const local=fn=>addCurvatureCols(grid(fn),10,[]).find(p=>p.x===10&&p.y===10);
  const angle=.39;
  const rotated=(x,y)=>[(x*Math.cos(angle)+y*Math.sin(angle)),(-x*Math.sin(angle)+y*Math.cos(angle))];
  const saddle=local((x,y)=>{
    const [across,along]=rotated(x,y);
    return (across**2-along**2)/3;
  });
  assert.equal(saddle?.type,'saddle');
  assert.ok(Math.abs(saddle.axis-angle)<.05);
  assert.equal(local((x,y)=>x+y),undefined);
  assert.equal(local((x,y)=>-(x*x+y*y)),undefined);
  assert.equal(local((x,y)=>(x*x-y*y)/80),undefined);
});

test('wind context uses an undirected drainage axis and requires an entered wind',()=>{
  const {windHint}=globalThis.keystoneWhitetail;
  const context=(from,axis)=>windHint(90,from,null,'',axis).find(line=>line.includes('drainage axis'));
  assert.match(context(90,0),/roughly along/);
  assert.match(context(270,0),/roughly along/);
  assert.match(context(0,0),/across/);
  assert.match(context(45,0),/obliquely across/);
  assert.equal(context(null,0),undefined);
  assert.equal(context(90,undefined),undefined);
});

test('offline elevation combines aligned neighbors without interpolation or coverage gaps',()=>{
  require('../field-offline');
  const {elevationCoverage}=globalThis.keystoneOffline;
  const tile=(west,north,value)=>({spacing:10,n:4,bbox:[west,north-40,west+40,north],
    samples:new Float32Array(16).fill(value)});
  const original=tile(10,70,12),east=tile(50,70,20);
  const request={spacing:10,n:4,bbox:[30,30,70,70]};
  const combined=elevationCoverage([original,east],request);
  assert.equal(combined.coverageAreas,2);
  assert.deepEqual(combined.bbox,request.bbox);
  assert.deepEqual(combined.grid,Array.from({length:4},()=>[12,12,20,20]));
  assert.equal(elevationCoverage([original,tile(60,70,20)],request),null);
  assert.equal(elevationCoverage([original,tile(49,70,20)],request),null);
  const legacy=tile(10.3,70.4,23);
  assert.equal(elevationCoverage([legacy],{spacing:10,n:2,bbox:[20,40,40,60]}).coverageAreas,1);
});

test('offline envelope coverage accepts seams and overlaps but rejects actual gaps',()=>{
  const {coveringSnapshots}=globalThis.keystoneOffline;
  const request=[0,0,10,10];
  const west={bounds:[-1,-1,5,11]},east={bounds:[5,-1,11,11]};
  assert.deepEqual(coveringSnapshots([west,east],request),[west,east]);
  const overlap={bounds:[4,0,12,11]};
  assert.deepEqual(coveringSnapshots([west,overlap],request),[west,overlap]);
  assert.deepEqual(coveringSnapshots([west,{bounds:[5.000001,0,11,11]}],request),[]);
  assert.deepEqual(coveringSnapshots([{bounds:[0,0,7,7]},{bounds:[3,3,10,10]}],request),[]);
  assert.deepEqual(coveringSnapshots([west,{bounds:[5,0,10,4]},{bounds:[5,4,10,10]}],request).length,3);
});

test('mapped road screening excludes the chosen buffer and keeps distance separate from terrain strength',()=>{
  const {screenRoads}=globalThis.keystoneWhitetail;
  const roads=[[[[0,0],[0,100]]]];
  const candidate={strength:10};
  assert.equal(screenRoads(candidate,[25,50],roads),false);
  assert.equal(screenRoads(candidate,[50,50],roads),true);
  assert.equal(candidate.roadDistance,50);
  assert.equal(candidate.strength,10);
  assert.ok(candidate.roadRankStrength<10);
  assert.equal(screenRoads({strength:10},[0,50],[]),true);
  for(const distance of [25,50,100]){
    assert.equal(screenRoads({strength:10},[distance,50],roads,distance),false);
    assert.equal(screenRoads({strength:10},[distance+.01,50],roads,distance),true);
  }
});


test('connected col requires two connected high lobes and opposing low lobes',()=>{
  const {addConnectedCols}=require('./terrain-connected-col.cjs');
  const center=fn=>addConnectedCols(grid(fn),10,[]).find(p=>p.x===10&&p.y===10);
  const saddle=center((x,y)=>(x*x*(x<0?.27:.5)-y*y*.24));
  assert.equal(saddle?.type,'saddle');
  assert.equal(saddle.terrain.lobes.length,4);
  assert.equal(center((x,y)=>(x*x+y*y)*.5),undefined);
  assert.equal(center((x,y)=>x*2),undefined);
  assert.equal(center((x,y)=>(x*x-y*y)*.01),undefined);
});

test('terrain audit separates candidate, classification and shortlist decisions',()=>{
  const {auditWindow}=require('./terrain-audit.cjs');
  const reference={type:'saddle',toleranceMeters:10};
  const sample={n:3,spacing:10,grid:[[0,0,0],[0,0,0],[0,0,0]]};
  const result={matched:false,rawNearest:null,trace:{
    decisions:[{x:1,y:1,grade:5,high:0,low:3,reason:'no-eligible-profile'}],raw:[],displayed:[],columns:[],selection:[],
  }};
  const report=auditWindow({site:{id:'fixture'},reference,sample,result,radius:180});
  assert.equal(report.stage,'No same-class candidate in search area');
  assert.equal(report.reasons['Opposing relief below 3 m or inner shoulders fail'],1);
  assert.equal(report.reasons['Outside detector neighborhood'],4);
  assert.equal(report.measurements[1][1].slope,0);
  const ranked=auditWindow({site:{id:'fixture'},reference,sample,radius:180,result:{
    ...result,rawNearest:10,trace:{...result.trace,selection:[{type:'saddle',decision:'spacing-suppressed'}]},
  }});
  assert.equal(ranked.stage,'Shortlist: spacing-suppressed');
});


test('bounded flow accumulation preserves routing mass and favors a convergent valley',()=>{
  const {flowNetwork,addFlowAxes}=require('./terrain-flow.cjs');
  const valley=grid((x,y)=>.6*x*x-y);
  const {area,downstream}=flowNetwork(valley,10);
  assert.equal(area.reduce((sum,value,i)=>sum+(downstream[i]===-1?value:0),0),valley.length**2*100);
  assert.ok(addFlowAxes(valley,10,[]).some(p=>p.x===10&&p.y===10));
  assert.equal(addFlowAxes(grid((x,y)=>x-y),10,[]).length,0);
  assert.equal(addFlowAxes(grid(()=>2),10,[]).length,0);
});


test('prominence tree identifies the connecting pass and lower summit without a fixed profile radius',()=>{
  const {prominenceEvents,addProminenceFeatures}=require('./terrain-prominence.cjs');
  const surface=grid((x,y)=>Math.max(24-((x+5)**2+y*y),20-((x-4)**2+y*y)));
  const merges=prominenceEvents(surface);
  const col=merges.find(event=>event.peak[0]===14&&event.peak[1]===10);
  assert.deepEqual(col.higherPeak,[5,10]);
  assert.equal(col.pass[1],10);
  assert.equal(col.prominence,16);
  assert.deepEqual(addProminenceFeatures(surface,10,[]).map(p=>p.type),['ridge','saddle']);
  assert.deepEqual(addProminenceFeatures(grid(()=>4),10,[]),[]);
});
