const {createServer}=require('node:http');
const {readFile,mkdir}=require('node:fs/promises');
const {join,resolve,extname}=require('node:path');
const {existsSync}=require('node:fs');
const {chromium}=require('playwright');

const guides=[
 {title:'Wild Edibles',file:'wild-edibles',count:34},
 {title:'Mushrooms',file:'mushrooms',count:30},
 {title:'Tree Identification',file:'tree-identification',count:30},
 {title:'Whitetail Research',file:'whitetail-research',count:10},
 {title:'Reading Topographic Maps',file:'reading-topographic-maps',count:12},
];
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const printStyles=`
 body{margin:0;color:#20251f;background:#fff;font:10.5pt/1.35 Arial,sans-serif}
 .sheet{width:7.5in}
 .sheet+.sheet{break-before:page}
 h1{font-size:25pt;margin:0 0 16px;color:#243e2b}
 h2{font-size:20pt;margin:0 0 10px;color:#243e2b}
 h3,dt{font-size:11pt;font-weight:bold;margin:9px 0 2px;color:#243e2b}
 p,dl{margin:0 0 7px}
 dd{margin:0 0 8px}
 ul{padding-left:19px;margin:5px 0}
 a{color:#213f66;text-decoration:underline}
 .photos{display:grid;grid-template-columns:repeat(var(--count),minmax(0,1fr));gap:12px;margin:9px 0 12px}
 figure{margin:0}
 figure:has(svg){display:inline-block;width:49%;vertical-align:top;margin:8px 0}
 figure img{display:block;width:100%;height:205px;object-fit:contain;object-position:center}
 figcaption{font-size:8.5pt;text-align:center;margin-top:4px;overflow-wrap:anywhere}
 .terrain-plate img{height:auto;max-height:780px;margin:12px auto}
 .terrain-plate figcaption{text-align:left;font-size:10pt}
 .contents{columns:2;column-gap:24px;list-style:none;padding:0}
 .contents li{break-inside:avoid;margin:0 0 8px}
 .contents a{display:flex;justify-content:space-between;gap:6px}
`;

async function readProfiles(page,{title,count}){
 const guide=page.locator('#fieldGuide');
 await page.locator('#mobileTools').click();
 await page.locator('#toolsFieldGuide').click();
 await guide.getByRole('button',{name:title,exact:true}).click();
 const tiles=guide.locator('#guideBrowse button');
 if(await tiles.count()!==count)throw Error(title+' profile count changed');
 const profiles=[];
 for(let i=0;i<count;i++){
  const tile=tiles.nth(i);
  await tile.waitFor();
  await tile.evaluate(button=>button.click());
  const name=await guide.locator('#guidePageTitle').innerText();
  const profile=await guide.locator('#guideReader').evaluate(reader=>{
   const copy=reader.cloneNode(true);
   for(const image of copy.querySelectorAll('img')){
    image.src=image.src;
    image.removeAttribute('loading');
   }
   const figures=[...copy.querySelectorAll('figure:has(img)')];
   if(figures.length&&figures.every(figure=>figure.classList.contains('guide-terrain-photo'))){
    const conceptual=[],plates=[];
    for(const figure of figures){
     figure.querySelector('a').remove();
     figure.remove();
     (figure.classList.contains('guide-terrain-concept')?conceptual:plates).push(figure.outerHTML);
    }
    const sections=[...copy.querySelectorAll('.guide-terrain-section')];
    const chapterPages=[];
    for(let i=0;i<sections.length;i+=4)
     chapterPages.push(sections.slice(i,i+4).map(section=>section.outerHTML).join(''));
    const sources=copy.querySelector('ul').outerHTML;
    chapterPages[chapterPages.length-1]+='<h3>Sources</h3>'+sources;
    return {content:chapterPages[0],continuation:chapterPages.slice(1),plates,conceptual};
   }
   const gallery=document.createElement('div');
   gallery.className='photos';
   gallery.style.setProperty('--count',figures.length);
   if(figures.length){
    figures[0].before(gallery);
    gallery.append(...figures);
   }
   return {content:copy.innerHTML};
  });
  profiles.push({name,...profile});
  await guide.locator('#guideBack').evaluate(button=>button.click());
  await tiles.first().waitFor();
 }
 await guide.locator('#guideBack').click();
 await guide.locator('#guideExit button').click();
 await page.locator('#toolsDialog').getByRole('button',{name:'Back to map'}).click();
 return profiles;
}

async function writeGuide(page,directory,guide,profiles){
 const entries=[],sheets=[];
 let pageNumber=2;
 for(const [i,{name,content,continuation=[],plates=[],conceptual=[]}] of profiles.entries()){
  entries.push(`<li><a href="#profile-${i}">${escape(name)} <span>${pageNumber}</span></a></li>`);
  for(const [index,diagram] of conceptual.entries()){
   sheets.push(`<article class="sheet terrain-plate"${index===0?' id="profile-'+i+'"':''}><h2>${escape(name)} · Concept ${index+1}</h2>${diagram}</article>`);
   pageNumber++;
  }
  sheets.push(`<article class="sheet"${conceptual.length?'':' id="profile-'+i+'"'}><h2>${escape(name)}</h2>${content}</article>`);
  pageNumber++;
  for(const part of continuation){
   sheets.push(`<article class="sheet"><h2>${escape(name)} · continued</h2>${part}</article>`);
   pageNumber++;
  }
  for(const [index,plate] of plates.entries()){
   sheets.push(`<article class="sheet terrain-plate"><h2>${escape(name)} · Plate ${index+1}</h2>${plate}</article>`);
   pageNumber++;
  }
 }
 await page.setContent(`<!doctype html><html lang="en"><meta charset="utf-8"><title>Keystone Fieldcraft · ${guide.title}</title>
  <style>${printStyles}</style><main>
  <section class="sheet"><h1>Keystone Fieldcraft · ${guide.title}</h1><h2>Contents</h2>
  <ul class="contents">${entries.join('')}</ul></section>${sheets.join('')}</main></html>`);
 await page.evaluate(async()=>{
  await Promise.all([...document.images].map(async image=>{
   await image.decode();
   // Embed print-sized JPEGs to keep the offline download small.
   const limit=image.closest('.terrain-plate')?1600:520;
   const scale=Math.min(1,limit/Math.max(image.naturalWidth,image.naturalHeight));
   const canvas=document.createElement('canvas');
   canvas.width=Math.round(image.naturalWidth*scale);
   canvas.height=Math.round(image.naturalHeight*scale);
   const context=canvas.getContext('2d');
   context.fillStyle='white';
   context.fillRect(0,0,canvas.width,canvas.height);
   context.drawImage(image,0,0,canvas.width,canvas.height);
   image.src=canvas.toDataURL('image/jpeg',image.closest('.terrain-plate')?.79:.86);
   await image.decode();
  }));
 });
 const overflow=await page.locator('.sheet').evaluateAll(sheets=>sheets.findIndex(sheet=>sheet.offsetHeight>956));
 if(overflow!==-1)throw Error(guide.title+' overflows printed page '+(overflow+1));
 const footer=`<div style="font:9pt Arial;color:#374738;width:100%;padding:0 .5in;display:flex;justify-content:space-between">
  <span>Keystone Fieldcraft · ${guide.title}</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`;
 await page.pdf({path:join(directory,'keystone-'+guide.file+'.pdf'),format:'Letter',
  margin:{top:'.5in',right:'.5in',bottom:'.5in',left:'.5in'},displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:footer});
}

async function main(){
 if(!process.argv[2])throw Error('Specify a staged field build');
 const root=resolve(process.argv[2]);
 const directory=join(root,'guide-pdfs');
 await mkdir(directory,{recursive:true});
 const selected=process.argv[3]?guides.filter(guide=>guide.file===process.argv[3]):guides;
 if(!selected.length)throw Error('Unknown guide identifier');
 const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/print'){res.writeHead(200,{'Content-Type':'text/html'}).end();return}
  const file=resolve(root,'.'+(path==='/'?'/index.html':path));
  try{
   if(!file.startsWith(root+'/'))throw Error('outside build');
   const bytes=await readFile(file);
   res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'}).end(bytes);
  }catch{res.writeHead(404).end()}
 });
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 let browser;
 try{
  const system='/usr/bin/chromium';
  const executablePath=process.env.KEYSTONE_CHROMIUM||(existsSync(system)?system:undefined);
  browser=await chromium.launch({executablePath});
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const origin='http://127.0.0.1:'+server.address().port;
  await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  const guidePage=await context.newPage(),printPage=await context.newPage();
  await guidePage.goto(origin);
  await printPage.goto(origin+'/print');
  for(const guide of selected)await writeGuide(printPage,directory,guide,await readProfiles(guidePage,guide));
 }finally{
  await browser?.close();
  server.close();
 }
}
main().catch(error=>{console.error(error);process.exitCode=1});
