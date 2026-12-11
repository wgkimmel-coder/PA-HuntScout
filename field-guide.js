(function(root){
 const hunting='https://www.pa.gov/agencies/pgc/huntingandtrapping/regulations';
 const fishing='https://www.pa.gov/agencies/fishandboat/fishing/regulations';
 const seasons=hunting+'/seasons-and-bag-limits';
 const troutRules=fishing+'/trout-fishing-regulations';
 const pheasantInfo='https://www.pa.gov/agencies/pgc/huntingandtrapping/get-started-hunting/pheasant-hunting';
 const pfbcStocking='https://fbweb.pa.gov/TroutStocking';
 const openings='State Forest openings';
 const cover='USGS land cover (2021)';
 const pheasant='PGC pheasant allocation sites';
 const troutLayers=[
  'Trout — stocked waters','Trout — stocked sections','Trout — Class A wild streams','Trout — natural reproduction',
  'Trout — wilderness streams','Fishing special regulations','Fishing and boating access',
 ];
 const smallGameRules=(name,section)=>[[name+' seasons and bag limits (PGC)',seasons+(section?'#'+section:'')],['Hunting & Trapping Digest (PGC)',hunting+'/hunting-trapping-digest']];
 const species={
  pheasant:{
   name:'Ring-necked pheasant',
   note:'PGC allocation sites are planned release locations. Check the official allocation map and access information for the current season.',
   layers:[pheasant,openings,'PA State Game Lands','PGC parking and gates'],
   links:[['Pheasant allocations and access (PGC)',pheasantInfo],...smallGameRules('Pheasant','accordion-70bbeb7d22-item-275c07a6b0-button')],
  },
  squirrel:{
   name:'Squirrel',
   note:'Use mapped forest cover and public-land boundaries to plan a scouting visit. Cover is a scouting clue, and animal presence is unverified.',
   layers:[cover,'PA State Game Lands','PGC parking and gates'],
   links:smallGameRules('Squirrel','accordion-70bbeb7d22-item-0312cc2d35-button'),
  },
  rabbit:{
   name:'Cottontail rabbit',
   note:'Compare mapped openings and neighboring cover on land you can access. The DCNR layer groups meadows, food plots and other herbaceous openings. Animal presence is unverified.',
   layers:[openings,cover,'PA State Game Lands','PGC parking and gates'],
   links:smallGameRules('Cottontail rabbit','accordion-70bbeb7d22-item-ff221c0e0d-button'),
  },
  grouse:{
   name:'Ruffed grouse',
   note:'Use forest cover and public-land boundaries to plan a visit. The land-cover raster does not identify forest age or grouse presence.',
   layers:[cover,'PA State Game Lands','PGC parking and gates'],
   links:smallGameRules('Ruffed grouse','accordion-70bbeb7d22-item-a136d74b2b-button'),
  },
  deer:{
   name:'White-tailed deer',
   note:'Use the selected point or GPS WMU when reading the current PGC rules. The Scout tools provide terrain and straight-line access estimates.',
   layers:['PA Wildlife Management Units','PA State Game Lands'],
   links:smallGameRules('Deer'),
  },
  turkey:{
   name:'Wild turkey',
   note:'Use terrain, forest openings and Game Lands boundaries to plan field checks. Verify the current turkey season and WMU rules before hunting.',
   layers:['USGS contours',openings,'PA Wildlife Management Units','PA State Game Lands'],
   links:[['Turkey hunting (PGC)','https://www.pa.gov/agencies/pgc/huntingandtrapping/get-started-hunting/turkey-hunting'],...smallGameRules('Turkey')],
  },
  trout:{
   name:'Trout',
   note:'Waters on the map are PFBC classifications. Stocked sections provide mapped boundaries. Check the official stocking schedule for dates and the regulations for the water and section.',
   layers:troutLayers,
   links:[['Current adult trout stocking schedule (PFBC)',pfbcStocking],['Trout and special regulations (PFBC)',troutRules],
    ['Trout water classifications (PFBC)','https://www.pa.gov/agencies/fishandboat/fishing/all-about-fish/catch-pa-fish/trout/trout-water-classifications']],
  },
  bass:{
   name:'Bass',
   note:'Use the PFBC Best Fishing Waters layer to check mapped bass opportunities. Verify the rules for the specific water and public access.',
   layers:['PFBC Best Fishing Waters','Fishing and boating access','Fishing special regulations'],
   links:[['Bass seasons, sizes and creel limits (PFBC)',fishing+'/seasons-sizes-and-creel-limits']],
  },
  walleye:{
   name:'Walleye',
   note:'Use the PFBC Best Fishing Waters layer to check mapped walleye opportunities. Verify water-specific rules and access.',
   layers:['PFBC Best Fishing Waters','Fishing and boating access'],
   links:[['Walleye seasons, sizes and creel limits (PFBC)',fishing+'/seasons-sizes-and-creel-limits']],
  },
 };
 function officialLink(label,url){
  const link=document.createElement('a');
  link.textContent=label;
  link.href=url;
  link.target='_blank';
  link.rel='noopener noreferrer';
  return link;
 }
 function initialize(showLayer){
  const dialog=document.getElementById('fieldGuide');
  const picker=document.getElementById('guideSpecies');
  const layers=document.getElementById('guideLayer');
  const links=document.getElementById('guideSources');
  for(const [key,entry] of Object.entries(species))picker.add(new Option(entry.name,key));
  function render(){
   const entry=species[picker.value];
   document.getElementById('guideNote').textContent=entry.note;
   layers.replaceChildren(...entry.layers.map(name=>new Option(name,name)));
   links.replaceChildren(...entry.links.map(([label,url])=>{
    const li=document.createElement('li');
    li.append(officialLink(label,url));
    return li;
   }));
  }
  picker.onchange=render;
  render();
  document.getElementById('guideOpen').onclick=()=>dialog.showModal();
  document.getElementById('guideMap').onclick=()=>{
   showLayer(layers.value);
   dialog.close();
  };
 }
 root.keystoneFieldGuide={initialize,officialLink,troutRules,fishing,pheasantInfo,pfbcStocking};
})(globalThis);
