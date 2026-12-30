(function(root){
 const name='Tree Species Distribution';
 const attribution='https://data.fs.usda.gov/geodata/rastergateway/bigmap/index.php';
 const classes=[
  ['Above 0 to under 1','#ffe39a'],
  ['1 to under 5','#ffb54b'],
  ['5 to under 15','#f47735'],
  ['15 to under 30','#d03f38'],
  ['30 or more','#8e2047'],
 ];
 const species=[
  ['802','White oak'],['832','Chestnut oak'],['833','Northern red oak'],['837','Black oak'],
  ['531','American beech'],['hickory','Hickory (combined)'],['602','Black walnut'],
  ['261','Eastern hemlock'],['129','White pine'],['125','Red pine'],['762','Black cherry'],
  ['318','Sugar maple'],['316','Red maple'],['aspen','Aspen (bigtooth and quaking)'],
  ['371','Yellow birch'],['372','Sweet birch'],['621','Yellow poplar'],
 ];
 function create({L,map,report}){
  const pane=map.createPane('treeSpeciesDistribution',map.getPane('tilePane'));
  pane.style.zIndex='5';
  pane.style.pointerEvents='none';
  const bounds=L.latLngBounds([[39.71,-80.53],[42.52,-74.68]]);
  const tiles=id=>'tree-species-v1/'+id+'/{z}/{x}/{y}.png';
  const raster=L.tileLayer(tiles(species[0][0]),{
   pane:'treeSpeciesDistribution',bounds,noWrap:true,minZoom:9,maxZoom:22,
   maxNativeZoom:11,tileSize:512,zoomOffset:-1,opacity:.60,keepBuffer:1,
   updateWhenIdle:true,attribution:'<a href="'+attribution+'">USDA Forest Service FIA BIGMAP (2018)</a>',
  });
  const layer=L.layerGroup([raster]);
  const settings=document.createElement('div');
  settings.className='layerCoverage';
  settings.hidden=true;
  const select=document.createElement('select'),opacity=document.createElement('input');
  const selectLabel=document.createElement('label'),opacityLabel=document.createElement('label');
  select.setAttribute('aria-label','Tree species');
  for(const [id,label] of species)select.add(new Option(label,id));
  Object.assign(opacity,{type:'range',min:10,max:80,step:5,value:60});
  selectLabel.append('Tree species ',select);
  opacityLabel.append('Tree species opacity ',opacity);
  settings.append(selectLabel,opacityLabel);
  const heading=document.createElement('strong');
  heading.textContent='Modeled biomass (dry tons per acre)';
  settings.append(heading);
  for(const [label,color] of classes){
   const row=document.createElement('div'),swatch=document.createElement('span');
   swatch.className='trout-swatch';
   swatch.style.backgroundColor=color;
   swatch.setAttribute('aria-hidden','true');
   row.append(swatch,' '+label);
   settings.append(row);
  }
  const note=document.createElement('small'),link=document.createElement('a');
  link.href=attribution;
  link.target='_blank';
  link.rel='noopener';
  link.textContent='USDA Forest Service FIA BIGMAP · 2018 · 30 m source, displayed at about 60 m';
  note.append(link,' · Transparent cells have no positive modeled biomass or no source coverage. Modeled biomass describes abundance. Verify species locations and current mast in the field.');
  settings.append(note);
  const groupNote=document.createElement('small');
  groupNote.textContent='Hickory combines BIGMAP’s generic hickory code and seven named hickories. Aspen combines bigtooth and quaking aspen.';
  groupNote.hidden=true;
  settings.append(groupNote);

  let failed=false;
  const selected=()=>select.selectedOptions[0].textContent;
  function status(){
   if(map.getZoom()<9)report(layer,name+' · Zoom in to level 9.');
   else if(!map.getBounds().intersects(bounds))report(layer,name+' · Outside Pennsylvania coverage.');
  }
  raster.on('loading',()=>{failed=false;report(layer,selected()+' · Loading 2018 modeled biomass…')});
  raster.on('tileloadstart',({tile})=>{tile.style.imageRendering='pixelated'});
  raster.on('tileerror',()=>{failed=true});
  raster.on('load',()=>report(layer,selected()+' · '+(failed?'Some tiles are unavailable.':'2018 modeled biomass.')));
  select.onchange=()=>{
   groupNote.hidden=!['hickory','aspen'].includes(select.value);
   if(map.hasLayer(layer)){
    layer.removeLayer(raster);
    raster.setUrl(tiles(select.value),true);
    layer.addLayer(raster);
    status();
   }else raster.setUrl(tiles(select.value),true);
  };
  opacity.oninput=()=>raster.setOpacity(Number(opacity.value)/100);
  layer.on('add',()=>{settings.hidden=false;map.on('moveend',status);status()});
  layer.on('remove',()=>{settings.hidden=true;map.off('moveend',status);report(layer)});
  return {layer,settings};
 }
 root.keystoneTreeSpecies={create};
})(globalThis);
