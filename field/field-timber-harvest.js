(function(root){
 const source='https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_TimberHarvest_01/MapServer';
 const metadata='https://data.fs.usda.gov/geodata/edw/edw_resources/meta/Actv_TimberHarvest.xml';
 const bands={
  recent:{label:'0–2 years',color:'#ffdc43'},
  young:{label:'3–5 years',color:'#ff9339'},
  developing:{label:'6–10 years',color:'#82ed46'},
  mature:{label:'11–20 years',color:'#2bd5c3'},
  old:{label:'Over 20 years',color:'#539dff'},
  unknown:{label:'Unknown harvest date',color:'#aab0b9'},
  planned:{label:'Planned (dashed)',color:'#cb91f4',dashArray:'6 4'},
 };
 function classify(record,now=new Date()){
  if(record.stage===3&&record.stage_desc==='Accomplished'){
   const date=record.date_completed;
   if(!Number.isFinite(date)||date<=Date.UTC(1819,11,31)||date>now.getTime())
    return {band:'unknown',year:null,age:null};
   const completed=new Date(date),year=completed.getUTCFullYear();
   const elapsed=now.getUTCFullYear()-year;
   const anniversary=Date.UTC(year+elapsed,completed.getUTCMonth(),completed.getUTCDate());
   const age=elapsed-(now.getTime()<anniversary?1:0);
   return {band:age<=2?'recent':age<=5?'young':age<=10?'developing':age<=20?'mature':'old',year,age};
  }
  if(record.stage==null&&record.stage_desc==null&&record.date_completed==null&&
    record.fy_completed==null&&!(record.nbr_units_accomplished>0)&&
    Number.isFinite(record.date_planned)&&record.date_planned>Date.UTC(1819,11,31)&&record.nbr_units_planned>0)
   return {band:'planned',year:null};
  return null;
 }
 function create({L,map,arcQuery,queryLayers,report,open}){
  const legend=L.control({position:'bottomright'});
  const settings=document.createElement('div');
  settings.className='slopeAspectSettings';
  settings.hidden=true;
  const label=document.createElement('label'),slider=document.createElement('input'),amount=document.createElement('output');
  Object.assign(slider,{type:'range',min:'0',max:'100',step:'5',value:'55'});
  amount.textContent='55%';
  label.append('Timber Harvest opacity ',slider,amount);
  settings.append(label);
  legend.onAdd=()=>{
   const box=L.DomUtil.create('div','slope-angle-legend timber-harvest-legend');
   const title=document.createElement('strong'),row=document.createElement('div'),note=document.createElement('small');
   title.textContent='Timber Harvest';
   for(const {label,color,dashArray} of Object.values(bands)){
    const item=document.createElement('span'),swatch=document.createElement('i');
    if(dashArray)swatch.style.border='2px dashed '+color;
    else swatch.style.backgroundColor=color;
    item.append(swatch,document.createTextNode(label));
    row.append(item);
   }
   note.textContent='USFS records only · Incomplete coverage';
   box.append(title,row,note);
   return box;
  };
  const layer=L.geoJSON(null,{
   style,
   bubblingMouseEvents:false,
   attribution:'Timber harvest: USDA Forest Service FACTS',
   onEachFeature:(feature,shape)=>shape.on('click',event=>open(event.latlng,()=>details(feature.properties))),
  });
  function style(feature){
   const rule=bands[classify(feature.properties).band],opacity=Number(slider.value)/100;
   return {color:rule.color,weight:5,dashArray:rule.dashArray,opacity,
    fillOpacity:opacity*(rule.dashArray ? .05 : .65)};
  }
  slider.oninput=()=>{
   amount.textContent=slider.value+'%';
   layer.setStyle(style);
  };
  function details(record){
   const panel=document.createElement('section');
   panel.className='attractionPopup';
   const harvest=classify(record),planned=harvest.band==='planned';
   const add=(tag,text)=>{
    const node=document.createElement(tag);
    node.textContent=text;
    panel.append(node);
    return node;
   };
   const fmt=value=>typeof value==='string'&&value.trim()?value:'Unavailable';
   add('strong',planned?'Planned harvest · Completion unconfirmed':'Completed harvest · '+bands[harvest.band].label);
   add('p','Harvest year: '+(harvest.year??'Unavailable'));
   if(planned)add('p','Planned year: '+new Date(record.date_planned).getUTCFullYear());
   else add('p','Years since completion: '+(harvest.age??'Unavailable'));
   add('p','Harvest type: '+fmt(record.activity_name));
   const measured=planned?record.nbr_units_planned:record.nbr_units_accomplished;
   const reported=record.uom==='ACRES'&&Number.isFinite(measured)&&measured>0;
   const size=reported?measured:record.gis_acres;
   add('p','Acreage: '+(Number.isFinite(size)&&size>0?size.toLocaleString('en-US',{maximumFractionDigits:2})+
    ' ac ('+(reported?(planned?'planned':'reported accomplished'):'mapped polygon')+')':'Unavailable'));
   add('p','Managing agency: USDA Forest Service'+(record.admin_forest_name?' · '+record.admin_forest_name:''));
   add('p','Data source: USFS FACTS via Enterprise Data Warehouse.');
   const link=add('a','Official USFS dataset metadata');
   Object.assign(link,{href:metadata,target:'_blank',rel:'noopener noreferrer'});
   return panel;
  }
  const limit=350,fields=['objectid','stage','stage_desc','date_planned','date_completed','fy_completed',
   'activity_name','uom','nbr_units_planned','nbr_units_accomplished','gis_acres','admin_forest_name'];
  let pending,timer,ageTimer;
  function refreshAges(){
   clearTimeout(ageTimer);
   const now=new Date();
   layer.setStyle(style);
   const nextDay=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+1);
   ageTimer=setTimeout(refreshAges,nextDay-now.getTime());
  }
  function state(value){report(layer,value?'Timber Harvest: '+value:null)}
  async function load(){
   if(map.getZoom()<12){layer.clearLayers();state('zoom in to level 12.');return}
   if(!navigator.onLine){state('online source unavailable.');return}
   const b=map.getBounds(),query=arcQuery([b.getWest(),b.getSouth(),b.getEast(),b.getNorth()]);
   query.set('where',"state_abbr='PA' AND (stage=3 OR (stage IS NULL AND date_completed IS NULL AND date_planned IS NOT NULL))");
   query.set('outFields',fields.join(','));
   query.set('resultRecordCount',limit);
   query.set('geometryPrecision','6');
   const request=pending=new AbortController();
   state('loading USFS records'+(layer.getLayers().length?'; showing previous results':'')+'.');
   try{
    const features=await queryLayers([[source,[8]]],query,request.signal,
     feature=>['Polygon','MultiPolygon'].includes(feature.geometry?.type),2_000_000);
    if(request.signal.aborted)return;
    if(features.length>=limit){
     state('incomplete coverage. Zoom in for more detail'+(layer.getLayers().length?'; showing previous results.':'.'));
     return;
    }
    const verified=features.filter(feature=>classify(feature.properties));
    layer.clearLayers().addData(verified);
    state(verified.length?verified.length+' mapped USFS records in view.':
     'no mapped USFS records in this view. State and private coverage unavailable.');
   }catch(error){
    if(!request.signal.aborted)state((error.code==='INCOMPLETE_COVERAGE'?'incomplete coverage. Zoom in for more detail':'USFS source unavailable')+
      (layer.getLayers().length?'; showing previous results.':'.'));
   }
  }
  function refresh(){
   pending?.abort();
   clearTimeout(timer);
   timer=setTimeout(load,250);
  }
  layer.on('add',()=>{
   settings.hidden=false;legend.addTo(map);refreshAges();
   map.on('moveend resize',refresh);
   root.addEventListener('online',refresh);root.addEventListener('offline',refresh);
   refresh();
  });
  layer.on('remove',()=>{
   settings.hidden=true;legend.remove();
   pending?.abort();clearTimeout(timer);clearTimeout(ageTimer);
   map.off('moveend resize',refresh);
   root.removeEventListener('online',refresh);root.removeEventListener('offline',refresh);
   layer.clearLayers();state('');
  });
  return {layer,settings};
 }
 const api={classify,create};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.keystoneTimberHarvest=api;
})(globalThis);
