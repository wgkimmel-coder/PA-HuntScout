(function(root){
 const origin='map-references-v1/';
 const text=(value)=>String(value??'').trim();
 const habitatSource='https://pgcmaps.pa.gov/arcgis/rest/services/PGC/Kiosk2/MapServer/3';
 const habitatColors={foodPlot:'#ffbd47',managed:'#67e6ad'};
 const habitatClasses={
  F:'Food Plot',FH:'Food Plot / Hedgerow Complex',WSG:'Warm Season Grasses',
  CSM:'Cool Season Mix',G:'Small Grains',WSF:'Warm Season Forage',
  CSP:'Cool Season Perennial',L:'Legumes',R:'Agricultural Crop Rotations',S:'Sharecrop',
 };
 const isFoodPlot=code=>code==='F'||code==='FH';
 function habitatLegend(layer){
  const element=document.createElement('div');element.className='layerCoverage';element.hidden=true;
  for(const [label,color] of [['Historical food plots and hedgerow complexes',habitatColors.foodPlot],
   ['Historical managed openings',habitatColors.managed]]){
   const row=document.createElement('div'),swatch=document.createElement('span');
   swatch.className='trout-swatch trout-highlight';swatch.style.backgroundColor=color;
   swatch.setAttribute('aria-hidden','true');row.append(swatch,' '+label);element.append(row);
  }
  const note=document.createElement('small');
  note.textContent='Historical PGC habitat records are scouting references and may not reflect current conditions.';
  element.append(note);
  layer.on('add',()=>{element.hidden=false});
  layer.on('remove',()=>{element.hidden=true});
  return element;
 }
 const definitions={
  pgcHabitat:{name:'PGC Food Plots & Managed Openings',zoom:12,source:'PGC historic herbaceous opening inventory',url:habitatSource},
  streams:{name:'Best Fishing Waters — Streams',zoom:11,color:'#30bdff',source:'PFBC · November 2024',
   url:'https://mapservices.pasda.psu.edu/server/rest/services/pasda/PAFishBoat/MapServer/11'},
  ranges:{name:'PGC Public Shooting Ranges',zoom:7,icon:'🎯',source:'PGC · 2021 export and current range listing',
   url:'https://www.pa.gov/agencies/pgc/huntingandtrapping/where-to-hunt/shooting-ranges'},
  trail:{name:'Appalachian Trail',zoom:10,color:'#ff8425',source:'Supplied Appalachian Trail export · date unspecified',
   url:'https://www.nps.gov/appa/planyourvisit/maps.htm'},
  shelters:{name:'Appalachian Trail Shelters',zoom:8,icon:'⛺',source:'Supplied shelter export · date unspecified',
   url:'https://appalachiantrail.org/explore/hike-the-a-t/'},
 };
 function popup(key,p,index){
  const item=definitions[key];
  const rows=[];
  if(key==='pgcHabitat'){
   rows.push(p.sgl!=null?'State Game Lands '+p.sgl:'Game land number unavailable');
   rows.push(p.date!=null?'Record date · '+new Date(p.date).toISOString().slice(0,10):'Record date unavailable');
   rows.push('Historical record — current condition unverified.');
  }else if(key==='streams'){
   rows.push([p.County,p.SecNum?'Section '+p.SecNum:'',p.Length_MI?p.Length_MI+' mi':''].filter(Boolean).join(' · '));
   if(p.SecUpper_1||p.SecLower_1)rows.push([p.SecUpper_1,p.SecLower_1].filter(Boolean).join(' to '));
   const species=Object.entries(p).filter(([,value])=>/^yes(?:$|\s+-\s+)/i.test(text(value))).map(([name,value])=>
    name.replaceAll('_',' ')+(value==='Yes'?'':' · '+value.replace(/^Yes\s+-\s+/i,'')));
   if(species.length)rows.push('Mapped species · '+species.join(', '));
   rows.push('Mapped PFBC stream sections. Check current access and regulations.');
  }else if(key==='ranges'){
   const current=p.current;
   const same=current?.location&&Math.abs(current.location[0]-Number(p.LONGITUDE))<.005&&
    Math.abs(current.location[1]-Number(p.LATITUDE))<.005;
   rows.push(current?.county||'2021 source location');
   if(same){
    if(current.status)rows.push('PGC listing checked '+index.rangeCheckDate+' · '+current.status);
    if(current.facilities?.length)rows.push(current.facilities.join(', '));
   }else if(current?.location)rows.push('PGC currently lists this SGL at different coordinates. Verify this archived point before visiting.');
   else rows.push('Current status at this location was unverified.');
   rows.push('Check current closures, hours and permit requirements with PGC.');
  }else if(key==='trail'){
   rows.push([p.TRAIL_CLUB,p.SUPPLIER,p.SOURCE].filter(Boolean).join(' · '));
   if(p.LENGTH_MI)rows.push('Source segment length · '+p.LENGTH_MI+' mi');
   if(p.NOTES)rows.push(p.NOTES);
   rows.push('Historical alignment. Verify current reroutes and closures.');
  }else{
   rows.push([p.COUNTY,p.STATE,p.CAPACITY?'Capacity '+p.CAPACITY:'',p.ACCURACY].filter(Boolean).join(' · '));
   if(p.CLUB)rows.push(p.CLUB);
   if(p.NOTES)rows.push(p.NOTES);
   rows.push('Check current shelter availability and camping rules before relying on this location.');
  }
  const content=document.createElement('div'),heading=document.createElement('strong');
  heading.textContent=key==='pgcHabitat'?habitatClasses[p.code]:key==='trail'?item.name:p.name||p.WtrName||item.name;
  content.append(heading);
  for(const value of rows.filter(Boolean)){
   const line=document.createElement('p');line.textContent=value;content.append(line);
  }
  const link=document.createElement('a');
  link.href=item.url;link.target='_blank';link.rel='noopener';link.textContent=item.source;
  content.append(link);
  return content;
 }
 const intersects=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
 function create({L,map,reportLayer,open}){
  let catalog;
  const cache=new Map();
  async function load(name,signal){
   if(cache.has(name))return cache.get(name);
   const response=await fetch(origin+name+'.json',{signal});
   if(!response.ok)throw Error('Map data unavailable');
   const value=await response.json();
   if(signal.aborted)throw Error('Request cancelled');
   cache.set(name,value);
   if(cache.size>10)cache.delete(cache.keys().next().value);
   return value;
  }
  const layers={};
  for(const [key,item] of Object.entries(definitions)){
   const layer=L.layerGroup();
   if(key==='pgcHabitat')layer.habitatSettings=habitatLegend(layer);
   else layer.referenceLegend=item;
   layers[key]=layer;
   let request;
   const geometry=L.geoJSON(null,{
    bubblingMouseEvents:false,
    style:feature=>key==='pgcHabitat'?{
     color:isFoodPlot(feature.properties.code)?habitatColors.foodPlot:habitatColors.managed,
     weight:4,fillOpacity:.24,className:'pgc-historic-habitat trout-highlight',smoothFactor:0,
    }:({color:item.color,weight:key==='streams'?6:5,opacity:1,className:'trout-highlight',smoothFactor:0.8}),
    pointToLayer:(feature,point)=>L.marker(point,{
     alt:feature.properties.name||item.name,bubblingMouseEvents:false,
     icon:L.divIcon({className:'reference-layer-symbol',html:item.icon,iconSize:[25,25],iconAnchor:[12,12]}),
    }),
    onEachFeature:(feature,shape)=>shape.on('click',event=>open(event.latlng,
     ()=>popup(key,feature.properties,catalog),item.name)),
   }).addTo(layer);
   async function refresh(){
    request?.abort();
    if(map.getZoom()<item.zoom){
     geometry.clearLayers();
     reportLayer(layer,item.name+' · Zoom to level '+item.zoom+' to see features.');
     return;
    }
    const controller=request=new AbortController(),{signal}=controller;
    const extent=map.getBounds();
    const bounds=[extent.getWest(),extent.getSouth(),extent.getEast(),extent.getNorth()];
    try{
     catalog=catalog||await load('index',signal);
     const chunks=catalog.chunks[key].filter(([,box])=>intersects(bounds,box));
     if(chunks.length>12){
      geometry.clearLayers();
      reportLayer(layer,item.name+' · Zoom in for more detail.');
      return;
     }
     const groups=await Promise.all(chunks.map(([name])=>load(name,signal)));
     if(signal.aborted)return;
     const features=groups.flatMap(group=>group.features.filter(feature=>intersects(bounds,feature.bbox)));
     geometry.clearLayers();
     geometry.addData(features);
     reportLayer(layer,item.name+' · '+features.length+' in view. '+item.source+'.');
    }catch{
     if(!signal.aborted)reportLayer(layer,item.name+' · '+(geometry.getLayers().length?
      'Data unavailable. Showing previous coverage.':'Data unavailable. Connect to load this layer.'));
    }
   }
   layer.on('add',()=>{
    map.on('moveend',refresh);
    root.addEventListener('online',refresh);
    refresh();
   });
   layer.on('remove',()=>{
    request?.abort();
    map.off('moveend',refresh);
    root.removeEventListener('online',refresh);
    geometry.clearLayers();
    reportLayer(layer);
   });
  }
  return layers;
 }
 root.keystoneReferenceLayers={create};
})(globalThis);
