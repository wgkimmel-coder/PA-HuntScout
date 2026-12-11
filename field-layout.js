(function(root){
 function isMobile(){
  return root.matchMedia('(max-width:760px)').matches||
   (root.matchMedia('(max-height:520px)').matches&&
    (navigator.maxTouchPoints>0||root.matchMedia('(any-pointer:coarse)').matches));
 }
 function initialize(map){
  const panel=document.getElementById('panel'),sheetButton=document.getElementById('panelToggle');
  const tabs=[...document.querySelectorAll('#fieldNav button')];
  const pane=name=>document.getElementById(name+'View');
  const property=document.getElementById('propertySlot');
  const tools=document.getElementById('toolsDialog');
  let view='map',mapSheet='partial';
  const states=['collapsed','partial','expanded'];
  function setSheet(state){
   panel.dataset.sheet=state;
   sheetButton.textContent=state[0].toUpperCase()+state.slice(1);
   sheetButton.setAttribute('aria-label','Panel: '+state+'. Change height');
   sheetButton.setAttribute('aria-expanded',String(state!=='collapsed'));
   if(view==='map')mapSheet=state;
  }
  function setView(name){
   if(document.body.classList.contains('fieldMobile'))return;
   const previous=view;
   view=name;
   document.body.classList.remove('mapExpanded');
   document.getElementById('mapSizeToggle').textContent='Expand map';
   for(const tab of tabs){
    const active=tab.dataset.view===name;
    pane(tab.dataset.view).hidden=!active;
    if(active)tab.setAttribute('aria-current','page');
    else tab.removeAttribute('aria-current');
   }
   if(name==='saved')document.getElementById('savedProperties').append(property);
   else document.querySelector('#scoutControls h2').after(property);
   if(previous!==name||name!=='map')setSheet(name==='map'?mapSheet:'partial');
   document.getElementById('sheetScroll').scrollTop=0;
  }
  for(const tab of tabs)tab.onclick=()=>setView(tab.dataset.view);
  sheetButton.onclick=()=>setSheet(states[(states.indexOf(panel.dataset.sheet)+1)%states.length]);
  document.getElementById('toolsOpen').onclick=()=>tools.showModal();
  document.getElementById('mapTools').addEventListener('click',event=>{
   if(event.target.closest('button')&&tools.open)tools.close();
  },true);
  document.getElementById('modeToggle').addEventListener('click',()=>{
   if(document.getElementById('run').disabled)return;
   setView('map');
   setSheet(document.body.classList.contains('exploring')?'collapsed':'partial');
  });
  setSheet(document.body.classList.contains('exploring')?'collapsed':'partial');
  // Keep the same map and selections across sheet and navigation changes.
  if(root.ResizeObserver)new ResizeObserver(()=>map.invalidateSize({animate:false})).observe(document.getElementById('mapPane'));
 }

 function groupLayers(map,container,groups){
  const list=container.querySelector('.leaflet-control-layers-overlays');
  function group(){
   const labels=Array.from(list.querySelectorAll(':scope > label'));
   if(!labels.length)return;
   for(const [heading,names] of Object.entries(groups)){
    const matches=labels.filter(label=>names.includes(label.textContent.trim()));
    if(!matches.length)continue;
    const section=document.createElement('section');
    section.className='layerGroup';
    const title=document.createElement('h3');
    title.textContent=heading;
    section.append(title,...matches);
    list.append(section);
   }
  }
  group();
  map.on('layeradd layerremove',()=>requestAnimationFrame(group));
 }
 function initializeMobile({map,L,gps,layersMenu,isExploring,getDrawing,getScoutStatus}){
  const find=id=>document.getElementById(id);
  const scout=find('mobileScoutScreen'),tools=find('toolsDialog'),strip=find('mobileDrawing');
  const summary=find('mobileScoutSummary'),markList=find('mobileMarks');
  const mobileOnly=['mobileActions','mobileFloating','mobileGpsStatus','mobileToolLinks'].map(find);
  const positions=new Map();
  let markCenter,markCount=0;
  function move(element,parent){
   if(!positions.has(element)){
    const anchor=document.createComment(element.id);
    element.before(anchor);
    positions.set(element,anchor);
   }
   if(element.parentNode!==parent)parent.append(element);
  }
  function restore(element){
   const anchor=positions.get(element);
   if(anchor&&anchor.nextSibling!==element)anchor.after(element);
  }
  function chooseStep(step){
   scout.dataset.step=step;
   for(const button of scout.querySelectorAll('[data-scout-step]')){
    button.setAttribute('aria-pressed',String(button.dataset.scoutStep===step));
   }
   const {hasArea,hasStart}=getScoutStatus();
   summary.textContent=step==='area'?(hasArea?'Scouting area set.':'Choose a point or draw a boundary.'):
    step==='start'?(hasStart?'Starting point set.':'Choose parking or another starting point.'):
     'Review filters, then find hunting spots.';
   scout.scrollTop=0;
  }
  function openScout(){
   if(isExploring())root.setHuntMode('Scout');
   const {hasArea,hasStart}=getScoutStatus();
   chooseStep(!hasArea?'area':!hasStart?'start':'results');
   scout.showModal();
  }
  function syncDrawing(){
   const drawing=isMobile()&&getDrawing();
   for(const button of ['drawArea','undoCorner','clearArea'].map(find)){
    if(drawing)move(button,strip);
    else restore(button);
   }
   strip.hidden=!drawing;
  }
  find('mobileScout').onclick=openScout;
  find('mobileTools').onclick=()=>tools.showModal();
  find('mobileLayers').onclick=()=>{layersMenu.hidden=false;find('mobileLayersScreen').showModal()};
  find('mobileGps').onclick=()=>gps.active?gps.resume():gps.start();
  find('mobileMark').onclick=()=>{
   markCenter=map.getCenter();
   find('mobileMarkPosition').textContent=markCenter.lat.toFixed(5)+', '+markCenter.lng.toFixed(5);
   find('mobileMarkName').value='';
   find('mobileMarkScreen').showModal();
  };
  find('mobileMarkSave').onclick=()=>{
   if(!markCenter)return;
   const point=markCenter;
   const name=find('mobileMarkName').value.trim()||'Mark '+(markCount+1);
   markCount++;
   const label=document.createElement('span');
   label.textContent=name;
   L.circleMarker(point,{radius:8,color:'#fff',weight:2,fillColor:'#397cda',fillOpacity:1}).bindTooltip(label).addTo(map);
   const button=document.createElement('button');
   button.type='button';
   button.textContent=name;
   button.onclick=()=>{
    gps.suspend();
    map.setView(point,map.getZoom(),{animate:false});
    find('mobileSavedScreen').close();
   };
   find('mobileMarksEmpty').hidden=true;
   markList.append(button);
   markCenter=null;
   find('mobileMarkScreen').close();
  };
  for(const button of scout.querySelectorAll('[data-scout-step]')){
   button.onclick=()=>chooseStep(button.dataset.scoutStep);
  }
  for(const button of find('mobileToolLinks').querySelectorAll('button')){
   button.onclick=()=>{
    tools.close();
    find(button.dataset.screen).showModal();
   };
  }
  find('run').addEventListener('click',event=>{
   if(!isMobile())return;
   const {hasArea,hasStart}=getScoutStatus();
   if(hasArea&&hasStart)return;
   event.stopImmediatePropagation();
   chooseStep(hasArea?'start':'area');
  },true);
  for(const id of ['start','changeArea']){
   find(id).addEventListener('click',()=>{
    if(isMobile()&&scout.open&&!find('run').disabled)scout.close();
   });
  }
  find('drawArea').addEventListener('click',()=>{
   if(!isMobile())return;
   syncDrawing();
   if(getDrawing()&&scout.open)scout.close();
  });
  find('clearArea').addEventListener('click',syncDrawing);
  new MutationObserver(syncDrawing).observe(find('selected'),{childList:true,subtree:true,characterData:true});
  function configure(){
   const compact=isMobile();
   document.body.classList.toggle('fieldMobile',compact);
   for(const element of mobileOnly)element.hidden=!compact;
   const placements=[
    [find('mapView'),find('mobileScoutContent')],
    [find('propertySlot'),find('mobileSavedProperties')],
    [find('propertyStatus'),find('mobileSavedProperties')],
    [layersMenu,find('mobileLayersContent')],
    [find('gpsTool'),find('mapTools')],
    [find('guideStop'),find('mapTools')],
    [find('gpsStatus'),find('mobileGpsStatus')],
    [find('gpsPanel'),find('mobileGpsSettings')],
   ];
   for(const [element,parent] of placements){
    if(compact)move(element,parent);
    else restore(element);
   }
   layersMenu.hidden=!compact;
   if(!compact){
    for(const dialog of document.querySelectorAll('.mobileScreen[open]'))dialog.close();
   }else{
    find('mapView').hidden=false;
   }
   updateGuideControl();
   syncDrawing();
  }
  function updateGuideControl(){
   find('guideStop').textContent=isMobile()?'Stop guidance':'Stop';
   find('guideStop').hidden=isMobile()&&find('guideBox').hidden;
  }
  new MutationObserver(updateGuideControl).observe(find('guideBox'),{attributes:true,attributeFilter:['hidden']});
  let wasCompact=isMobile();
  root.addEventListener('resize',()=>{
   const compact=isMobile();
   if(compact===wasCompact)return;
   wasCompact=compact;
   configure();
  });
  configure();
 }
 root.keystoneFieldLayout={initialize,initializeMobile,groupLayers,isMobile};
})(globalThis);
