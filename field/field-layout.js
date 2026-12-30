(function(root){
 const historyKey='keystoneScreens';
 let session=String(performance.timeOrigin);
 const scrolls=new Map();
 const desktopTools=root.matchMedia('(pointer:fine) and (width > 760px) and (height > 520px), (pointer:fine) and (width > 1024px)');
 function dockTools(dialog){
  return dialog?.id==='toolsDialog'&&document.documentElement.hasAttribute('data-production-map')&&desktopTools.matches;
 }
 function present(dialog){
  if(dockTools(dialog))dialog.show();
  else dialog.showModal();
 }
 let stack=[],active=null,returning=false;
 function show(next){
  const dialog=next.length?document.getElementById(next.at(-1)):null;
  if(dialog===active&&dialog?.open){stack=next;return;}
  if(active){
   scrolls.set(active.id,active.scrollTop);
   active.close();
  }
  stack=next;
  active=dialog;
  if(!dialog)return;
  const button=dialog.querySelector('form[method="dialog"] button');
  if(button){
   const parent=next.length>1?document.getElementById(next.at(-2)):null;
   const title=parent&&document.getElementById(parent.getAttribute('aria-labelledby'))?.textContent;
   button.textContent=title?'Back to '+title:'Back to map';
   button.removeAttribute('aria-label');
  }
  present(dialog);
  dialog.scrollTop=scrolls.get(dialog.id)||0;
 }
 desktopTools.addEventListener('change',()=>{
  if(active?.id!=='toolsDialog'||!active.open||active.matches(':modal')===!dockTools(active))return;
  const scrollTop=active.scrollTop;
  active.close();
  present(active);
  active.scrollTop=scrollTop;
 });
 function openScreen(id){
  if(returning||active?.id===id)return;
  const next=[...stack,id];
  history.pushState({...history.state,[historyKey]:{session,next}},'');
  show(next);
 }
 function pushScreenStep(id,state){
  if(returning||active?.id!==id)return false;
  stack=[...stack,id];
  history.pushState({...history.state,...state,[historyKey]:{session,next:stack}},'');
  return true;
 }
 function backScreen(){
  if(!stack.length||returning)return;
  returning=true;
  history.back();
 }
 function exitScreens(after){
  if(returning)return;
  if(!stack.length){after?.();return;}
  const depth=stack.length;
  returning=true;
  show([]);
  if(after)root.addEventListener('popstate',after,{once:true});
  history.go(-depth);
 }
 function dismissScreens(){
  if(stack.length){
   // Invalidate the dismissed dialog entries without traversing the parent tab history.
   session+='-dismissed';
   const state={...history.state};
   delete state[historyKey];
   history.replaceState(state,'');
   show([]);
  }
  for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
 }
 root.addEventListener('popstate',event=>{
  returning=false;
  const navigation=event.state?.[historyKey];
  show(navigation?.session===session?navigation.next:[]);
 });
 document.addEventListener('submit',event=>{
  if(active&&event.target.closest('dialog')===active&&event.target.method==='dialog'){
   event.preventDefault();
   backScreen();
  }
 });
 document.addEventListener('cancel',event=>{
  if(event.target===active){
   event.preventDefault();
   backScreen();
  }
 },true);
 function isMobile(){
  return root.matchMedia('(max-width:760px), (max-width:1024px) and (max-height:520px)').matches;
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
   if(!document.documentElement.hasAttribute('data-scout-retired')){
    if(name==='saved')document.getElementById('savedProperties').append(property);
    else document.querySelector('#scoutControls h2').after(property);
   }
   if(previous!==name||name!=='map')setSheet(name==='map'?mapSheet:'partial');
   document.getElementById('sheetScroll').scrollTop=0;
  }
  for(const tab of tabs)tab.onclick=()=>setView(tab.dataset.view);
  sheetButton.onclick=()=>setSheet(states[(states.indexOf(panel.dataset.sheet)+1)%states.length]);
  document.getElementById('toolsOpen').onclick=()=>openScreen('toolsDialog');
  tools.addEventListener('click',event=>{
   if(event.target.closest('button[data-map-action], #gpsTool'))exitScreens();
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

 function groupLayers(map,container,groups,settings={},favorites){
  const menu=container.querySelector('.leaflet-control-layers-list');
  const list=container.querySelector('.leaflet-control-layers-overlays');
  const base=container.querySelector('.leaflet-control-layers-base');
  const details=document.createElement('details'),summary=document.createElement('summary'),copies=document.createElement('div');
  details.className='layerGroup layerFavorites';
  summary.textContent='Favorites';
  details.append(summary,copies);
  menu.prepend(details);

  function group(){
   const labels=Array.from(list.querySelectorAll(':scope > label'));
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
  function row(label){
   const wrap=document.createElement('div');
   wrap.className='layerFavoriteRow';
   label.before(wrap);
   wrap.append(label);
   return wrap;
  }
  function refresh(){
   group();
   const selected=new Set(favorites.read());
   const originals=[...base.querySelectorAll('label[data-layer-key]'),...list.querySelectorAll('label[data-layer-key]')];
   copies.replaceChildren();
   details.hidden=!originals.some(label=>selected.has(label.dataset.layerKey));
   if(details.hidden)details.open=false;
   for(const label of originals){
    const key=label.dataset.layerKey,caption=label.textContent.trim();
    const active=selected.has(key);
    const original=label.parentElement.classList.contains('layerFavoriteRow')?label.parentElement:row(label);
    function addStar(wrap){
     let star=wrap.querySelector('.layerFavoriteStar');
     if(!star){
      star=document.createElement('button');
      star.className='layerFavoriteStar';
      star.type='button';
      wrap.append(star);
     }
     star.setAttribute('aria-pressed',String(active));
     star.setAttribute('aria-label',(active?'Unfavorite ':'Favorite ')+caption);
     star.textContent=active?'★':'☆';
     star.onclick=()=>{
      if(active)selected.delete(key);
      else selected.add(key);
      favorites.write([...selected]);
      if(!active)details.open=true;
      refresh();
      const counterpart=[...menu.querySelectorAll('.layerFavoriteStar')].find(node=>
       node.getAttribute('aria-label')===(active?'Favorite ':'Unfavorite ')+caption);
      counterpart?.focus({preventScroll:true});
     };
    }
    addStar(original);
    original.querySelector('.layerFavoriteOptions')?.remove();
    const controls=settings[caption];
    if(!active||!details.open){
     if(controls&&original.nextElementSibling!==controls)original.after(controls);
     continue;
    }
    const copy=label.cloneNode(true);
    const input=label.querySelector('input'),proxy=copy.querySelector('input');
    proxy.removeAttribute('name');
    proxy.checked=input.checked;
    proxy.disabled=input.disabled;
    proxy.onclick=()=>input.click();
    copies.append(copy);
    const favorite=row(copy);
    addStar(favorite);
    if(controls){
     favorite.after(controls);
     const options=document.createElement('button');
     options.type='button';
     options.className='layerFavoriteOptions';
     options.textContent='Options';
     options.setAttribute('aria-label',caption+' options in Favorites');
     options.onclick=()=>{
      favorite.scrollIntoView({block:'nearest'});
      proxy.focus({preventScroll:true});
     };
     original.append(options);
    }
   }
  }
  details.addEventListener('toggle',refresh);
  refresh();
  map.on('layeradd layerremove fieldlayerselection zoomend',()=>requestAnimationFrame(refresh));
  return refresh;
 }
 function initializeMobile({map,L,gps,layersMenu,isExploring,getDrawing,getScoutStatus,getFieldPoint,saveFieldMark,openFieldRecords,bindSavedWaypointPopup}){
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
    step==='start'?(hasStart?'Starting point set.':'Add parking or another starting point for an access estimate.'):
     'Review terrain results or change scouting options.';
   scout.scrollTop=0;
  }
  function openScout(){
   if(document.documentElement.hasAttribute('data-scout-retired'))return;
   if(isExploring())root.setHuntMode('Scout');
   const {hasArea,hasResults}=getScoutStatus();
   chooseStep(hasArea?'results':'area');
   scout.showModal();
   if(hasArea&&!hasResults)find('run').click();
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
  scout.querySelector('.screenReturn').addEventListener('submit',()=>{
   if(!find('run').disabled)root.setHuntMode('Map');
  });
  find('mobileTools').onclick=()=>openScreen('toolsDialog');
  find('mobileLayers').onclick=()=>{layersMenu.hidden=false;find('mobileLayersScreen').showModal()};
  find('mobileGps').onclick=()=>gps.active?gps.resume():gps.start();
  let markRequest=0;
  const markDialog=find('mobileMarkScreen'),markStatus=find('mobileMarkPosition'),markSave=find('mobileMarkSave');
  let terrainMarkSaved;
  async function openMark(terrainPoint,afterSave){
   if(markDialog.open)return;
   const request=++markRequest;
   terrainMarkSaved=afterSave;
   const selected=terrainPoint||getFieldPoint();
   markCenter=null;
   markSave.disabled=true;
   markSave.textContent=selected?'Mark selected location':'Mark current GPS location';
   markStatus.textContent=selected?'Selected point':'Getting current GPS location…';
   find('mobileMarkName').value='';
   openScreen('mobileMarkScreen');
   if(terrainPoint)markDialog.querySelector('.screenReturn button').textContent='Back to 3D';
   try{
    const point=selected||await gps.currentMarkPosition();
    if(request!==markRequest||!markDialog.open)return;
    markCenter=point;
    markStatus.textContent=(terrainPoint?'3D terrain point: ':selected?'Selected point: ':'Current GPS: ')+point.lat.toFixed(5)+', '+point.lng.toFixed(5);
    markSave.disabled=false;
   }catch(error){
    if(request===markRequest&&markDialog.open)
     markStatus.textContent=error.message+' Return to the map and select a point, or try GPS again.';
   }
  }
  find('mobileMark').onclick=()=>openMark();
  find('toolsMark').onclick=()=>openMark();
  if(saveFieldMark)find('mobileMarkStorage').textContent='Waypoints are saved on this device.';
  find('mobileMarkSave').onclick=()=>{
   if(!markCenter)return;
   const point=markCenter;
   const name=find('mobileMarkName').value.trim()||'Mark '+(markCount+1);
   let record;
   try{record=saveFieldMark?.(name,point)}catch(error){markStatus.textContent=error.message;return}
   markCount++;
   const fromTerrain=terrainMarkSaved;
   if(fromTerrain?.(point)){
    markCenter=null;
    backScreen();
    return;
   }
   const label=document.createElement('span');
   label.textContent=name;
   const marker=L.circleMarker(point,{radius:8,color:'#fff',weight:2,fillColor:'#397cda',fillOpacity:1}).bindTooltip(label).addTo(map);
   const button=document.createElement('button');
   button.type='button';
   button.textContent=name;
   button.onclick=()=>{
    gps.suspend();
    map.setView(point,map.getZoom(),{animate:false});
    exitScreens();
    marker.openPopup();
   };
   find('mobileMarksEmpty').hidden=true;
   markList.append(button);
   function removeMark(){
    marker.remove();
    button.remove();
    find('mobileMarksEmpty').hidden=markList.childElementCount!==0;
    if(record)root.removeEventListener('storage',refreshMark);
   }
   function refreshMark(event){
    if(event.key!=='pahuntscout1'&&event.key!==null)return;
    let points;
    try{points=JSON.parse(localStorage.getItem('pahuntscout1'))?.points}catch{return}
    if(!points?.some(point=>JSON.stringify(point)===expected))removeMark();
   }
   const expected=record&&JSON.stringify(record.point);
   if(record)root.addEventListener('storage',refreshMark);
   bindSavedWaypointPopup(marker,name,point,record,removeMark);
   markCenter=null;
   if(fromTerrain)backScreen();
   else{
    exitScreens();
    marker.openPopup();
   }
  };
  for(const button of scout.querySelectorAll('[data-scout-step]')){
   button.onclick=()=>chooseStep(button.dataset.scoutStep);
  }
  for(const button of find('mobileToolLinks').querySelectorAll('button')){
   button.onclick=()=>openFieldRecords?openFieldRecords(button.dataset.screen):openScreen(button.dataset.screen);
  }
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
    [find('gpsStatus'),find('mobileGpsStatus')],
   ];
   for(const [element,parent] of placements){
    if(document.documentElement.hasAttribute('data-scout-retired')&&element.closest('#propertyPicker'))continue;
    if(compact)move(element,parent);
    else restore(element);
   }
   placeSettingsGps();
   layersMenu.hidden=!compact;
   if(!compact){
    for(const dialog of [scout,find('mobileLayersScreen')])if(dialog.open)dialog.close();
   }else{
    find('mapView').hidden=false;
   }
   syncDrawing();
  }
  const settings=find('mobileSettingsScreen');
  function placeSettingsGps(){
   const panel=find('gpsPanel');
   if(isMobile()||settings.open)move(panel,find('mobileGpsSettings'));
   else restore(panel);
  }
  new MutationObserver(placeSettingsGps).observe(settings,{attributes:true,attributeFilter:['open']});
  let wasCompact=isMobile();
  root.addEventListener('resize',()=>{
   const compact=isMobile();
   if(compact===wasCompact)return;
   wasCompact=compact;
   configure();
  });
  configure();
  return openMark;
 }
 root.keystoneFieldLayout={initialize,initializeMobile,groupLayers,isMobile,openScreen,pushScreenStep,backScreen,exitScreens,dismissScreens};
})(globalThis);
