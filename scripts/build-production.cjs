const {copyFileSync, mkdirSync, readFileSync, writeFileSync}=require('node:fs');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const {resolve,join}=require('node:path');

const source=resolve(__dirname,'..');
const appName='Keystone Fieldcraft',appVersion='1.3.37';
if(!process.argv[2])throw Error('Specify an empty production staging directory');
const output=resolve(process.argv[2]);
mkdirSync(output);
const field=join(output,'field');
execFileSync(process.execPath,[join(__dirname,'build-preview.cjs'),field,'--production-map']);
const files=['icon.svg','icon-192.png','icon-512.png','journal-patterns.js'];
for(const name of files)copyFileSync(join(source,name),join(output,name));
for(const name of ['supabase-2.49.4.js','supabase-2.49.4.LICENSE'])copyFileSync(join(source,'vendor',name),join(output,name));
for(const name of ['leaflet.css','leaflet.js'])copyFileSync(join(field,'assets',name),join(output,name));
const manifest=JSON.parse(readFileSync(join(source,'manifest.webmanifest'),'utf8'));
manifest.name=appName;
manifest.short_name=appName;
const manifestBody=JSON.stringify(manifest);
writeFileSync(join(output,'manifest.webmanifest'),manifestBody);
const original=readFileSync(join(source,'index.html'),'utf8');
const mapVersion=readFileSync(join(field,'index.html'),'utf8').match(/data-shell-version="([^"]+)"/)[1];
// A previously installed field worker only handles known shell navigation paths.
const mapEntry='map-'+mapVersion+'.html';
copyFileSync(join(field,'index.html'),join(field,mapEntry));
const release=createHash('sha256').update(original).update(readFileSync(join(source,'journal-patterns.js'))).update(mapVersion).update(appName).update(appVersion).update(manifestBody).digest('hex').slice(0,16);
const html=original.replace(/huntscout-preview\.html\?embedded=1&v=\d+&mode=Map/g,'field/'+mapEntry+'?embedded=1&v='+mapVersion+'&mode=Map')
 .replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@2\.49\.4\/dist\/umd\/supabase\.js/g,'supabase-2.49.4.js?v='+release)
 .replaceAll('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css','leaflet.css?v='+release)
 .replaceAll('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js','leaflet.js?v='+release)
  .replace('src="journal-patterns.js"','src="journal-patterns.js?v='+release+'"')
 .replace('<title>PA HuntScout</title>','<title>'+appName+' '+appVersion+'</title>')
 .replace('<h1>PA HuntScout</h1><div>Layer recovery · v1.2.7 beta</div>','<h1>'+appName+'</h1><div>Version '+appVersion+'</div>')
 .replace('Install HuntScout','Install '+appName)
 .replace('href="./manifest.webmanifest"','href="./manifest.webmanifest?v='+release+'"')
 .replace("'./sw.js'","'./sw.js?v="+release+"'");
if(!html.includes('field/'+mapEntry+'?embedded=1&v='+mapVersion)||!html.includes('supabase-2.49.4.js?v='+release)||!html.includes('<h1>'+appName+'</h1><div>Version '+appVersion+'</div>'))
 throw Error('Production shell aliases no longer match');
writeFileSync(join(output,'index.html'),html);
const rootWorker=readFileSync(join(source,'sw.js'),'utf8')
 .replace('huntscout-shell-123','huntscout-shell-'+release)
 .replace("'./manifest.webmanifest'","'./manifest.webmanifest?v="+release+"'")
 .replace("'./index.html',","'./index.html','./journal-patterns.js?v="+release+"','./supabase-2.49.4.js?v="+release+"','./leaflet.js?v="+release+"','./leaflet.css?v="+release+"',")
 .replace("if(e.request.mode!=='navigate'||url.origin!==self.location.origin)return;",
  "if(url.origin!==self.location.origin)return;if(e.request.mode!=='navigate'){if(['journal-patterns.js','supabase-2.49.4.js','leaflet.js','leaflet.css','manifest.webmanifest'].some(asset=>url.href===new URL(asset+'?v="+release+"',self.registration.scope).href))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));return}");
writeFileSync(join(output,'sw.js'),rootWorker);
console.log(output,release,mapVersion);
