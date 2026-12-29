(function(root){
 const fws='https://www.fws.gov/program/national-wetlands-inventory/data-download';
 const permits='https://www.pa.gov/agencies/pgc/huntingandtrapping/licenses-and-permits/permits-for-hunters-with-disabilities';
 const pgcMaps='https://www.pa.gov/agencies/pgc/maps';
 const dcnr='https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/HuntStateForest/MapServer';
 const completed='https://pgcportal.pa.gov/arcgis/rest/services/PGC_APPS/Completed_Burn_View/FeatureServer';
 const planned='https://services1.arcgis.com/k8yxvICm95iIFicb/arcgis/rest/services/Fire_Notification_Points/FeatureServer';
 const openings='https://pgcmaps.pa.gov/arcgis/rest/services/PGC/Kiosk2/MapServer';
 const openingTypes={H:'Hedgerow',S:'Sharecrop',O:'Other opening',F:'Food plot',WSG:'Warm-season grasses',G:'Small grains',OFR:'Old field reverting',WSF:'Warm-season forage',CSM:'Cool-season mix',CSP:'Cool-season perennial',R:'Agricultural crop rotations',FH:'Food plot / hedgerow complex',L:'Legumes'};
 const isFoodPlot=p=>['F','FH'].includes(p?.HO_TYPE);
 const openingColor=p=>isFoodPlot(p)?'#92f52b':'#eac244';
 const routes='https://services1.arcgis.com/k8yxvICm95iIFicb/arcgis/rest/services/PGC_Roads_and_Trails_DEV/FeatureServer';
 const routeWhere="road_exists='Y' AND (disabled_vehicle='Y' OR disabled_atv='Y' OR disabled_opdmd='Y')";
 const wetColors={
  'Forested wetland':'#75d6ab','Scrub-shrub wetland':'#c19bec','Emergent marsh':'#edcb63',
  'Riverine':'#6bbdfb','Lake':'#7a9df4','Freshwater pond':'#66d5de','Other mapped wetland':'#b0bfd3',
 };
 function wetClass(p){
  const code=String(p?.ATTRIBUTE||'').toUpperCase();
  if(/^[PE]FO/.test(code))return 'Forested wetland';
  if(/^[PE]SS/.test(code))return 'Scrub-shrub wetland';
  if(/^[PE]EM/.test(code))return 'Emergent marsh';
  if(['Riverine','Lake','Freshwater Pond'].includes(p?.WETLAND_TYPE))
   return p.WETLAND_TYPE==='Freshwater Pond'?'Freshwater pond':p.WETLAND_TYPE;
  return 'Other mapped wetland';
 }
 function legend(rows,note){
  const panel=document.createElement('div');panel.className='layerCoverage';
  for(const [label,color] of Object.entries(rows)){
   const row=document.createElement('div'),swatch=document.createElement('span');
   swatch.className='trout-swatch';
   swatch.setAttribute('aria-hidden','true');
   swatch.style.backgroundColor=color;
   row.append(swatch,' '+label);panel.append(row);
  }
  if(note){const p=document.createElement('small');p.textContent=note;panel.append(p)}
  return panel;
 }
 function date(value){
  if(value==null||value==='')return '';
  const parsed=new Date(typeof value==='number'||/^\d{12,}$/.test(value)?Number(value):value);
  return Number.isFinite(+parsed)?parsed.toISOString().slice(0,10):'';
 }
 const area=value=>Number.isFinite(value)?value.toLocaleString('en-US',{maximumFractionDigits:1})+' acres':'';
 function vectorLayers({L,vector,details}){
  function entry(title,lines,source,url){
   return details(title,lines.filter(Boolean).join(' · '),source,url);
  }
  const burns=vector([[completed,[1]]],'#ff8350','Completed prescribed burns',{
   minZoom:9,maxBytes:2_000_000,maxFeatures:350,
   fields:['FIRE_NAME','PROPERTY_NAME','DATE_BURNED','ACRES'],
   pathStyle:()=>({weight:4,fillOpacity:.3,className:'completed-burn-area trout-highlight'}),
   details:p=>entry(p.FIRE_NAME||'PGC prescribed burn',
    ['Completed · PGC inventory',p.PROPERTY_NAME,date(p.DATE_BURNED)&&'Treated '+date(p.DATE_BURNED),area(p.ACRES)],
    'PGC maps and current fire information',pgcMaps),
  });
  const notifications=vector([[planned,[100]]],'#f8d747','Planned burn notices',{
   minZoom:9,where:"burn_status='Burn Planned'",maxBytes:800_000,
   fields:['OBJECTID','sgl','cooperative_property','burn_status','expected_burn_date','purpose'],
   pointIcon:L.divIcon({className:'reference-layer-symbol planned-burn-notice',html:'⚠️',iconSize:[25,25],iconAnchor:[12,12]}),
   coverageNote:' Notification points. Check PGC for the latest schedule.',
   details:p=>entry('Planned prescribed burn notice',
    [p.sgl!=null?'SGL '+p.sgl:p.cooperative_property,date(p.expected_burn_date)&&'Expected '+date(p.expected_burn_date),
     p.purpose,'Approximate notice point. Burn perimeter and schedule are unconfirmed.'],
    'PGC maps and current fire information',pgcMaps),
  });
  const wetlands=vector([['https://fwspublicservices.wim.usgs.gov/wetlandsmapservice/rest/services/Wetlands/MapServer',[0]]],
   '#66d5de','Statewide Wetlands',{
    minZoom:13,maxFeatures:400,maxBytes:2_000_000,fields:['ATTRIBUTE','WETLAND_TYPE','ACRES'],
    coverageNote:' U.S. Fish & Wildlife Service NWI. Mapped coverage may omit wetlands.',
    pathStyle:(_,feature)=>{const color=wetColors[wetClass(feature?.properties)];return {color,fillColor:color,weight:2,fillOpacity:.40,className:'nwi-wetland'}},
    details:p=>entry(wetClass(p),[p.WETLAND_TYPE,p.ATTRIBUTE&&'NWI code '+p.ATTRIBUTE,area(p.ACRES),
      'Mapped inventory classification. Verify present conditions and access.'],
     'U.S. Fish & Wildlife Service National Wetlands Inventory',fws),
   });
  const thermal=vector([[dcnr,[5]]],'#76cef0','Winter Thermal Cover',{
   minZoom:11,maxFeatures:350,maxBytes:1_600_000,fields:['Habitat_Type'],
   coverageNote:' Mapped State Forest cover types only.',
   pathStyle:()=>({weight:3,fillOpacity:.30,className:'thermal-cover trout-highlight'}),
   details:p=>entry('Winter Thermal Cover',[p.Habitat_Type,'DCNR mapped State Forest cover type. Check conditions on site.'],
    'Official DCNR winter thermal cover',dcnr+'/5'),
  });
  const accessible=vector([[routes,[201]]],'#d080ff','Accessible Hunting Routes',{
   minZoom:9,where:routeWhere,maxFeatures:300,maxBytes:1_600_000,
   fields:['road_name','alt_road_name','sgl','disabled_vehicle','disabled_atv','disabled_opdmd','length_miles'],
   coverageNote:' PGC designated access flags. Check permit terms and closures.',
   pathStyle:()=>({weight:5,dashArray:'9 5',className:'accessible-hunting-route trout-highlight'}),
   details:p=>entry(p.road_name||p.alt_road_name||'Accessible hunting route',
    [p.sgl!=null?'SGL '+p.sgl:'',Number.isFinite(p.length_miles)?p.length_miles.toFixed(2)+' mi':'',
     [p.disabled_vehicle==='Y'?'vehicle as a blind':'',p.disabled_atv==='Y'?'ATV':'',
      p.disabled_opdmd==='Y'?'other power-driven mobility device':''].filter(Boolean).join(', '),
     'Permit-controlled disability access. Confirm the applicable PGC authorization, current rules and closures before using this route.'],
    'PGC permits for hunters with disabilities',permits),
  });
  const managedOpenings=vector([[openings,[3]]],'#eac244','PGC Food Plots & Managed Openings',{
   minZoom:12,fields:['OBJECTID','SGL','HO_TYPE','MOD_DATE','last_edited_date','ACRES','CURRENT_'],
   pageSize:200,maxBytes:2_000_000,
   coverageNote:' Historical PGC inventory. Present conditions unverified.',
   pathStyle:(_,feature)=>{const p=feature.properties,color=openingColor(p);return {
    color,fillColor:color,weight:5,fillOpacity:.38,className:'trout-highlight '+(isFoodPlot(p)?'pgc-food-plot':'pgc-managed-opening')
   }},
   details:p=>entry(openingTypes[p.HO_TYPE]||'Other mapped opening',
    [p.SGL!=null?'SGL '+p.SGL:'',area(p.ACRES),
     date(p.MOD_DATE)?'Record date '+date(p.MOD_DATE):'Record date unspecified',
     date(p.last_edited_date)&&'Last edited '+date(p.last_edited_date),
     ({Y:'Recorded as current at time of inventory',N:'Recorded as not current',P:'Recorded as proposed'})[p.CURRENT_],
     'Historical PGC inventory. Current conditions and maintenance unverified.'],
    'Official PGC historical herbaceous openings',openings+'/3'),
  });
  const result={
   layers:{'Prescribed Burn Areas':L.layerGroup([burns,notifications]),'Statewide Wetlands':wetlands,
    'Winter Thermal Cover':thermal,'Accessible Hunting Routes':accessible,'PGC Food Plots & Managed Openings':managedOpenings},
   settings:{
    'PGC Food Plots & Managed Openings':legend({'Food plot / hedgerow complex':'#92f52b','Other managed openings':'#eac244'},'Historical inventory. Current conditions unverified; not all openings are food plots.'),
    'Prescribed Burn Areas':legend({'Completed burn perimeter':'#ff8350','Planned notice point ⚠':'#f8d747'},
     'Planned notices do not trace perimeters or certify a scheduled burn.'),
    'Statewide Wetlands':legend(wetColors,'Official NWI polygons. Zoom in for local coverage.'),
    'Winter Thermal Cover':legend({'DCNR State Forest thermal-cover class':'#76cef0'}),
    'Accessible Hunting Routes':legend({'PGC designated disability access':'#d080ff'},'Verify your permit and route restrictions.'),
   },
  };
  for(const [name,layer] of Object.entries(result.layers)){
   const panel=result.settings[name];
   panel.hidden=true;
   layer.on('add',()=>{panel.hidden=false});
   layer.on('remove',()=>{panel.hidden=true});
  }
  return result;
 }
 const products={
  EVH:{label:'Vegetation height',labels:['Below 1 m','1–<3 m','3–<10 m','10–<20 m','20 m and above'],
   limits:[1,3,10,20],colors:[[246,221,110],[249,159,81],[139,223,116],[62,191,164],[39,119,200]]},
  EVC:{label:'Canopy cover',labels:['10–<25%','25–<50%','50–<75%','75–99%+'],
   limits:[25,50,75],colors:[[248,216,114],[168,220,94],[64,191,135],[33,121,165]]},
 };
 function valueFor(mode,code){
  const group=Math.floor(code/100),value=code%100;
  if(mode==='EVH'){
   if(group===1&&value>=1)return value;
   if(group===2&&value>=1&&value<=30||group===3&&value>=1&&value<=10)return value/10;
  }
  if(mode==='EVC'&&group>=1&&group<=3&&value>=10)return value;
  return null;
 }
 function landfire({L,map,report,GeoTIFF,deadline}){
  const name='Vegetation Height and Canopy Cover',layer=L.layerGroup();
  const pane=map.createPane('landfireVegetation',map.getPane('tilePane'));
  pane.style.zIndex='6';pane.style.pointerEvents='none';
  const settings=document.createElement('div');settings.className='layerCoverage';settings.hidden=true;
  const mode=document.createElement('select'),opacity=document.createElement('input');
  const modeLabel=document.createElement('label'),opacityLabel=document.createElement('label');
  for(const [key,product] of Object.entries(products))mode.add(new Option(product.label,key));
  Object.assign(opacity,{type:'range',min:'10',max:'80',step:'5',value:'55'});
  modeLabel.append('LANDFIRE measurement ',mode);opacityLabel.append('Vegetation opacity ',opacity);
  const key=document.createElement('div');
  settings.append(modeLabel,opacityLabel,key);
  function updateLegend(){
   const product=products[mode.value];
   key.replaceChildren(legend(Object.fromEntries(product.labels.map((text,i)=>[text,'rgb('+product.colors[i]+')'])),
    'LANDFIRE LF2025, 30 m source. Classes describe mapped vegetation structure. Bedding and security cover require field evidence. Other and unmapped cells are transparent.'+(mode.value==='EVH'?' Open-ended shrub (3 m+) and herb (1 m+) classes use their lower bounds.':'')));
  }
  const cache=new Map();
  let request,shown;
  function clear(){
   layer.clearLayers();
   shown=null;
  }
  function render(url,bounds){
   clear();
   shown=L.imageOverlay(url,bounds,{pane:'landfireVegetation',interactive:false,opacity:Number(opacity.value)/100,
    className:'landfire-vegetation-raster',attribution:'USGS LANDFIRE LF2025'}).addTo(layer);
  }
  async function refresh(){
   request?.abort();
   if(!map.hasLayer(layer))return;
   if(map.getZoom()<11){clear();report(layer,name+' · Zoom to level 11.');return}
   const modeValue=mode.value,product=products[modeValue],view=map.getBounds(),crs=L.CRS.EPSG3857;
   const sw=crs.project(view.getSouthWest()),ne=crs.project(view.getNorthEast());
   const bbox=[Math.floor(sw.x/60)*60,Math.floor(sw.y/60)*60,Math.ceil(ne.x/60)*60,Math.ceil(ne.y/60)*60];
   if(bbox.some(v=>!Number.isFinite(v)))return;
   const cacheKey=[modeValue,...bbox].join(',');
   const displayBounds=L.latLngBounds(crs.unproject(L.point(bbox[0],bbox[1])),crs.unproject(L.point(bbox[2],bbox[3])));
   if(cache.has(cacheKey)){
    render(cache.get(cacheKey),displayBounds);
    report(layer,product.label+' · Cached LF2025 coverage.');
    return;
   }
   if(!navigator.onLine){clear();report(layer,name+' · Connect to load this view.');return}
   const controller=request=new AbortController(),signal=controller.signal;
   report(layer,product.label+' · Loading LF2025…');
   const size=[Math.ceil((bbox[2]-bbox[0])/40),Math.ceil((bbox[3]-bbox[1])/40)].map(value=>Math.min(460,Math.max(1,value)));
   const params=new URLSearchParams({bbox:bbox.join(','),bboxSR:'3857',imageSR:'3857',size:size.join(','),
    format:'tiff',pixelType:'S16',interpolation:'RSP_NearestNeighbor',f:'image',
    renderingRule:JSON.stringify({rasterFunction:'None'})});
   const resource='https://lfps.usgs.gov/arcgis/rest/services/Landfire_LF2025/LF2025_'+modeValue+'_CONUS/ImageServer/exportImage?'+params;
   try{
    const bytes=await deadline(async active=>{
     const response=await fetch(resource,{signal:active});
     if(!response.ok||/json|html/i.test(response.headers.get('content-type')||''))throw Error('LANDFIRE unavailable');
     return await response.arrayBuffer();
    },signal,15000);
    if(bytes.byteLength>2_000_000)throw Error('Raster response exceeded its bound');
    const image=await (await GeoTIFF.fromArrayBuffer(bytes)).getImage(),width=image.getWidth(),height=image.getHeight();
    if(width!==size[0]||height!==size[1])throw Error('Unexpected LANDFIRE raster dimensions');
    const values=(await image.readRasters({samples:[0]}))[0];
    if(signal.aborted)return;
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(width,height);
    let count=0;
    for(let i=0;i<values.length;i++){
     const value=valueFor(modeValue,values[i]);
     if(value===null)continue;
     const limit=product.limits.findIndex(bound=>value<bound);
     pixels.data.set([...product.colors[limit<0?product.colors.length-1:limit],255],i*4);
     count++;
    }
    if(!count){clear();report(layer,product.label+' · No classified vegetation in this view.');return}
    ctx.putImageData(pixels,0,0);
    const url=canvas.toDataURL();
    cache.set(cacheKey,url);
    if(cache.size>5)cache.delete(cache.keys().next().value);
    render(url,displayBounds);
    report(layer,product.label+' · LF2025. '+(count===values.length?'':'Some cells are outside the displayed classes.'));
   }catch{
    if(!signal.aborted){clear();report(layer,product.label+' · LANDFIRE unavailable. Try again when connected.')}
   }
  }
  mode.onchange=()=>{updateLegend();clear();refresh()};
  opacity.oninput=()=>shown?.setOpacity(Number(opacity.value)/100);
  updateLegend();
  layer.on('add',()=>{
   settings.hidden=false;
   map.on('moveend',refresh);root.addEventListener('online',refresh);
   refresh();
  });
  layer.on('remove',()=>{
   settings.hidden=true;request?.abort();clear();map.off('moveend',refresh);root.removeEventListener('online',refresh);report(layer);
  });
  return {layer,settings};
 }
 root.keystoneHabitatAccess={vectorLayers,landfire};
})(globalThis);
