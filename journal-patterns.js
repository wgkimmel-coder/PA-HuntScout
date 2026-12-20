(function(root){
 const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const periods=['Overnight (00–05)','Morning (06–11)','Afternoon (12–17)','Evening (18–23)'];
 const directions=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
 const text=value=>typeof value==='string'?value.trim():'';
 const number=value=>['number','string'].includes(typeof value)&&String(value).trim()!==''?Number(value):NaN;
 const count=value=>{const n=number(value);return Number.isSafeInteger(n)&&n>=0?n:null};
 function dateParts(value){
  const match=/^(\d{4}-\d{2}-\d{2})(?:T(\d{2}):([0-5]\d)(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?$/.exec(text(value));
  if(!match)return {};
  const time=new Date(match[1]+'T00:00:00Z');
  if(!Number.isFinite(+time)||time.toISOString().slice(0,10)!==match[1])return {};
  return {day:match[1],month:time.getUTCMonth(),hour:Number(match[2])<24?Number(match[2]):null};
 }
 function declared(notes,label){
  const lines=notes.split(/\r?\n/).filter(line=>line.trim().toLowerCase().startsWith(label.toLowerCase()+':'));
  return lines.length===1?text(lines[0].trim().slice(label.length+1)):'';
 }
 function position(row){
  const lat=number(row.lat),lon=number(row.lon);
  return Math.abs(lat)<=90&&Math.abs(lon)<=180?[lat,lon]:null;
 }
 function analyze(logs,{from='',to='',site=''}={}){
  const result={sightings:0,deer:0,counted:0,bucks:0,buckRows:0,does:0,doeRows:0,
   periods:Array(4).fill(0),months:Array(12).fill(0),locations:new Map(),wind:new Map(),weather:new Map(),markers:new Map()};
  const add=(map,key)=>map.set(key,(map.get(key)||0)+1);
  for(const row of logs){
   if(text(row?.kind).toLowerCase()!=='deer sighting'||site&&row.site!==site)continue;
   const date=dateParts(row.date);
   if((from||to)&&(!date.day||from&&date.day<from||to&&date.day>to))continue;
   result.sightings++;
   const notes=text(row.notes),animals=count(row.count),sex=text(row.sex).toLowerCase();
   if(animals!==null){result.deer+=animals;result.counted++}
   const bucks=count(row.buckCount??declared(notes,'Bucks'))??(sex==='buck'?animals:null);
   const does=count(row.doeCount??declared(notes,'Does'))??(sex==='doe'?animals:null);
   if(bucks!==null){result.bucks+=bucks;result.buckRows++}
   if(does!==null){result.does+=does;result.doeRows++}
   if(date.hour!=null)result.periods[Math.floor(date.hour/6)]++;
   if(date.month!=null)result.months[date.month]++;
   const point=position(row);
   const place=text(row.site)||(point?point.join(', '):'');
   if(place)add(result.locations,place);
   if(point){
    const key=point.join(',');
    const group=result.markers.get(key)||{point,count:0,places:new Set()};
    group.count++;
    if(text(row.site))group.places.add(text(row.site));
    result.markers.set(key,group);
   }
   const wind=text(row.windDirection??declared(notes,'Wind')).toUpperCase();
   if(directions.includes(wind)||wind==='CALM'||wind==='VARIABLE')add(result.wind,wind);
   const weather=text(row.weather??declared(notes,'Weather')).toLowerCase().replace(/\s+/g,' ');
   if(weather)add(result.weather,weather);
  }
  return result;
 }
 function mount({container,logs,properties,showMap}){
  const launch=container.querySelector('#observationPatternsOpen');
  const dialog=document.createElement('dialog');
  dialog.className='observation-patterns';
  dialog.setAttribute('aria-label','Observation Patterns');
  dialog.innerHTML='<form method="dialog"><button>Close</button></form><h2>Observation Patterns</h2>'+
   '<div class="pattern-filters"><label>From <input type="date" name="from"></label>'+
   '<label>Through <input type="date" name="to"></label><label>Property <select name="site"><option value="">All properties</option></select></label></div>'+
   '<p>Journal sightings reflect what you recorded. They cannot estimate deer population or movement probability.</p>'+
   '<div class="pattern-results" aria-live="polite"></div><button type="button" class="pattern-map">View on Map</button>';
  container.append(dialog);
  const property=dialog.querySelector('[name=site]');
  for(const name of properties)property.add(new Option(name,name));
  const results=dialog.querySelector('.pattern-results'),mapButton=dialog.querySelector('.pattern-map');
  const from=dialog.querySelector('[name=from]'),to=dialog.querySelector('[name=to]');
  function element(tag,value,parent=results){
   const node=document.createElement(tag);
   node.textContent=value;
   parent.append(node);
   return node;
  }
  function chart(title,entries){
   const total=entries.reduce((sum,[,n])=>sum+n,0);
   element('h3',title+' · '+total+' recorded');
   if(!total){element('p','No recorded data.');return}
   const list=element('ul','');
   list.className='pattern-bars';
   const upper=Math.max(...entries.map(([,n])=>n));
   for(const [label,n] of entries.filter(([,value])=>value>0).slice(0,12)){
    const row=element('li','',list);
    element('span',label,row);
    const bar=element('meter','',row);bar.max=upper;bar.value=n;bar.setAttribute('aria-hidden','true');
    element('span',n,row);
   }
  }
  const ranked=map=>[...map].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  let markers=[];
  function refresh(){
   results.replaceChildren();
   markers=[];
   mapButton.disabled=true;
   if(from.value&&to.value&&from.value>to.value){element('p','Choose an end date on or after the start date.');return}
   const r=analyze(logs(),{from:from.value,to:to.value,site:property.value});
   element('strong',r.sightings+' deer sighting '+(r.sightings===1?'record':'records'));
   if(!r.sightings){element('p','No deer sightings match these filters.');return}
   const total=(n,rows)=>rows?n+' across '+rows+' '+(rows===1?'record':'records'):'Unavailable';
   element('p','Deer counted: '+total(r.deer,r.counted)+' · Bucks: '+total(r.bucks,r.buckRows)+' · Does: '+total(r.does,r.doeRows));
   chart('Most recorded locations',ranked(r.locations));
   chart('Time of day as recorded',periods.map((name,i)=>[name,r.periods[i]]));
   chart('Month of year',months.map((name,i)=>[name,r.months[i]]));
   chart('Recorded wind direction',ranked(r.wind));
   chart('Recorded weather',ranked(r.weather));
   markers=[...r.markers.values()].map(g=>({...g,places:[...g.places]}));
   const plotted=markers.reduce((sum,g)=>sum+g.count,0);
   element('p',plotted+' of '+r.sightings+' sightings have recorded coordinates.');
   mapButton.disabled=!plotted;
  }
  for(const input of [from,to,property])input.addEventListener('change',refresh);
  launch.onclick=()=>{refresh();dialog.showModal()};
  mapButton.onclick=()=>{dialog.close();showMap(markers)};
 }
 const api={analyze,mount};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.keystoneJournalPatterns=api;
})(globalThis);
