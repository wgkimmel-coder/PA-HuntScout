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
const initial={
 PGC:{edition:'2026-27',rule:['Oct. 17-Dec. 24','2','6']},
 PFBC:{edition:'2026',rule:['Jan. 1 through March 14 and May 2 through Dec. 31','15','6']},
};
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
function parse(agency,publication){
 if(agency==='PGC'){
  const main=single(publication,/<main\b[^>]*>([\s\S]*?)<\/main>/gi)[1];
  const text=htmlText(main);
  const edition=single(text,/\b(20\d{2}-\d{2}) Seasons and Bag Limits\b/g)[1];
  const active=text.slice(text.indexOf(edition+' Seasons and Bag Limits'));
  const row=single(active,/RUFFED GROUSE ((?:Oct\.) \d{1,2}-(?:Dec\.) \d{1,2}) \((\d{1,2}) daily, (\d{1,2}) possession\) RABBIT \(Cottontail\)/g);
  return {edition,rule:row.slice(1),context:hash(text.replace(row[0],'[PGC grouse row]'))};
 }
 const pages=publication.split('\f');
 const edition=single(normalize(pages[0]),/\b(20\d{2}) Pennsylvania Fishing Summary\b/gi)[1];
 const page=single(publication,/COMMONWEALTH INLAND WATERS-(20\d{2})/g);
 if(page[1]!==edition)throw Error('PFBC cover and statewide table disagree');
 const inland=pages.find(text=>text.includes(page[0]));
 const row=single(inland,/^\s*Walleye and Saugeye \(Hybrids\)\s+(Jan\. 1 through March 14 and May 2 through Dec\. 31)\s+(\d{1,2}) inches\s+(\d{1,2})\s*$/gm);
 return {edition,rule:row.slice(1),context:hash(normalize(publication.replace(row[0],'[PFBC statewide walleye row]')))};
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
  const {text,pdfHash}=typeof publication==='string'?{text:publication}:publication||{};
  const parsed=parse(agency,text);
  if(!validRule(agency,parsed.rule))throw Error('Official rule values outside supported bounds');
  const base=state.agencies[agency];
  const knownContext=parsed.context===base.context||base.contexts?.includes(parsed.context);
  const identicalPdf=pdfHash&&pdfHash===base.pdfHash&&same(base.rule,parsed.rule);
  if(parsed.edition!==base.edition||(!knownContext&&!identicalPdf)){
   base.status='Review required. Official publication differs outside the supported rule row. Bundled rules retained.';
   base.observedEdition=parsed.edition;
   return;
  }
  if(!same(base.rule,parsed.rule)){
   state.changes.unshift({agency,rule:names[agency],before:describe(agency,base.rule),after:describe(agency,parsed.rule),
    effective:effective(agency,base.edition,parsed.rule),source:sources[agency],checked});
   state.changes=state.changes.slice(0,12);
   base.rule=parsed.rule;
  }
  if(identicalPdf&&!knownContext)base.contexts=[...new Set([...(base.contexts||[]),parsed.context])].slice(-6);
  if(pdfHash)base.pdfHash=pdfHash;
  delete base.observedEdition;
  base.checked=checked;
  if(checkedAt)base.checkedAt=checkedAt;
  base.status='Official publication checked.';
 }catch{
  state.agencies[agency].status='Official publication unavailable or ambiguous. Bundled rules retained.';
 }
}
function download(agency,dir){
 const args=['--fail','--silent','--show-error','--location','--proto','=https','--connect-timeout','8','--max-time','25','--retry','2'];
 if(agency==='PGC')return execFileSync('curl',[...args,sources.PGC],{encoding:'utf8'});
 const path=join(dir,'summary.pdf');
 execFileSync('curl',[...args,'--output',path,sources.PFBC]);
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
function main(){
 const [statePath,dir]=process.argv.slice(2);
 const seed=process.argv.includes('--seed');
 const temp=mkdtempSync(join(tmpdir(),'keystone-monthly-regulations-'));
 const prior=seed?'':readFileSync(statePath,'utf8').trim();
 if(!seed&&(!prior.startsWith(storagePrefix)||!prior.endsWith(';')))throw Error('Invalid bundled regulation state');
 const state=seed?{agencies:{},changes:[]}:JSON.parse(prior.slice(storagePrefix.length,-1));
 const checkedAt=new Date().toISOString();
 const checked=checkedAt.slice(0,10);
 try{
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
    try{publication=download(agency,temp)}catch{}
    evaluate(state,agency,publication,checked,checkedAt);
   }
   console.log(agency+': '+state.agencies[agency].status);
  }
  const body=storagePrefix+JSON.stringify(state)+';';
  if(body===prior)return;
  if(dir&&dir!=='--seed')bundle(dir,state);
  else writeFileSync(statePath,body+'\n');
 }finally{rmSync(temp,{recursive:true,force:true})}
}
if(require.main===module)main();
module.exports={parse,evaluate,bundle};
