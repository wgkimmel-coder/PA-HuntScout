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
   note:'Compare mapped openings and neighboring cover on land you can access. DCNR groups meadows, food plots and other herbaceous openings in one classification. Individual food plots and animal presence are unverified.',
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
 const forestStructures=stateCode+'chapter21/s21.122.html';
 const forestResources=stateCode+'chapter21/s21.115.html';
 const gameLandsRules='https://www.pacodeandbulletin.gov/Display/pacode?file=/secure/pacode/data/058/chapter135/s135.41.html';
 const federalStructures='https://www.ecfr.gov/current/title-36/chapter-II/part-261/subpart-A/section-261.10';
 const timberDesign='https://awc.org/resources/2024-nds/';
 const carbonMonoxide='https://www.cdc.gov/carbon-monoxide/about/index.html';
 const logPreservation='https://www.nps.gov/orgs/1739/upload/preservation-brief-26-log-buildings.pdf';
 const semiPermanentShelters=[
  ['Site, permissions and safety',[
   'Use an authorized site for extended stays. On private land, get the landowner’s written permission for construction, occupancy, tree work, fires and eventual removal. Confirm permits, setbacks and occupied-building requirements with the local code office before buying or cutting material.',
   'Pennsylvania State Forests generally require written DCNR permission to build, alter or remove structures, excavate or harvest timber. A camping permit covers camping only. State parks limit camping to permitted sites and facilities. The State Game Lands rule prohibits placing or using structures, with narrow exceptions for eligible portable hunting blinds or stands. On National Forest System land, verify special-use authorization and current district orders before placing a structure.',
   'Check the site for hazard trees, floodwater, slope failure and wind exposure. Design footings, uplift anchors, joints and bracing for the actual soil, span, occupancy, wind and snow loads. These diagrams show construction concepts without specifying structural sizes or capacities. Have a qualified designer review load-bearing timber and connections. Keep people clear of suspended timbers and brace each frame during erection.',
   'Keep a clear exit and vent paths. Keep campfires, charcoal, portable stoves and fuel-burning heaters outdoors, away from shelter openings and combustible fabric. For an approved fixed heating installation, follow local code and manufacturer clearances and install smoke and carbon monoxide alarms. Check fire bans and extinguish permitted fires completely.',
   'Keep sleepers dry with a stable raised bed or freestanding cot, an insulated pad and ventilated bedding. Inspect anchors, braces, roof seams, drainage and rot after storms and before each extended stay. Leave if a frame moves, a connection opens or the roof sags.',
  ],[['State Forest structures · 17 Pa. Code § 21.122',forestStructures],
     ['State Forest timber and resources · 17 Pa. Code § 21.115',forestResources],
     ['State parks · 17 Pa. Code § 11.218',stateCode+'chapter11/s11.218.html'],
     ['State Game Lands · 58 Pa. Code § 135.41',gameLandsRules],
     ['National Forest improvements · 36 CFR § 261.10',federalStructures],
     ['American Wood Council timber design reference',timberDesign],['CDC carbon monoxide safety',carbonMonoxide]]],
  ['Timber-frame lean-to',[
   'Use high front and low rear framed posts on approved footings with uplift anchors. Raise the bents with temporary bracing, fit rated connectors or designer-specified pegged mortise-and-tenon joints, then install permanent knee braces and longitudinal bracing. Bearings carry downward loads. Specified fasteners and anchors resist uplift and racking.',
   'Seat the rafters on both beams and secure them before installing purlins or roof decking. Use the roof maker’s minimum pitch, laps and flashing. Carry the low drip edge beyond the rear wall and keep runoff away from footings. Face the opening away from prevailing wind while retaining an open exit. Keep a raised bed within the dry footprint.',
   'Check open joints, uplift hardware, post bases and both ends of each brace. Keep end grain clear of standing water and replace damaged roof or hardware before reuse.',
  ],[['American Wood Council timber design reference',timberDesign]],
   {caption:'Section through two braced posts. Rafters bear on high and low beams. The low eave sheds water beyond the rear footing. Bracing along the length is out of view.',
    art:[' front beam','   ●╲╲╲╲╲╲ roof','   │╲      ╲╲╲╲●╲→ runoff','   │           ╱│ rear post','   │  raised bed│','  ▔▔▔          ▔▔▔ footings'].join('\n')}],
  ['Substantial A-frame shelter',[
   'Set two anchored bases on approved supports. Assemble matching rafter pairs with designed apex joints and bottom ties to control spreading. Brace the first frame temporarily, erect successive frames, then brace or sheath them along the length. Lay out the entry before choosing tie and floor details so a tie is never cut to clear a doorway.',
   'Install roof panels with sealed ridge flashing and drip edges. Provide protected intake and high exhaust vents, a clear exit and an independent raised sleeping deck inside the dry footprint. Direct runoff away from both sides and avoid placing beds under condensation drips.',
   'Inspect tie-to-rafter connections, ridge flashing, anchor bolts and ground clearance after storms. Recheck snow load before occupancy and leave if rafters or ties deform.',
  ],[['American Wood Council timber design reference',timberDesign]],
   {caption:'End section. The bottom tie connects the rafter feet. Both feet bear on anchored supports. Longitudinal bracing runs between successive frames.',
    art:['          ● ridge joint','         ╱ ╲','        ╱ ↑ ╲ high vent','       ╱ bed ╲','      ●═══════● bottom tie','     ▔▔▔     ▔▔▔ anchors'].join('\n')}],
  ['Super shelter',[
   'For an extended-stay version, frame an anchored lean-to with a weatherproof outer roof, reflective lining facing the interior, and a separately supported, removable clear front panel. Keep an air gap behind the liner where the assembly calls for it, and leave a clear exit plus protected high and low vents. The clear panel admits daylight and can reduce wind exposure.',
   'Traditional fire-heated versions place a fire in front of the transparent face. Use this passive version without a fire in front of the panel. Clear sheeting and liners can melt or burn, and exhaust can enter through vents. Use layers, an insulated pad and a raised bed for warmth. Reduce solar heat gain by opening or shading the panel.',
   'Lap the roof over the face, keep the lower edge clear of ground runoff and dry the liner between stays. Inspect for torn tie-outs, pooling, blocked vents and condensation. Remove the clear panel or use a safer shelter when high wind or snow exceeds the assembly’s design.',
  ],[['CDC carbon monoxide safety',carbonMonoxide]],
   {caption:'Side section of a passively warmed super shelter. The clear front admits daylight. Upper and lower vents stay open and the panel leaves a separate unobstructed exit.',
    art:['      high vent ↑','      ╱────────╲ roof','     ╱  liner   ╲','    │   raised   ║ clear panel','    │    bed     ║','    └────────────   ← low vent'].join('\n')}],
  ['Traditional longhunter canvas and oilcloth camp',[
   'Use the historic ridge-and-pole camp as a layout reference. Pitch rated canvas or compatible oilcloth on a sound ridge support and two anchored uprights. Lay out the guy lines before lifting the ridge, tension opposing lines in pairs and stake the side hems clear of the sleeping footprint.',
   'Lap any separate rain fly over the ridge, leave a ventilating gap and keep seams pitched to shed rain. Position a cot and insulated pad away from wet walls and leave an open doorway. Keep oilcloth and canvas well clear of flame and sparks. Choose a commercial weatherproof fabric and follow its care instructions.',
   'After heavy rain, re-tension loose lines, check pole feet and replace frayed lashings. Dry the fabric completely before storage and repair worn stitching with compatible materials.',
  ],[['NPS Leave No Trace','https://www.nps.gov/articles/leave-no-trace-seven-principles.htm'],['CDC carbon monoxide safety',carbonMonoxide]],
   {caption:'End view. Canvas slopes away from the ridge support. Opposing guy lines stabilize the poles. Leave a clear opening at the end and keep the cot inside the drip line.',
    art:['           ● ridge','        ╱╱ │ ╲╲',' guy ╱╱    │    ╲╲ guy','   ●       │ cot   ●','  stake  pole foot  stake'].join('\n')}],
  ['Small woodland log cabin',[
   'Start with approved plans and a drained, anchored foundation that separates the sill logs from soil and splashback. Stack sound logs with designed interlocking corner notches, such as saddle notches for a round-log system. Fit each course to bear evenly and secure the wall as specified. Plan door and window openings with engineered support and allowances for log settlement.',
   'Install ties and a weatherproof roof with flashing and generous eaves. Use compatible chinking and sealants. Keep exterior grade sloping away from the foundation and include protected ventilation, a clear exit and a raised bed inside the dry envelope. If a chimney is approved, detail its joints and clearances for differential settlement.',
   'Inspect sill logs, corners, roof edges, chinking and flashing each season. Address recurring leaks, insect damage and settlement before repairing finishes. Stop occupancy when you find structural movement, active decay or a compromised exit.',
  ],[['NPS preservation guidance for log buildings',logPreservation],['American Wood Council timber design reference',timberDesign]],
   {caption:'Wall and roof section. The eave keeps runoff away from the stacked wall. Interlocking notches connect courses at the corners. The sill bears above the drained foundation.',
    art:['          ╱╲ ridge','   eave ╱╱  ╲╲ eave','      ═══╪══╪═══ corner courses','      ═══╪══╪═══','        sill log','     ▔▔▔▔▔▔▔▔▔ raised base','   runoff ↙       ↘ runoff'].join('\n')}],
 ];
 const campcraft=[
  ['Shelter',[
   'Pick a durable, level site away from drainage channels, rising water, and dead overhead limbs. Follow local setbacks and site rules.',
   'Pitch a tent or tarp before dark. Keep a dry layer and sleeping pad between you and the ground. Leave ventilation and keep stoves outside.',
  ],[['NPS Ten Essentials',essentials]]],
  ['Fire',[
   'Check posted restrictions and skip the fire during bans or windy conditions. Use a designated ring where allowed and keep water at hand.',
   'Keep the fire small and attended. Drown the embers, stir, and repeat until the ashes are cold.',
  ],[['Smokey Bear campfire safety','https://smokeybear.com/campfire-safety']]],
  ['Tarp tent',[
   'Choose an authorized, durable campsite beyond flood channels and overhead hazards. Set the corners of a purpose-made tarp tent following its pitch instructions. Raise the peak with the intended pole and tension opposing anchors in pairs.',
   'Face the lowest closed end into the wind, keep the doorway and protected vents clear, and set a groundsheet entirely inside the drip line. Check for pooling and loose stakes after rain. Keep combustion equipment outside.',
  ],[['NPS Ten Essentials',essentials]],
  {caption:'Side view. The pole supports the peak. The front guy pulls away from the pole. The floor stays inside the drip line, with gaps for airflow.',
   art:['             ● peak','     roof  ╱ │ ╲',' rear ●───╱  │  ╲─────● front stake','      gap  floor       guy'].join('\n')}],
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
  ['Food',[
   'Choose established sites where available. Keep food and scented items in an approved container or storage system for that site. Pack out trash and food scraps.',
   'Use available toilets and follow local waste rules. Keep food, soap and wash water out of streams and lakes.',
  ],[['NPS Leave No Trace principles','https://www.nps.gov/articles/leave-no-trace-seven-principles.htm']]],
  ['First Aid',[
   'Carry a first aid kit and know how to use it. Check for scene hazards before helping. For a serious injury, contact emergency services and follow dispatcher instructions.',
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
  const grouseEnd=root.keystoneRegulationUpdate?.agencies.PGC.rule[0].match(/Dec\. (\d+)$/)?.[1];
  const end=ruleId==='grouse'&&grouseEnd?edition.startYear+'-12-'+grouseEnd.padStart(2,'0'):ruleId==='fall-turkey'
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
  const foodPanel=document.getElementById('guideFood');
  const foodType=document.getElementById('guideFoodType');
  const topics={
   Fire:['Fire','Tinder and fire lays'],
   Water:['Water treatment'],
   Shelter:['Shelter','Tarp tent','A-frame tarp','Lean-to tarp','Pennsylvania camping rules'],
   Food:['Food'],
   'First Aid':['First Aid'],
  };
  for(const name of Object.keys(topics))topic.add(new Option(name,name));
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
  function renderCamp(){
   instructions.replaceChildren(...topics[topic.value].flatMap(name=>renderTopic(campcraft.find(entry=>entry[0]===name))));
   if(topic.value==='Shelter'){
    const category=document.createElement('details');
    const title=document.createElement('summary');
    title.textContent='Semi-Permanent Bushcraft Shelters';
    category.append(title,...semiPermanentShelters.flatMap(renderTopic));
    instructions.append(category);
   }
   foodPanel.hidden=topic.value!=='Food';
   ediblePanel.hidden=foodType.value!=='edibles';
   mushroomPanel.hidden=foodType.value!=='mushrooms';
   if(!foodPanel.hidden){
    if(!mushroomPanel.hidden)filterMushrooms();
    else if(!plantBody.firstChild)renderPlant();
   }
  }
  topic.onchange=renderCamp;
  foodType.onchange=renderCamp;
  mode.onchange=()=>{
   huntingPanel.hidden=mode.value!=='species';
   campPanel.hidden=mode.value!=='camp';
   document.getElementById('guideRegulations').hidden=mode.value!=='regulations';
   if(mode.value==='regulations')refreshRules();
  };
  renderCamp();
  const picker=document.getElementById('guideSpecies');
  const layers=document.getElementById('guideLayer');
  const links=document.getElementById('guideSources');
  for(const [key,entry] of Object.entries(species))picker.add(new Option(entry.name,key));
  function render(){
   const entry=species[picker.value];
   const note=document.documentElement.hasAttribute('data-scout-retired')
    ?entry.note.replace(' The Scout tools provide terrain and straight-line access estimates.','')
    :entry.note;
   document.getElementById('guideNote').textContent=note;
   layers.replaceChildren(...entry.layers.map(name=>new Option(name,name)));
   links.replaceChildren(...entry.links.map(([label,url])=>{
    const li=document.createElement('li');
    li.append(officialLink(label,url));
    return li;
   }));
  }
  picker.onchange=render;
  render();
  document.getElementById('toolsFieldGuide').onclick=()=>keystoneFieldLayout.openScreen(dialog.id);
  document.getElementById('guideMap').onclick=()=>{
   showLayer(layers.value);
   keystoneFieldLayout.exitScreens();
  };
 }
 root.keystoneFieldGuide={initialize,officialLink,troutRules,fishing,pheasantInfo,pfbcStocking,regulationEditions,regulationFreshness};
})(globalThis);
