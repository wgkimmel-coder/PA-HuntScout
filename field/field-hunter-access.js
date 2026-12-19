(function(root){
 const pgc='https://pgcgis.pa.gov/arcgis/rest/services/LRO/';
 const reference=pgc+'Hunter_Access_Reference/MapServer';
 const mapPage='https://experience.arcgis.com/experience/d8fc1da7f1624e9b89c2ca4949e9811b';
 const programPage='https://www.pa.gov/agencies/pgc/landowner-resources/hunter-access-program/for-hunters.html';
 const booking='https://pgcdatacollection.pa.gov/HunterAccessProgram/';
 const tiers={
  'Tier 1':{label:'Open Access',color:'#449c4a'},
  'Tier 2':{label:'Reservation Required',color:'#e6a333',path:'Reservation'},
  'Tier 3':{label:'Landowner Permission Required',color:'#b367d9',path:'Landowner'},
 };
 const varies={label:'Access varies by activity',color:'#54afe1'};
 const categories=[
  {label:'Big or small game',source:'Big_and_Small_Game',id:900,suffix:'GT1',hasDate:true},
  {label:'Waterfowl',source:'Waterfowl',id:902,suffix:'GT3',hasDate:true},
  {label:'Trapping',source:'Trapping',id:901,suffix:'GT2',hasDate:false},
 ];
 const active="active='Y' AND hunter_access_program IN ('Hunter Access','Both')";
 const isTier=value=>Object.hasOwn(tiers,value);
 const validUnit=value=>Number.isSafeInteger(value)&&value>0;
 function groupAgreements(results){
  const groups=new Map();
  for(const [category,features] of results){
   for(const feature of features){
    const p=feature.properties;
    if(!validUnit(p?.GISUnitID)||!isTier(p.TierType)||!['Polygon','MultiPolygon'].includes(feature.geometry?.type))continue;
    // Keep the source geometry for each activity. Only identical geometry is combined.
    const key=JSON.stringify([p.GISUnitID,feature.geometry]);
    if(!groups.has(key))groups.set(key,{unit:p.GISUnitID,geometry:feature.geometry,activities:[]});
    const activity={category,tier:p.TierType,restrictions:p.Restrictions,sunday:p.SundayHunt,updated:p.LastUpdatedDate};
    const activities=groups.get(key).activities;
    if(!activities.some(row=>row.category===category&&row.tier===activity.tier&&row.restrictions===activity.restrictions&&row.sunday===activity.sunday))
     activities.push(activity);
   }
  }
  return [...groups.values()];
 }
 function create({map,L,arcQuery,queryLayers,reportLayer,openDetails,driveLink}){
  const layer=L.geoJSON(null,{bubblingMouseEvents:false,
   style:feature=>{
    const tier=tierFor(feature.properties);
    return {color:tier.color,weight:3,fillColor:tier.color,fillOpacity:.13};
   },
   onEachFeature:(feature,shape)=>shape.on('click',event=>openDetails(event.latlng,()=>popup(feature.properties))),
  });
  let request,timer;
  const maxBytes=900000,minZoom=12;
  function tierFor(group){
   const first=group.activities[0].tier;
   return group.activities.every(x=>x.tier===first)?tiers[first]:varies;
  }
  function field(text,tag='p'){
   const item=document.createElement(tag);
   item.textContent=text;
   return item;
  }
  function official(label,url){
   const link=field(label,'a');
   link.href=url;
   link.target='_blank';
   link.rel='noopener noreferrer';
   return link;
  }
  function bounds(){
   const b=map.getBounds();
   return [b.getWest(),b.getSouth(),b.getEast(),b.getNorth()];
  }
  function read(url,id,extent,fields,where,signal,geometry=true){
   const query=arcQuery(extent,'esriGeometryEnvelope',geometry);
   query.set('outFields',fields.join(','));
   query.set('where',where);
   query.set('resultRecordCount','150');
   if(geometry)query.set('geometryPrecision','6');
   return queryLayers([[url,[id]]],query,signal,f=>f?.type==='Feature',maxBytes);
  }
  function popup(group){
   const content=document.createElement('section');
   content.className='attractionPopup';
   content.append(field('Hunter Access property '+group.unit,'strong'),field(tierFor(group).label));
   const acreage=field('Acreage: checking PGC records…');
   content.append(acreage);
   for(const activity of group.activities){
    const {category,tier,restrictions,sunday,updated}=activity,rule=tiers[tier];
    content.append(field(category.label+' · '+rule.label,'strong'));
    content.append(field('Restrictions: '+(typeof restrictions==='string'&&restrictions.trim()?restrictions.trim():'Not listed in the mapped agreement. Check PGC and posted rules.')));
    if(sunday==='Yes'||sunday==='No')content.append(field('Sunday hunting listed in agreement: '+sunday));
    if(Number.isFinite(updated))content.append(field('PGC record date: '+new Date(updated).toLocaleDateString('en-US',{timeZone:'America/New_York'})));
    if(rule.path)content.append(official(rule.path==='Reservation'?'Open PGC reservations':'Open PGC permission information',
     booking+rule.path+'/Index/'+group.unit+category.suffix));
   }
   content.append(field('Check the current agreement and posted rules before entering.'));
   content.append(official('Official PGC Hunter Access map',mapPage),official('PGC Hunter Access rules',programPage));
   const parking=document.createElement('section');
   parking.append(field('Checking designated PGC parking in this view…'));
   content.append(parking,field('Source: Pennsylvania Game Commission. Identical boundaries are grouped. Map coordinates are rounded to six decimals.','small'));
   const extent=bounds();
   const where=active+' AND unit_id='+group.unit;
   read(reference,300,extent,['unit_id','area_ac'],where,undefined,false).then(rows=>{
    const values=[...new Set(rows.map(row=>row.properties?.area_ac).filter(value=>Number.isFinite(value)&&value>0))];
    acreage.textContent=values.length===1?'Mapped property acreage: '+values[0]+' ac':'Acreage: unavailable or ambiguous';
   }).catch(()=>{acreage.textContent='Acreage: PGC details unavailable';});
   read(reference,100,extent,['unit_id','parking_area_name','latitude','longitude'],where).then(rows=>{
    parking.replaceChildren(field('Designated parking','strong'));
    const seen=new Set();
    for(const row of rows){
     const p=row.properties||{},point=row.geometry?.type==='Point'?row.geometry.coordinates:null;
     const lat=p.latitude,lng=p.longitude;
     if(p.unit_id!==group.unit||!Number.isFinite(lat)||!Number.isFinite(lng)||!point||
        Math.abs(point[1]-lat)>.002||Math.abs(point[0]-lng)>.002||
        lat<extent[1]||lat>extent[3]||lng<extent[0]||lng>extent[2])continue;
     const key=lat+','+lng;
     if(seen.has(key))continue;
     seen.add(key);
     const item=document.createElement('p');
     item.append((p.parking_area_name||'PGC parking point')+' · ',driveLink({lat,lng}));
     parking.append(item);
    }
    if(!seen.size)parking.append(field('No verified designated parking in this view. Check the official PGC map.'));
   }).catch(()=>parking.replaceChildren(field('Designated parking unavailable from PGC.')));
   return content;
  }
  const legend=document.createElement('p');
  legend.className='hunterAccessLegend';
  legend.hidden=true;
  for(const tier of [...Object.values(tiers),varies]){
   const item=field(tier.label,'span');
   item.style.borderLeftColor=tier.color;
   legend.append(item);
  }
  function paint(groups){
   layer.clearLayers();
   layer.addData(groups.map(group=>({type:'Feature',geometry:group.geometry,properties:group})));
  }
  async function load(){
   if(!map.hasLayer(layer))return;
   if(map.getZoom()<minZoom){
    paint([]);
    reportLayer(layer,'Hunter Access: zoom in to level '+minZoom+'.');
    return;
   }
   if(!navigator.onLine){
    reportLayer(layer,'Hunter Access: PGC data unavailable offline.');
    return;
   }
   const controller=request=new AbortController(),extent=bounds();
   const responses=await Promise.allSettled(categories.map(category=>read(
    pgc+'Hunter_Access_Properties_'+category.source+'/MapServer',category.id,extent,
    ['GISUnitID','TierType','Restrictions','SundayHunt',...(category.hasDate?['LastUpdatedDate']:[])],
    "TierType IN ('Tier 1','Tier 2','Tier 3')",controller.signal)));
   if(controller.signal.aborted)return;
   const valid=responses.flatMap((result,index)=>result.status==='fulfilled'?[[categories[index],result.value]]:[]);
   if(!valid.length){
    reportLayer(layer,'Hunter Access: PGC data could not load. Zoom in or check the official map.');
    return;
   }
   const groups=groupAgreements(valid);
   paint(groups);
   const missing=responses.flatMap((result,i)=>result.status==='rejected'?[categories[i].label]:[]);
   reportLayer(layer,'Hunter Access: '+groups.length+' mapped boundaries'+
    (missing.length?'; unavailable: '+missing.join(', '):'.'));
  }
  function queue(){
   request?.abort();
   clearTimeout(timer);
   // Do not leave potentially out-of-date agreement boundaries on screen after panning.
   paint([]);
   timer=setTimeout(load,500);
  }
  layer.on('add',()=>{legend.hidden=false;map.on('moveend',queue);root.addEventListener('online',queue);root.addEventListener('offline',queue);queue()});
  layer.on('remove',()=>{
   legend.hidden=true;
   request?.abort();
   clearTimeout(timer);
   map.off('moveend',queue);
   root.removeEventListener('online',queue);
   root.removeEventListener('offline',queue);
   paint([]);
   reportLayer(layer);
  });
  return {layer,legend};
 }
 const exported={create,groupAgreements};
 if(typeof module==='object'&&module.exports)module.exports=exported;
 else root.keystoneHunterAccess=exported;
})(globalThis);
