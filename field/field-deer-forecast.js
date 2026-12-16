(function(root){
 const zone='America/New_York', hour=3600000, day=24*hour;
 const dateFormat=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
 const clock=new Intl.DateTimeFormat('en-US',{timeZone:zone,hour:'numeric',minute:'2-digit',timeZoneName:'short'});
 const weekday=new Intl.DateTimeFormat('en-US',{timeZone:zone,weekday:'short',month:'numeric',day:'numeric'});
 const offset=new Intl.DateTimeFormat('en-US',{timeZone:zone,timeZoneName:'longOffset'});
 function midnight(date){
  const nominal=Date.parse(date+'T00:00:00Z');
  const east=time=>Number(offset.formatToParts(time).find(p=>p.type==='timeZoneName').value.slice(3,6));
  return nominal-east(nominal-east(nominal)*hour)*hour;
 }
 function astronomy(A,point,now){
  const observer=new A.Observer(point.lat,point.lng,0);
  const today=Date.parse(dateFormat.format(now)+'T00:00:00Z');
  const phaseNames=['New','Waxing crescent','First quarter','Waxing gibbous','Full','Waning gibbous','Last quarter','Waning crescent'];
  const phaseIcons=['🌑','🌒','🌓','🌔','🌕','🌖','🌗','🌘'];
  const search=(angle,start)=>A.SearchMoonPhase(angle,new Date(start),35)?.date;
  return Array.from({length:7},(_,i)=>{
   const date=new Date(today+i*day).toISOString().slice(0,10);
   const start=midnight(date),end=midnight(new Date(today+(i+1)*day).toISOString().slice(0,10));
   const since=new Date(start),span=(end-start)/day,noon=new Date(start+12*hour);
   const inDay=t=>t&&t.getTime()>=start&&t.getTime()<end?t:null;
   const riseSet=(body,direction)=>inDay(A.SearchRiseSet(body,observer,direction,since,span)?.date);
   const transit=h=>inDay(A.SearchHourAngle('Moon',observer,h,since).time.date);
   const angle=A.MoonPhase(noon);
   const eventPhase=[0,90,180,270].find(value=>inDay(search(value,start)));
   const phase=eventPhase===undefined?Math.min(7,2*Math.floor(angle/90)+1):eventPhase/45;
   const sunrise=riseSet('Sun',1),sunset=riseSet('Sun',-1);
   const hours=Array.from({length:(end-start)/hour},(_,h)=>{
    const time=start+h*hour,mid=time+hour/2;
    return {time,window:[sunrise,sunset].some(event=>event&&Math.abs(mid-event.getTime())<=hour)};
   });
   return {start,end,phase:phaseNames[phase],icon:phaseIcons[phase],illumination:Math.round(A.Illumination('Moon',noon).phase_fraction*100),
    sunrise,sunset,moonrise:riseSet('Moon',1),moonset:riseSet('Moon',-1),overhead:transit(0),underfoot:transit(12),
    full:search(180,Math.max(start,now)),newMoon:search(0,Math.max(start,now)),hours};
  });
 }
 const timeLabel=time=>time==null?'No event on this date':clock.format(time);
 function weatherUrl(value){
  const url=new URL(value);
  if(url.origin!=='https://api.weather.gov'||!url.pathname.startsWith('/gridpoints/'))throw Error('Unexpected NWS endpoint');
  return url.href;
 }
 async function getJson(url,signal){
  const response=await fetch(url,{headers:{Accept:'application/geo+json'},signal});
  if(!response.ok)throw Error('NWS HTTP '+response.status);
  return response.json();
 }
 async function getWeather(key,signal){
  const properties=(await getJson('https://api.weather.gov/points/'+key,signal)).properties;
  const [hourly,grid]=await Promise.all([
   getJson(weatherUrl(properties.forecastHourly),signal),
   getJson(weatherUrl(properties.forecastGridData),signal).catch(()=>null),
  ]);
  const periods=hourly.properties?.periods;
  if(!Array.isArray(periods)||!periods.some(p=>Date.parse(p.endTime)>Date.now()))throw Error('NWS forecast unavailable or expired');
  return {key,checked:Date.now(),issued:hourly.properties.updateTime,periods,gust:grid?.properties?.windGust?.values||[]};
 }
 async function fallbackWeather(key,signal,request,condition){
  const [latitude,longitude]=key.split(',');
  const hourly='temperature_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation_probability,weather_code';
  const query=new URLSearchParams({latitude,longitude,hourly,temperature_unit:'fahrenheit',wind_speed_unit:'mph',
   timezone:'America/New_York',timeformat:'unixtime',forecast_days:'7'});
  const data=await request(query,signal),samples=data.hourly,units=data.hourly_units;
  if(!Array.isArray(samples?.time)||units?.temperature_2m!=='°F'||units?.wind_speed_10m!=='mp/h'||
     units?.wind_gusts_10m!=='mp/h'||units?.wind_direction_10m!=='°'||units?.precipitation_probability!=='%')
   throw Error('Open-Meteo forecast units unavailable');
  const periods=samples.time.flatMap((seconds,i)=>{
   const temperature=samples.temperature_2m?.[i],speed=samples.wind_speed_10m?.[i];
   if(![seconds,temperature].every(Number.isFinite))return [];
   const direction=samples.wind_direction_10m?.[i];
   return [{startTime:new Date(seconds*1000).toISOString(),endTime:new Date(seconds*1000+hour).toISOString(),
    temperature,temperatureUnit:'F',windSpeed:Number.isFinite(speed)?Math.round(speed)+' mph':'unavailable',
    windDirection:Number.isFinite(direction)?Math.round(direction)+'°':'',gustMph:samples.wind_gusts_10m?.[i],
    probabilityOfPrecipitation:{value:samples.precipitation_probability?.[i]},shortForecast:condition(samples.weather_code?.[i])}];
  });
  if(!periods.some(p=>Date.parse(p.endTime)>Date.now()))throw Error('Open-Meteo forecast expired');
  return {key,checked:Date.now(),source:'Open-Meteo',periods};
 }
 function gustAt(series,time){
  const found=series?.find(({validTime,value})=>{
   if(!Number.isFinite(value))return false;
   const [start,duration]=validTime.split('/');
   const parts=/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/.exec(duration);
   const date=Date.parse(start);
   return parts&&time>=date&&time<date+Number(parts[1]||0)*day+Number(parts[2]||0)*hour+Number(parts[3]||0)*60000;
  });
  return found?Math.round(found.value/1.609344)+' mph':'Unavailable';
 }
 function lunarLines(d,line){
  line(d.icon+' '+d.phase,d.illumination+'% illuminated around local midday');
  line('Moonrise / moonset',timeLabel(d.moonrise)+' / '+timeLabel(d.moonset));
  line('Upper / lower transit',timeLabel(d.overhead)+' / '+timeLabel(d.underfoot));
  line('Upcoming full / new moon',[d.full,d.newMoon].map(event=>event?dateFormat.format(event)+' '+timeLabel(event):'Unavailable').join(' / '));
 }
 function initialize({getPoint,getMapCenter,gps,valid,openMeteo,condition}){
  const el=id=>document.getElementById(id);
  const dialog=el('deerForecast'),location=el('deerForecastLocation'),status=el('deerForecastStatus');
  const dates=el('deerForecastDays'),details=el('deerForecastDetails');
  const cacheKey='keystone-deer-nws-v1';
  function readCache(){
   try{const stored=JSON.parse(localStorage.getItem(cacheKey));return Array.isArray(stored?.periods)?stored:null}catch{return null}
  }
  const button=(label,onClick)=>{const item=document.createElement('button');item.type='button';item.textContent=label;item.onclick=onClick;return item};
  let controller,weather,days=[],selected=0,locationVersion=0;
  function render(){
   if(!days.length)return;
   const d=days[selected];
   const at=time=>weather?.periods.find(p=>Date.parse(p.startTime)<=time&&Date.parse(p.endTime)>time);
   const symbol=p=>!p?'—':/thunder/i.test(p.shortForecast)?'⛈':/snow/i.test(p.shortForecast)?'❄':/rain|shower/i.test(p.shortForecast)?'🌧':/cloud/i.test(p.shortForecast)?'☁':'☀';
   dates.replaceChildren(...days.map((date,i)=>{
    const item=button(weekday.format(date.start)+' '+symbol(at(date.start+12*hour))+' '+date.icon,()=>{selected=i;render();dates.children[i].focus()});
    item.setAttribute('aria-pressed',String(i===selected));return item;
   }));
   details.replaceChildren();
   function line(label,value){
    const p=document.createElement('p'),b=document.createElement('strong');
    b.textContent=label+' ';
    p.append(b,document.createTextNode(value));details.append(p);
   }
   const windowText=time=>time?timeLabel(time.getTime()-hour)+' to '+timeLabel(time.getTime()+hour):'Unavailable';
   line('Morning window',windowText(d.sunrise));
   line('Evening window',windowText(d.sunset));
   const chart=document.createElement('div');chart.className='deer-activity';
   chart.setAttribute('role','img');
   chart.setAttribute('aria-label','Hourly estimated movement. Higher around the displayed morning and evening windows. Baseline at other hours.');
   for(const entry of d.hours){
    const bar=document.createElement('span');bar.dataset.window=String(entry.window);
    bar.title=timeLabel(entry.time)+' · '+(entry.window?'Dawn or dusk window':'Baseline');chart.append(bar);
   }
   details.append(chart);
   const labels=document.createElement('div');labels.className='deer-chart-labels';
   for(const t of [d.start,d.start+6*hour,d.start+12*hour,d.start+18*hour]){
    const label=document.createElement('small');label.textContent=timeLabel(t);labels.append(label);
   }
   details.append(labels);
   const month=Number(dateFormat.format(d.start).slice(5,7));
   const seasonal=month===11?' November breeding can change travel patterns. Rut timing varies by area and individual.':' Seasonal food, breeding and hunting pressure can change travel patterns.';
   line('Estimated movement','Dawn and dusk are general activity windows.'+seasonal+' The chart shows relative timing only.');
   const provider=weather?.source||'NWS';
   const reference=at(d.start+12*hour)||d.hours.map(h=>at(h.time)).find(Boolean);
   const previous=reference&&at(Date.parse(reference.startTime)-hour);
   if(reference){
    const time=Date.parse(reference.startTime);
    const change=previous&&previous.temperatureUnit===reference.temperatureUnit?reference.temperature-previous.temperature:null;
    line((Date.parse(reference.endTime)<=Date.now()?'Expired ':'')+provider+' at '+timeLabel(time),reference.temperature+'°'+reference.temperatureUnit+(change===null?'':', '+(change>=0?'+':'')+change+'° from previous hour')+' · '+reference.shortForecast);
    line('Wind',reference.windDirection+' '+reference.windSpeed+' · gusts '+(Number.isFinite(reference.gustMph)?Math.round(reference.gustMph)+' mph':gustAt(weather.gust,time)));
    const chance=reference.probabilityOfPrecipitation?.value;
    line('Precipitation',Number.isFinite(chance)?chance+'% · '+reference.shortForecast:'Probability unavailable');
   }else line('NWS weather','No forecast available for this date.');
   if(provider==='Open-Meteo'){
    const credit=document.createElement('a');credit.href='https://open-meteo.com/';credit.textContent='Weather data by Open-Meteo';
    details.append(credit);
   }
   line('Barometric pressure','Reliable forecast trend unavailable.');
   line('Sunrise / sunset',timeLabel(d.sunrise)+' / '+timeLabel(d.sunset));
   lunarLines(d,line);
  }
  async function load(point,label){
   controller?.abort();weather=null;days=[];selected=0;
   dates.replaceChildren();details.replaceChildren();
   if(!point||!valid(point.lat,point.lng)){
    status.textContent='Select a Pennsylvania-area map point or use GPS.';location.textContent='No forecast location';return;
   }
   const key=point.lat.toFixed(4)+','+point.lng.toFixed(4);
   location.textContent=label+' · '+key+' · Eastern time';
   days=astronomy(root.Astronomy,point,Date.now());
   const stored=readCache(),cached=stored?.key===key?stored:null;
   function applyCache(){
    const validPeriods=cached?.periods.some(p=>Date.parse(p.endTime)>Date.now());
    if(validPeriods)weather=cached;
    status.textContent=validPeriods?'Cached '+(cached.source||'NWS')+' forecast · retrieved '+new Date(cached.checked).toLocaleString():
     cached?'Cached forecast expired.':'NWS weather unavailable.';
   }
   applyCache();render();
   if(!navigator.onLine)return;
   const active=controller=new AbortController();
   try{
    const live=await getWeather(key,AbortSignal.any([active.signal,AbortSignal.timeout(9000)])).catch(error=>{
     if(!openMeteo||active.signal.aborted)throw error;
     return fallbackWeather(key,AbortSignal.any([active.signal,AbortSignal.timeout(10000)]),openMeteo,condition);
    });
    if(active.signal.aborted)return;
    weather=live;
    try{localStorage.setItem(cacheKey,JSON.stringify(live))}catch{}
    status.textContent=(live.source||'NWS')+' forecast · '+(Number.isFinite(Date.parse(live.issued))?'issued '+new Date(live.issued).toLocaleString():'issue time unavailable')+' · retrieved '+new Date(live.checked).toLocaleString();
    render();
   }catch{if(!active.signal.aborted){applyCache();render()}}
  }
  el('moonPhasesOpen').onclick=()=>{
   root.keystoneFieldLayout.openScreen('moonPhases');
   const selectedPoint=getPoint(),point=selectedPoint||getMapCenter();
   const location=el('moonPhasesLocation'),picker=el('moonPhasesDay'),details=el('moonPhasesDetails');
   picker.replaceChildren();details.replaceChildren();
   picker.disabled=!point||!valid(point.lat,point.lng);
   if(picker.disabled){
    location.textContent='Select a Pennsylvania-area point on the map.';
    return;
   }
   location.textContent=(selectedPoint?'Selected map point':'Map center')+' · '+point.lat.toFixed(4)+', '+point.lng.toFixed(4)+' · Eastern time';
   const lunarDays=astronomy(root.Astronomy,point,Date.now());
   lunarDays.forEach((d,i)=>picker.add(new Option(weekday.format(d.start)+' '+d.icon,String(i))));
   const renderMoon=()=>{
    details.replaceChildren();
    lunarLines(lunarDays[Number(picker.value)],(label,value)=>{
     const row=document.createElement('p'),heading=document.createElement('strong');
     heading.textContent=label+' ';
     row.append(heading,document.createTextNode(value));
     details.append(row);
    });
   };
   picker.onchange=renderMoon;
   renderMoon();
  };
  el('deerForecastOpen').onclick=()=>{
   root.keystoneFieldLayout.openScreen(dialog.id);
   locationVersion++;
   const point=getPoint();
   const [lat,lng]=readCache()?.key?.split(',').map(Number)||[];
   if(point)load(point,'Selected map point');
   else if(valid(lat,lng))load({lat,lng},'Last forecast location');
   else load(null,'');
  };
  el('deerForecastMap').onclick=()=>{root.keystoneFieldLayout.exitScreens()};
  el('deerForecastGps').onclick=async()=>{
   const version=++locationVersion;
   status.textContent='Getting current GPS…';
   try{
    const point=await gps.currentMarkPosition();
    if(version===locationVersion&&dialog.open)load(point,'Current GPS');
   }catch(error){if(version===locationVersion&&dialog.open)status.textContent=error.message}
  };
 }
 const api={initialize,astronomy,midnight,getWeather,gustAt,fallbackWeather};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.keystoneDeerForecast=api;
})(globalThis);
