const assert=require('node:assert/strict');
const {test}=require('node:test');
const {parse,evaluate}=require('../scripts/monthly-regulations.cjs');
const pgc=(dates='Oct. 17-Dec. 24',daily=2,extra='')=>'<main><h3>2026-27 Seasons and Bag Limits</h3>'+
 '<span>RUFFED GROUSE</span><p>'+dates+'</p><p>('+daily+' daily, 6 possession)</p>'+
 '<span>RABBIT (Cottontail)</span><p>'+extra+'</p></main>';
const pfbc=(size=15)=>'2026 Pennsylvania Fishing Summary\fCOMMONWEALTH INLAND WATERS-2026\n'+
 ' Walleye and Saugeye (Hybrids)  Jan. 1 through March 14 and May 2 through Dec. 31  '+size+' inches  6\n Sauger';
const seed=(agency,publication)=>({agencies:{[agency]:{...parse(agency,publication),checked:'2026-12-15'}},changes:[]});
test('monthly validation publishes exact supported changes with official links and effective dates',()=>{
 const hunting=seed('PGC',pgc());
 evaluate(hunting,'PGC',pgc('Oct. 17-Dec. 20',3),'2026-12-16');
 assert.deepEqual(hunting.agencies.PGC.rule,['Oct. 17-Dec. 20','3','6']);
 assert.equal(hunting.changes[0].effective,'Oct. 17–Dec. 20, 2026');
 assert.match(hunting.changes[0].source,/pa\.gov\/agencies\/pgc\//);
 const fishing=seed('PFBC',pfbc());
 evaluate(fishing,'PFBC',pfbc(16),'2026-12-16');
 assert.equal(fishing.agencies.PFBC.rule[1],'16');
 assert.match(fishing.changes[0].effective,/Dec\. 31, 2026/);
 assert.match(fishing.changes[0].source,/fishandboat.*summarybook\.pdf$/);
 evaluate(fishing,'PFBC',pfbc(16),'2026-12-17');
 assert.equal(fishing.changes.length,1);
});
test('monthly validation retains last-known rules and date for ambiguous changes and outages',()=>{
 const state=seed('PGC',pgc());
 evaluate(state,'PGC',pgc('Oct. 17-Dec. 24',3,'Unreviewed exception'),'2026-12-16');
 assert.match(state.agencies.PGC.status,/Review required/);
 assert.equal(state.agencies.PGC.rule[1],'2');
 assert.equal(state.agencies.PGC.checked,'2026-12-15');
 evaluate(state,'PGC',undefined,'2026-12-17');
 assert.match(state.agencies.PGC.status,/unavailable or ambiguous/);
 assert.deepEqual(state.changes,[]);
});

test('identical official PDF bytes validate a different text extractor layout',()=>{
 const state=seed('PFBC',pfbc());
 state.agencies.PFBC.pdfHash='official-bytes';
 const alternative=pfbc()+'\nEquivalent extractor line order';
 evaluate(state,'PFBC',{pdfHash:'official-bytes',text:alternative},'2026-12-16');
 assert.equal(state.agencies.PFBC.checked,'2026-12-16');
 assert.equal(state.agencies.PFBC.contexts.length,1);
 const changed=alternative.replace('15 inches','16 inches');
 evaluate(state,'PFBC',{pdfHash:'changed-official-bytes',text:changed},'2026-12-17');
 assert.equal(state.agencies.PFBC.rule[1],'16');
 assert.equal(state.changes.length,1);
});
