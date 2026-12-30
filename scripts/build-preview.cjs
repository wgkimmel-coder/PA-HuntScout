const {copyFileSync,cpSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,writeFileSync}=require('node:fs');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const {tmpdir}=require('node:os');
const {join,resolve}=require('node:path');

const source=resolve(__dirname,'..');
// The historical Scout browser tests use a local fixture, never a public build.
const productionMap=process.argv[3]==='--production-map';
const scoutFixture=process.argv[3]==='--scout-test-fixture';
if(process.argv[3]&&!scoutFixture&&!productionMap)throw Error('Unknown preview build option');
const output=process.argv[2]?resolve(process.argv[2]):mkdtempSync(join(tmpdir(),'keystone-preview-'));
if(process.argv[2])mkdirSync(output);
const assets=join(output,'assets');
mkdirSync(assets);

const dependencies=[
  ['leaflet','dist/leaflet.css','leaflet.css','https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'],
  ['leaflet','dist/leaflet.js','leaflet.js','https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'],
  ['proj4','dist/proj4.js','proj4.js','https://cdn.jsdelivr.net/npm/proj4@2.12.1/dist/proj4.js'],
  ['geotiff','dist-browser/geotiff.js','geotiff.js','https://cdn.jsdelivr.net/npm/geotiff@2.1.3/dist-browser/geotiff.js'],
];

let html=readFileSync(join(source,'huntscout-preview.html'),'utf8')
  .replace('<html lang="en">','<html lang="en" data-isolated-preview>')
  .replace('<a href="index.html">Saved data</a>','');
if(!scoutFixture){
  html=html.replace('data-isolated-preview>','data-isolated-preview data-scout-retired>')
    .replace('aria-label="Map and scouting"','aria-label="Map"')
    .replace('Include 10 m scouting elevation','Include 10 m elevation')
    .replace('Add elevation to a 2 km area for offline Scout.','Elevation is available for 2 km areas.')
    .replace('Download public-land boundaries for offline Scout screening.','Public-land boundaries are available offline.')
    .replace('Scout · Heading Up','Heading Up')
    .replace('map, GPS, scouting and download preferences','map, GPS and download preferences');
}
for(const [pkg,path,name,cdn] of dependencies){
  if(!html.includes(cdn))throw new Error('Preview dependency URL changed for '+pkg);
  copyFileSync(join(source,'node_modules',pkg,path),join(assets,name));
  html=html.replace(cdn,'assets/'+name);
}
cpSync(join(source,'node_modules/leaflet/dist/images'),join(assets,'images'),{recursive:true});
for(const [pkg,license] of [['leaflet','LICENSE'],['proj4','LICENSE.md'],['geotiff','LICENSE']]){
  copyFileSync(join(source,'node_modules',pkg,license),join(assets,pkg+'-LICENSE.txt'));
}
for(const name of ['field-layer-requests.js','field-deer-forecast.js','scouting-geometry.js','whitetail-scouting.js','field-regulation-update.js','field-shelters.js','field-trees.js','field-tracks.js','field-guide.js','field-wildlife-calls.js','field-whitetail-research.js','field-topo-guide.js','field-plants.js','field-mushrooms.js','field-gps.js','field-sos.js','field-tracks-recording.js','field-location.js','field-orientation.js','field-layout.js','field-layout.css','field-slope.js','field-slope-aspect.js','field-remoteness.js','field-timber-harvest.js','remoteness-pa-boundary.json','field-offline.js','field-records.js','field-drive.js','field-reference-layers.js','field-habitat-access.js','forest-stand-age.js','tree-species-distribution.js','field-attractions.js','field-stream-conditions.js','field-hunter-access.js','field-elevation-profile.js','field-wind-scent.js','field-terrain-visibility.js','field-historical-imagery.js','outdoor-waterfalls.json','outdoor-springs.json','field-kml.js'])copyFileSync(join(source,name),join(output,name));
writeFileSync(join(output,'index.html'),html);
const mapReferences=join(output,'map-references-v1');
mkdirSync(mapReferences,{recursive:true});
for(const name of readdirSync(join(source,'map-references-v1')))
 copyFileSync(join(source,'map-references-v1',name),join(mapReferences,name));
cpSync(join(source,'forest-stand-age-v1'),join(output,'forest-stand-age-v1'),{recursive:true});
cpSync(join(source,'tree-species-v1'),join(output,'tree-species-v1'),{recursive:true});
copyFileSync(join(source,'terrain-viewer.html'),join(output,'terrain-viewer.html'));
const photos='field-guide-photos';
cpSync(join(source,photos),join(output,photos),{recursive:true});
const photoPaths=readdirSync(join(source,photos)).sort().map(name=>photos+'/'+name);
cpSync(join(source,'vendor'),join(output,'vendor'),{recursive:true});
const hash=createHash('sha256');
const shellVersionFiles=['index.html','terrain-viewer.html','field-layer-requests.js','field-deer-forecast.js','vendor/astronomy-engine-2.1.19.js','field-slope.js','field-slope-aspect.js','field-remoteness.js','field-timber-harvest.js','remoteness-pa-boundary.json','field-offline.js','field-records.js','field-drive.js','field-reference-layers.js','field-habitat-access.js','forest-stand-age.js','tree-species-distribution.js','field-attractions.js','field-stream-conditions.js','field-hunter-access.js','field-elevation-profile.js','field-wind-scent.js','field-terrain-visibility.js','field-historical-imagery.js','outdoor-waterfalls.json','outdoor-springs.json','field-kml.js','field-layout.js','field-layout.css',
  'field-regulation-update.js','field-shelters.js','field-trees.js','field-tracks.js','field-guide.js','field-wildlife-calls.js','field-whitetail-research.js','field-topo-guide.js','field-plants.js','field-mushrooms.js','field-gps.js','field-sos.js','field-tracks-recording.js','field-location.js','field-orientation.js','vendor/leaflet-rotate.js','scouting-geometry.js','whitetail-scouting.js',...photoPaths,...dependencies.map(([, ,name])=>'assets/'+name)];
if(productionMap){
 html=html.replace('data-scout-retired','data-scout-retired data-production-map')
  .replace('<title>Keystone Fieldcraft — Development</title>','<title>Keystone Fieldcraft</title>');
 writeFileSync(join(output,'index.html'),html);
 execFileSync(process.execPath,[join(source,'scripts','build-guide-pdfs.cjs'),output],{stdio:'inherit'});
 for(const file of readdirSync(join(output,'guide-pdfs')).sort()){
  photoPaths.push('guide-pdfs/'+file);
  shellVersionFiles.push('guide-pdfs/'+file);
 }
}
const versionedFiles=shellVersionFiles.filter(name=>/\.(css|js|pdf)$/.test(name));
const worker=readFileSync(join(source,'preview-offline-worker.js'),'utf8');
hash.update(worker);
for(const name of shellVersionFiles)hash.update(readFileSync(join(output,name)));
const version=hash.digest('hex').slice(0,20);
html=html.replace('data-isolated-preview','data-isolated-preview data-shell-version="'+version+'"');
for(const name of versionedFiles)html=html.replace('="'+name+'"','="'+name+'?v='+version+'"');
writeFileSync(join(output,'index.html'),html);
writeFileSync(join(output,'preview-offline-worker.js'),worker.replaceAll('__SHELL_VERSION__',version)
  .replace('/* VERSIONED_FILES */',versionedFiles.map(name=>JSON.stringify(name)+',').join(' '))
  .replace('/* GUIDE_PHOTOS */',photoPaths.map(path=>JSON.stringify(path)+',').join(' ')));
console.log(output);
