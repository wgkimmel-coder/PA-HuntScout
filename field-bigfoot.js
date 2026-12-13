(function(root){
 const limit=10*1024*1024,countLimit=5000,namespace='http://www.opengis.net/kml/2.2';
 const publisher='https://www.pabigfoot.com/pennsylvaniainteractivebigfootsightingsmap.html';
 const exportUrl='https://www.google.com/maps/d/kml?mid=1YM1KNTl1F18yPhzWzTlg9gciPuU&forcekml=1';
 const decoder=new TextDecoder('utf-8',{fatal:true});

 async function extract(bytes){
  const zip=new DataView(bytes);
  if(zip.byteLength<4||zip.getUint32(0,true)!==0x04034b50)return decoder.decode(bytes);
  // Read the central directory. Accept one KML member, never extract paths.
  let end=zip.byteLength-22;
  for(;end>=Math.max(0,zip.byteLength-65557);end--){
   if(zip.getUint32(end,true)===0x06054b50&&end+22+zip.getUint16(end+20,true)===zip.byteLength)break;
  }
  const fail=()=>{throw Error('Invalid or unsupported KMZ archive.')};
  if(end<0||end<zip.byteLength-65557)fail();
  const entries=zip.getUint16(end+10,true),central=zip.getUint32(end+16,true);
  if(!entries||entries>32||zip.getUint16(end+4,true)||zip.getUint16(end+6,true)||
    zip.getUint16(end+8,true)!==entries||central+zip.getUint32(end+12,true)!==end)fail();
  let next=central,member,expanded=0;
  for(let i=0;i<entries;i++){
   if(next+46>end||zip.getUint32(next,true)!==0x02014b50)fail();
   const flags=zip.getUint16(next+8,true),method=zip.getUint16(next+10,true);
   const size=zip.getUint32(next+20,true),expected=zip.getUint32(next+24,true);
   const nameLen=zip.getUint16(next+28,true),head=zip.getUint32(next+42,true);
   const following=next+46+nameLen+zip.getUint16(next+30,true)+zip.getUint16(next+32,true);
   expanded+=expected;
   if(following>end||expanded>limit||head+30>central||zip.getUint16(next+34,true)||
     (flags&1)||zip.getUint32(head,true)!==0x04034b50)fail();
   const name=decoder.decode(bytes.slice(next+46,next+46+nameLen));
   const localNameLen=zip.getUint16(head+26,true);
   const start=head+30+localNameLen+zip.getUint16(head+28,true);
   if(start+size>central||decoder.decode(bytes.slice(head+30,head+30+localNameLen))!==name||
      zip.getUint16(head+8,true)!==method||zip.getUint16(head+6,true)!==flags||
      /[\\:\x00-\x1f]/.test(name)||name.startsWith('/')||
      name.split('/').some(part=>part==='..'||part==='.'))fail();
   if(/\.kml$/i.test(name)){
    if(member||![0,8].includes(method))fail();
    member={start,size,expected,method};
   }
   next=following;
  }
  if(!member||next!==end)fail();
  const payload=bytes.slice(member.start,member.start+member.size);
  if(!member.method){
   if(payload.byteLength!==member.expected)fail();
   return decoder.decode(payload);
  }
  let decompressor;
  try{decompressor=new root.DecompressionStream('deflate-raw')}
  catch{throw Error('This browser supports KML import only. Download the KML version.')}
  const reader=new Blob([payload]).stream().pipeThrough(decompressor).getReader();
  let total=0,xml='';
  try{
   for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    total+=value.byteLength;
    if(total>member.expected||total>limit)fail();
    xml+=decoder.decode(value,{stream:true});
   }
   if(total!==member.expected)fail();
   return xml+decoder.decode();
  }finally{await reader.cancel().catch(()=>{})}
 }

 const direct=(node,name)=>Array.from(node.children).find(child=>child.localName===name&&child.namespaceURI===namespace);
 const counties=new Set(('Adams,Allegheny,Armstrong,Beaver,Bedford,Berks,Blair,Bradford,Bucks,Butler,Cambria,Cameron,Carbon,Centre,Chester,Clarion,Clearfield,Clinton,Columbia,Crawford,Cumberland,Dauphin,Delaware,Elk,Erie,Fayette,Forest,Franklin,Fulton,Greene,Huntingdon,Indiana,Jefferson,Juniata,Lackawanna,Lancaster,Lawrence,Lebanon,Lehigh,Luzerne,Lycoming,McKean,Mercer,Mifflin,Monroe,Montgomery,Montour,Northampton,Northumberland,Perry,Philadelphia,Pike,Potter,Schuylkill,Snyder,Somerset,Sullivan,Susquehanna,Tioga,Union,Venango,Warren,Washington,Wayne,Westmoreland,Wyoming,York').toLowerCase().split(','));
 function attributes(mark){
  const description=direct(mark,'description')?.textContent.slice(0,8192)||'';
  const countyPattern=/(?:^|[\s>])([a-z]+)\s+County\b/gi;
  const county=Array.from(description.matchAll(countyPattern),match=>match[1].toLowerCase()).find(name=>counties.has(name));
  const when=direct(mark,'TimeStamp');
  const date=(when&&direct(when,'when')?.textContent.trim())||
   description.match(/\b(?:report date|date)\s*:\s*(\d{4}-\d{2}-\d{2})(?!\d)/i)?.[1];
  const dateISO=date?.match(/^\d{4}-\d{2}-\d{2}(?=$|T)/)?.[0];
  const instant=dateISO&&new Date(dateISO);
  const validDate=instant&&Number.isFinite(+instant)&&instant.toISOString().startsWith(dateISO);
  const reportNumber=description.match(/https:\/\/(?:www\.)?bfro\.net\/GDB\/show_report\.asp\?id=(\d{1,8})(?=["'<\s&]|$)/i)?.[1];
  return {county:county||null,date:validDate?dateISO:null,reportNumber:reportNumber||null};
 }
 async function parse(file){
  if(!file?.size||file.size>limit)throw Error('Choose a KML or KMZ file of 10 MiB or less.');
  const xml=await extract(await file.arrayBuffer());
  if(/<!\s*(?:DOCTYPE|ENTITY)/i.test(xml))throw Error('KML document types and entities are unsupported.');
  const doc=new DOMParser().parseFromString(xml,'application/xml');
  if(doc.documentElement.localName!=='kml'||doc.documentElement.namespaceURI!==namespace||
     doc.getElementsByTagName('parsererror').length)throw Error('Invalid KML document.');
  const marks=doc.getElementsByTagNameNS(namespace,'Placemark');
  if(marks.length>countLimit)throw Error('KML exceeds the 5,000 placemark limit.');
  const records=[];
  for(const mark of marks){
   const shapes=Array.from(mark.children).filter(child=>/^(Point|Polygon|LineString|MultiGeometry|Model|Track|MultiTrack)$/.test(child.localName));
   if(shapes.length!==1||shapes[0].localName!=='Point'||shapes[0].namespaceURI!==namespace)continue;
   const coordinates=direct(shapes[0],'coordinates')?.textContent.trim();
   if(!coordinates||!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+),[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:,[+-]?(?:\d+(?:\.\d+)?|\.\d+))?$/.test(coordinates))continue;
   const [lng,lat]=coordinates.split(',').map(Number);
   if(!Number.isFinite(lat)||!Number.isFinite(lng)||lat<39.7||lat>42.4||lng< -80.6||lng> -74.6)continue;
   // Coarsen exact coordinates before retaining them. Preserve every separate record.
   records.push({lat:Math.round(lat*100)/100,lng:Math.round(lng*100)/100,...attributes(mark)});
  }
  if(!records.length)throw Error('No valid Pennsylvania-area point placemarks found.');
  return {records,skipped:marks.length-records.length};
 }

 function initialize(map,L,menu){
  if(!document.documentElement.hasAttribute('data-isolated-preview'))return;
  const layer=L.layerGroup(),path=new URL('.',location.href).pathname;
  const key='keystone-personal-bigfoot-v1:'+path;
  const section=document.createElement('section');
  section.className='layerGroup';
  function node(tag,text){
   const el=document.createElement(tag);
   if(text)el.textContent=text;
   return el;
  }
  function link(title,url){
   const el=node('a',title);
   el.href=url;el.target='_blank';el.rel='noopener noreferrer';
   return el;
  }
  const label=node('label'),toggle=node('input');
  toggle.type='checkbox';
  label.append(toggle,' PA Bigfoot Sightings');
  const controls=node('details'),file=node('input'),status=node('p');
  file.type='file';file.accept='.kml,.kmz,application/vnd.google-earth.kml+xml,application/vnd.google-earth.kmz';
  file.setAttribute('aria-label','Import personal Bigfoot KML or KMZ');
  status.setAttribute('role','status');
  const remove=node('button','Remove imported sightings'),showMap=node('button','Show imported sightings');
  remove.type=showMap.type='button';
  controls.append(node('summary','Manage personal Bigfoot import'),
   node('p','Reported encounters. Import a copy you may use under the source terms. Coordinates are approximate. Data stays in this browser.'),
   link('PA Bigfoot Encounters source',publisher),node('br'),link('Download source KML',exportUrl),node('br'),file,showMap,remove,status);
  const coverage=node('p');
  coverage.setAttribute('role','status');
  coverage.hidden=true;
  section.append(node('h3','Reported sightings'),label,coverage,controls);
  menu.append(section);

  let saved;
  try{saved=JSON.parse(localStorage.getItem(key))}catch{}
  let records=Array.isArray(saved?.records)?saved.records.slice(0,countLimit).filter(record=>
   Number.isFinite(record?.lat)&&Number.isFinite(record?.lng)&&record.lat>=39.7&&record.lat<=42.4&&
   record.lng>= -80.6&&record.lng<= -74.6).map(record=>({
    lat:Math.round(record.lat*100)/100,lng:Math.round(record.lng*100)/100,
    county:counties.has(record.county)?record.county:null,
    date:typeof record.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(record.date)?record.date:null,
    reportNumber:typeof record.reportNumber==='string'&&/^\d{1,8}$/.test(record.reportNumber)?record.reportNumber:null,
   })):[];
  function update(){
   toggle.disabled=showMap.disabled=remove.disabled=!records.length;
   status.textContent=records.length?records.length+' imported sightings':'No personal sightings imported.';
  }
  function popup(group){
   const content=node('div'),title=node('strong','Reported Bigfoot sighting');
   const detail=node('p'),counter=node('span'),back=node('button','Previous'),next=node('button','Next');
   back.type=next.type='button';
   let index=0;
   function show(){
    const r=group[index];
    detail.replaceChildren();
    if(r.date)detail.append(node('div','Reported date '+r.date));
    if(r.county)detail.append(node('div',r.county[0].toUpperCase()+r.county.slice(1)+' County'));
    detail.append(node('div','Approximate location '+r.lat.toFixed(2)+', '+r.lng.toFixed(2)),
     r.reportNumber?link('Original BFRO report','https://www.bfro.net/GDB/show_report.asp?id='+r.reportNumber):link('PA Bigfoot Encounters source',publisher));
    counter.textContent=(index+1)+' of '+group.length;
    back.disabled=index===0;next.disabled=index===group.length-1;
   }
   content.append(title,detail);
   if(group.length>1)content.append(back,' ',counter,' ',next);
   back.onclick=()=>{index--;show()};next.onclick=()=>{index++;show()};
   show();return content;
  }
  function render(){
   coverage.hidden=true;
   if(!toggle.checked)return;
   layer.clearLayers();
   const visible=map.getBounds().pad(.15),zoom=map.getZoom(),groups=new Map();
   for(const row of records){
    if(!visible.contains([row.lat,row.lng]))continue;
    const p=map.project([row.lat,row.lng],zoom);
    const id=zoom>=15?row.lat+','+row.lng:Math.floor(p.x/48)+','+Math.floor(p.y/48);
    if(!groups.has(id))groups.set(id,[]);
    groups.get(id).push(row);
   }
   if(!groups.size){
    coverage.textContent='No imported sightings in this view. Open Manage personal Bigfoot import to show them.';
    coverage.hidden=false;
   }
   for(const group of groups.values()){
    const center=group.reduce(([y,x],r)=>[y+r.lat/group.length,x+r.lng/group.length],[0,0]);
    const icon=node('span','👣'+(group.length>1?' '+group.length:''));
    const marker=L.marker(center,{icon:L.divIcon({html:icon,className:'bigfoot-marker',iconSize:[36,32]}),
     title:group.length===1?'Reported Bigfoot sighting':group.length+' reported Bigfoot sightings'});
    if(zoom<15&&group.length>1)marker.on('click',()=>map.setView(center,Math.min(zoom+2,15)));
    else marker.bindPopup(()=>popup(group),{className:'bigfoot-popup'});
    layer.addLayer(marker);
   }
  }
  toggle.onchange=()=>{
   if(toggle.checked){layer.addTo(map);render()}else{layer.remove();layer.clearLayers();coverage.hidden=true}
  };
  showMap.onclick=()=>{
   if(!records.length)return;
   toggle.checked=true;
   const area=L.latLngBounds(records.map(record=>[record.lat,record.lng]));
   map.fitBounds(area,{padding:[24,24],maxZoom:15,animate:false});
   toggle.onchange();
  };
  map.on('moveend',render);
  file.onchange=async()=>{
   const selected=file.files[0];
   if(!selected)return;
   file.disabled=showMap.disabled=remove.disabled=true;
   status.textContent='Reading local file…';
   try{
    const result=await parse(selected);
    localStorage.setItem(key,JSON.stringify({records:result.records}));
    records=result.records;
    update();render();
    if(result.skipped)status.textContent+=' · '+result.skipped+' non-point or invalid placemarks skipped.';
   }catch(error){update();status.textContent=error.message||'Import failed.'}
   finally{file.disabled=false;file.value=''}
  };
  remove.onclick=()=>{
   try{localStorage.removeItem(key)}catch{status.textContent='Could not remove local data.';return}
   records=[];toggle.checked=false;toggle.onchange();update();
  };
  update();
  return {
   selected:()=>toggle.checked,
   restore(enabled){
    toggle.checked=enabled===true&&records.length>0;
    toggle.onchange();
   },
  };
 }
 root.keystoneBigfoot={initialize};
})(globalThis);
