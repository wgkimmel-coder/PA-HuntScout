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

test('expanded small-game limits update only known regular rows and retain WMU and special-season differences for review',()=>{
 const publication='<main>2026-27 Seasons and Bag Limits '+
  'SQUIRRELS, Red, Gray, Black and Fox (Combined) Sept. 12-Dec. 24 and Dec. 26-Feb. 28, 2027 (6 daily, 18 possession) '+
  'RUFFED GROUSE Oct. 17-Dec. 24 (2 daily, 6 possession) '+
  'RABBIT (Cottontail) Oct. 17-Dec. 24 and Dec. 26-Feb. 28, 2027 (4 daily, 12 possession) '+
  'Junior season rules RING-NECKED PHEASANT Oct. 24-Dec. 24 and Dec. 26-Feb. 28, 2027 (2 daily, 6 possession) WMU exception</main>';
 const state=seed('PGC',publication);
 const change=publication.replace('4 daily, 12','5 daily, 12');
 evaluate(state,'PGC',change,'2026-12-16');
 assert.deepEqual(state.agencies.PGC.limits.rabbit,['5','12']);
 assert.equal(state.changes[0].rule,'Cottontail rabbit');
 evaluate(state,'PGC',change.replace('5 daily, 12','6 daily, 12').replace('WMU exception','New WMU exception'),'2026-12-17');
 assert.equal(state.agencies.PGC.checked,'2026-12-16');
 assert.deepEqual(state.agencies.PGC.limits.rabbit,['5','12']);
 assert.match(state.agencies.PGC.status,/Review required/);
});

test('supplementary official sources flag changed exceptions and links without advancing the baseline',()=>{
 const {checkMonitor}=require('../scripts/monthly-regulations.cjs');
 const state={};
 const text='<main>'+('Official regulations and limits for specially managed waters. '.repeat(4))+
  '<a href="/official-old">Special trout regulations</a></main>';
 assert.equal(checkMonitor(state,'trout',text,'2026-12-15',true),true);
 assert.equal(checkMonitor(state,'trout',text.replace('official-old','official-new'),'2026-12-16'),false);
 assert.match(state.monitors.trout.status,/Review required/);
 assert.equal(state.monitors.trout.checked,'2026-12-15');
 assert.equal(checkMonitor(state,'trout',undefined,'2026-12-17'),false);
 assert.equal(checkMonitor(state,'trout',text,'2026-12-18'),true);
});

test('PFBC inland limits validate within the statewide table and a new edition is preserved for review',()=>{
 const publication=pfbc()+'\n ALL SPECIES OF TROUT   Statewide Opening Day of Trout Season 7 inches  5-streams, lakes and ponds'+
  '\n Extended Season: Stocked trout waters   7 inches   3 (combined species)'+
  '\n BASS - Lakes, Rivers and Streams  Jan. 1 through April 10 and Oct. 1 through Dec. 31  15 inches  4 (combined species)'+
  '\n see page 11.  June 13 through Sept. 30  12 inches  6 (combined species)\n';
 const state=seed('PFBC',publication);
 evaluate(state,'PFBC',publication.replace('12 inches  6','13 inches  6'),'2026-12-16');
 assert.deepEqual(state.agencies.PFBC.limits.bassSummer,['13','6']);
 assert.equal(state.changes[0].rule,'Inland bass summer season');
 evaluate(state,'PFBC','2027 Pennsylvania Fishing Summary\fUnrecognized new table','2026-12-17');
 assert.equal(state.agencies.PFBC.observedEdition,'2027');
 assert.equal(state.agencies.PFBC.edition,'2026');
 assert.equal(state.agencies.PFBC.checked,'2026-12-16');
});

test('changes to the official antler restriction digest require review',()=>{
 const {checkMonitor}=require('../scripts/monthly-regulations.cjs');
 const state={};
 const digest=Buffer.from('%PDF-1.7\nverified antler restrictions');
 assert.equal(checkMonitor(state,'digestPdf',digest,'2026-12-16',true),true);
 assert.equal(checkMonitor(state,'digestPdf',Buffer.from('%PDF-1.7\nchanged restrictions'),'2026-12-17'),false);
 assert.match(state.monitors.digestPdf.status,/Review required/);
 assert.equal(state.monitors.digestPdf.checked,'2026-12-16');
});
