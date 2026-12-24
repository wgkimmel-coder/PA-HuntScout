const assert=require('node:assert/strict');
const {test}=require('node:test');
const {parse,evaluate,checkHuntingHours}=require('../scripts/monthly-regulations.cjs');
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

test('unchanged official rules advance the successful verification date',()=>{
 const state=seed('PGC',pgc());
 evaluate(state,'PGC',pgc(),'2026-12-22');
 assert.equal(state.agencies.PGC.checked,'2026-12-22');
 assert.deepEqual(state.changes,[]);
});

test('production publication rotates the root and offline field assets together',t=>{
 const {productionBundle}=require('../scripts/monthly-regulations.cjs');
 const {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync}=require('node:fs');
 const {join}=require('node:path'),{tmpdir}=require('node:os');
 const path=mkdtempSync(join(tmpdir(),'regulations-production-'));
 t.after(()=>rmSync(path,{recursive:true,force:true}));
 mkdirSync(join(path,'field'));
 const map='0123456789abcdefabcd',release='0123456789abcdef';
 const files={
  'index.html':'field/map-'+map+'.html sw.js?v='+release,
  'sw.js':"const release='"+release+"'",
  'field/index.html':'<html data-shell-version="'+map+'"><script src="field-regulation-update.js?v='+map+'"></script>',
  'field/preview-offline-worker.js':"const version='"+map+"'",
 };
 for(const [name,contents] of Object.entries(files))writeFileSync(join(path,name),contents);
 productionBundle(path,seed('PGC',pgc()));
 const read=name=>readFileSync(join(path,name),'utf8');
 const shell=read('index.html');
 const next=shell.match(/field\/map-([a-f0-9]{20})\.html/)[1];
 const updatedRelease=shell.match(/sw\.js\?v=([a-f0-9]{16})/)[1];
 assert.notEqual(next,map);
 assert.notEqual(updatedRelease,release);
 assert.match(read('sw.js'),new RegExp(updatedRelease));
 assert.match(read('field/preview-offline-worker.js'),new RegExp(next));
 assert.match(read('field/index.html'),new RegExp('field-regulation-update.js\\?v='+next));
 assert.equal(read('field/map-'+next+'.html'),read('field/index.html'));
 assert.match(read('field/field-regulation-update.js'),/2026-12-15/);
});

test('extended antlerless season requires the matching official digest and ignores PGC navigation',()=>{
 const publication=day=>pgc('Oct. 17-Dec. 24',2,'DEER, ANTLERLESS EXTENDED REGULAR FIREARMS '+
  '(WMUs 4A, 4C, 4D, and 5A): Dec. 26-Jan. '+day+', 2027. An antlerless deer with each required antlerless license.');
 const digest=day=>'EXTENDED FIREARMS\n   WMUS 4A, 4C, 4D & 5A\n   Dec. 26-Jan. '+day+', 2027';
 const state=seed('PGC',publication(18));
 evaluate(state,'PGC',{text:publication(19),digestText:digest(18)},'2026-12-22');
 assert.equal(state.agencies.PGC.extendedFirearms.end,'2027-01-18');
 assert.equal(state.agencies.PGC.checked,'2026-12-15');
 evaluate(state,'PGC',{text:publication(19).replace('<main>','<main><nav>New promo</nav>'),digestText:digest(19)},'2026-12-22');
 assert.equal(state.agencies.PGC.extendedFirearms.end,'2027-01-19');
 assert.equal(state.agencies.PGC.checked,'2026-12-22');
 assert.match(state.changes[0].rule,/WMUs 4A, 4C, 4D, 5A/);
});

test('only supported date edits can match the reviewed digest context',()=>{
 const {extendedDigestContext}=require('../scripts/monthly-regulations.cjs');
 const digest=day=>Array.from({length:25},(_,i)=>i===7?'Calendar Dec. 26-Jan. '+day+', 2027':
  i===24?'EXTENDED FIREARMS\n WMUS 4A, 4C, 4D & 5A\n Dec. 26-Jan. '+day+', 2027':'Other rules').join('\f');
 const rule=day=>({units:['4A','4C','4D','5A'],start:'2026-12-26',end:'2027-01-'+day});
 const baseline=extendedDigestContext(digest(18),rule(18));
 assert.ok(baseline);
 assert.equal(extendedDigestContext(digest(19),rule(19)),baseline);
 assert.equal(extendedDigestContext(digest(19),rule(18)),null);
 assert.notEqual(extendedDigestContext(digest(19).replace('Other rules','Changed rules'),rule(19)),baseline);
});

test('hunting hours advance verification only for the reviewed official digest and edition',()=>{
 const {createHash}=require('node:crypto');
 const pdf=Buffer.from('verified digest fixture');
 const state={agencies:{PGC:{edition:'2026-27'}},huntingHours:{
  edition:'2026-27',checked:'2026-12-24',digestHash:createHash('sha256').update(pdf).digest('hex'),
  rows:[['2026-12-20','2026-12-26','Dec. 20–26','6:51','5:08','4:38']],
 }};
 const rows=structuredClone(state.huntingHours.rows);
 assert.equal(checkHuntingHours(state,pdf,'2027-01-01',true),true);
 for(const [publication,listing,observedEdition] of [
  [undefined,true],[Buffer.from('changed digest'),true],[pdf,false],[pdf,true,'2027-28'],
 ]){
  state.agencies.PGC.observedEdition=observedEdition;
  assert.equal(checkHuntingHours(state,publication,'2027-02-01',listing),false);
  assert.match(state.huntingHours.status,/Review required/);
  assert.equal(state.huntingHours.checked,'2027-01-01');
  assert.deepEqual(state.huntingHours.rows,rows);
 }
});

test('hunting hours follow the official meridian bands and withhold ambiguous boundaries',()=>{
 require('../field-guide.js');
 const {huntingHoursZone,adjustedHuntingTime}=globalThis.keystoneFieldGuide;
 const outline=require('../remoteness-pa-boundary.json');
 for(const [name,lat,lng,minutes] of [
  ['Philadelphia',39.9526,-75.1652,0],['Tremont',40.628,-76.388,4],
  ['State College',40.7934,-77.86,8],['Bedford',40.0187,-78.5039,12],
  ['Pittsburgh',40.4406,-79.9959,16],['Beaver',40.6948,-80.3048,20],
  ['east of 76',40.6,-75.9999,0],['west of 76',40.6,-76.0001,4],
  ['east of 80',40.6,-79.9999,16],['west of 80',40.6,-80.0001,20],
 ]){
  assert.deepEqual(huntingHoursZone({lat,lng},outline),{minutes},name);
 }
 assert.match(huntingHoursZone({lat:40.6,lng:-76},outline).message,/meridian boundary/);
 assert.match(huntingHoursZone({lat:40.6,lng:-76.0001,accuracy:25},outline).message,/meridian boundary/);
 assert.match(huntingHoursZone({lat:40.62,lng:-80.577},outline).message,/outside Pennsylvania/);
 assert.match(huntingHoursZone({lat:41,lng:-80.519},outline).message,/state line/);
 assert.match(huntingHoursZone({lat:40.6,lng:-76.1},null).message,/outline is unavailable/);
 assert.equal(adjustedHuntingTime('6:51',false,4),'6:55 a.m.');
 assert.equal(adjustedHuntingTime('5:08',true,4),'5:12 p.m.');
 assert.equal(adjustedHuntingTime('4:38',true,4),'4:42 p.m.');
 assert.equal(adjustedHuntingTime('11:55',false,20),'12:15 p.m.');
});
