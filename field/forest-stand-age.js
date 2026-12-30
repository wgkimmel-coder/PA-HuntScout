(function(root){
 const name='Forest Stand Age';
 const source='https://doi.org/10.5880/GFZ.1.4.2023.006';
 const legend=[
  ['0–10 years · Recent regeneration','#ffdc43'],
  ['11–20 years · Young forest','#ff9639'],
  ['21–40 years · Developing forest','#ee64a3'],
  ['41–80 years · Older forest','#459fff'],
  ['Over 80 years · Oldest age class','#8560df'],
 ];
 function create({L,map,report}){
  const pane=map.createPane('forestStandAge',map.getPane('tilePane'));
  pane.style.zIndex='4';pane.style.pointerEvents='none';
  const bounds=L.latLngBounds([[39.71,-80.53],[42.52,-74.68]]);
  const raster=L.tileLayer('forest-stand-age-v1/{z}/{x}/{y}.png',{
   pane:'forestStandAge',bounds,noWrap:true,
   minZoom:8,maxZoom:22,maxNativeZoom:11,opacity:.55,keepBuffer:1,updateWhenIdle:true,
   attribution:'<a href="'+source+'">Besnard et al. · GFZ GAMI v2.1 (2020)</a>',
  });
  const layer=L.layerGroup([raster]);
  const settings=document.createElement('div');settings.className='layerCoverage';settings.hidden=true;
  for(const [label,color] of legend){
   const row=document.createElement('div'),swatch=document.createElement('span');
   swatch.className='trout-swatch';swatch.style.backgroundColor=color;swatch.setAttribute('aria-hidden','true');
   row.append(swatch,' '+label);settings.append(row);
  }
  const label=document.createElement('label'),opacity=document.createElement('input');
  Object.assign(opacity,{type:'range',min:10,max:80,step:5,value:55});
  label.append('Forest Stand Age opacity ',opacity);settings.append(label);
  const note=document.createElement('small'),link=document.createElement('a');
  link.href=source;link.textContent='Besnard et al. · GFZ GAMI v2.1 · 2020';link.target='_blank';link.rel='noopener';
  note.append(link,' · Modeled ages at about 100 m. Transparent areas include nonforest and unavailable data. Age classes are scouting references. Verify vegetation density, bedding cover and current conditions in the field.');
  settings.append(note);
  opacity.oninput=()=>raster.setOpacity(Number(opacity.value)/100);
  let failed=false;
  raster.on('loading',()=>{failed=false;report(layer,name+' · Loading 2020 modeled ages…')});
  raster.on('tileloadstart',({tile})=>{tile.style.imageRendering='pixelated'});
  raster.on('tileerror',()=>{failed=true});
  raster.on('load',()=>report(layer,name+' · '+(failed?'Some tiles are unavailable.':'2020 modeled ages.')));
  function updateStatus(){
   if(map.getZoom()<8)report(layer,name+' · Zoom in to level 8 to see the Pennsylvania coverage.');
   else if(!map.getBounds().intersects(bounds))
    report(layer,name+' · Outside Pennsylvania coverage.');
  }
  layer.on('add',()=>{
   settings.hidden=false;
   map.on('moveend',updateStatus);
   updateStatus();
  });
  layer.on('remove',()=>{
   settings.hidden=true;
   map.off('moveend',updateStatus);
   report(layer);
  });
  return {layer,settings};
 }
 root.keystoneForestStandAge={create};
})(globalThis);
