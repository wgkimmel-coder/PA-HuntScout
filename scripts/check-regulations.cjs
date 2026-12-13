// Check the official edition covers. Changes require review before updating the bundled rules.
const {execFileSync}=require('node:child_process');
const {mkdtempSync,rmSync}=require('node:fs');
const {tmpdir}=require('node:os');
const {join}=require('node:path');
require('../field-guide.js');

const {hunting,fishing}=keystoneFieldGuide.regulationEditions;
const directory=mkdtempSync(join(tmpdir(),'keystone-regulations-'));
function download(url,args=[]){
  return execFileSync('curl',['--fail','--silent','--show-error','--location',
    '--connect-timeout','8','--max-time','25','--retry','2',...args,url],{encoding:'utf8',maxBuffer:10_000_000});
}

try{
  const html=download(hunting.source);
  const heading=html.match(/\b(20\d{2})\s*[-–]\s*(\d{2})\s+Seasons and Bag Limits\s*<\/h[1-6]>/i);
  const pdf=join(directory,'summary.pdf');
  download(fishing.source.split('#')[0],['--output',pdf]);
  const cover=execFileSync('pdftotext',['-f','1','-l','1','-layout',pdf,'-'],{encoding:'utf8'});
  const coverYear=cover.match(/\b(20\d{2})\s+Pennsylvania\s+Fishing Summary\b/i)?.[1];
  const verified=[
    ['PGC',heading?.[0].split('<')[0].trim(),heading&&Number(heading[1])===hunting.startYear
      &&Number(heading[2])===(hunting.startYear+1)%100],
    ['PFBC',coverYear,Number(coverYear)===fishing.startYear],
  ];
  for(const [agency,edition,matched] of verified){
    if(matched)console.log(agency+' official edition matches the bundled rules: '+edition);
    else{
      console.error(agency+' edition needs review. Official edition: '+(edition||'could not verify'));
      process.exitCode=1;
    }
  }
}finally{
  rmSync(directory,{recursive:true,force:true});
}
