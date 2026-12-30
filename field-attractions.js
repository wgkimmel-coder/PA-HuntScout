(function(root){
 const dcnr='https://www.gis.dcnr.pa.gov/agsprod/rest/services/';
 const parks=dcnr+'Parks/State_Parks/MapServer';
 const forests=dcnr+'BOF/State_Forests/MapServer';
 const launches=dcnr+'Parks/boat_launch/MapServer';
 const index='https://www.pa.gov/agencies/dcnr/interactive-maps';
 const parkPages='https://www.pa.gov/agencies/dcnr/recreation/where-to-go/state-parks/find-a-park/';
 const gnis='https://prd-tnm.s3.amazonaws.com/StagedProducts/GeographicNames/DomesticNames/DomesticNames_PA_Text.zip';
 const parkActivities={HIKING:'Hiking',CAMPING:'Camping',FISHING:'Fishing',BOATING:'Boating',SWIMMING:'Swimming',PICNICKING:'Picnicking'};
 const enabled=(record,fields)=>Object.keys(fields).filter(key=>record[key]==='Yes').map(key=>fields[key]).join(', ');
 const text=(record,key)=>String(record[key]??'').trim();
 const latLng=(lat,lon)=>Number.isFinite(lat)&&Number.isFinite(lon)&&lat>=39.5&&lat<=42.6&&lon>=-80.6&&lon<=-74.5?{lat,lng:lon}:null;

 function create({L,map,vectorOverlay,reportLayer,driveLink,openPopup,existingTrailAccess,springAction}){
  const icon=(symbol,color)=>L.divIcon({
   className:'attractionPin',html:'<span style="background:'+color+'">'+symbol+'</span>',
   iconSize:[32,32],iconAnchor:[16,16],popupAnchor:[0,-13],
  });
  function link(section,label,url){
   try{
    const parsed=new URL(url);
    if(parsed.protocol!=='https:')return;
    const a=document.createElement('a');
    a.href=parsed.href;
    a.target='_blank';
    a.rel='noopener noreferrer';
    a.textContent=label;
    section.append(a);
   }catch{}
  }
  function popup(item,point){
   const section=document.createElement('section');
   section.className='attractionPopup';
   const title=document.createElement('strong');
   title.textContent=item.name;
   section.append(title);
   for(const line of [item.description,point.lat.toFixed(5)+', '+point.lng.toFixed(5),
    'Activities: '+(item.activities||'Not listed'),'Accessibility: '+(item.access||'Not reported')]){
    const p=document.createElement('p');
    p.textContent=line;
    section.append(p);
   }
   link(section,'Official visitor information',item.website);
   link(section,item.credit||'Source: Pennsylvania DCNR',item.source);
   if(item.drive)section.append(driveLink(item.drive));
   return section;
  }
  function vector(url,id,color,symbol,label,fields,makeItem,{where,minZoom=12,maxBytes=900000}={}){
   return vectorOverlay([[url,[id]]],color,label,{
    minZoom,fields,where,maxBytes,maxFeatures:400,pointIcon:icon(symbol,color),
    details:(properties,point,feature)=>popup({...makeItem(properties,point,feature),source:url+'/'+id},point),
    verifiedDriveOnly:true,
   });
  }
  const parkPoint=vector(parks,3,'#2a572f','🌲','State park locations',
   ['OBJECTID','PARK_NAME','PARK_WEB_LINK','NAVIGATION_LATITUDE','NAVIGATION_LONGITUDE','NAVIGATION_DESCRIPTION',...Object.keys(parkActivities),'ADA_HIKING','ADA_CAMPING','ADA_BOATING'],
   p=>({
    name:p.PARK_NAME||'State park',website:p.PARK_WEB_LINK,
    description:'Mapped state park location.'+(text(p,'NAVIGATION_DESCRIPTION')?' DCNR navigation destination: '+p.NAVIGATION_DESCRIPTION+'.':''),
    activities:enabled(p,parkActivities),access:enabled(p,{ADA_HIKING:'Hiking',ADA_CAMPING:'Camping',ADA_BOATING:'Boating'}),
    drive:latLng(p.NAVIGATION_LATITUDE,p.NAVIGATION_LONGITUDE),
   }),{minZoom:8});
  const parkBoundary=vector(parks,9,'#80cb65','🌲','State park boundaries',['OBJECTID','PARK_NAME','WEBLINK'],
   p=>({name:p.PARK_NAME||'State park',description:'General state park boundary. Check the park’s official map for entrances and current access.',website:p.WEBLINK}),{minZoom:11});
  const trail=vector(parks,4,'#c89c5c','🥾','State park hiking trails',
   ['OBJECTID','NAME','DIFFICULTY','SURFACE'],p=>({name:p.NAME||'Hiking trail',
    description:['DCNR mapped hiking trail',text(p,'DIFFICULTY'),text(p,'SURFACE')].filter(Boolean).join(' · '),activities:'Hiking',website:index}),
   {where:'TYPE_HIKING=1 AND PUBLIC_USE=1',minZoom:13});
  const trailhead=vector(forests,1,'#806333','🥾','State forest hiking access points',
   ['OBJECTID','NAME01','Skill_Level'],p=>({name:p.NAME01||'Hiking access point',
    description:['DCNR mapped trail access. Parking and vehicle access are unverified.',p.Skill_Level].filter(Boolean).join(' · '),
    activities:'Hiking',website:index}),{where:'HIKING=1',minZoom:12});
  const hiking=L.layerGroup([trail,trailhead]);
  function avoidDuplicateAccess(){
   if(map.hasLayer(existingTrailAccess))hiking.removeLayer(trailhead);
   else if(!hiking.hasLayer(trailhead))hiking.addLayer(trailhead);
  }
  existingTrailAccess.on('add remove',avoidDuplicateAccess);
  const camp=vector(parks,13,'#753b61','⛺','State park campground entrances',
   ['OBJECTID','Name','PARK_NAME','NUM_SITES','ADA_SITES'],(p,point)=>({
    name:p.Name||'Campground entrance',description:[p.PARK_NAME,'Mapped campground entrance',p.NUM_SITES>0?p.NUM_SITES+' mapped sites':null].filter(Boolean).join(' · '),
    activities:'Camping',access:/^(Yes|No)$/.test(p.ADA_SITES)?'Accessible sites: '+p.ADA_SITES:null,website:index,drive:point,
   }));
  const natural=vector(forests,3,'#68b2a8','◆','State forest natural areas',
   ['OBJECTID','WnaName','WnaType','SF_Name'],p=>({name:p.WnaName||'Natural area',description:[p.WnaType,p.SF_Name,'DCNR mapped area. Check official access information before visiting.'].filter(Boolean).join(' · '),website:index}),
   {where:"WnaType='Natural Area'",minZoom:11});
  const water=vector(launches,0,'#235f87','⚓','State park boat launches',
   ['OBJECTID'],()=>({name:'State park boat launch',description:'Mapped boat launch. Check permitted boat types and nearby parking with DCNR.',
    activities:'Boat launching',website:index}));
  function localPoints(name,color,symbol,minZoom,read,render=popup){
   const layer=L.layerGroup();
   const markerIcon=icon(symbol,color);
   let pending,request;
   function show(records){
    const bounds=map.getBounds();
    layer.clearLayers();
    for(const item of records){
     const point=latLng(item.lat,item.lon);
     if(!point||!bounds.contains(point))continue;
     const marker=L.marker(point,{icon:markerIcon,alt:item.name,bubblingMouseEvents:false}).addTo(layer);
     marker.on('click',()=>openPopup(point,()=>render(item,point)));
    }
    reportLayer(layer,name+': '+layer.getLayers().length+' features in view.');
   }
   async function load(){
    if(map.getZoom()<minZoom){
     layer.clearLayers();
     reportLayer(layer,name+': zoom in to level '+minZoom);
     return;
    }
    try{
     pending??=read().catch(error=>{pending=null;throw error});
     const token=request={};
     const records=await pending;
     if(request===token&&map.hasLayer(layer)&&map.getZoom()>=minZoom)show(records);
    }catch{if(map.hasLayer(layer))reportLayer(layer,name+': data unavailable.');}
   }
   layer.on('add',()=>{map.on('moveend',load);load()});
   layer.on('remove',()=>{request=null;map.off('moveend',load);reportLayer(layer)});
   return layer;
  }
  const waterfalls=localPoints('Waterfalls','#246577','💧',10,async()=>{
   const points=await keystoneLayerRequests.withDeadline(async signal=>{
    const response=await fetch('outdoor-waterfalls.json',{signal});
    if(!response.ok)throw Error('Waterfall inventory unavailable');
    return response.json();
   },null,10000);
   return points.map(([name,lat,lon,county])=>({name,lat,lon,
    description:county+' County · USGS named waterfall. Public access, trail conditions and parking are unverified.',credit:'Source: USGS Geographic Names Information System',source:gnis}));
  });
  function springPopup(item,point){
   const section=document.createElement('section');
   section.className='attractionPopup';
   function row(tag,value){
    const node=document.createElement(tag);
    node.textContent=value;
    section.append(node);
   }
   row('strong',item.name);
   row('p','Mapped coordinates: '+point.lat.toFixed(5)+', '+point.lng.toFixed(5));
   row('p','Water availability, quality and public access are unverified. Never assume untreated water is safe to drink.');
   for(const record of item.records){
    const state=record.agency==='state';
    row('p',[state?'PaGWIS spring · Approximate inventory location':'NHD spring or seep · Historical inventory location',
     record.name,record.county&&record.county+' County',record.municipality,
     'Record '+record.id,record.lat.toFixed(5)+', '+record.lon.toFixed(5)].filter(Boolean).join(' · '));
    if(record.improvements)row('p','Recorded improvements: '+record.improvements);
    if(record.uses)row('p','Recorded use code: '+record.uses);
    const date=record.edited==null?null:new Date(record.edited);
    if(date&&Number.isFinite(+date))row('p','NHD record edited '+date.toISOString().slice(0,10));
    link(section,state?'Source: PA DCNR PaGWIS':'Source: USGS National Hydrography Dataset',
     state?'https://gis.dcnr.pa.gov/agsprod/rest/services/GeologicalSurvey/BGS_PAGWISSprings/FeatureServer/0':
      'https://hydro.nationalmap.gov/arcgis/rest/services/nhd/MapServer/0');
   }
   for(const [action,label] of [['navigate','Navigate here'],['mark','Mark waypoint']]){
    const button=document.createElement('button');
    button.type='button';button.textContent=label;
    button.onclick=()=>{
     section.closest('dialog')?.close();
     map.closePopup();
     springAction(point,action);
    };
    section.append(button);
   }
   return section;
  }
  const springs=localPoints('Springs & Seeps','#075bea','💧',10,()=>keystoneLayerRequests.withDeadline(async signal=>{
   const response=await fetch('outdoor-springs.json',{signal});
   if(!response.ok)throw Error('Spring inventory unavailable');
   return response.json();
  },null,10000),springPopup);
  const overlooks=localPoints('Scenic Overlooks','#76521e','◉',10,async()=>[
   {name:'Canyon Vista',lat:41.4661875,lon:-76.564671,description:'Scenic viewpoint in Worlds End State Park.',website:parkPages+'worlds-end-state-park',source:gnis,credit:'Coordinates: USGS GNIS'},
   {name:'Hyner View',lat:41.3264568,lon:-77.6238724,description:'Scenic viewpoint overlooking the West Branch Susquehanna River.',website:parkPages+'hyner-view-state-park',source:gnis,credit:'Coordinates: USGS GNIS'},
  ]);
  return {
   'State Parks':L.layerGroup([parkPoint,parkBoundary]),
   'Waterfalls':waterfalls,
   'Springs & Seeps':springs,
   'Scenic Overlooks':overlooks,
   'Natural Attractions':natural,
   'Hiking Trails and Trailheads':hiking,
   'Campgrounds':camp,
   'Water Recreation':water,
  };
 }
 root.keystoneAttractions={create};
})(globalThis);
