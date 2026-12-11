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
 const essentials='https://www.nps.gov/articles/10essentials.htm';
 const emergency='https://www.nps.gov/articles/gtgemergencyplan.htm';
 const stateCode='https://www.pacodeandbulletin.gov/Display/pacode?file=/secure/pacode/data/017/';
 const campcraft=[
  ['Shelter',[
   'Pick a durable, level site away from drainage channels, rising water, and dead overhead limbs. Follow local setbacks and site rules.',
   'Pitch a tent or tarp before dark. Keep a dry layer and sleeping pad between you and the ground. Leave ventilation and keep stoves outside.',
  ],[['NPS Ten Essentials',essentials]]],
  ['Fire',[
   'Check posted restrictions and skip the fire during bans or windy conditions. Use a designated ring where allowed and keep water at hand.',
   'Keep the fire small and attended. Drown the embers, stir, and repeat until the ashes are cold.',
  ],[['Smokey Bear campfire safety','https://smokeybear.com/campfire-safety']]],
  ['Water treatment',[
   'Carry water and a backup treatment method. If possible, let cloudy water settle and strain it through clean cloth before treatment.',
   'Bring clear water to a rolling boil for 1 minute, or 3 minutes above 6,500 feet. If you cannot boil, follow the CDC guidance and product directions for filtration and disinfection.',
   'Choose a different source when you suspect fuel, chemical contamination, or harmful algal blooms.',
  ],[['CDC water treatment for hiking and camping','https://www.cdc.gov/drinking-water/prevention/water-treatment-hiking-camping-traveling.html']]],
  ['Knots',[
   'Use a bowline for a fixed tarp loop. Make a small loop in the standing line, pass the free end through it, around the standing line, and back through the small loop. Dress and tighten the knot.',
   'Practice with spare cord before leaving. These camp knots are for gear and shelter. Use trained techniques and rated equipment for climbing or rescue.',
  ],[['REI knot illustrations','https://www.rei.com/learn/expert-advice/climbing-knots.html']]],
  ['Navigation',[
   'Carry a paper map, compass and backup power. Mark your start and decision points before leaving. Compare your position with terrain and known trail junctions.',
   'The app gives true bearings and straight-line distance. Use the compass declination for your location and verify a safe route around water, cliffs and private land.',
  ],[['NPS navigation and supplies',essentials]]],
  ['Campcraft',[
   'Choose established sites where available. Keep food and scented items in an approved container or storage system for that site. Pack out trash and food scraps.',
   'Use available toilets and follow local waste rules. Keep food, soap and wash water out of streams and lakes.',
  ],[['NPS Leave No Trace principles','https://www.nps.gov/articles/leave-no-trace-seven-principles.htm']]],
  ['Emergency procedures',[
   'Leave a trip plan and return time with someone before departure. If disoriented, stop, assess hazards, and locate yourself before moving.',
   'For an emergency, call 911 when you have service. Give your coordinates, group size, injury or hazard, and a callback number. Follow dispatcher instructions. If you cannot call, use a satellite SOS device if available.',
   'Stay put when safe, protect yourself from exposure, and make yourself visible. Move to immediate safety if the site is dangerous.',
  ],[['NPS outdoor emergency plan',emergency]]],
  ['Pennsylvania camping rules',[
   'State parks require a valid camping permit for the area or overnight facility. Check site rules and reservations before traveling.',
   'State forests require a permit for motorized camping or primitive stays of more than one night at a campsite. Groups of more than ten require written permission. Designated water-trail camps have a two-night limit.',
   'In State Forests, ring and fireplace fires are prohibited March 1 through May 25 and during high, very high or extreme fire danger unless DCNR permits them. Check posted closures and district restrictions before each visit.',
  ],[['State parks · 17 Pa. Code § 11.218',stateCode+'chapter11/s11.218.html'],
     ['State forests · 17 Pa. Code § 21.117',stateCode+'chapter21/s21.117.html'],
     ['State forest fires · 17 Pa. Code § 21.118',stateCode+'chapter21/s21.118.html']]],
 ];
 const extension='https://plants.ces.ncsu.edu/plants/';
 const ediblePlants=[
  {
   name:'Allegheny blackberry', scientific:'Rubus allegheniensis', slug:'rubus-allegheniensis',
   photo:'allegheny-blackberry.jpg', credit:'Joshua Mayer', license:'CC BY-SA 2.0', licensePath:'by-sa/2.0',
   alt:'Red and black aggregate berries on an Allegheny blackberry cane',
   traits:'Woody arching canes with prickles, alternate toothed compound leaves, and white five-petaled flowers. The fruit consists of many small drupelets.',
   season:'Woodland edges, openings and thickets. Flowers in late spring or early summer and fruits in summer. Timing varies with elevation and weather.',
   use:'Ripe fruit is the food part. After identification, rinse with drinking-quality water and use fresh or cooked. Leave canes and roots in place.',
   lookalike:'Pokeweed has smooth individual dark berries in long clusters on a reddish stalk. Pokeweed is poisonous. Check cane, leaves, flower, and fruit structure together.',
   lookalikeLinks:[['American pokeweed','phytolacca-americana']],
  },
  {
   name:'Highbush blueberry', scientific:'Vaccinium corymbosum', slug:'vaccinium-corymbosum',
   photo:'highbush-blueberry.jpg', credit:'Rob Thurman', license:'CC BY 2.0', licensePath:'by/2.0',
   alt:'Clusters of developing and ripe highbush blueberries on a woody branch',
   traits:'Upright woody shrub with alternate simple leaves and clusters of pale urn-shaped flowers. Ripe fruit is blue to purple with a persistent calyx crown.',
   season:'Acidic, moist woods, bog margins and other wet habitats. Flowers in spring and typically fruits in summer. Timing varies by site.',
   use:'Ripe fruit is the food part. After identification, rinse with drinking-quality water. Eat fresh or cook. Leave plenty of fruit for wildlife.',
   lookalike:'Virginia creeper has dark berries on a climbing vine and compound leaves with five leaflets. Its berries are toxic if eaten. A blue color alone gives no reliable identification.',
   lookalikeLinks:[['Virginia creeper','parthenocissus-quinquefolia']],
  },
  {
   name:'Wild strawberry', scientific:'Fragaria virginiana', slug:'fragaria-virginiana',
   photo:'wild-strawberry.jpg', credit:'Joshua Mayer', license:'CC BY-SA 2.0', licensePath:'by-sa/2.0',
   alt:'Low-growing wild strawberry with three toothed leaflets and white flowers',
   traits:'Low-growing plant with runners, three toothed leaflets and white five-petaled flowers. Red fruit bears small achenes on its surface.',
   season:'Sunny openings, meadows and woodland edges. Look for flowers in spring and fruit in late spring to early summer.',
   use:'Ripe fruit is the food part. After identification, rinse with drinking-quality water. Pick sparingly and leave runners intact.',
   lookalike:'Mock strawberry usually has yellow flowers. Poison ivy can also have three leaflets and may grow beside strawberry. Avoid contact with suspected poison ivy and check the whole plant.',
   lookalikeLinks:[['Mock strawberry','potentilla-indica'],['Poison ivy','toxicodendron-radicans']],
  },
  ...(root.keystonePlantProfiles||[]),
 ];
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
  const mode=document.getElementById('guideMode');
  const huntingPanel=document.getElementById('guideHunting');
  const campPanel=document.getElementById('guideCamp');
  const topic=document.getElementById('guideCampTopic');
  const instructions=document.getElementById('guideCampBody');
  campcraft.forEach(([name],i)=>topic.add(new Option(name,i)));
  function renderCamp(){
   const [,steps,references]=campcraft[topic.value];
   const paragraphs=steps.map(text=>{
    const p=document.createElement('p');
    p.textContent=text;
    return p;
   });
   const citations=references.map(([label,url])=>{
    const p=document.createElement('p');
    p.append(officialLink(label,url));
    return p;
   });
   instructions.replaceChildren(...paragraphs,...citations);
  }
  const ediblePanel=document.getElementById('guideEdibles');
  const plantPicker=document.getElementById('guidePlant');
  const plantBody=document.getElementById('guidePlantBody');
  for(const entry of [...ediblePlants].sort((a,b)=>a.name.localeCompare(b.name)))plantPicker.add(new Option(entry.name,entry.slug));
  function renderPlant(){
   const plant=ediblePlants.find(entry=>entry.slug===plantPicker.value);
   const figure=document.createElement('figure'),image=document.createElement('img'), caption=document.createElement('figcaption');
   image.src='field-guide-photos/'+plant.photo;
   image.alt=plant.alt;
   const source=extension+plant.slug+'/';
   caption.append(officialLink(plant.credit+' via NC State Extension',source),' · ',
    officialLink(plant.license,plant.licenseUrl||'https://creativecommons.org/licenses/'+plant.licensePath+'/'));
   if(plant.modified)caption.append(' · Resized or re-encoded');
   figure.append(image,caption);
   const content=[['Scientific name',plant.scientific],['Identification',plant.traits],
    ['Habitat and season',plant.season],['Edible parts and preparation',plant.use],
    ['Lookalikes and hazards',plant.lookalike]].flatMap(([label,value])=>{
     const heading=document.createElement('h3'),text=document.createElement('p');
     heading.textContent=label;
     text.textContent=value;
     return [heading,text];
    });
   const references=document.createElement('ul');
   for(const [label,url] of [[plant.name+' plant profile',source],...plant.lookalikeLinks.map(([label,slug])=>[label,extension+slug+'/'])]){
    const item=document.createElement('li');
    item.append(officialLink(label,url));
    references.append(item);
   }
   plantBody.replaceChildren(figure,...content,references);
  }
  plantPicker.onchange=renderPlant;
  topic.onchange=renderCamp;
  mode.onchange=()=>{
   huntingPanel.hidden=mode.value!=='species';
   campPanel.hidden=mode.value!=='camp';
   ediblePanel.hidden=mode.value!=='edibles';
   if(!ediblePanel.hidden&&!plantBody.firstChild)renderPlant();
  };
  renderCamp();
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
  document.getElementById('guideOpen').onclick=()=>{
   mode.value='species';
   mode.onchange();
   dialog.showModal();
  };
  for(const button of document.querySelectorAll('button[data-guide]')){
   button.onclick=()=>{
    document.getElementById('toolsDialog').close();
    mode.value=button.dataset.guide;
    mode.onchange();
    dialog.showModal();
   };
  }
  document.getElementById('guideMap').onclick=()=>{
   showLayer(layers.value);
   dialog.close();
  };
 }
 root.keystoneFieldGuide={initialize,officialLink,troutRules,fishing,pheasantInfo,pfbcStocking};
})(globalThis);
