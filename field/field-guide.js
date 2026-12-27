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
   note:'Use the PGC allocation layer to find a planned pheasant release site. Check the current allocation page, public access and parking before leaving. A mapped release site does not tell you when birds were released or whether any are still there.',
   layers:[pheasant,openings,'PA State Game Lands','PGC parking and gates'],
   links:[['Pheasant allocations and access (PGC)',pheasantInfo],...smallGameRules('Pheasant','accordion-70bbeb7d22-item-275c07a6b0-button')],
  },
  squirrel:{
   name:'Squirrel',
   note:'Use forest cover and Game Lands boundaries to choose a walk on land you can access. In the woods, pause and listen for movement overhead or look for feeding sign below nut trees. A cover map cannot show this year’s nut crop or whether squirrels are using that stand.',
   layers:[cover,'PA State Game Lands','PGC parking and gates'],
   links:smallGameRules('Squirrel','accordion-70bbeb7d22-item-0312cc2d35-button'),
  },
  rabbit:{
   name:'Cottontail rabbit',
   note:'Walk the edge where a mapped opening meets brush rather than crossing the open ground first. The DCNR openings layer combines meadows, food plots and other herbaceous openings. Check cover and access on the ground because the layer cannot identify a specific food plot or confirm rabbits.',
   layers:[openings,cover,'PA State Game Lands','PGC parking and gates'],
   links:smallGameRules('Cottontail rabbit','accordion-70bbeb7d22-item-ff221c0e0d-button'),
  },
  grouse:{
   name:'Ruffed grouse',
   note:'Use forest cover and public-land boundaries to plan a walk, then look for dense young growth and brushy edges on the ground. The land-cover layer cannot distinguish a young stand from mature forest or tell you whether grouse are present.',
   layers:[cover,'PA State Game Lands','PGC parking and gates'],
   links:[...smallGameRules('Ruffed grouse','accordion-70bbeb7d22-item-a136d74b2b-button'),['Ruffed grouse habitat (PGC)','https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/ruffed-grouse']],
  },
  deer:{
   name:'White-tailed deer',
   note:'Use the WMU at your selected point or GPS position to look up the right deer season. Check antlerless license rules and land access before leaving. If you are near a unit boundary, confirm which side your route and hunting location fall on.',
   layers:['PA Wildlife Management Units','PA State Game Lands'],
   links:smallGameRules('Deer'),
  },
  bear:{
   name:'Black bear',
   note:'Use contours, public boundaries and parking to plan a walk. Check for fresh tracks and feeding sign along the route. A mapped saddle only tells you where the ridge drops between higher points. Verify bear season, permitted methods and WMU rules before hunting.',
   layers:['USGS contours','PA Wildlife Management Units','PA State Game Lands','PGC parking and gates'],
   links:smallGameRules('Black bear'),
  },
  turkey:{
   name:'Wild turkey',
   note:'Use openings and public-land boundaries to pick places to check from legal access. Look for tracks or scratching rather than assuming an opening is in use. Check the specific WMU, dates and hours for your turkey season before heading out.',
   layers:['USGS contours',openings,'PA Wildlife Management Units','PA State Game Lands'],
   links:[['Turkey hunting (PGC)','https://www.pa.gov/agencies/pgc/huntingandtrapping/get-started-hunting/turkey-hunting'],...smallGameRules('Turkey')],
  },
  trout:{
   name:'Trout',
   note:'Turn on the stocked sections layer to find mapped reaches, then use the live PFBC schedule for planned stockings by county and date. The schedule requires internet access, and scheduled events can change. Compare the water’s classification and special rules before fishing.',
   layers:troutLayers,
   links:[['Current adult trout stocking schedule (PFBC)',pfbcStocking],['Trout and special regulations (PFBC)',troutRules],['PFBC trout stocking program and updates',pfbcStockingProgram],
    ['Trout water classifications (PFBC)','https://www.pa.gov/agencies/fishandboat/fishing/all-about-fish/catch-pa-fish/trout/trout-water-classifications']],
  },
  bass:{
   name:'Bass',
   note:'Use PFBC Best Fishing Waters to shortlist waters by bass species, then check a nearby access point and the rules for that water. Inland rules include a catch-and-release period. Special water rules can set different limits.',
   layers:['PFBC Best Fishing Waters','Fishing and boating access','Fishing special regulations'],
   links:[['Bass seasons, sizes and creel limits (PFBC)',fishing+'/seasons-sizes-and-creel-limits']],
  },
  walleye:{
   name:'Walleye',
   note:'Use PFBC Best Fishing Waters to shortlist walleye waters and the access layer to plan where to enter. Look up the rules for the exact water and date because a recommended water can have different seasons or limits from the statewide inland table.',
   layers:['PFBC Best Fishing Waters','Fishing and boating access'],
   links:[['Walleye seasons, sizes and creel limits (PFBC)',fishing+'/seasons-sizes-and-creel-limits']],
  },
 };
 const essentials='https://www.nps.gov/articles/10essentials.htm';
 const emergency='https://www.nps.gov/articles/gtgemergencyplan.htm';
 const stateCode='https://www.pacodeandbulletin.gov/Display/pacode?file=/secure/pacode/data/017/';
 const shelterSafety=[
  "Site, permissions and safety",
  [
   "Use an authorized site for extended stays. On private land, get the landowner’s written permission for construction, occupancy, tree work, fires and eventual removal. Confirm permits, setbacks and occupied-building requirements with the local code office before buying or cutting material.",
   "Pennsylvania State Forests generally require written DCNR permission to build, alter or remove structures, excavate or harvest timber. A camping permit covers camping only. State parks limit camping to permitted sites and facilities. The State Game Lands rule prohibits placing or using structures, with narrow exceptions for eligible portable hunting blinds or stands. On National Forest System land, verify special-use authorization and current district orders before placing a structure.",
   "Check the site for hazard trees, floodwater, slope failure and wind exposure. Design footings, uplift anchors, joints and bracing for the actual soil, span, occupancy, wind and snow loads. These diagrams show construction concepts without specifying structural sizes or capacities. Have a qualified designer review load-bearing timber and connections. Keep people clear of suspended timbers and brace each frame during erection.",
   "Keep a clear exit and vent paths. Keep campfires, charcoal, portable stoves and fuel-burning heaters outdoors, away from shelter openings and combustible fabric. For an approved fixed heating installation, follow local code and manufacturer clearances and install smoke and carbon monoxide alarms. Check fire bans and extinguish permitted fires completely.",
   "Keep sleepers dry with a stable raised bed or freestanding cot, an insulated pad and ventilated bedding. Inspect anchors, braces, roof seams, drainage and rot after storms and before each extended stay. Leave if a frame moves, a connection opens or the roof sags."
  ],
  [
   [
    "State Forest structures · 17 Pa. Code § 21.122",
    "https://www.pacodeandbulletin.gov/Display/pacode?file=/secure/pacode/data/017/chapter21/s21.122.html"
   ],
   [
    "State Forest timber and resources · 17 Pa. Code § 21.115",
    "https://www.pacodeandbulletin.gov/Display/pacode?file=/secure/pacode/data/017/chapter21/s21.115.html"
   ],
   [
    "State parks · 17 Pa. Code § 11.218",
    "https://www.pacodeandbulletin.gov/Display/pacode?file=/secure/pacode/data/017/chapter11/s11.218.html"
   ],
   [
    "State Game Lands · 58 Pa. Code § 135.41",
    "https://www.pacodeandbulletin.gov/Display/pacode?file=/secure/pacode/data/058/chapter135/s135.41.html"
   ],
   [
    "National Forest improvements · 36 CFR § 261.10",
    "https://www.ecfr.gov/current/title-36/chapter-II/part-261/subpart-A/section-261.10"
   ],
   [
    "American Wood Council timber design reference",
    "https://awc.org/resources/2024-nds/"
   ],
   [
    "CDC carbon monoxide safety",
    "https://www.cdc.gov/carbon-monoxide/about/index.html"
   ]
  ]
 ];
 const tarpShelterGroups=[
  [
   "Tarp Tents",
   [
    [
     "Pyramid",
     "Protection on four sides with one pole.",
     "The pole takes floor space. Low edges reduce airflow.",
     "Useful in cool rain and shifting moderate winds on a sheltered site. Use a rated shelter for snow or severe wind."
    ],
    [
     "Modified pyramid",
     "More clear sleeping space toward the rear.",
     "Asymmetric load requires strong pullouts. The entry is less protected.",
     "Best for a steady wind blowing against the low rear edge. Close the wings or choose a more enclosed shelter if wind shifts."
    ],
    [
     "Plow point",
     "Fast one-high-point pitch with no center obstruction.",
     "Wide opening can admit wind-driven rain. It offers less usable headroom toward the rear.",
     "Good for rain with a consistent wind from the rear. Avoid exposed sites or winds blowing into the opening."
    ],
    [
     "Adirondack",
     "Side wings add coverage to a lean-to while leaving a roomy entrance.",
     "Needs more anchor points and precise folding. The open front remains exposed.",
     "Good for rain from the back or side. Face the front toward the lee and avoid severe crosswinds."
    ],
    [
     "Enclosed A-frame",
     "End panels reduce drafts and blown rain.",
     "More fabric and tension points than an open A-frame. Closing both ends increases condensation.",
     "Suitable for cool rain and moderate shifting wind at a sheltered site. Use suitable rated gear for snow or severe weather."
    ],
    [
     "Holden tent",
     "One raised point leaves a long low shelter behind the entrance.",
     "Front coverage and floor width depend on the fold. Rear headroom is limited.",
     "Use in light to moderate rain with the low rear to wind. Carry an enclosed shelter for strong or shifting winds."
    ]
   ]
  ],
  [
   "Tarp Shelters",
   [
    [
     "Traditional lean-to",
     "Open working space and quick setup.",
     "Open front and ends offer little protection when wind shifts.",
     "Useful for steady rain in one wind direction. Lower the front or switch pitch if spray enters."
    ],
    [
     "Open A-frame",
     "Two-sided coverage with good cross ventilation.",
     "Rain and drafts can enter either end.",
     "Good for steady rain when the ends are sheltered. Close the ends or change the pitch in driving rain."
    ],
    [
     "Diamond fly",
     "Long ridge and two primary side stakes.",
     "The covered area narrows toward each end. High sides expose the bed to spray.",
     "Useful for ventilation and light to moderate rain. Choose a broader, lower pitch for wind-driven rain."
    ],
    [
     "Wedge",
     "Low profile and good protection from a steady rear wind.",
     "Little sitting room and an exposed entrance.",
     "Useful in moderate wind and slanting rain with the rear to weather. Repitch if the wind reverses."
    ],
    [
     "Storm configurations",
     "Low profile reduces exposed fabric and splash.",
     "Less usable space and ventilation. Additional anchors take time.",
     "Use for worsening rain only at a sheltered site within the gear’s rating. Leave exposed ground and use an appropriate shelter during lightning, severe wind, flooding or accumulating snow."
    ]
   ]
  ]
 ];
 const semiPermanentShelters=[
  [
   "Timber-frame lean-to",
   "Open access, simple drainage and a generous work area.",
   "Wind and rain can reach through the open face.",
   "Sheltered sites with a dependable lee. Have the roof and frame designed for local wind and snow loads."
  ],
  [
   "Substantial A-frame shelter",
   "Steep sides shed rain and reduce exposure at the eaves.",
   "Sloping walls reduce usable floor-side height. Connections must resist spreading.",
   "Cool rain and more exposed sites when the design meets local load conditions."
  ],
  [
   "Super shelter",
   "Clear front admits daylight, and the panel limits drafts.",
   "Condensation, overheating and panel damage become concerns without ventilation and inspection.",
   "Cool sunny or breezy weather. Remove the panel or move when conditions exceed the frame rating."
  ],
  [
   "Traditional longhunter canvas and oilcloth camp",
   "Serviceable fabric and a ventilated, roomy footprint.",
   "Wet canvas is heavy and needs complete drying. Open ends and fabric seams can admit spray.",
   "Moderate rain at sheltered sites. Use design-rated fabric, poles and anchorage for exposed conditions."
  ],
  [
   "Small woodland log cabin",
   "Durable occupancy and broad enclosure when designed and maintained correctly.",
   "Heavy material, substantial labor and ongoing inspection for decay and settlement.",
   "Extended occupancy in a range of conditions within the locally approved building design."
  ]
 ];
 const campcraft=[
  ['Shelter',[
   'Pick a durable, level site away from drainage channels, rising water, and dead overhead limbs. Follow local setbacks and site rules.',
   'Pitch a tent or tarp before dark. Keep a dry layer and sleeping pad between you and the ground. Leave ventilation and keep stoves outside.',
  ],[['NPS Ten Essentials',essentials]]],
  ['Fire',[
   'Use an existing fire ring where it is permitted to keep embers in one place. Read the posted restrictions before gathering fuel. Skip the fire during bans or when wind could carry sparks beyond the ring, and put water within reach before lighting.',
   'Keep the fire small and stay with it. Before leaving, pour water over the embers and stir down into the ashes. Repeat until the ashes are cold throughout.',
  ],[['Smokey Bear campfire safety','https://smokeybear.com/campfire-safety']]],
  ['Tinder and fire lays',[
   'Where fires are permitted, collect a small handful of dry tinder such as torn paper or fine dry wood shavings. Keep kindling and a few small dry sticks ready before lighting. Use only fuel permitted at the site.',
   'For a cone lay, loosely lean pencil-thin sticks around the tinder and leave a gap to light it and admit air. Add fuel gradually as the kindling catches.',
   'For a small log-cabin lay, place two sticks parallel, then two across them. Keep tinder and kindling in the open center. Keep the whole lay inside the approved ring.',
   'Use a ready water supply and never use liquid accelerants. Drown and stir embers until cold. Use a stove where appropriate and permitted.',
  ],[['Smokey Bear campfire safety','https://smokeybear.com/campfire-safety']],
  {caption:'Top view of a log-cabin lay. The open center lets air reach tinder and kindling.',
   art:['  ╔════════════╗','  ║            ║','  ║   tinder   ║','  ║            ║','  ╚════════════╝'].join('\n')}],
  ['Water treatment',[
   'Carry drinking water and a backup treatment method. If the only usable source is cloudy, let sediment settle and pour the clearer water through a clean cloth before treatment. Straining removes debris and still leaves germs that need treatment.',
   'Bring clear water to a rolling boil for 1 minute, or 3 minutes above 6,500 feet. If you cannot boil, filter and then disinfect the water according to the product directions. Check the filter label for what it removes. Many portable filters remove parasites, few remove viruses, and some leave bacteria behind.',
   'Choose a different source when you suspect fuel, chemical contamination, or harmful algal blooms. Boiling or disinfecting cannot make toxic contamination safe.',
  ],[['CDC water treatment for hiking and camping','https://www.cdc.gov/drinking-water/prevention/water-treatment-hiking-camping-traveling.html']]],
  ['Food',[
   'Use established campsites where allowed. Before you pack, check whether the site requires a bear-resistant container, a locker or another approved storage method. Store food, trash and scented items such as toothpaste together as the site requires. Pack out scraps and packaging.',
   'Use available toilets and follow local waste rules. Carry dishwater away from the stream or lake and use the site’s approved disposal method. Keep food scraps, soap and wash water out of waterways.',
  ],[['NPS Leave No Trace principles','https://www.nps.gov/articles/leave-no-trace-seven-principles.htm']]],
  ['First Aid',[
   'Carry a first aid kit you know how to use. Before approaching an injured person, check for hazards such as traffic, falling limbs or fast water. For a serious injury, contact emergency services and follow the dispatcher’s instructions.',
   'Give someone your route and expected return time before departure. If you lose your bearings, stop and check your map and surroundings before moving farther. Avoid guessing at a shortcut.',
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
  const grouseEnd=root.keystoneRegulationUpdate?.agencies.PGC.rule[0].match(/Dec\. (\d+)$/)?.[1];
  if(ruleId==='deer-firearms'&&date>seasonEnds[ruleId]){
   const extended=extendedFirearmsFor(unit);
   const statewide='Expired season. The statewide regular firearms season has ended.';
   if(!extended)return {edition,warning:statewide};
   const scope=unit?'WMU '+unit:'WMUs '+extended.units.join(', ');
   const status=date<extended.start?'has not started':date<=extended.end?'is open':'has ended';
   return {edition,warning:statewide+' The extended antlerless firearms season for '+scope+' '+status+'.'};
  }
  const end=ruleId==='grouse'&&grouseEnd?edition.startYear+'-12-'+grouseEnd.padStart(2,'0'):ruleId==='fall-turkey'
   ? (unit?fallTurkeyEnds[turkeyUnits.findIndex(([list])=>list.split(' ').includes(unit))]:'2026-11-27')
   : seasonEnds[ruleId];
  return {edition,warning:end&&date>end?'Expired season. The last date listed in this selection has passed. Check the current official rules for other seasons or exceptions.':''};
 }
 const antlerDigest='https://www.pa.gov/content/dam/copapwp-pagov/en/pgc/documents/hunttrap/law/pa%20game%20hunttrap%20digest%2026-27.pdf';
 const threeUpUnits=['1A','1B','2A','2B','2D'];
 function antlerRows(unit){
  const threshold=unit?(threeUpUnits.includes(unit)
    ?'Three points on one antler, excluding the brow tine. The main beam tip counts.'
    :'Three points on one antler. A qualifying brow tine counts.')
   :'Choose your WMU. Three points on one antler are required for most hunters. WMUs 1A, 1B, 2A, 2B and 2D exclude the brow tine.';
  return [
   [unit?'WMU '+unit+' antler point restriction':'Antler point restrictions',threshold],
   ['Counting points','A projection counts at one inch or more from base to tip. The main beam tip counts regardless of length. The brow tine is directly above the antler burr. Count on one antler at a time.'],
   ['Statewide hunter exemptions','Junior license holders, mentored youth, hunters with a permit to use a vehicle as a blind, and Pennsylvania residents on active duty in the U.S. Armed Services may take an antlered deer with two or more points on one antler or a spike at least three inches long. Senior license holders follow the standard WMU rule.'],
  ];
 }
 function extendedFirearmsFor(unit){
  const rule=root.keystoneRegulationUpdate?.agencies.PGC.extendedFirearms;
  return rule&&(!unit||rule.units.includes(unit))?rule:null;
 }
 function extendedFirearmsRows(unit){
  const rule=extendedFirearmsFor(unit);
  if(!rule)return [];
  const format=value=>new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'}).format(new Date(value));
  return [['Extended regular firearms · antlerless only · WMUs '+rule.units.join(', '),
   format(rule.start)+' through '+format(rule.end)+'. An antlerless deer with each required antlerless license.']];
 }
 const extendedArchery=['2B','5C','5D'];
 const rules=[
  {id:'deer-archery',title:'Deer · archery',source:seasons,unit:true,rows:unit=>[
   ['Statewide regular dates','Oct. 3–Nov. 20, 2026 and Dec. 26, 2026–Jan. 24, 2027'],
   ...(extendedArchery.includes(unit)?[['WMU '+unit,'Sept. 19–Nov. 27, 2026 and Dec. 26, 2026–Jan. 24, 2027']]:[]),
   ...antlerRows(unit),
   ['Limit','One antlered deer per hunting license year. One antlerless deer with each required antlerless license.'],
  ]},
  {id:'deer-firearms',title:'Deer · regular firearms',source:seasons,unit:true,rows:unit=>[
   ...antlerRows(unit),
   ['Statewide dates','Nov. 28–Dec. 13, 2026'],...extendedFirearmsRows(unit),['Limit','One antlered deer per hunting license year. One antlerless deer with each required antlerless license.'],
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
 function renderRegulationUpdates(){
  const state=root.keystoneRegulationUpdate;
  const updates=document.getElementById('guideRegulationUpdates');
  if(!state)return;
  const paragraph=text=>{
   const p=document.createElement('p');
   p.textContent=text;
   return p;
  };
  for(const [agency,edition] of Object.entries(state.agencies)){
   const summary=paragraph(agency+' · Current bundled edition '+edition.edition+' · Last successful check '+edition.checked+
    '. '+edition.status+(edition.observedEdition?' Official edition detected: '+edition.observedEdition+'.':'')+' ');
   summary.append(officialLink('Official '+agency+' publication',agency==='PGC'?seasons:summaryBook));
   updates.append(summary);
  }
  const digest=paragraph('For hunting and trapping seasons, bag limits, WMU restrictions and exceptions, consult the ');
  digest.append(officialLink('PGC Hunting and Trapping Digest',hunting+'/hunting-trapping-digest'));
  updates.append(digest);
  for(const source of Object.values(state.monitors||{})){
   if(source.status==='Official source checked.')continue;
   const pending=paragraph(source.status+' ');
   pending.append(officialLink(source.label,source.url));
   updates.append(pending);
  }
  if(!state.changes.length)updates.append(paragraph('No verified changes in the monthly update log.'));
  for(const item of state.changes){
   const change=paragraph(item.rule+' ('+item.agency+') · '+item.before+' → '+item.after+
    ' · Effective '+item.effective+' · Verified '+item.checked+'. ');
   change.append(officialLink('Official source',item.source));
   updates.append(change);
  }
 }
 function initializeRules(){
  renderRegulationUpdates();
  const field=document.getElementById('guideRuleUnit');
  const unit=document.getElementById('guideWMU');
  const body=document.getElementById('guideRuleBody');
  let activeRule=rules[0];
  const units=turkeyUnits.flatMap(([list])=>list.split(' ')).sort();
  units.forEach(id=>unit.add(new Option(id,id)));
  function render(){
   const rule=activeRule;
   field.hidden=!rule.unit;
   const information=document.createElement('dl');
   const rows=rule.rows(unit.value);
   const edits=root.keystoneRegulationUpdate?.agencies;
   if(rule.id==='grouse'&&edits){
    const [dates,daily,possession]=edits.PGC.rule;
    rows[0][1]=dates.replace('-', '–')+', '+regulationEditions.hunting.startYear;
    rows[1][1]=daily+' daily, '+possession+' in possession.';
   }
   const regularLimit=edits?.PGC.limits?.[rule.id];
   if(regularLimit){
    const [daily,possession]=regularLimit;
    rows[1][1]=rows[1][1].replace(/^\d+ daily, \d+ in possession\./,daily+' daily, '+possession+' in possession.');
   }
   const inland=edits?.PFBC.limits;
   for(const [row,id] of ({trout:[[0,'troutRegular'],[1,'troutExtended']],bass:[[0,'bassWinter'],[2,'bassSummer']]}[rule.id]||[])){
    if(!inland?.[id])continue;
    const [size,daily]=inland[id];
    rows[row][1]=rows[row][1].replace(/\d+ inches minimum[.,] (?:and )?\d+ daily/,match=>
     match.replace(/^\d+/,size).replace(/\d+ daily$/,daily+' daily'));
   }
   if(rule.id==='walleye'&&edits){
    const [,size,daily]=edits.PFBC.rule;
    rows[0][1]=size+' inches minimum. '+daily+' daily per the inland waters table.';
   }
   for(const [name,value] of rows){
    const term=document.createElement('dt'),detail=document.createElement('dd');
    term.textContent=name;
    detail.textContent=value;
    information.append(term,detail);
   }
   const note=document.createElement('p');
   note.textContent=rule.fish?'Special water rules can set different limits. Start with the inland table, then look up the season, size and daily limits for the exact water you plan to fish.':
    'Check your WMU, hunting method and licenses in the current PGC rules before heading out. The dates here cover the listed regular seasons.';
   const sources=document.createElement('ul');
   const links=[['Official '+(rule.fish?'PFBC 2026 summary':'PGC seasons and bag limits'),rule.source]];
   if(rule.id==='deer-firearms'&&extendedFirearmsFor(unit))links.push(['PGC digest, extended firearms',antlerDigest+'#page=25']);
   if(rule.id.startsWith('deer-'))links.push(['PGC Hunting & Trapping Digest, antler restrictions (page 25)',antlerDigest+'#page=27']);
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
   freshness.textContent=edition.title+' · Source dated '+edition.sourceDate+' · Verified '+
    (root.keystoneRegulationUpdate?.agencies[rule.fish?'PFBC':'PGC']?.checked||edition.checked)+'. Edition age is checked automatically in Pennsylvania time.';
   const status=document.createElement('p');
   status.setAttribute('role','status');
   status.textContent=warning;
   status.hidden=!warning;
   body.replaceChildren(freshness,status,information,note,sources);
  }
  unit.onchange=render;
  return id=>{
   activeRule=rules.find(item=>item.id===id);
   render();
  };
 }
 function officialLink(label,url){
  const link=document.createElement('a');
  link.textContent=label;
  link.href=url;
  link.target='_blank';
  link.rel='noopener noreferrer';
  return link;
 }
 // PGC page 10 labels bands from east to west: +0 before 76° W, then +4 per crossed meridian.
 const adjustmentLines=[-76,-77,-78,-79,-80];
 function huntingHoursZone(point,boundary){
  if(!point)return {message:'Location unavailable. Use GPS or choose a Pennsylvania point on the map.'};
  const {lat,lng,accuracy=0}=point;
  if(![lat,lng,accuracy].every(Number.isFinite)||Math.abs(lat)>90||Math.abs(lng)>180||accuracy<0)
   return {message:'Location unavailable. Choose a valid Pennsylvania point.'};
  const ring=boundary?.geometry?.coordinates?.[0];
  if(boundary?.properties?.STATE!=='42'||boundary.geometry?.type!=='Polygon'||!Array.isArray(ring)||ring.length<4)
   return {message:'The offline Pennsylvania outline is unavailable. Adjusted times are withheld.'};
  const scaleX=111320*Math.cos(lat*Math.PI/180),scaleY=111100;
  let inside=false;
  // The bundled Census outline is generalized. Allow a margin plus the GPS uncertainty.
  const margin=100+accuracy;
  for(let i=1;i<ring.length;i++){
   const [x1,y1]=ring[i-1],[x2,y2]=ring[i];
   if((y1>lat)!==(y2>lat)&&lng<(x2-x1)*(lat-y1)/(y2-y1)+x1)inside=!inside;
   const x=(x1-lng)*scaleX,y=(y1-lat)*scaleY,dx=(x2-x1)*scaleX,dy=(y2-y1)*scaleY;
   const t=Math.min(1,Math.max(0,-(x*dx+y*dy)/(dx*dx+dy*dy||1)));
   if(Math.hypot(x+t*dx,y+t*dy)<=margin)
    return {message:'Near the Pennsylvania state line. Confirm your location on the official map.'};
  }
  if(!inside)return {message:'Selected location is outside Pennsylvania.'};
  if(adjustmentLines.some(line=>Math.abs(lng-line)*scaleX<=Math.max(1,accuracy)))
   return {message:'Location is on or too close to a PGC meridian boundary. Check the official map or choose a more precise point.'};
  return {minutes:4*adjustmentLines.filter(line=>lng<line).length};
 }
 function adjustedHuntingTime(value,pm,adjustment){
  const [hours,minutes]=value.split(':').map(Number);
  const total=(hours%12+(pm?12:0))*60+minutes+adjustment;
  const hour=Math.floor(total/60)%24;
  return (hour%12||12)+':'+String(total%60).padStart(2,'0')+(hour<12?' a.m.':' p.m.');
 }
 function huntingHoursPlanner(location){
  const panel=document.createElement('section');
  panel.className='guideHuntingHours';
  let boundaryRequest,point=null,label='',message='',plannedDate='',mapMode=false,request=0;
  const loadBoundary=()=>boundaryRequest??=fetch('remoteness-pa-boundary.json').then(response=>{
   if(!response.ok)throw Error('Pennsylvania outline unavailable');
   return response.json();
  }).catch(()=>{boundaryRequest=null;return null});
  function show(){
   const expanded=[...panel.querySelectorAll('details')].map(node=>node.open);
   panel.replaceChildren();
   const data=root.keystoneRegulationUpdate?.huntingHours;
   const paragraph=(text,parent=panel)=>{
    const line=document.createElement('p');
    line.textContent=text;
    parent.append(line);
    return line;
   };
   if(!data?.rows?.length){
    paragraph('The verified hunting-hours table is unavailable.');
    panel.append(officialLink('Official PGC Hunting and Trapping Digest',hunting+'/hunting-trapping-digest'));
    return panel;
   }
   const today=pennsylvaniaDate.format(new Date());
   const actions=document.createElement('div');
   actions.className='guideHuntingHoursActions';
   const option=document.createElement('label'),date=document.createElement('input');
   option.textContent='Hunt date';
   date.type='date';
   date.value=plannedDate||today;
   option.append(date);
   const gps=document.createElement('button'),choose=document.createElement('button');
   gps.type=choose.type='button';
   gps.textContent='Use GPS';
   choose.textContent='Choose on map';
   actions.append(option,gps,choose);
   panel.append(actions);
   paragraph('To use the map, tap a point and reopen Hunting Hours.');
   const current=document.createElement('div');
   current.className='guideHuntingHoursToday';
   current.setAttribute('aria-live','polite');
   panel.append(current);
   if(data.status!=='Official digest checked.')paragraph(data.status).setAttribute('role','status');
   paragraph('Hours apply only during an eligible season. Species and special-season exceptions are below.');
   function reference(title){
    const details=document.createElement('details');
    details.open=Boolean(expanded[panel.querySelectorAll('details').length]);
    const summary=document.createElement('summary');
    summary.textContent=title;
    details.append(summary);
    panel.append(details);
    return details;
   }
   const details=reference('Full official table · July through June');
   const table=document.createElement('table');
   const caption=table.createCaption();
   caption.textContent='PGC hunting hours at 75° W';
   const headers=table.createTHead().insertRow();
   for(const label of ['Dates','Begin a.m.','General end p.m.','Migratory end p.m.']){
    const heading=document.createElement('th');
    heading.scope='col';
    heading.textContent=label;
    headers.append(heading);
   }
   const body=table.createTBody();
   for(const entry of data.rows){
    const row=body.insertRow();
    const header=document.createElement('th');
    header.scope='row';
    header.textContent=entry[2];
    row.append(header);
    for(const time of entry.slice(3))row.insertCell().textContent=time;
   }
   details.append(table);
   paragraph('* Daylight saving time begins. ** Daylight saving time ends.',details);
   const explanation=reference('Meridian adjustments and sources');
   paragraph('PGC '+data.edition+' digest · Last verified '+data.checked,explanation);
   const source=paragraph('',explanation);
   source.append(officialLink('Official general table and meridian map (p. 10)',data.source+'#page=12'),
    ' · ',officialLink('Migratory table (p. 42)',data.source+'#page=44'));
   paragraph('The PGC map adds 4 minutes to both times for each meridian west of 75° W. Pennsylvania bands: east of 76° W +0 min; 76–77° W +4; 77–78° W +8; 78–79° W +12; 79–80° W +16; west of 80° W +20.',explanation);
   paragraph('General hours for small and big game run from one-half hour before sunrise to one-half hour after sunset. Check each season and exception before hunting.',explanation);
   explanation.append(officialLink('Pennsylvania outline: U.S. Census TIGERweb',
    'https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/State_County/MapServer/0'));
   const exceptions=reference('Species-specific and season exceptions');
   const notes=document.createElement('dl');
   for(const [name,text] of data.exceptions){
    const term=document.createElement('dt'),description=document.createElement('dd');
    term.textContent=name;
    description.textContent=text;
    notes.append(term,description);
   }
   exceptions.append(notes,officialLink('Official spring gobbler hours (p. 35)',data.source+'#page=37'));
   let zone=null;
   function paint(){
    const selected=date.value;
    const index=data.rows.findIndex(([from,to])=>from<=selected&&selected<=to);
    body.querySelector('[aria-current]')?.removeAttribute('aria-current');
    if(index>=0)body.rows[index].setAttribute('aria-current','date');
    current.replaceChildren();
    if(point)paragraph(label+' · '+point.lat.toFixed(5)+', '+point.lng.toFixed(5),current);
    if(index<0){
     paragraph('Date outside this verified edition. Check the current PGC digest before hunting.',current);
     return;
    }
    const [,,range,begin,generalEnd,migratoryEnd]=data.rows[index];
    paragraph((selected===today?'Today · ':'Selected date · ')+range+' · Pennsylvania time',current);
    if(zone?.minutes===undefined){
     paragraph(message||zone?.message||'Checking the Pennsylvania outline…',current);
     return;
    }
    paragraph('PGC meridian adjustment · +'+zone.minutes+' min',current);
    const hours=document.createElement('dl');
    hours.className='guideHuntingHoursTimes';
    for(const [name,time,pm] of [['Legal start',begin,false],['General close',generalEnd,true],['Migratory close',migratoryEnd,true]]){
     const term=document.createElement('dt'),value=document.createElement('dd');
     term.textContent=name;
     value.textContent=adjustedHuntingTime(time,pm,zone.minutes);
     hours.append(term,value);
    }
    current.append(hours);
   }
   async function classify(run){
    const result=huntingHoursZone(point,point?await loadBoundary():null);
    if(run!==request)return;
    zone=result;
    paint();
   }
   async function useGps(){
    mapMode=false;
    const run=++request;
    point=null;
    zone=null;
    message='Getting GPS…';
    paint();
    try{
     const fix=await location.getGps();
     if(run!==request)return;
     point=fix;
     label='GPS location';
     message='';
     await classify(run);
    }catch{
     if(run!==request)return;
     message='GPS unavailable. Retry or choose a point on the map.';
     paint();
    }
   }
   date.onchange=()=>{plannedDate=date.value;paint()};
   gps.onclick=useGps;
   choose.onclick=()=>{
    request++;
    mapMode=true;
    location.chooseOnMap();
   };
   const selected=location.getPoint();
   if(selected&&(mapMode||!point)){
    point=selected;
    label='Selected map point';
    message='';
    paint();
    classify(++request);
   }else if(mapMode){
    point=null;
    message='Tap a point on the map, then reopen Hunting Hours.';
    paint();
   }else if(!point)useGps();
   else{
    paint();
    classify(++request);
   }
   return panel;
  }
  return show;
 }
 function initialize(showLayer,location){
  const dialog=document.getElementById('fieldGuide');
  const refreshRules=initializeRules();
  const showHuntingHours=huntingHoursPlanner(location);
  const instructions=document.getElementById('guideCampBody');
  function renderTopic([name,steps,references,diagram]){
   const heading=document.createElement('h3');
   heading.textContent=name;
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
   return [heading,...visual,...paragraphs,...citations];
  }
  const mushroomPanel=document.getElementById('guideMushrooms');
  const {entries:mushroomEntries,render:renderMushroom,thumbnail:mushroomThumbnail}=keystoneMushrooms.initialize(officialLink);
  const ediblePanel=document.getElementById('guideEdibles');
  const plantBody=document.getElementById('guidePlantBody');
  function renderPlant(plant){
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
  const hunting=document.getElementById('guideHunting');
  const regulations=document.getElementById('guideRegulations');
  const regulationUpdates=document.getElementById('guideRegulationUpdates');
  const layers=document.getElementById('guideLayer');
  const links=document.getElementById('guideSources');
  const mapButton=document.getElementById('guideMap');
  function renderSpecies(entry){
   document.getElementById('guideNote').textContent=entry.note;
   layers.replaceChildren(...entry.layers.map(name=>new Option(name,name)));
   links.replaceChildren(...entry.links.map(([label,url])=>{
    const li=document.createElement('li');
    li.append(officialLink(label,url));
    return li;
   }));
  }
  mapButton.onclick=()=>{
   showLayer(layers.value);
   keystoneFieldLayout.exitScreens();
  };

  function fieldList(fields){
   const list=document.createElement('dl');
   for(const [label,value] of fields){
    const term=document.createElement('dt'),description=document.createElement('dd');
    term.textContent=label;
    description.textContent=value;
    list.append(term,description);
   }
   return list;
  }
  function article(title,keywords,show,thumbnail){
   return {title,keywords,show,thumbnail};
  }
  function photoThumbnail(src){
   const image=document.createElement('img');
   image.className='guidePhotoThumbnail';
   image.src=src;
   image.alt='';
   image.loading='lazy';
   return image;
  }
  function campArticle(entry){
   return article(entry[0],'',()=>{
    instructions.replaceChildren(...renderTopic(entry).slice(1));
    return instructions;
   });
  }
  function shelterArticle([name,advantages,disadvantages,weather],group){
   const {plans,diagram,sources,knots}=keystoneShelters;
   const plan=plans[name];
   const entry=article(name,group,()=>{
    const heading=document.createElement('h3');
    heading.textContent='Construction and rigging';
    const steps=document.createElement('ol');
    plan.steps.forEach((text,index)=>{
     const step=document.createElement('li');
     const paragraph=document.createElement('p');
     paragraph.textContent=text;
     step.append(paragraph);
     if(index<2){
      step.append(diagram(plan,index));
      if(plan.alternative)step.append(diagram(plan.alternative,index));
     }
     steps.append(step);
    });
    const drawing=document.createElement('figure');
    drawing.className='guideShelterDrawing';
    const key=document.createElement('figcaption');
    key.textContent='Completed shelter. Dashed ground outline, pale anchors, ochre supports, green fabric or roofing, and dashed blue guy lines. Drawings are schematic.';
    drawing.append(diagram(plan,2));
    if(plan.alternative)drawing.append(diagram(plan.alternative,2));
    drawing.append(key);
    const references=[sources.site,sources.fire];
    if(plan.timber)references.push(sources.wood);
    if(name==='Small woodland log cabin')references.push(sources.logs);
    if(!plan.timber||name==='Traditional longhunter canvas and oilcloth camp')
     references.push(sources.tarp,sources.basic,sources.bowline,sources.tautline);
    instructions.replaceChildren(drawing,fieldList([
     ['Materials',plan.kit],['Site selection',plan.site],['Advantages',advantages],['Disadvantages',disadvantages],['Weather suitability',weather],
    ]),heading,steps,fieldList([
     ['Rigging',plan.rig],...(!plan.timber||name==='Traditional longhunter canvas and oilcloth camp'?knots.map(knot=>['Knot technique',knot]):[]),
     ['Common mistake and correction',plan.correction],
     ['Drainage and safety','Stay out of channels and low ground, away from dead limbs, loose rock and unstable trees. Recheck every anchor after wind or rain. Keep a ventilated exit clear and keep flames, cooking and fuel-burning heaters outside and away from openings. Leave if supports shift or the roof sags.'],
     ...(plan.timber?[['Permission and limits','Get written landowner or land-manager authorization before cutting or building. Use legally sourced materials and check local permits and the Shelter permissions topic. Structural member sizes and connections depend on site loads. The diagrams give assembly order only.']]:[]),
    ]),...renderTopic(['References',[],references]).slice(1));
    return instructions;
   });
   entry.thumbnail=()=>diagram(plan,2);
   return entry;
  }
  const shelterGroups=tarpShelterGroups.map(([title,pitches])=>({title,children:pitches.map(pitch=>shelterArticle(pitch,title))}));
  const semiPermanent='Semi-Permanent Bushcraft Shelters';
  shelterGroups.push({title:semiPermanent,children:[
   campArticle(shelterSafety),...semiPermanentShelters.map(shelter=>shelterArticle(shelter,semiPermanent)),
  ]});
  const mushroomSeason=document.getElementById('mushroomSeason');
  const mushrooms={title:'Mushrooms',icon:'🍄',tone:'moss',filter:document.getElementById('guideMushroomFilter'),children:
   mushroomEntries.map(profile=>({
    ...article(profile.name,profile.aliases+' '+profile.taxon,()=>{
     renderMushroom(profile);
     return mushroomPanel;
    },()=>photoThumbnail(mushroomThumbnail(profile))),seasons:profile.seasons,
   })),
  };
  const treePanel=document.createElement('section');
  const trees={
   title:'Tree Identification',icon:'🌳',tone:'moss',
   children:[...keystoneTrees].sort((a,b)=>a.name.localeCompare(b.name)).map(tree=>
    article(tree.name,[tree.scientific,tree.features,tree.winter,tree.similar].join(' '),()=>{
     treePanel.replaceChildren();
     const scientific=document.createElement('p');
     const italic=document.createElement('i');
     italic.textContent=tree.scientific;
     scientific.append(italic);
     treePanel.append(scientific,fieldList([
      ['Field marks',tree.features],['Winter identification',tree.winter],
      ['Typical habitat',tree.habitat],['Bushcraft uses',tree.uses],
      ['Look-alikes',tree.similar],
     ]));
     const permission=document.createElement('p');
     permission.textContent='Collect only where permitted and get permission before cutting or removing wood. Use several field marks to confirm an identification.';
     const source=document.createElement('a');
     source.href=tree.source;
     source.textContent='Species reference and photograph gallery · NC State Extension';
     treePanel.append(permission,source);
     for(const photo of tree.photos){
      const figure=document.createElement('figure');
      figure.className='guide-tree-photo';
      const image=document.createElement('img');
      image.src=photo.src;
      image.alt=tree.name+' · '+photo.role;
      image.loading='lazy';
      const caption=document.createElement('figcaption');
      const license=document.createElement('a');
      license.href=photo.license;
      const [,kind,version]=new URL(photo.license).pathname.split('/');
      license.textContent=kind==='zero'?'CC0 '+version:'CC '+kind.toUpperCase()+' '+version;
      const photoSource=document.createElement('a');
      photoSource.href=photo.source||tree.source;
      photoSource.textContent='Photo source';
      caption.append(photo.role+' · '+photo.credit+' · ',license,' · ',photoSource,' · resized for offline use');
      figure.append(image,caption);
      treePanel.append(figure);
     }
     return treePanel;
    },()=>photoThumbnail(tree.photos[0].src))),
  };
  const tracks={
   title:'Tracks & Signs',icon:'🐾',tone:'moss',
   children:[...keystoneTracks.profiles].sort((a,b)=>a.name.localeCompare(b.name)).map(profile=>
    article(profile.name,[profile.taxon,profile.name==='Groundhog'?'woodchuck':'',profile.name==='Whitetail deer'?'white-tailed deer':''].join(' '),()=>{
     const panel=document.createElement('section');
     const scientific=document.createElement('p');
     const taxon=document.createElement('i');
     taxon.textContent=profile.taxon;
     scientific.append(taxon);
     const figure=document.createElement('figure');
     figure.className='guide-tree-photo';
     const caption=document.createElement('figcaption');
     caption.textContent='Original field illustration. Tracks face upward. Shapes are schematic and are not to scale.';
     figure.append(keystoneTracks.svgImage(profile),caption);
     panel.append(scientific,figure,fieldList([
      ['Track size',profile.size],['Front and hind identification',profile.marks],
      ['Walking and running patterns',profile.gait],['Scat',profile.scat],
      ['Other signs',profile.signs],['Common look-alikes',profile.similar],
     ]));
     const caution=document.createElement('p');
     caution.textContent='Measure length along the track without claw marks unless the reference specifies otherwise. Mud and snow distort prints. Check several signs together and avoid touching droppings or disturbing dens.';
     panel.append(caution,officialLink('Species and identification reference',profile.source));
     if(profile.scatReference){
      const photo=document.createElement('p');
      photo.append(officialLink('Scat photographs · Beartracker',profile.scatReference));
      panel.append(photo);
     }
     return panel;
    },()=>keystoneTracks.svgImage(profile))),
  };
  const quickReference=keystoneWhitetailResearch.quickReference;
  const whitetailQuickReference=article('Whitetail Research — Quick Reference',
   quickReference.flatMap(({title,keywords,findings,application,field,limits})=>
    [title,keywords,findings,application,field,limits]).join(' '),()=>{
    const panel=document.createElement('section');
    panel.className='guide-whitetail-quick';
    const intro=document.createElement('p');
    intro.textContent='Use this reference to plan what to check in Pennsylvania mountain and forest country. Each section separates published evidence from field interpretation.';
    panel.append(intro);
    for(const topic of quickReference){
     const section=document.createElement('details'),heading=document.createElement('summary');
     heading.textContent=topic.title;
     section.append(heading,fieldList([
      ['What the research shows',topic.findings],['Why it matters',topic.application],
      ['In the field',topic.field],['Common misconceptions',topic.limits],
     ]));
     const references=document.createElement('ul');
     references.setAttribute('aria-label','Supporting studies');
     for(const [title,url] of topic.sources){
      const item=document.createElement('li');
      item.append(officialLink(title,url));
      references.append(item);
     }
     section.append(references);
     panel.append(section);
    }
    return panel;
   });
  const scoutingChecks=[
   ['Fresh deer sign','Record tracks, beds, trails, rubs and scrapes with dates and evidence of freshness. Return after rain or snow to check repeated use.'],
   ['Available food','Check current acorn drop, reachable browse and crop condition. Use Mature Oak Stands to choose places to inspect for mast.'],
   ['Security and bedding cover','Check screening at deer height, wind exposure and escape cover. Give occupied or recently used bedding areas room.'],
   ['Terrain and travel corridors','Trace ridges, points, benches, saddles and edges into their surroundings. Check alternative paths for tracks and obstacles.'],
   ['Hunting pressure','Record hunters seen or heard, vehicles, occupied stands and other observed evidence in the Journal with the date and time.'],
   ['Wind and thermals','Check forecast winds, then verify airflow along the approach and at observation height. Recheck when sunlight, cloud or wind shifts.'],
   ['Entry and exit','Confirm permission, parking, gates and closures. Walk the route where lawful, checking steep grades, stream crossings and the return in low light.'],
   ['Seasonal considerations','Recheck food, leaf cover, breeding activity and snow. A useful route in early season can change by winter.'],
   ['Alternate locations','Identify another lawful location and approach for changing conditions. Compare fresh evidence and record quiet visits as well as sightings.'],
  ];
  const scoutingChecklist=article('Research-Based Scouting Checklist',scoutingChecks.flat().join(' '),()=>{
   const panel=document.createElement('section');
   const intro=document.createElement('p');
   intro.textContent='Use these checks to plan a field visit and record what you actually observe.';
   panel.append(intro);
   for(const [title,description] of scoutingChecks){
    const label=document.createElement('label'),check=document.createElement('input');
    const detail=document.createElement('p');
    check.type='checkbox';
    label.append(check,' '+title);
    detail.textContent=description;
    panel.append(label,detail);
   }
   panel.append(officialLink('Penn State Extension · Deer and Forest Research','https://extension.psu.edu/deer-and-forest-research'));
   return panel;
  });
  const whitetailResearch={title:'Whitetail Research',icon:'🦌',tone:'bark',
   children:[whitetailQuickReference,scoutingChecklist,...keystoneWhitetailResearch.map(topic=>article(topic.title,topic.keywords,()=>{
    const panel=document.createElement('section');
    panel.append(fieldList([
     ['Research findings',topic.findings],['Pennsylvania mountain application',topic.application],
     ['Field considerations',topic.field],['Research limitations',topic.limits],
    ]));
    const heading=document.createElement('h3'),references=document.createElement('ul');
    heading.textContent='Source references';
    for(const [title,url] of topic.sources){
     const item=document.createElement('li');
     item.append(officialLink(title,url));
     references.append(item);
    }
    panel.append(heading,references);
    return panel;
   }))],
  };
  const topoGuide={title:'Reading Topographic Maps',icon:'🗺',tone:'stone',
   children:keystoneTopoGuide.map(topic=>{
    const illustrated=topic.figures.some(figure=>figure.src);
    const keywords=illustrated
     ?[topic.keywords,...topic.sections.flat(),...topic.figures.map(figure=>figure.caption)].join(' ')
     :topic.keywords;
    return article(topic.title,keywords,()=>{
     const panel=document.createElement('section');
     const makeFigure=({caption,svg,src,conceptual})=>{
      const figure=document.createElement('figure');
      figure.className='guide-tree-photo';
      if(src){
       figure.classList.add('guide-terrain-photo');
       if(conceptual)figure.classList.add('guide-terrain-concept');
       const image=document.createElement('img');
       image.src=src;
       image.alt=caption;
       image.loading='lazy';
       figure.append(image);
      }else figure.innerHTML=svg;
      const text=document.createElement('figcaption');
      text.textContent=caption;
      figure.append(text);
      if(src)figure.append(officialLink('Open full-size image',src));
      return figure;
     };
     const figures=topic.figures.map(makeFigure);
     if(illustrated){
      panel.append(...topic.concepts.map(makeFigure));
      for(const [index,[label,text]] of topic.sections.entries()){
       if(index===4)panel.append(...figures.slice(0,3));
       const section=document.createElement('section');
       section.className='guide-terrain-section';
       const heading=document.createElement('h3');
       const paragraph=document.createElement('p');
       heading.textContent=label;
       paragraph.textContent=text;
       section.append(heading,paragraph);
       panel.append(section);
      }
      panel.append(...figures.slice(3));
     }else panel.append(fieldList(topic.sections),...figures);
     const references=document.createElement('ul');
     for(const [title,url] of topic.sources){
      const item=document.createElement('li');
      item.append(officialLink(title,url));
      references.append(item);
     }
     panel.append(references);
     return panel;
    });
   }),
  };
  const campEntry=name=>campArticle(campcraft.find(entry=>entry[0]===name));
  // Retain archived topics in source; only active topics enter the guide and search index.
  const guideTopics=[
   {title:'Hunting and fishing',icon:'🎣',tone:'water',children:Object.entries(species).map(([id,entry])=>article(entry.name,id,()=>{
    renderSpecies(entry);
    return hunting;
   }))},
   {title:'PA Regulations',icon:'📜',tone:'stone',children:[...rules.map(rule=>article(rule.title,rule.id+' regulations',()=>{
    refreshRules(rule.id);
    return regulations;
   })),article('Hunting Hours','legal hours general migratory meridian daylight saving',showHuntingHours),
    article('What’s New',"what's new regulation updates",()=>regulationUpdates)]},
   {title:'Shelter',icon:'⛺',tone:'bark',children:[{...campEntry('Shelter'),title:'Shelter basics'},...shelterGroups,campEntry('Pennsylvania camping rules')]},
   {title:'Fire',icon:'🔥',tone:'bark',children:[campEntry('Fire'),campEntry('Tinder and fire lays')]},
   {...campEntry('Water treatment'),icon:'💧',tone:'water'},
   {...campEntry('First Aid'),icon:'✚',tone:'stone'},
   {title:'Wild Edibles',icon:'🌿',tone:'moss',children:[...ediblePlants].sort((a,b)=>a.name.localeCompare(b.name)).map(plant=>
    article(plant.name,plant.scientific,()=>{
     renderPlant(plant);
     return ediblePanel;
    },()=>photoThumbnail('field-guide-photos/'+plant.photo)))},
   mushrooms,
   trees,
   tracks,
   whitetailResearch,
   topoGuide,
   {title:'Wildlife Calls',icon:'♪',tone:'bark',children:[
    ...keystoneWildlifeCalls.categories.map(([name,rule])=>
     article(name,'wildlife calls MP3 audio electronic calling '+rule,()=>keystoneWildlifeCalls.page(name,rule))),
   ]},
   {...campEntry('Food'),title:'Camp food',icon:'🥣',tone:'bark'},
  ];
  const activeTopics=new Set(['PA Regulations','Wild Edibles','Mushrooms','Tree Identification','Tracks & Signs','Whitetail Research','Reading Topographic Maps','Wildlife Calls']);
  const home={title:'Field guide',children:guideTopics.filter(topic=>activeTopics.has(topic.title))};

  const list=document.getElementById('guideBrowse');
  const reader=document.getElementById('guideReader');
  const library=document.getElementById('guideLibrary');
  const search=document.getElementById('guideSearch');
  const back=document.getElementById('guideBack');
  const heading=document.getElementById('guidePageTitle');
  const download=document.getElementById('guideDownload');
  const downloadStatus=document.getElementById('guideDownloadStatus');
  const pdfNames={'Wild Edibles':'wild-edibles','Mushrooms':'mushrooms','Tree Identification':'tree-identification','Whitetail Research':'whitetail-research','Reading Topographic Maps':'reading-topographic-maps'};
  download.onclick=async()=>{
   const name=pdfNames[current.page.title];
   const filename='keystone-'+name+'.pdf';
   download.disabled=true;
   downloadStatus.hidden=false;
   downloadStatus.textContent='Preparing PDF…';
   try{
    const response=await fetch('guide-pdfs/'+filename+'?v='+document.documentElement.dataset.shellVersion);
    if(!response.ok||!response.headers.get('Content-Type')?.includes('application/pdf'))
     throw new Error('PDF unavailable');
    const url=URL.createObjectURL(await response.blob());
    const link=document.createElement('a');
    link.href=url;
    link.download=filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    downloadStatus.hidden=true;
   }catch{
    downloadStatus.textContent='PDF unavailable. Open the guide online to finish downloading its offline files.';
   }finally{
    download.disabled=false;
   }
  };
  const filterSlot=document.getElementById('guideFilter');
  const exit=document.getElementById('guideExit');
  const searchToggle=document.getElementById('guideSearchToggle');
  const frames=[{page:home,path:[],query:'',top:0,focus:null,searching:false}];
  let step=0,current=frames[0];
  function advance(frame){
   if(!keystoneFieldLayout.pushScreenStep(dialog.id,{keystoneGuideStep:step+1}))return false;
   current.top=dialog.scrollTop;
   current.season=mushroomSeason.value;
   frames.splice(++step,frames.length,frame);
   current=frame;
   renderPage();
   return true;
  }
  root.addEventListener('popstate',event=>{
   if(!dialog.open)return;
   const next=event.state?.keystoneGuideStep??0;
   if(next===step||!frames[next])return;
   current.top=dialog.scrollTop;
   current.season=mushroomSeason.value;
   step=next;
   current=frames[step];
   renderPage();
   if(current.searching&&current.focus===null)search.focus({preventScroll:true});
  });
  function index(entries,path=[],parent=home){
   return entries.flatMap(entry=>entry.children?
    [{entry,path,parent},...index(entry.children,[...path,entry.title],parent)]:[{entry,path,parent}]);
  }
  const all=home.children.flatMap(subject=>[
   {entry:subject,path:[],parent:subject},
   ...index(subject.children||[],[subject.title],subject),
  ]);
  const normalize=text=>text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  function open(entry,path,parent,button){
   current.focus=[...list.querySelectorAll('button')].indexOf(button);
   if(advance({page:entry,path,parent,query:'',top:0,focus:null,searching:false}))
    heading.focus({preventScroll:true});
  }
  const compactLabels={
   'Semi-Permanent Bushcraft Shelters':'Semi-permanent shelters',
   'Traditional longhunter canvas and oilcloth camp':'Longhunter camp',
   'Walleye and saugeye · inland waters':'Walleye and saugeye',
  };
  function renderList(){
   const {page,path,parent,query}=current;
   const terms=normalize(query).split(' ').filter(Boolean);
   const filter=page===mushrooms?mushroomSeason.value:'';
   const entries=terms.length?(page===mushrooms?index(page.children,[...path,page.title],mushrooms):all):
    page.children.map(entry=>({entry,path:page===home?[]:[...path,page.title],parent:parent||page}));
   const matches=entries.filter(({entry,path})=>
    (!filter||entry.seasons?.includes(filter))&&terms.every(word=>normalize(
     [entry.title,entry.keywords,...path].join(' ')).includes(word)));
   list.replaceChildren(...matches.map(({entry,path,parent})=>{
    const item=document.createElement('li'),button=document.createElement('button');
    const symbol=document.createElement('span'),label=document.createElement('span');
    button.type='button';
    button.dataset.tone=entry.tone||parent.tone||current.parent?.tone||'moss';
    symbol.className=entry.thumbnail?'guideThumbnail':'guideSymbol';
    if(entry.thumbnail)symbol.append(entry.thumbnail());
    else symbol.textContent=entry.icon||parent.icon||current.parent?.icon||'📖';
    symbol.setAttribute('aria-hidden','true');
    label.className='guideTileLabel';
    const ambiguous=terms.length&&matches.some(result=>result.entry!==entry&&result.entry.title===entry.title);
    const title=ambiguous&&path.length?entry.title+' · '+path.at(-1):entry.title;
    button.setAttribute('aria-label',title);
    label.textContent=ambiguous?title:compactLabels[entry.title]||title;
    button.append(symbol,label);
    button.onclick=()=>open(entry,path,entry.icon?entry:(parent.icon?parent:current.parent||parent),button);
    item.append(button);
    return item;
   }));
   const empty=document.getElementById('guideNoResults');
   empty.hidden=matches.length>0;
  }
  dialog.addEventListener('close',keystoneWildlifeCalls.stop);
  function renderPage(){
   keystoneWildlifeCalls.stop();
   const {page,query,top,searching}=current;
   library.append(...reader.children,...filterSlot.children);
   const reading=Boolean(page.show&&!page.children&&!searching);
   heading.textContent=searching?'Search':page.title;
   exit.hidden=step>0;
   back.hidden=!step;
   search.hidden=!searching;
   download.hidden=searching||!pdfNames[page.title]||!document.documentElement.hasAttribute('data-production-map');
   downloadStatus.hidden=true;
   searchToggle.hidden=searching;
   searchToggle.setAttribute('aria-expanded',String(searching));
   search.value=query;
   if(page===mushrooms&&current.season!==undefined)mushroomSeason.value=current.season;
   list.hidden=reading;
   reader.hidden=!reading;
   if(reading){
    document.getElementById('guideNoResults').hidden=true;
    reader.append(page.show());
   }else{
    if(page.filter)filterSlot.append(page.filter);
    renderList();
   }
   dialog.scrollTop=top;
   if(current.focus!==null)list.querySelectorAll('button')[current.focus]?.focus({preventScroll:true});
  }
  searchToggle.onclick=()=>{
   if(advance({page:current.page===mushrooms?mushrooms:home,path:[],query:'',top:0,focus:null,searching:true}))
    search.focus({preventScroll:true});
  };
  search.oninput=()=>{
   current.query=search.value;
   current.focus=null;
   dialog.scrollTop=0;
   renderList();
  };
  mushroomSeason.onchange=renderList;
  back.onclick=keystoneFieldLayout.backScreen;
  renderPage();
  document.getElementById('toolsFieldGuide').onclick=()=>{
   step=0;
   current=frames[0];
   renderPage();
   keystoneFieldLayout.openScreen(dialog.id);
  };
 }
 root.keystoneFieldGuide={initialize,officialLink,troutRules,fishing,pheasantInfo,pfbcStocking,regulationEditions,regulationFreshness,huntingHoursZone,adjustedHuntingTime};
})(globalThis);
