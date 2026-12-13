(function(root){
 const hunting='https://www.pa.gov/agencies/pgc/huntingandtrapping/regulations';
 const fishing='https://www.pa.gov/agencies/fishandboat/fishing/regulations';
 const seasons=hunting+'/seasons-and-bag-limits';
 const troutRules=fishing+'/trout-fishing-regulations';
 const pheasantInfo='https://www.pa.gov/agencies/pgc/huntingandtrapping/get-started-hunting/pheasant-hunting';
 const pfbcStocking='https://fbweb.pa.gov/TroutStocking';
 const pfbcStockingProgram='https://www.pa.gov/agencies/fishandboat/fishing/stocking/trout-stocking';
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
  bear:{
   name:'Black bear',
   note:'Compare wooded travel corridors, saddles and public access, then inspect tracks and other sign in the field. Terrain can guide a visit. Confirm bear season, method and WMU rules on the official page.',
   layers:['USGS contours','PA Wildlife Management Units','PA State Game Lands','PGC parking and gates'],
   links:smallGameRules('Black bear'),
  },
  turkey:{
   name:'Wild turkey',
   note:'Use terrain, forest openings and Game Lands boundaries to plan field checks. Verify the current turkey season and WMU rules before hunting.',
   layers:['USGS contours',openings,'PA Wildlife Management Units','PA State Game Lands'],
   links:[['Turkey hunting (PGC)','https://www.pa.gov/agencies/pgc/huntingandtrapping/get-started-hunting/turkey-hunting'],...smallGameRules('Turkey')],
  },
  trout:{
   name:'Trout',
   note:'Waters on the map are PFBC classifications. For planned stockings by county and date, open the live PFBC schedule. It requires an internet connection, and scheduled events can change.',
   layers:troutLayers,
   links:[['Current adult trout stocking schedule (PFBC)',pfbcStocking],['Trout and special regulations (PFBC)',troutRules],['PFBC trout stocking program and updates',pfbcStockingProgram],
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
  ['A-frame tarp',[
   'Choose an established, durable campsite outside drainage channels. Check overhead for dead limbs. Use sound supports and broad tree straps where the site allows them.',
   'Run the ridgeline between the supports, spread the tarp evenly, then stake both sides away from the ridge. Place the low end into the prevailing wind and keep an opening for ventilation.',
   'Set a groundsheet inside the drip line, then tension each corner. Keep spare line out of footpaths. Inspect anchors if wind increases.',
  ],[['NPS Ten Essentials',essentials],['NPS Leave No Trace','https://www.nps.gov/articles/leave-no-trace-seven-principles.htm']],
  {caption:'End view. The ridgeline holds the peak and both side stakes pull away from it.',
   art:['        ridge','          ●','         ╱ ╲','        ╱   ╲',' stake ●     ● stake'].join('\n')}],
  ['Lean-to tarp',[
   'Use a lean-to only when its open side can face away from the wind. Attach the raised edge to a supported line and stake the lower edge close to the ground.',
   'Overlap a separate groundsheet under the roof coverage without letting it collect runoff. If wind shifts or rain blows in, lower the front edge or switch to an enclosed pitch.',
  ],[['NPS Ten Essentials',essentials]],
  {caption:'Side view. The high side opens away from the wind. The low edge sheds rain outside the sleeping area.',
   art:['                ● high edge','            ╱╱╱╱│','        ╱╱╱╱    │',' low ●╱╱   bed  │ support'].join('\n')}],
  ['Tinder and fire lays',[
   'Where fires are permitted, collect a small handful of dry tinder such as torn paper or fine dry wood shavings. Keep kindling and a few small dry sticks ready before lighting. Use only fuel permitted at the site.',
   'For a cone lay, loosely lean pencil-thin sticks around the tinder and leave a gap to light it and admit air. Add fuel gradually as the kindling catches.',
   'For a small log-cabin lay, place two sticks parallel, then two across them. Keep tinder and kindling in the open center. Keep the whole lay inside the approved ring.',
   'Use a ready water supply and never use liquid accelerants. Drown and stir embers until cold. Use a stove where appropriate and permitted.',
  ],[['Smokey Bear campfire safety','https://smokeybear.com/campfire-safety']],
  {caption:'Top view of a log-cabin lay. The open center lets air reach tinder and kindling.',
   art:['  ╔════════════╗','  ║            ║','  ║   tinder   ║','  ║            ║','  ╚════════════╝'].join('\n')}],
  ['Water treatment',[
   'Carry water and a backup treatment method. If possible, let cloudy water settle and strain it through clean cloth before treatment.',
   'Bring clear water to a rolling boil for 1 minute, or 3 minutes above 6,500 feet. If you cannot boil, filter and then disinfect the water according to the product directions. Most portable filters remove parasites but do not remove viruses or bacteria.',
   'Choose a different source when you suspect fuel, chemical contamination, or harmful algal blooms. Boiling or disinfecting cannot make toxic contamination safe.',
  ],[['CDC water treatment for hiking and camping','https://www.cdc.gov/drinking-water/prevention/water-treatment-hiking-camping-traveling.html']]],
  ['Knots',[
   'Use a bowline for a fixed tarp loop. Make a small loop in the standing line, pass the free end through it, around the standing line, and back through the small loop. Dress and tighten the knot.',
   'Practice with spare cord before leaving. These camp knots are for gear and shelter. Use trained techniques and rated equipment for climbing or rescue.',
  ],[['Bowline illustration','https://www.animatedknots.com/bowline-knot']]],
  ['Cordage and hitches',[
   'For lightweight repairs, use dry non-brittle cord. To make practice cordage, split a legal source of dry fiber into two bundles. Twist one bundle away from you, cross it over the other toward you, then repeat. Stagger any splices.',
   'Use two half hitches to tie a guyline around a stake. Pass the free end around the stake, then make a half hitch around the standing part. Make a second half hitch around the standing part in the same direction, next to the first. Dress both hitches and pull tight.',
   'For an adjustable line, practice a midshipman’s hitch with purchased cord. Inspect knots and fiber for abrasion after rain or wind. Use rated gear and trained methods for loads, climbing or rescue.',
  ],[['Two half hitches illustration','https://www.animatedknots.com/two-half-hitches-knot'],['Midshipman’s hitch illustration','https://www.animatedknots.com/midshipmans-hitch-knot']]],
  ['Equipment repair',[
   'Carry a needle and strong thread, spare cord, repair tape and a small patch. Dry and clean a tarp before applying tape. Round patch corners, extend the patch beyond the tear on every side, and press flat.',
   'For a split pack seam, remove the load, stitch through sound material on both sides and tie off securely. Keep the load light until a permanent repair can be made.',
   'A spare lace or cord can hold a loose boot sole together long enough to walk out. Replace damaged safety-critical equipment.',
  ],[['NPS Ten Essentials',essentials]]],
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
 const summaryBook='https://www.pa.gov/content/dam/copapwp-pagov/en/fishandboat/documents/fishing/regulations/summarybook.pdf#page=10';
 const turkeyUnits=[
  ['1A 2G 3A 4A 4B 4D','Oct. 31–Nov. 15, 2026'],
  ['1B 3D 4C 4E','Oct. 31–Nov. 8, 2026'],
  ['2A 2F 3B 3C','Oct. 31–Nov. 15 and Nov. 25–27, 2026'],
  ['2B 2C 2D 2E','Oct. 31–Nov. 20 and Nov. 25–27, 2026'],
  ['5A 5B','Oct. 31–Nov. 3, 2026'],
  ['5C 5D','Closed to fall turkey hunting'],
 ];
 const regulationEditions={
  hunting:{title:'2026–27 hunting season',startYear:2026,ends:'2027-06-30',
   source:seasons,sourceDate:'November 24, 2026 (PGC edition heading)',checked:'December 13, 2026'},
  fishing:{title:'2026 fishing summary',startYear:2026,ends:'2026-12-31',
   source:summaryBook,sourceDate:'February 27, 2026 (PFBC PDF revision)',checked:'December 13, 2026'},
 };
 const seasonEnds={
  'deer-archery':'2027-01-24','deer-firearms':'2026-12-13','spring-turkey':'2027-05-31',
  squirrel:'2027-02-28',grouse:'2026-12-24',rabbit:'2027-02-28',pheasant:'2027-02-28',
  trout:'2026-12-31',bass:'2026-12-31',walleye:'2026-12-31',
 };
 const fallTurkeyEnds=['2026-11-15','2026-11-08','2026-11-27','2026-11-27','2026-11-03',null];
 const pennsylvaniaDate=new Intl.DateTimeFormat('en-CA',{
  timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',
 });
 function regulationFreshness(ruleId,unit,now=new Date()){
  const edition=regulationEditions[['trout','bass','walleye'].includes(ruleId)?'fishing':'hunting'];
  const date=pennsylvaniaDate.format(now);
  if(date>edition.ends)return {edition,warning:'Expired edition. These archived dates and limits may have changed. Check the current official rules before hunting or fishing.'};
  const end=ruleId==='fall-turkey'
   ? (unit?fallTurkeyEnds[turkeyUnits.findIndex(([list])=>list.split(' ').includes(unit))]:'2026-11-27')
   : seasonEnds[ruleId];
  return {edition,warning:end&&date>end?'Expired season. The last date listed in this selection has passed. Check the current official rules for other seasons or exceptions.':''};
 }
 const extendedArchery=['2B','5C','5D'];
 const rules=[
  {id:'deer-archery',title:'Deer · archery',source:seasons,unit:true,rows:unit=>[
   ['Statewide regular dates','Oct. 3–Nov. 20, 2026 and Dec. 26, 2026–Jan. 24, 2027'],
   ...(extendedArchery.includes(unit)?[['WMU '+unit,'Sept. 19–Nov. 27, 2026 and Dec. 26, 2026–Jan. 24, 2027']]:[]),
   ['Limit','One antlered deer per hunting license year. One antlerless deer with each required antlerless license.'],
  ]},
  {id:'deer-firearms',title:'Deer · regular firearms',source:seasons,rows:()=>[
   ['Statewide dates','Nov. 28–Dec. 13, 2026'],['Limit','One antlered deer per hunting license year. One antlerless deer with each required antlerless license.'],
  ]},
  {id:'fall-turkey',title:'Fall wild turkey',source:seasons,unit:true,rows:unit=>[
   ...(unit?[[ 'WMU '+unit,turkeyUnits.find(([list])=>list.split(' ').includes(unit))[1] ]]:[['Season dates','Choose a WMU to see this season’s dates.']]),
   ['Limit and method','One bird per license year. Shotguns and archery equipment only.'],
  ]},
  {id:'spring-turkey',title:'Spring gobbler',source:seasons,rows:()=>[
   ['May 1–15, 2027','One-half hour before sunrise to noon.'],
   ['May 16–31, 2027','One-half hour before sunrise to one-half hour after sunset.'],
   ['Season limit','One bearded bird. See the official page for eligible special seasons.'],
  ]},
  {id:'squirrel',title:'Squirrels',source:seasons,rows:()=>[
   ['Regular season','Sept. 12–Dec. 24, 2026 and Dec. 26, 2026–Feb. 28, 2027'],['Combined limit','6 daily, 18 in possession.'],
  ]},
  {id:'grouse',title:'Ruffed grouse',source:seasons,rows:()=>[
   ['Regular season','Oct. 17–Dec. 24, 2026'],['Limit','2 daily, 6 in possession.'],
  ]},
  {id:'rabbit',title:'Cottontail rabbit',source:seasons,rows:()=>[
   ['Regular season','Oct. 17–Dec. 24, 2026 and Dec. 26, 2026–Feb. 28, 2027'],['Limit','4 daily, 12 in possession.'],
  ]},
  {id:'pheasant',title:'Ring-necked pheasant',source:seasons,rows:()=>[
   ['Regular season','Oct. 24–Dec. 24, 2026 and Dec. 26, 2026–Feb. 28, 2027'],
   ['Limit','2 daily, 6 in possession. Wild Pheasant Recovery Areas are closed except as authorized by executive order.'],
  ]},
  {id:'trout',title:'Trout · inland waters',source:summaryBook,fish:true,rows:()=>[
   ['April 4 at 8 a.m.–Sept. 7, 2026','7 inches minimum. 5 daily combined across trout species.'],
   ['Extended season · Jan. 1–Feb. 15 and Sept. 8–Dec. 31, 2026',
    'Waters managed as stocked trout waters: 7 inches minimum and 3 daily combined. Other waters: immediate release.'],
  ]},
  {id:'bass',title:'Bass · inland waters',source:summaryBook,fish:true,rows:()=>[
   ['Jan. 1–April 10 and Oct. 1–Dec. 31, 2026','15 inches minimum. 4 daily combined for largemouth, smallmouth and spotted bass.'],
   ['April 11–June 12, 2026','Immediate release. No tournaments.'],
   ['June 13–Sept. 30, 2026','12 inches minimum. 6 daily combined.'],
  ]},
  {id:'walleye',title:'Walleye and saugeye · inland waters',source:summaryBook,fish:true,rows:()=>[
   ['Jan. 1–March 14 and May 2–Dec. 31, 2026','15 inches minimum. 6 daily per the inland waters table.'],
  ]},
 ];
 function initializeRules(){
  const picker=document.getElementById('guideRule');
  const field=document.getElementById('guideRuleUnit');
  const unit=document.getElementById('guideWMU');
  const body=document.getElementById('guideRuleBody');
  picker.replaceChildren(...rules.map(rule=>new Option(rule.title,rule.id)));
  const units=turkeyUnits.flatMap(([list])=>list.split(' ')).sort();
  units.forEach(id=>unit.add(new Option(id,id)));
  function render(){
   const rule=rules.find(item=>item.id===picker.value);
   field.hidden=!rule.unit;
   const information=document.createElement('dl');
   for(const [name,value] of rule.rows(unit.value)){
    const term=document.createElement('dt'),detail=document.createElement('dd');
    term.textContent=name;
    detail.textContent=value;
    information.append(term,detail);
   }
   const note=document.createElement('p');
   note.textContent=rule.fish?'2026 inland-water snapshot. Special water rules may change these limits. See PFBC for your exact water.':
    '2026–27 published regular seasons. Verify current exceptions, licenses and methods in the official PGC rules.';
   const sources=document.createElement('ul');
   const links=[['Official '+(rule.fish?'PFBC 2026 summary':'PGC seasons and bag limits'),rule.source]];
   if(rule.fish)links.push(['PFBC water-specific regulations',rule.id==='trout'?troutRules:fishing+'/seasons-sizes-and-creel-limits']);
   if(rule.id==='trout')links.push(['Current PFBC trout stocking calendar',pfbcStocking],
    ['PFBC trout stocking program and updates',pfbcStockingProgram]);
   links.forEach(([label,url])=>{
    const li=document.createElement('li');
    li.append(officialLink(label,url));
    sources.append(li);
   });
   const {edition,warning}=regulationFreshness(rule.id,unit.value);
   const freshness=document.createElement('p');
   freshness.textContent=edition.title+' · Source dated '+edition.sourceDate+' · Verified '+edition.checked+'. Edition age is checked automatically in Pennsylvania time.';
   const status=document.createElement('p');
   status.setAttribute('role','status');
   status.textContent=warning;
   status.hidden=!warning;
   body.replaceChildren(freshness,status,information,note,sources);
  }
  picker.onchange=unit.onchange=render;
  render();
  return render;
 }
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
  const refreshRules=initializeRules();
  const huntingPanel=document.getElementById('guideHunting');
  const campPanel=document.getElementById('guideCamp');
  const topic=document.getElementById('guideCampTopic');
  const instructions=document.getElementById('guideCampBody');
  campcraft.forEach(([name],i)=>topic.add(new Option(name,i)));
  function renderCamp(){
   const [,steps,references,diagram]=campcraft[topic.value];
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
   const visual=[];
   if(diagram){
    const figure=document.createElement('figure');
    const art=document.createElement('pre');
    art.setAttribute('aria-hidden','true');
    art.textContent=diagram.art;
    const caption=document.createElement('figcaption');
    caption.textContent=diagram.caption;
    figure.append(art,caption);
    visual.push(figure);
   }
   instructions.replaceChildren(...visual,...paragraphs,...citations);
  }
  const mushroomPanel=document.getElementById('guideMushrooms');
  const filterMushrooms=keystoneMushrooms.initialize(officialLink);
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
   mushroomPanel.hidden=mode.value!=='mushrooms';
   if(!mushroomPanel.hidden)filterMushrooms();
   document.getElementById('guideRegulations').hidden=mode.value!=='regulations';
   if(mode.value==='regulations')refreshRules();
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
   keystoneFieldLayout.openScreen(dialog.id);
  };
  for(const button of document.querySelectorAll('button[data-guide]')){
   button.onclick=()=>{
    mode.value=button.dataset.guide;
    mode.onchange();
    keystoneFieldLayout.openScreen(dialog.id);
   };
  }
  document.getElementById('guideMap').onclick=()=>{
   showLayer(layers.value);
   keystoneFieldLayout.exitScreens();
  };
 }
 root.keystoneFieldGuide={initialize,officialLink,troutRules,fishing,pheasantInfo,pfbcStocking,regulationEditions,regulationFreshness};
})(globalThis);
