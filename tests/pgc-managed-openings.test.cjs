const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
function load(){
 const entries={};
 const element=()=>({style:{},append(){},setAttribute(){},hidden:false});
 const fake=()=>({on(){}});
 const context={document:{createElement:element},console};
 vm.runInNewContext(fs.readFileSync(require.resolve('../field-habitat-access.js'),'utf8'),context);
 const result=context.keystoneHabitatAccess.vectorLayers({
  L:{layerGroup:fake,divIcon:fake},
  vector:(sources,color,name,options)=>{entries[name]={sources,color,options};return fake()},
  details:(title,note,source,url)=>({title,note,source,url}),
 });
 return {entry:entries['PGC Food Plots & Managed Openings'],result};
}
test('historical openings use official Kiosk2 layer with explicit classifications and pagination',()=>{
 const {entry,result}=load();
 assert.equal(entry.sources[0][0],'https://pgcmaps.pa.gov/arcgis/rest/services/PGC/Kiosk2/MapServer');
 assert.equal(entry.sources[0][1][0],3);
 assert.equal(entry.options.pageSize,200);
 assert.ok(result.layers['PGC Food Plots & Managed Openings']);
 const style=code=>entry.options.pathStyle(false,{properties:{HO_TYPE:code}});
 assert.equal(style('F').color,style('FH').color);
 assert.notEqual(style('FH').color,style('WSG').color);
 assert.match(style('G').className,/pgc-managed-opening/);
 assert.equal(style('FH').weight,5);
});
test('popup identifies vegetation, recorded date, SGL and unverified current conditions',()=>{
 const {entry}=load();
 const detail=entry.options.details({SGL:229,HO_TYPE:'G',MOD_DATE:1394409600000,ACRES:1,CURRENT_:'Y'});
 assert.equal(detail.title,'Small grains');
 assert.match(detail.note,/SGL 229/);
 assert.match(detail.note,/2014-03-10/);
 assert.match(detail.note,/Current conditions and maintenance unverified/);
 assert.match(entry.options.details({HO_TYPE:'FH',CURRENT_:'P'}).note,/Recorded as proposed/);
});
