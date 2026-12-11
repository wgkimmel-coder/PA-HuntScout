(function(root){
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
 root.keystoneFieldLayout={initialize,groupLayers};
})(globalThis);
