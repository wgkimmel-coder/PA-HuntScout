const test=require('node:test');
const assert=require('node:assert/strict');
const {groupChannelCells}=require('./terrain-geomorphon-audit.cjs');

test('channel grouping joins shared edges without wrapping columns or joining corners',()=>{
  const groups=groupChannelCells([0,1,5,3,4,15],4,10);
  assert.deepEqual(groups.map(group=>group.members.toSorted((a,b)=>a-b)),[[0,1,4,5],[3],[15]]);
  assert.deepEqual(groups.map(group=>group.extentMeters),[[20,20],[10,10],[10,10]]);
  for(const group of groups)assert.ok(group.members.includes(group.representative));
});

test('a bent channel representative stays on a supported cell',()=>{
  const cells=[0,1,2,3,7,11,15];
  const [group]=groupChannelCells(cells,4,10);
  assert.equal(group.cellCount,cells.length);
  assert.equal(group.representative,2);
  assert.deepEqual(group.extentMeters,[40,40]);
  assert.deepEqual(groupChannelCells([],4,10),[]);
});

test('the alternate corner-connected grouping joins a diagonal without wrapping a row',()=>{
  const groups=groupChannelCells([2,7,8,13],4,10,true);
  assert.deepEqual(groups.map(group=>group.members),[[2,7],[8,13]]);
});

const {nearestReachPoint,groupAlongReaches}=require('./terrain-channel-reaches.cjs');

test('centerline stations follow bends and stay distinct at close parallel reaches',()=>{
  const reaches=[[[0,0],[0,10],[10,10]],[[0,13],[10,13]]];
  assert.deepEqual(nearestReachPoint([7,9],reaches),{reach:0,station:17,distance:1});
  assert.deepEqual(nearestReachPoint([8,13],reaches),{reach:1,station:8,distance:0});
});

test('centerline runs bridge a small gap but leave different reaches and larger gaps separate',()=>{
  const cells=[[0,0,2],[0,15,4],[0,50,7],[1,14,8]].map(([reach,station,index])=>({reach,station,index,distance:0}));
  const groups=groupAlongReaches(cells,10);
  assert.deepEqual(groups.map(group=>[group.reach,group.members,group.lengthMeters]),[
    [0,[2,4],15],[0,[7],0],[1,[8],0],
  ]);
});
