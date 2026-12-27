const test=require('node:test');
const assert=require('node:assert/strict');
require('../field-sos.js');
const {compare,syncValue,valid}=globalThis.keystoneSOS;
const value=(...phones)=>({version:1,name:'Fixture',phones});
const base=value('2025550100');
const edit=value('2025550101');
const cleared={version:1,name:'',phones:[]};

test('SOS sync preserves existing contacts across old and unset devices',()=>{
 assert.equal(syncValue({name:'',phones:[]}),null);
 assert.deepEqual(syncValue({name:base.name,phones:base.phones}),base);
 assert.deepEqual(compare(base,null,null),{value:base});
 assert.deepEqual(compare(null,base,null),{value:base});
 assert.deepEqual(compare(null,null,base),{value:base});
 assert.equal(valid({name:'Fixture',phones:['invalid']}),false);
});
test('SOS sync detects concurrent edits and preserves an intentional clearing',()=>{
 assert.deepEqual(compare(edit,cleared,base),{conflict:true});
 assert.deepEqual(compare(edit,cleared,base,'cloud'),{value:cleared});
 assert.deepEqual(compare(edit,cleared,base,'local'),{value:edit});
 assert.deepEqual(compare(base,cleared,base,'local'),{value:cleared});
 assert.deepEqual(compare(cleared,base,base,'cloud'),{value:cleared});
 assert.deepEqual(compare(cleared,null,base),{value:cleared});
 assert.deepEqual(compare(null,cleared,base),{value:cleared});
});
