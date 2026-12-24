// Validate narrow, explicitly modelled official rule rows. All other edits require review.
const {createHash}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const {mkdtempSync,readFileSync,rmSync,writeFileSync}=require('node:fs');
const {tmpdir}=require('node:os');
const {join}=require('node:path');

const sources={
 PGC:'https://www.pa.gov/agencies/pgc/huntingandtrapping/regulations/seasons-and-bag-limits',
 PFBC:'https://www.pa.gov/content/dam/copapwp-pagov/en/fishandboat/documents/fishing/regulations/summarybook.pdf',
};
const monitors={
 digest:{agency:'PGC',contentStart:'<div class="cmp-hero__text">',label:'Hunting and Trapping Digest',url:new URL('../hunting-trapping-digest',sources.PGC+'/').href},
 digestPdf:{agency:'PGC',label:'Published Hunting and Trapping Digest PDF (includes antler restrictions)',pdf:true,url:'https://www.pa.gov/content/dam/copapwp-pagov/en/pgc/documents/hunttrap/law/pa%20game%20hunttrap%20digest%2026-27.pdf'},
 huntingNotices:{agency:'PGC',label:'PGC rule and season announcements',url:'https://www.pa.gov/agencies/pgc/newsroom',news:true},
 trout:{agency:'PFBC',label:'Water-specific trout regulations',url:'https://www.pa.gov/agencies/fishandboat/fishing/regulations/trout-fishing-regulations'},
 creel:{agency:'PFBC',label:'Seasons, sizes and creel limits',url:'https://www.pa.gov/agencies/fishandboat/fishing/regulations/seasons-sizes-and-creel-limits'},
 fishingNotices:{agency:'PFBC',label:'PFBC rule and season announcements',url:'https://www.pa.gov/agencies/fishandboat/newsroom',news:true},
};
const smallGame={
 squirrel:{name:'Squirrels',heading:'SQUIRRELS, Red, Gray, Black and Fox (Combined)',dates:'Sept. 12-Dec. 24 and Dec. 26-Feb. 28, 2027',expected:['6','18']},
 rabbit:{name:'Cottontail rabbit',heading:'RABBIT (Cottontail)',dates:'Oct. 17-Dec. 24 and Dec. 26-Feb. 28, 2027',expected:['4','12']},
 pheasant:{name:'Ring-necked pheasant',heading:'RING-NECKED PHEASANT',dates:'Oct. 24-Dec. 24 and Dec. 26-Feb. 28, 2027',expected:['2','6']},
};
const inlandLimits={
 troutRegular:{name:'Inland trout regular season',dates:'April 4 at 8 a.m.–Sept. 7, 2026',expected:['7','5'],
  pattern:/^(\s*ALL SPECIES OF TROUT[ \t]+Statewide Opening Day of Trout Season[ \t]+)(\d{1,2})( inches[ \t]+)(\d{1,2})(-streams, lakes and ponds)[ \t]*$/gm},
 troutExtended:{name:'Stocked trout waters extended season',dates:'Jan. 1–Feb. 15 and Sept. 8–Dec. 31, 2026',expected:['7','3'],
  pattern:/^(\s*Extended Season: Stocked trout waters[ \t]+)(\d{1,2})( inches[ \t]+)(\d{1,2})( \(combined species\))[ \t]*$/gm},
 bassWinter:{name:'Inland bass early and late season',dates:'Jan. 1–April 10 and Oct. 1–Dec. 31, 2026',expected:['15','4'],
  pattern:/^(\s*BASS - Lakes, Rivers and Streams[ \t]+Jan\. 1 through April 10 and Oct\. 1 through Dec\. 31[ \t]+)(\d{1,2})( inches[ \t]+)(\d{1,2})( \(combined species\))[ \t]*$/gm},
 bassSummer:{name:'Inland bass summer season',dates:'June 13–Sept. 30, 2026',expected:['12','6'],
  pattern:/^(\s*see page 11\.[ \t]+June 13 through Sept\. 30[ \t]+)(\d{1,2})( inches[ \t]+)(\d{1,2})( \(combined species\))[ \t]*$/gm},
};
const initial={
 PGC:{edition:'2026-27',rule:['Oct. 17-Dec. 24','2','6']},
 PFBC:{edition:'2026',rule:['Jan. 1 through March 14 and May 2 through Dec. 31','15','6']},
};
const extendedUnits=['4A','4C','4D','5A'];
const extendedHeading='DEER, ANTLERLESS EXTENDED REGULAR FIREARMS';
function extendedFirearms(text,edition){
 if(!text.includes(extendedHeading))return null;
 const section=text.slice(text.indexOf(extendedHeading)).split('DEER,')[1];
 const row=single(section,/\(WMUs 4A, 4C, 4D, and 5A\): Dec\. (\d{1,2})-Jan\. (\d{1,2}), (20\d{2})\. An antlerless deer with each required antlerless license\./g);
 const startYear=Number(edition.slice(0,4)),[,dec,jan,year]=row;
 if(Number(year)!==startYear+1||[dec,jan].some(day=>Number(day)<1||Number(day)>31))throw Error('Extended firearms dates invalid');
 return {row:row[0],rule:{units:extendedUnits,start:startYear+'-12-'+dec.padStart(2,'0'),end:year+'-01-'+jan.padStart(2,'0')}};
}
function digestDateLabel(rule){
 return 'Dec. '+Number(rule.start.slice(-2))+'-Jan. '+Number(rule.end.slice(-2))+', '+rule.end.slice(0,4);
}
function digestConfirmsExtended(pdf,rule){
 const lines=(pdf||'').split('\n');
 const units='WMUS '+rule.units.slice(0,-1).join(', ')+' & '+rule.units.at(-1);
 const matching=lines.flatMap((line,index)=>line.trimEnd().endsWith(units)?[index]:[]);
 return matching.length===1&&lines.some(line=>line.includes('EXTENDED FIREARMS'))&&
  lines[matching[0]+1]?.trimEnd().endsWith(digestDateLabel(rule))===true;
}
function extendedDigestContext(fullText,rule){
 const pages=fullText.split('\f'),dates=digestDateLabel(rule);
 if(!digestConfirmsExtended(pages[24],rule)||
    pages[7]?.split(dates).length!==2||pages[24].split(dates).length!==2)return null;
 for(const index of [7,24])pages[index]=pages[index].replace(dates,'[extended firearms dates]');
 return hash(normalize(pages.join('\f')));
}
const names={PGC:'Ruffed grouse',PFBC:'Walleye and saugeye'};
const storagePrefix='globalThis.keystoneRegulationUpdate=';
const hash=text=>createHash('sha256').update(text).digest('hex');
const normalize=text=>text.replace(/[–—]/g,'-').replace(/&nbsp;|&#160;/g,' ').replace(/\s+/g,' ').trim();
const htmlText=html=>normalize(html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<(?:[^>"']|"[^"]*"|'[^']*')+>/g,' '));
function single(text,regex){
 const matches=[...text.matchAll(regex)];
 if(matches.length!==1)throw Error('Official rule layout is ambiguous');
 return matches[0];
}
function supplementalPgc(text){
 const limits={};
 let context=text;
 for(const [id,entry] of Object.entries(smallGame)){
  const prefix=entry.heading+' '+entry.dates+' (';
  const parts=text.split(prefix);
  const numbers=parts.length===2&&parts[1].match(/^(\d{1,2}) daily, (\d{1,2}) possession\)/);
  if(!numbers)return {};
  limits[id]=numbers.slice(1);
  context=context.replace(prefix+numbers[0],prefix+'[regular limit])');
 }
 return {limits,limitContext:hash(context)};
}
function supplementalPfbc(inland,publication){
 const limits={};
 let context=publication;
 for(const [id,entry] of Object.entries(inlandLimits)){
  const rows=[...inland.matchAll(entry.pattern)];
  if(rows.length!==1)return {};
  const [full,prefix,size,middle,daily,suffix]=rows[0];
  limits[id]=[size,daily];
  context=context.replace(full,prefix+'[size]'+middle+'[daily]'+suffix);
 }
 return {limits,limitContext:hash(normalize(context))};
}
function parse(agency,publication){
 if(agency==='PGC'){
  const main=single(publication,/<main\b[^>]*>([\s\S]*?)<\/main>/gi)[1];
  const text=htmlText(main);
  const edition=single(text,/\b(20\d{2}-\d{2}) Seasons and Bag Limits\b/g)[1];
  const active=text.slice(text.indexOf(edition+' Seasons and Bag Limits'));
  const row=single(active,/RUFFED GROUSE ((?:Oct\.) \d{1,2}-(?:Dec\.) \d{1,2}) \((\d{1,2}) daily, (\d{1,2}) possession\) RABBIT \(Cottontail\)/g);
  const extended=extendedFirearms(active,edition);
  const reviewed=extended?active.replace(extended.row,'[PGC extended firearms row]'):active;
  const masked=reviewed.replace(row[0],'[PGC grouse row]');
  return {edition,rule:row.slice(1),context:hash(masked),
   ...(extended?{extendedFirearms:extended.rule}:{}),
   ...supplementalPgc(reviewed.replace(row[0],'[PGC grouse row] RABBIT (Cottontail)'))};
 }
 const pages=publication.split('\f');
 const edition=single(normalize(pages[0]),/\b(20\d{2}) Pennsylvania Fishing Summary\b/gi)[1];
 const page=single(publication,/COMMONWEALTH INLAND WATERS-(20\d{2})/g);
 if(page[1]!==edition)throw Error('PFBC cover and statewide table disagree');
 const inland=pages.find(text=>text.includes(page[0]));
 const row=single(inland,/^\s*Walleye and Saugeye \(Hybrids\)\s+(Jan\. 1 through March 14 and May 2 through Dec\. 31)\s+(\d{1,2}) inches\s+(\d{1,2})\s*$/gm);
 const masked=publication.replace(row[0],'[PFBC statewide walleye row]');
 return {edition,rule:row.slice(1),context:hash(normalize(masked)),...supplementalPfbc(inland,masked)};
}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function validRule(agency,rule){
 const numbers=rule.slice(1).map(Number);
 if(numbers.some(n=>!Number.isInteger(n)||n<1||n>40))return false;
 if(agency==='PFBC')return numbers[0]>=6;
 const days=rule[0].match(/\d+/g)?.map(Number);
 return days?.length===2&&days.every(n=>n>=1&&n<=31)&&numbers[1]>=numbers[0];
}
function describe(agency,rule){
 return agency==='PGC'?rule[0]+' · '+rule[1]+' daily, '+rule[2]+' in possession':
  rule[0]+' · '+rule[1]+' inches minimum, '+rule[2]+' daily';
}
function effective(agency,edition,rule){
 const year=edition.slice(0,4);
 if(agency==='PFBC')return 'Jan. 1–March 14 and May 2–Dec. 31, '+year;
 return rule[0].replace('-', '–')+', '+year;
}
function evaluate(state,agency,publication,checked,checkedAt){
 try{
  const {text,pdfHash,digestText}=typeof publication==='string'?{text:publication}:publication||{};
  const editionPattern=agency==='PGC'?/\b(20\d{2}-\d{2}) Seasons and Bag Limits\b/:/\b(20\d{2}) Pennsylvania Fishing Summary\b/i;
  const base=state.agencies[agency];
  const observed=typeof text==='string'?normalize(text.slice(0,agency==='PGC'?text.length:text.indexOf('\f'))).match(editionPattern)?.[1]:undefined;
  if(observed&&observed!==base.edition){
   base.observedEdition=observed;
   base.status='Review required. A new official edition was detected. Bundled rules retained.';
   return;
  }
  const parsed=parse(agency,text);
  if(!validRule(agency,parsed.rule))throw Error('Official rule values outside supported bounds');
  const knownContext=parsed.context===base.context||base.contexts?.includes(parsed.context);
  const identicalPdf=pdfHash&&pdfHash===base.pdfHash&&same(base.rule,parsed.rule)&&(!base.limits||same(base.limits,parsed.limits));
  const knownLimitContext=Boolean(base.limitContext&&(base.limitContext===parsed.limitContext||base.limitContexts?.includes(parsed.limitContext))&&base.limits&&parsed.limits);
  const limitsValid=!parsed.limits||Object.values(parsed.limits).every(limits=>validRule(agency,['Oct. 17-Dec. 24',...limits]));
  if(parsed.edition!==base.edition||!limitsValid||(!knownContext&&!identicalPdf&&!knownLimitContext)){
   base.status='Review required. Official publication differs outside the supported rule row. Bundled rules retained.';
   base.observedEdition=parsed.edition;
   return;
  }
  if(base.extendedFirearms){
   if(!parsed.extendedFirearms||!digestConfirmsExtended(digestText,parsed.extendedFirearms))
    throw Error('Extended firearms rule does not agree with the official digest');
   if(!same(base.extendedFirearms,parsed.extendedFirearms)){
    const format=rule=>rule.start+' through '+rule.end;
    state.changes.unshift({agency,rule:'Extended antlerless firearms · WMUs '+extendedUnits.join(', '),
     before:format(base.extendedFirearms),after:format(parsed.extendedFirearms),
     effective:format(parsed.extendedFirearms),source:sources.PGC,checked});
    state.changes=state.changes.slice(0,12);
    base.extendedFirearms=parsed.extendedFirearms;
   }
  }
  if(!same(base.rule,parsed.rule)){
   state.changes.unshift({agency,rule:names[agency],before:describe(agency,base.rule),after:describe(agency,parsed.rule),
    effective:effective(agency,base.edition,parsed.rule),source:sources[agency],checked});
   state.changes=state.changes.slice(0,12);
   base.rule=parsed.rule;
  }
  if(knownLimitContext){
   for(const [id,limits] of Object.entries(parsed.limits)){
    if(same(limits,base.limits[id]))continue;
    const entry=(agency==='PGC'?smallGame:inlandLimits)[id];
    const summary=values=>agency==='PGC'?values.join(' daily, ')+' in possession':values.join(' inches minimum, ')+' daily';
    state.changes.unshift({agency,rule:entry.name,before:summary(base.limits[id]),after:summary(limits),
     effective:entry.dates,source:sources[agency],checked});
   }
   base.limits=parsed.limits;
   base.context=parsed.context;
   state.changes=state.changes.slice(0,12);
  }
  if(identicalPdf&&!knownContext)base.contexts=[...new Set([...(base.contexts||[]),parsed.context])].slice(-6);
  if(identicalPdf&&parsed.limitContext&&!knownLimitContext)
   base.limitContexts=[...new Set([...(base.limitContexts||[]),parsed.limitContext])].slice(-6);
  if(pdfHash)base.pdfHash=pdfHash;
  delete base.observedEdition;
  base.checked=checked;
  if(checkedAt)base.checkedAt=checkedAt;
  base.status='Official publication checked.';
 }catch{
  state.agencies[agency].status='Official publication unavailable or ambiguous. Bundled rules retained.';
 }
}
function monitorDigest(source,html){
 if(source.pdf){
  if(!Buffer.isBuffer(html)||html.subarray(0,5).toString()!=='%PDF-')throw Error('Official PDF missing');
  return hash(html);
 }
 const main=single(html,/<main\b[^>]*>([\s\S]*?)<\/main>/gi)[1];
 const content=source.contentStart?main.slice(main.indexOf(source.contentStart)):main;
 if(source.contentStart&&!main.includes(source.contentStart))throw Error('Official guide heading missing');
 const links=[...content.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)]
  .map(match=>[match[1],htmlText(match[2])]);
 if(source.news){
  if(!links.length)throw Error('Announcement links missing');
  return hash(JSON.stringify([...new Set(links.filter(([url,title])=>
   /amend|regulat|creel|season|bag.limit|executive.order|wmu/i.test(url+' '+title))
   .map(row=>JSON.stringify(row)))].sort()));
 }
 const text=htmlText(content);
 if(text.length<100)throw Error('Official guide content missing');
 return hash(JSON.stringify([text,links]));
}
function checkMonitor(state,id,html,checked,seed=false){
 const source=monitors[id];
 state.monitors??={};
 const previous=state.monitors[id]||{};
 const item=state.monitors[id]={...previous,...source};
 delete item.news;
 delete item.pdf;
 delete item.contentStart;
 try{
  const fingerprint=monitorDigest(source,html);
  if(seed){item.fingerprint=fingerprint;}
  if(item.fingerprint!==fingerprint){
   item.status='Review required. Official source differs from the monitored baseline.';
   return false;
  }
  item.checked=checked;
  item.status='Official source checked.';
  return true;
 }catch{
  item.status='Official source unavailable or ambiguous.';
  return false;
 }
}
function checkHuntingHours(state,pdf,checked,digestListingVerified){
 const hours=state.huntingHours;
 if(!hours)return true;
 const pgc=state.agencies.PGC;
 if(!digestListingVerified||!pdf||pgc.edition!==hours.edition||
    (pgc.observedEdition&&pgc.observedEdition!==hours.edition)||hash(pdf)!==hours.digestHash){
  hours.status='Review required. The hunting-hours digest changed or could not be verified. The previous official table is retained.';
  return false;
 }
 hours.checked=checked;
 hours.status='Official digest checked.';
 return true;
}
const downloadArgs=['--fail','--silent','--show-error','--location','--proto','=https','--connect-timeout','8','--max-time','25','--retry','2'];
function page(url){
 return execFileSync('curl',[...downloadArgs,url],{encoding:'utf8',maxBuffer:10_000_000});
}
function download(agency,dir){
 if(agency==='PGC')return page(sources.PGC);
 const path=join(dir,'summary.pdf');
 execFileSync('curl',[...downloadArgs,'--output',path,sources.PFBC]);
 return {pdfHash:hash(readFileSync(path)),text:execFileSync('pdftotext',['-layout',path,'-'],{encoding:'utf8',maxBuffer:10_000_000})};
}
function bundle(dir,state){
 const htmlPath=join(dir,'index.html'),workerPath=join(dir,'preview-offline-worker.js');
 const html=readFileSync(htmlPath,'utf8'),worker=readFileSync(workerPath,'utf8');
 const old=html.match(/data-shell-version="([a-f0-9]{20})"/)?.[1];
 if(!old||!worker.includes(old))throw Error('Preview shell versions disagree');
 const body=storagePrefix+JSON.stringify(state)+';\n';
 const next=hash(old+body).slice(0,20);
 writeFileSync(htmlPath,html.replaceAll(old,next));
 writeFileSync(workerPath,worker.replaceAll(old,next));
 writeFileSync(join(dir,'field-regulation-update.js'),body);
}
function productionBundle(dir,state){
 const field=join(dir,'field');
 const htmlPath=join(field,'index.html'),workerPath=join(field,'preview-offline-worker.js');
 const shellPath=join(dir,'index.html'),rootWorkerPath=join(dir,'sw.js');
 const html=readFileSync(htmlPath,'utf8'),worker=readFileSync(workerPath,'utf8');
 const shell=readFileSync(shellPath,'utf8'),rootWorker=readFileSync(rootWorkerPath,'utf8');
 const old=html.match(/data-shell-version="([a-f0-9]{20})"/)?.[1];
 const oldRelease=shell.match(/sw\.js\?v=([a-f0-9]{16})/)?.[1];
 if(!old||!oldRelease||!worker.includes(old)||!shell.includes('field/map-'+old+'.html')||!rootWorker.includes(oldRelease))
  throw Error('Production shell and worker versions disagree');
 const body=storagePrefix+JSON.stringify(state)+';\n';
 const next=hash(old+body).slice(0,20),release=hash(oldRelease+next).slice(0,16);
 const page=html.replaceAll(old,next);
 writeFileSync(htmlPath,page);
 writeFileSync(join(field,'map-'+next+'.html'),page);
 writeFileSync(workerPath,worker.replaceAll(old,next));
 writeFileSync(join(field,'field-regulation-update.js'),body);
 writeFileSync(shellPath,shell.replaceAll(old,next).replaceAll(oldRelease,release));
 writeFileSync(rootWorkerPath,rootWorker.replaceAll(oldRelease,release));
 console.log('Prepared production map '+next+' and app cache '+release);
}
function main(){
 const [statePath,dir]=process.argv.slice(2);
 const seed=process.argv.includes('--seed');
 const temp=mkdtempSync(join(tmpdir(),'keystone-monthly-regulations-'));
 const prior=seed?'':readFileSync(statePath,'utf8').trim();
 if(!seed&&(!prior.startsWith(storagePrefix)||!prior.endsWith(';')))throw Error('Invalid bundled regulation state');
 const state=seed?{agencies:{},changes:[]}:JSON.parse(prior.slice(storagePrefix.length,-1));
 const previous=structuredClone(state);
 const checkedAt=new Date().toISOString();
 const checked=checkedAt.slice(0,10);
 try{
  let digestPdf,digestText;
  try{
   digestPdf=execFileSync('curl',[...downloadArgs,'--max-filesize','60000000',monitors.digestPdf.url],{maxBuffer:60_000_000});
   if(state.agencies.PGC?.extendedFirearms)
    digestText=execFileSync('pdftotext',['-layout','-','-'],{input:digestPdf,encoding:'utf8',maxBuffer:10_000_000});
  }catch{}
  for(const agency of Object.keys(sources)){
   if(seed){
    const publication=download(agency,temp);
    const parsed=parse(agency,publication.text??publication);
    if(publication.pdfHash)parsed.pdfHash=publication.pdfHash;
    const expected=initial[agency];
    if(parsed.edition!==expected.edition||!same(parsed.rule,expected.rule))throw Error(agency+' differs from the verified seed');
    state.agencies[agency]={...parsed,checked,status:'Official publication checked.'};
   }else{
    let publication;
    try{
     publication=download(agency,temp);
     if(agency==='PGC')publication={text:publication,digestText:digestText?.split('\f')[24]};
    }catch{}
    evaluate(state,agency,publication,checked,checkedAt);
   }
   console.log(agency+': '+state.agencies[agency].status);
  }
  const seedMonitors=process.argv.includes('--seed-monitors');
  if(seedMonitors){
   for(const [agency,entries] of [['PGC',smallGame],['PFBC',inlandLimits]]){
    const expected=Object.fromEntries(Object.entries(entries).map(([id,entry])=>[id,entry.expected]));
    const publication=download(agency,temp);
    const parsed=parse(agency,publication.text??publication);
    const base=state.agencies[agency];
    if(parsed.edition!==base.edition||!same(parsed.rule,base.rule)||!same(parsed.limits,expected)||
       !(parsed.context===base.context||base.contexts?.includes(parsed.context)||(publication.pdfHash&&publication.pdfHash===base.pdfHash)))
     throw Error('Cannot initialize expanded '+agency+' limits against the verified bundled rules');
    base.limits=parsed.limits;
    base.limitContext=parsed.limitContext;
   }
  }
  const baseDigest=previous.monitors?.digestPdf;
  const deer=state.agencies.PGC.extendedFirearms;
  if(baseDigest?.extendedContext&&digestText&&deer&&state.agencies.PGC.status==='Official publication checked.'){
   const digestContext=extendedDigestContext(digestText,deer);
   if(digestContext===baseDigest.extendedContext&&hash(digestPdf)!==baseDigest.fingerprint){
    state.monitors.digestPdf.fingerprint=hash(digestPdf);
    console.log('PGC digest revision verified against the official table and reviewed digest content.');
   }
  }
  const blocked=new Set();
  let digestListingVerified=false;
  for(const [id,source] of Object.entries(monitors)){
   let publication;
   try{publication=source.pdf?digestPdf:page(source.url)}catch{}
   const ok=checkMonitor(state,id,publication,checked,seedMonitors);
   if(id==='digest')digestListingVerified=ok;
   if(!ok)blocked.add(source.agency);
   if(seedMonitors&&!ok)throw Error('Cannot establish official monitor baseline: '+id);
   console.log(id+': '+state.monitors[id].status);
  }
  for(const agency of blocked){
   if(agency==='PGC'&&baseDigest&&state.monitors.digestPdf.fingerprint!==baseDigest.fingerprint)
    state.monitors.digestPdf={...baseDigest,status:'Review required. Revised digest retained for review.'};
   const candidate=state.agencies[agency];
   state.agencies[agency]={...previous.agencies[agency],
    ...(candidate.observedEdition?{observedEdition:candidate.observedEdition}:{}),
    status:'Review required. A related official source changed or could not be checked. Bundled rules retained.'};
   state.changes=[...state.changes.filter(change=>change.agency!==agency),
    ...previous.changes.filter(change=>change.agency===agency)]
    .sort((a,b)=>b.checked.localeCompare(a.checked)).slice(0,12);
  }
  const hoursVerified=checkHuntingHours(state,digestPdf,checked,digestListingVerified);
  if(state.huntingHours)console.log('PGC Hunting Hours: '+state.huntingHours.status);
  const body=storagePrefix+JSON.stringify(state)+';';
  const oldChanges=new Set(previous.changes.map(change=>JSON.stringify(change)));
  const changes=state.changes.filter(change=>!oldChanges.has(JSON.stringify(change)));
  console.log(changes.length?'New verified changes: '+JSON.stringify(changes):'No new verified rule changes.');
  if(body!==prior){
   if(dir&&!dir.startsWith('--')){
    if(process.argv.includes('--production'))productionBundle(dir,state);
    else bundle(dir,state);
   }else writeFileSync(statePath,body+'\n');
  }
  if(process.argv.includes('--production')&&(!hoursVerified||Object.values(state.agencies).some(agency=>agency.status!=='Official publication checked.'))){
   console.error('One or more official checks require review. Prior rules and successful verification dates retained for affected agencies.');
   process.exitCode=2;
  }
 }finally{rmSync(temp,{recursive:true,force:true})}
}
if(require.main===module)main();
module.exports={parse,evaluate,bundle,productionBundle,checkMonitor,digestConfirmsExtended,extendedDigestContext,checkHuntingHours};
