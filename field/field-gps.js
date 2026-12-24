(function(root){
 const accuracyLimit=50,staleAfter=30000,maxBreadcrumbs=500;

 function initialize({map,L,onChange,onLookup,onOpeningFix}){
  const button=document.getElementById('gpsTool'),panel=document.getElementById('gpsPanel');
  const status=document.getElementById('gpsStatus'),followButton=document.getElementById('gpsFollow');
  const lookup=document.getElementById('gpsLookup'),trailToggle=document.getElementById('gpsTrail');
  const marker=L.circleMarker([0,0],{className:'gps-position',radius:8,color:'white',weight:2,fillColor:'#1976d2',fillOpacity:1,interactive:false});
  const circle=L.circle([0,0],{className:'gps-accuracy',radius:0,color:'#1976d2',weight:2,fillOpacity:.12,interactive:false});
  const trail=L.polyline([],{className:'gps-breadcrumbs',color:'#4acbff',weight:3,interactive:false}).addTo(map);
  const location=navigator.geolocation;
  let active=false,following=false,watchId=null,generation=0,timer,fix=null,quality='off',movingInternally=false;
  let segments=[],lastPoint=null,breadcrumbCount=0,message='GPS off.',followPreference=true;

  let lastKnown=null;
  function rememberPosition(position){
   const {latitude,longitude,accuracy}=position.coords;
   const timestamp=position.timestamp;
   if(![latitude,longitude,accuracy,timestamp].every(Number.isFinite)||Math.abs(latitude)>90||
      Math.abs(longitude)>180||accuracy<0||timestamp<=0||timestamp>Date.now()+5000)return null;
   const known={latitude,longitude,accuracy,timestamp};
   if(!lastKnown||timestamp>lastKnown.timestamp||
      (timestamp===lastKnown.timestamp&&accuracy<lastKnown.accuracy))lastKnown=known;
   return known;
  }

  async function emergencyPosition(onBest){
   onBest(lastKnown);
   if(!location||!root.isSecureContext)return;
   function request(maximumAge,timeout){
    return new Promise(resolve=>{
     const timer=setTimeout(()=>resolve(null),timeout);
     const finish=value=>{clearTimeout(timer);resolve(value)};
     try{
      location.getCurrentPosition(fix=>finish(fix),()=>finish(null),
       {enableHighAccuracy:maximumAge===0,maximumAge,timeout});
     }catch{finish(null)}
    });
   }
   const fresh=await request(0,8000);
   if(fresh&&rememberPosition(fresh)){onBest(lastKnown);return}
   if(lastKnown&&Date.now()-lastKnown.timestamp<staleAfter){onBest(lastKnown);return}
   const cached=await request(Infinity,1000);
   if(cached)rememberPosition(cached);
   onBest(lastKnown);
  }

  function render(){
   button.textContent=active?'Stop GPS':'GPS';
   panel.hidden=quality==='off';
   status.textContent=message;
   followButton.textContent=following?'Pause follow':'Recenter & follow';
   followButton.disabled=!active||(!following&&quality!=='good');
   lookup.disabled=quality!=='good';
   trailToggle.disabled=!active;
   onChange({active,following,fix,quality});
  }

  function recenter(){
   movingInternally=true;
   try{map.setView(fix.point,Math.max(map.getZoom(),15),{animate:false})}
   finally{movingInternally=false}
  }

  function clearTrail(){
   segments=[];
   lastPoint=null;
   breadcrumbCount=0;
   trail.setLatLngs([]);
  }

  function record(point){
   if(!trailToggle.checked||(lastPoint&&map.distance(lastPoint,point)<5))return;
   if(!lastPoint)segments.push([]);
   segments.at(-1).push(point);
   lastPoint=point;
   breadcrumbCount++;
   if(breadcrumbCount>maxBreadcrumbs){
    segments[0].shift();
    if(!segments[0].length)segments.shift();
    breadcrumbCount--;
   }
   trail.setLatLngs(segments);
  }

  function stop(reason='GPS off.',state='off'){
   generation++;
   active=false;
   if(watchId!==null)location.clearWatch(watchId);
   watchId=null;
   clearTimeout(timer);
   following=false;
   fix=null;
   quality=state;
   message=reason;
   marker.remove();
   circle.remove();
   clearTrail();
   render();
  }

  function lost(reason){
   clearTimeout(timer);
   quality='stale';
   message=reason+(fix?' Showing last known position.':'');
   lastPoint=null;
   marker.setStyle({opacity:.55,fillOpacity:.4});
   circle.setStyle({opacity:.45,fillOpacity:.06});
   render();
  }

  function accept(position){
   const {latitude,longitude,accuracy,heading,speed}=position.coords;
   if(![latitude,longitude,accuracy].every(Number.isFinite)||Math.abs(latitude)>90||Math.abs(longitude)>180||accuracy<0){
    lost('GPS fix unavailable.');
    return;
   }
   const age=Date.now()-position.timestamp;
   if(!Number.isFinite(position.timestamp)||age< -5000||age>=staleAfter){
    lost('No recent GPS fix.');
    return;
   }
   if(fix&&position.timestamp<fix.sourceTimestamp)return;
   rememberPosition(position);
   clearTimeout(timer);
   fix={point:L.latLng(latitude,longitude),accuracy,heading,speed,timestamp:position.timestamp,sourceTimestamp:position.timestamp};
   quality=accuracy>accuracyLimit?'poor':'good';
   message=quality==='poor'?'Low GPS accuracy. Waiting for a better fix.':
    'GPS · '+(following?'Following':'Follow paused');
   marker.setLatLng(fix.point).setStyle({opacity:1,fillOpacity:quality==='poor'?.55:1}).addTo(map);
   circle.setLatLng(fix.point).setRadius(accuracy).setStyle({opacity:1,fillOpacity:.12}).addTo(map);
   if(quality==='good'){
    record(fix.point);
    if(following)recenter();
   }else lastPoint=null;
   timer=setTimeout(()=>lost('No recent GPS fix.'),staleAfter-Math.max(0,age));
   render();
  }

  let opening=false,hasOpeningView=false,openingTimer;
  function cancelOpening(){
   opening=false;
   clearTimeout(openingTimer);
  }
  function openAtLocation(mode){
   if(!document.documentElement.hasAttribute('data-isolated-preview'))return;
   const key='keystone-last-map-center:'+new URL('./',root.location.href).pathname;
   try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(saved)&&saved.length===2&&saved.every(Number.isFinite)&&Math.abs(saved[0])<=85&&Math.abs(saved[1])<=180){
     hasOpeningView=true;
     map.setView(saved,map.getZoom(),{animate:false});
    }
   }catch{}
   const claimView=()=>{hasOpeningView=true;cancelOpening()};
   map.on('movestart',claimView);
   map.getContainer().addEventListener('pointerdown',claimView);
   root.addEventListener('pagehide',cancelOpening);
   map.on('moveend',()=>{
    const center=map.getCenter().wrap();
    try{localStorage.setItem(key,JSON.stringify([center.lat,center.lng]))}catch{}
   });
   if(mode!=='gps'||!location||!root.isSecureContext)return;
   opening=true;
   openingTimer=setTimeout(cancelOpening,8000);
   try{
    location.getCurrentPosition(position=>{
     rememberPosition(position);
     if(!opening)return;
     cancelOpening();
     const {latitude,longitude,accuracy}=position.coords;
     const age=Date.now()-position.timestamp;
     if(![latitude,longitude,accuracy,age].every(Number.isFinite)||Math.abs(latitude)>85||Math.abs(longitude)>180||
       accuracy<0||accuracy>accuracyLimit||age>=staleAfter||age< -5000)return;
     hasOpeningView=true;
     onOpeningFix?.(L.latLng(latitude,longitude),staleAfter-Math.max(0,age));
     map.setView([latitude,longitude],map.getZoom(),{animate:false});
    },cancelOpening,{enableHighAccuracy:true,maximumAge:0,timeout:8000});
   }catch{cancelOpening()}
  }

  function currentMarkPosition({withAccuracy=false}={}){
   const result=(point,accuracy)=>withAccuracy?{lat:point.lat,lng:point.lng,accuracy}:point;
   cancelOpening();
   const cachedAge=Date.now()-fix?.sourceTimestamp;
   if(quality==='good'&&cachedAge>= -5000&&cachedAge<staleAfter&&Math.abs(fix.point.lat)<=85)
    return Promise.resolve(result(fix.point,fix.accuracy));
   if(withAccuracy&&lastKnown&&lastKnown.accuracy<=accuracyLimit&&Date.now()-lastKnown.timestamp<staleAfter)
    return Promise.resolve({lat:lastKnown.latitude,lng:lastKnown.longitude,accuracy:lastKnown.accuracy});
   if(!location||!root.isSecureContext)
    return Promise.reject(Error('GPS is unavailable in this browser.'));
   return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('GPS fix timed out.')),8000);
    function finish(callback,value){clearTimeout(timer);callback(value)}
    try{
     location.getCurrentPosition(position=>{
      const {latitude,longitude,accuracy}=position.coords;
      const age=Date.now()-position.timestamp;
      if(![latitude,longitude,accuracy,age].every(Number.isFinite)||Math.abs(latitude)>85||
         Math.abs(longitude)>180||accuracy<0||age< -5000||age>=staleAfter)
       finish(reject,Error('No recent valid GPS fix.'));
      else if(accuracy>accuracyLimit)finish(reject,Error('GPS accuracy is too low to mark.'));
      else{rememberPosition(position);finish(resolve,result(L.latLng(latitude,longitude),accuracy))}
     },error=>finish(reject,Error(error.code===1?'Location permission denied.':
       error.code===3?'GPS fix timed out.':'GPS position unavailable.')),
     {enableHighAccuracy:true,maximumAge:0,timeout:8000});
    }catch{finish(reject,Error('GPS position unavailable.'))}
   });
  }

  function start({follow=followPreference}={}){
   cancelOpening();
   if(active)return true;
   if(!location||!root.isSecureContext){
    stop('GPS requires HTTPS and a browser with location support.','error');
    return false;
   }
   const run=++generation;
   active=true;
   following=follow;
   quality='waiting';
   message='Waiting for GPS…';
   timer=setTimeout(()=>lost('No recent GPS fix.'),staleAfter);
   render();
   try{
    watchId=location.watchPosition(position=>{
     if(run===generation)accept(position);
    },error=>{
     if(run!==generation)return;
     if(error.code===1)stop('Location permission denied. Allow location access, then try GPS again.','error');
     else lost(error.code===3?'GPS fix timed out.':'GPS signal unavailable.');
    },{enableHighAccuracy:true,maximumAge:0,timeout:20000});
   }catch{
    stop('GPS tracking could not start. Check location permissions.','error');
   }
   return active;
  }

  function suspend(){
   if(movingInternally||!active||!following)return;
   following=false;
   if(quality==='good')message='GPS · Follow paused';
   render();
  }

  button.onclick=()=>active?stop():start();
  function resume(){
   if(quality!=='good')return;
   following=followPreference=true;
   recenter();
   message='GPS · Following';
   render();
  }
  followButton.onclick=()=>{
   if(following)suspend();
   else resume();
   followPreference=following;
  };
  lookup.onclick=()=>{if(quality==='good')onLookup(fix.point)};
  trailToggle.onchange=()=>{
   if(!trailToggle.checked)clearTrail();
   else if(quality==='good')record(fix.point);
  };
  map.on('movestart',suspend);
  root.addEventListener('pagehide',()=>stop());
  render();
  function applyPreferences(prefs){
   followPreference=prefs?.follow!==false;
   trailToggle.checked=prefs?.breadcrumbs===true;
   trailToggle.onchange();
  }
  const preferences=()=>({follow:followPreference,breadcrumbs:trailToggle.checked});
  return {start,stop,suspend,resume,openAtLocation,cancelOpening,currentMarkPosition,emergencyPosition,
   applyPreferences,preferences,get hasOpeningView(){return hasOpeningView},get active(){return active}};

 }

 root.keystoneFieldGps={initialize};
})(globalThis);
