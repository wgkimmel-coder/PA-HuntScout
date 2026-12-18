(function(root){
 const directions='https://www.google.com/maps/dir/';
 const holdMilliseconds=600,moveTolerance=8;
 function driveLink(latlng){
  const url=new URL(directions);
  url.search=new URLSearchParams({api:'1',destination:latlng.lat+','+latlng.lng,travelmode:'driving'}).toString();
  const link=document.createElement('a');
  link.className='driveHere';
  link.textContent='Drive Here';
  link.href=url.href;
  link.target='_blank';
  link.rel='noopener noreferrer';
  return link;
 }
 function initialize({map,L,isBusy}){
  const container=map.getContainer();
  let touch,timer;
  const onMap=target=>!target.closest('.leaflet-control,.leaflet-popup,button,input,select,textarea,a');
  function cancelHold(){
   clearTimeout(timer);
   touch=null;
  }
  function openPoint(event){
   const latlng=map.mouseEventToLatLng(event);
   const title=document.createElement('span');
   title.textContent='Selected location';
   L.popup({autoPan:false}).setLatLng(latlng).setContent(title).openOn(map);
  }
  map.on('popupopen',({popup})=>{
   const content=popup.getElement()?.querySelector('.leaflet-popup-content');
   const point=popup.getLatLng();
   if(popup.options.driveHere===false||isBusy()||!content||!point||!Number.isFinite(point.lat)||!Number.isFinite(point.lng))return;
   content.querySelector(':scope > .driveHere')?.remove();
   content.append(driveLink(point));
  });
  container.addEventListener('contextmenu',event=>{
   if(!onMap(event.target)||isBusy())return;
   // Leaflet/iOS can also emit a context menu during the same touch hold.
   if(touch||event.pointerType==='touch'||event.sourceCapabilities?.firesTouchEvents){
    event.preventDefault();
    return;
   }
   if(event.button!==2)return;
   event.preventDefault();
   openPoint(event);
  });
  container.addEventListener('touchstart',event=>{
   cancelHold();
   if(event.touches.length!==1||isBusy()||!onMap(event.target))return;
   const start=event.touches[0];
   touch={start,opened:false};
   timer=setTimeout(()=>{
    if(!touch||isBusy())return;
    touch.opened=true;
    openPoint(start);
   },holdMilliseconds);
  },{passive:true});
  container.addEventListener('touchmove',event=>{
   if(!touch||touch.opened)return;
   const next=event.touches[0];
   if(event.touches.length!==1||Math.hypot(next.clientX-touch.start.clientX,next.clientY-touch.start.clientY)>moveTolerance)
    cancelHold();
  },{passive:true});
  container.addEventListener('touchend',event=>{
   if(touch?.opened&&event.cancelable)event.preventDefault();
   cancelHold();
  },{capture:true,passive:false});
  container.addEventListener('touchcancel',cancelHold,{passive:true});
  map.on('dragstart zoomstart',()=>{
   if(!touch?.opened)cancelHold();
  });
 }
 root.keystoneDrive={initialize,driveLink};
})(globalThis);
