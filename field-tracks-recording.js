(function(root){
 const accuracyLimit=25,fixAgeLimit=10000,maxGap=30000,maxPoints=5000;

 function initialize({map,L,gps,canStopGps,openScreen,exitScreens}){
  const key='keystone-recorded-tracks-v1:'+new URL('./',root.location.href).pathname;
  const byId=id=>document.getElementById(id);
  const controls=byId('trackRecording'),status=byId('trackStatus'),summary=byId('trackSummary');
  const start=byId('trackStart'),stop=byId('trackStop'),save=byId('trackSave'),discard=byId('trackDiscard');
  const name=byId('trackName'),badge=byId('trackBadge');
  const activeLine=L.polyline([],{color:'#ff914d',weight:5,interactive:false}).addTo(map);
  const savedLines=L.layerGroup().addTo(map);
  let data={draft:null,tracks:[]},raw,started=null,captureStart,last=null,split=true,owned=false,renderedSegments;
  let note='',ticker,storeReadable=true,savedSection,savedOnMap;
  const totalPoints=track=>track?.segments.reduce((sum,segment)=>sum+segment.length,0)||0;
  const duration=track=>(track?.duration||0)+(started===null?0:Math.max(0,Date.now()-started));
  const distanceLabel=meters=>meters>=1609.344?(meters/1609.344).toFixed(2)+' mi':Math.min(1759,Math.round(meters/.9144))+' yd';
  const durationLabel=ms=>{
   const seconds=Math.floor(ms/1000);
   return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60]
    .map(n=>String(n).padStart(2,'0')).join(':');
  };
  function load(){
   try{
    raw=localStorage.getItem(key);
    if(raw===null){data={draft:null,tracks:[]};storeReadable=true;return}
    const stored=JSON.parse(raw);
    if(!Array.isArray(stored.tracks)||!('draft' in stored))throw Error();
    data=stored;
    storeReadable=true;
   }catch{storeReadable=false;note='Track storage is unavailable.'}
  }
  function persist(next){
   if(!storeReadable)return false;
   try{
    if(localStorage.getItem(key)!==raw)throw Error('Track data changed in another tab.');
    const encoded=JSON.stringify(next);
    localStorage.setItem(key,encoded);
    raw=encoded;
    data=next;
    return true;
   }catch(error){
    note=error.message==='Track data changed in another tab.'?error.message:
     'No more track data could be saved. Previously saved points are kept.';
    return false;
   }
  }
  function render(){
   const draft=data.draft,running=started!==null,points=totalPoints(draft);
   if(draft?.segments!==renderedSegments){
    renderedSegments=draft?.segments;
    activeLine.setLatLngs(renderedSegments||[]);
   }
   badge.hidden=!draft;
   badge.textContent=running?'● Recording · '+distanceLabel(draft.distance)+' · '+durationLabel(duration(draft)):
    draft?.interrupted!==false?'Track interrupted':'Track ready to save';
   status.textContent=note||(running?'Recording · Keep this screen awake.':
    draft?.interrupted!==false&&draft?'Recording interrupted. Resume or save the captured points.':
    draft?'Recording stopped. Name and save this track.':'Ready to record.');
   summary.textContent=distanceLabel(draft?.distance||0)+' · '+durationLabel(duration(draft))+' · '+points+' points';
   start.disabled=running||!storeReadable||totalPoints(draft)>=maxPoints;
   start.textContent=draft?'Resume recording':'Start recording';
   stop.hidden=!running;
   save.hidden=discard.hidden=name.parentElement.hidden=!draft||running;
   save.disabled=!points||!storeReadable;
   discard.disabled=!storeReadable;
  }
  function stopCapture(interrupted,message,{write=true}={}){
   if(started===null)return;
   const draft={...data.draft,duration:duration(data.draft),interrupted};
   started=null;
   last=null;
   split=true;
   clearInterval(ticker);
   if(message)note=message;
   if(write)persist({...data,draft});
   if(owned&&gps.active&&canStopGps())gps.stop();
   owned=false;
   render();
  }
  function begin(){
   if(started!==null||document.hidden||!storeReadable||totalPoints(data.draft)>=maxPoints)return;
   const existing=data.draft;
   const draft=existing?{...existing,interrupted:true}:
    {id:crypto.randomUUID(),segments:[],distance:0,duration:0,interrupted:true};
   if(!persist({...data,draft})){render();return}
   note='Recording · Waiting for an accurate GPS fix.';
   started=captureStart=Date.now();
   last=null;
   split=true;
   owned=!gps.active;
   ticker=setInterval(render,1000);
   if(!gps.start({follow:false})){
    stopCapture(true,'Recording interrupted. GPS could not start.');
    return;
   }
   render();
   exitScreens();
  }

  function onGps({active,following,quality,fix}){
   if(started===null)return;
   if(!active){stopCapture(true,'Recording interrupted. GPS stopped.');return}
   if(following)owned=false;
   if(document.hidden){stopCapture(true,'Recording interrupted while the app was hidden.');return}
   const age=Date.now()-fix?.sourceTimestamp;
   if(quality!=='good'||!fix||fix.accuracy>accuracyLimit||age>fixAgeLimit||Math.abs(fix.point.lat)>85){
    if(quality==='stale')split=true;
    note='Recording · Waiting for a GPS fix within '+accuracyLimit+' m.';
    render();
    return;
   }
   const time=fix.sourceTimestamp;
   if(time<captureStart||last&&time<=last.time)return;
   const point=[Number(fix.point.lat.toFixed(6)),Number(fix.point.lng.toFixed(6))];
   const elapsed=last?time-last.time:0;
   const newSegment=split||!last||elapsed>maxGap;
   const distance=newSegment?0:map.distance(last.point,point);
   if(!newSegment&&(distance<Math.max(5,(last.accuracy+fix.accuracy)/4)||distance>elapsed*.055)){
    note='Recording active.';
    render();
    return;
   }
   const draft=data.draft;
   const segments=draft.segments.slice();
   if(newSegment)segments.push([point]);
   else segments[segments.length-1]=[...segments.at(-1),point];
   const next={...draft,segments,distance:draft.distance+distance,duration:duration(draft)};
   if(!persist({...data,draft:next})){stopCapture(true,'',{write:false});return}
   // Resume the elapsed-time clock after the checkpoint, without counting it twice.
   started=Date.now();
   last={point,time,accuracy:fix.accuracy};
   split=false;
   note='Recording active.';
   if(totalPoints(next)>=maxPoints){
    stopCapture(true,'Track point limit reached. Save this track to start another.');
    return;
   }
   render();
  }

  function paintSaved(){
   savedLines.clearLayers();
   for(const track of data.tracks){
    if(track.visible)L.polyline(track.segments,{color:'#bd80ff',weight:4,interactive:false}).addTo(savedLines);
   }
  }
  function changeTracks(tracks){
   const success=persist({...data,tracks});
   if(success)paintSaved();
   if(savedSection)drawSaved();
   return success;
  }
  function drawSaved(){
   if(!savedSection?.isConnected)return;
   const doc=savedSection.ownerDocument;
   const heading=doc.createElement('h2');
   heading.textContent='Recorded tracks ('+data.tracks.length+')';
   const info=doc.createElement('p');
   info.textContent='Tracks are stored on this device.';
   savedSection.replaceChildren(heading,info);
   if(note&&started===null&&/storage|saved|changed/.test(note)&&!data.draft)info.textContent+=' '+note;
   for(const track of data.tracks){
    const row=doc.createElement('div'),label=doc.createElement('p');
    label.textContent=track.name+' · '+distanceLabel(track.distance)+' · '+durationLabel(track.duration);
    row.append(label);
    function action(title,run){
     const button=doc.createElement('button');
     button.type='button';
     button.textContent=title;
     button.onclick=run;
     row.append(button);
    }
    action('View on map',()=>{
     if(!changeTracks(data.tracks.map(t=>t.id===track.id?{...t,visible:true}:t)))return;
     savedOnMap();
     requestAnimationFrame(()=>{
      map.invalidateSize({pan:false});
      const bounds=L.latLngBounds(track.segments.flat());
      if(bounds.isValid())map.fitBounds(bounds,{padding:[45,45],maxZoom:17,animate:false});
     });
    });
    if(track.visible)action('Hide',()=>changeTracks(data.tracks.map(t=>t.id===track.id?{...t,visible:false}:t)));
    action('Delete',()=>{
     if(root.confirm('Delete track “'+track.name+'”?'))changeTracks(data.tracks.filter(t=>t.id!==track.id));
    });
    savedSection.append(row);
   }
  }
  function mountSaved(container,onMap){
   const old=container.querySelector('#savedRecordedTracks');
   savedSection=container.ownerDocument.createElement('article');
   savedSection.id='savedRecordedTracks';
   if(old)old.replaceWith(savedSection);
   else container.append(savedSection);
   savedOnMap=onMap;
   drawSaved();
  }
  function open(){render();openScreen(controls.id)}

  load();
  render();
  paintSaved();
  byId('trackOpen').onclick=badge.onclick=open;
  start.onclick=begin;
  stop.onclick=()=>stopCapture(false,'Recording stopped. Name and save this track.');
  save.onclick=()=>{
   const trackName=name.value.trim();
   if(!trackName){note='Enter a track name before saving.';render();name.focus();return}
   const draft=data.draft;
   if(!draft||started!==null||!totalPoints(draft))return;
   const track={...draft,name:trackName,visible:true};
   if(persist({draft:null,tracks:[track,...data.tracks]})){
    paintSaved();
    drawSaved();
    name.value='';
    note='Track saved on this device.';
   }
   render();
  };
  discard.onclick=()=>{
   if(!data.draft||started!==null||!root.confirm('Discard this unsaved track?'))return;
   if(persist({...data,draft:null})){note='Unsaved track discarded.';name.value=''}
   render();
  };
  root.addEventListener('storage',event=>{
   if(event.key!==key&&event.key!==null)return;
   stopCapture(true,'Track data changed in another tab.',{write:false});
   load();
   paintSaved();
   drawSaved();
   render();
  });
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden)stopCapture(true,'Recording interrupted while the app was hidden.');
  });
  document.addEventListener('freeze',()=>stopCapture(true,'Recording interrupted while the app was suspended.'));
  root.addEventListener('pagehide',()=>stopCapture(true,'Recording interrupted because the page closed.'));
  return {onGps,mountSaved};
 }
 root.keystoneTrackRecording={initialize};
})(globalThis);
