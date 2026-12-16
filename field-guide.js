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
 const tarpShelterGroups=[
  ['Tarp Tents',[
   ['Pyramid','10 × 10 ft square','Square tarp with reinforced center support, one pole, perimeter stakes and optional side guys.',
    'Lay out a square footprint and loosely stake the corners. Lift the reinforced center with a capped pole. Stake the side centers, leaving the entrance panel movable.',
    'Balance tension from opposite corners. Secure the door independently, and leave a protected ventilation gap.',
    'Protection on four sides with one pole.','The pole takes floor space. Low edges reduce airflow.',
    'Useful in cool rain and shifting moderate winds on a sheltered site. Use a rated shelter for snow or severe wind.',
    ['        ● peak','       ╱│╲','      ╱ │ ╲','     ●──┼──● near corners','    ╱   │   ╲','   ●─────────● far corners'],
    'Schematic view. Four corners surround the center pole. The nearest edge includes a movable entry panel.'],
   ['Modified pyramid','10 × 10 ft square','Square tarp with rated pullouts, one padded pole or overhead suspension, stakes and guylines.',
    'Stake the rear edge close to the ground. Place the peak forward of center at a reinforced pullout, then fold or tuck the spare edge into wing panels. Stake the wings leaving a front entry.',
    'Guy the high front pullout forward and stake the two wings outward. Adjust the opening or overlap the wings if the tarp layout allows.',
    'More clear sleeping space toward the rear.','Asymmetric load requires strong pullouts. The entry is less protected.',
    'Best for a steady wind blowing against the low rear edge. Close the wings or choose a more enclosed shelter if wind shifts.',
    [' FRONT:  guy ← ● peak','              ╱│╲','       wing ● │ ● wing','             ╲│╱','          ●───────● low rear'],
    'Plan concept. The peak sits toward the entry. Two angled wings flank the opening, and a low rear edge provides wind protection.'],
   ['Plow point','9 × 9 or 10 × 10 ft square','Square tarp, three corner stakes, a high corner anchor or capped pole and guy, plus spare stakes.',
    'Rotate the tarp to a diamond. Stake the rear corner and both side corners low, then raise the opposite front corner for entry.',
    'Tension the front corner along the long diagonal. Stake intermediate side loops where available, keeping a safe walking path.',
    'Fast one-high-point pitch with no center obstruction.','Wide opening can admit wind-driven rain. It offers less usable headroom toward the rear.',
    'Good for rain with a consistent wind from the rear. Avoid exposed sites or winds blowing into the opening.',
    ['        ● raised front','       ╱│╲',' side ● │ ● side','       ╲│╱','        ● staked rear'],
    'Plan view. The upwind rear and side corners are staked low. The raised front corner is the opening.'],
   ['Adirondack','10 × 10 ft square','Square tarp with reinforced edge loops, two poles or a front support line, stakes and guys.',
    'Pitch a high front line set one panel back from the front edge. Stake the rear edge low. Fold the loose front corners down and back to form two side wings, leaving an entrance between them.',
    'Guy each end of the front line outward. Stake each wing separately so runoff falls outside the sleeping area.',
    'Side wings add coverage to a lean-to while leaving a roomy entrance.','Needs more anchor points and precise folding. The open front remains exposed.',
    'Good for rain from the back or side. Face the front toward the lee and avoid severe crosswinds.',
    ['       ●─────● high front line',' wing ╱ open  ╲ wing','     ●         ● wing stakes','      ╲       ╱','       ●─────● low rear edge'],
    'Plan view. The high line spans the entrance. Folded wings run down toward separate stakes, and the rear edge meets the ground.'],
   ['Enclosed A-frame','10 × 12 ft rectangle with door panels, or a flat tarp plus compatible end panels','Rectangular tarp, ridgeline or two poles, stakes and end panels with their own tie-outs.',
    'Center the ridge along the tarp’s length. Stake both eaves low in opposing pairs. Close each end with its purpose-made flap or separate panel, leaving an exit you can open from inside.',
    'Guy end poles along the ridge and tension each end panel separately. Keep protected ventilation gaps and an inward floor edge.',
    'End panels reduce drafts and blown rain.','More fabric and tension points than an open A-frame. Closing both ends increases condensation.',
    'Suitable for cool rain and moderate shifting wind at a sheltered site. Use suitable rated gear for snow or severe weather.',
    ['         ● ridge','        ╱│╲','       ╱ door╲','      ╱  │    ╲','     ●───┴─────● eave stakes'],
    'End view. Both eaves are staked. The independent end panel covers the opening and leaves a protected vent and releasable door.'],
   ['Holden tent','10 × 10 ft square for a solo practice pitch','Square tarp with reinforced front-edge midpoint, one capped pole or overhead line, and stakes.',
    'This is a modern square-tarp interpretation. Lay the square flat. Stake the two back corners. Raise the center of the opposite edge at the entry. Bring the front corners down and adjust their positions inward until the sloping panels are taut.',
    'Guy the entry point forward. Stake the lower sides and pull out the back when supported by the tie-outs. Keep the doorway clear.',
    'One raised point leaves a long low shelter behind the entrance.','Front coverage and floor width depend on the fold. Rear headroom is limited.',
    'Use in light to moderate rain with the low rear to wind. Carry an enclosed shelter for strong or shifting winds.',
    ['        ● raised front midpoint','       ╱ ╲',' front ●   ● front','       │   │',' back  ●───● back'],
    'Front and footprint schematic. The center of the front edge rises while its two corners and both back corners remain low.'],
  ]],
  ['Tarp Shelters',[
   ['Traditional lean-to','8 × 10 ft rectangle','Rectangular tarp, ridgeline or two poles, rear stakes and front guys.',
    'Set the long front edge high and stake the opposite edge low. Face the open side away from wind and put a groundsheet wholly under the drip line.',
    'Guy the front supports outward and align rear stakes with tarp tension. Tighten the back uniformly.',
    'Open working space and quick setup.','Open front and ends offer little protection when wind shifts.',
    'Useful for steady rain in one wind direction. Lower the front or switch pitch if spray enters.',
    ['           ● high front','          ╱│','         ╱ │ open side',' rear ●╱   │',' stake    bed'],
    'Side view. The high edge is supported and the low rear edge drains outside the bed.'],
   ['Open A-frame','8 × 10 or 10 × 12 ft rectangle','Rectangular tarp, ridgeline, two permitted supports, four corner stakes and optional side stakes.',
    'Align the ridge with the long dimension. Drape the tarp evenly, then stake the two eaves in opposing pairs. Place the floor entirely inside the drip line.',
    'Use broad straps where tree attachment is allowed, or guy poles along the ridge. Lower the ridge and eaves to reduce exposure.',
    'Two-sided coverage with good cross ventilation.','Rain and drafts can enter either end.',
    'Good for steady rain when the ends are sheltered. Close the ends or change the pitch in driving rain.',
    ['        ● ridge','       ╱ ╲','      ╱   ╲','     ●     ● eave stakes','       bed'],
    'End view. The roof slopes to both staked eaves. Both ridge ends remain open.'],
   ['Diamond fly','9 × 9 or 10 × 10 ft square','Square tarp, ridgeline or two poles, two side guys and stakes.',
    'Raise opposite corners along a diagonal ridge. Pull the other corners out to each side, lowering them to add rain protection.',
    'Run the two side guys away from the ridge. Balance their tension so the roof does not twist.',
    'Long ridge and two primary side stakes.','The covered area narrows toward each end. High sides expose the bed to spray.',
    'Useful for ventilation and light to moderate rain. Choose a broader, lower pitch for wind-driven rain.',
    ['         ● high ridge end','        ╱│╲','  low ●──│──● low','        ╲│╱','         ● high ridge end'],
    'Plan view. Opposite corners form the elevated ridge. The other pair of corners are guyed lower.'],
   ['Wedge','8 × 10 ft rectangle','Rectangular tarp, low front pole or short line, ground stakes and a front guy.',
    'Stake the broad rear edge and the rear portion of each side. Lift the front edge on a short support line or a pole at its reinforced midpoint. Keep the front low and the rear taut.',
    'Guy the front axis downwind so it opposes the loaded rear edge. Stake remaining side loops with gradual, even tension.',
    'Low profile and good protection from a steady rear wind.','Little sitting room and an exposed entrance.',
    'Useful in moderate wind and slanting rain with the rear to weather. Repitch if the wind reverses.',
    ['         ● low raised front','        ╱│╲ ← entry',' side ●  │  ● side','      │     │',' rear ●─────● ground edge'],
    'Plan view. The rear edge is wide and fully staked. The front support is low and the sides narrow toward the opening.'],
   ['Storm configurations','10 × 12 ft rectangle, or a 10 × 10 ft square for the low plow variation','Tarp with rated tie-outs, extra stakes and guys, lower poles or ridgeline and compatible end panels.',
    'For shifting rain, lower an A-frame, stake both eaves close to the ground and add a releasable windward end panel. For a stable wind, pitch a low plow point with the rear corner into the wind.',
    'Use all reinforced storm tie-outs, place stakes in firm ground and tension opposing sides evenly. Keep a lee exit and protected ventilation gaps.',
    'Low profile reduces exposed fabric and splash.','Less usable space and ventilation. Additional anchors take time.',
    'Use for worsening rain only at a sheltered site within the gear’s rating. Leave exposed ground and use an appropriate shelter during lightning, severe wind, flooding or accumulating snow.',
    [' A-frame end     plow plan','     ● ridge       ● lee entry','    ╱║╲           ╱ ╲','   ●─║─● eaves   ●   ●',' end panel        ╲ ╱','                   ● windward'],
    'Two low pitches. The A-frame uses a windward end panel. The plow pitch puts its low rear corner toward the wind.'],
  ]],
 ];
 const structuralShelterFields=[
  ['Sound posts and beams, approved footings, uplift anchors, braces, roof decking or purlins, and rated roofing.',
   'Open access, simple drainage and a generous work area.','Wind and rain can reach through the open face.',
   'Sheltered sites with a dependable lee. Have the roof and frame designed for local wind and snow loads.'],
  ['Structural rafters, ties, braces, anchored footings, roof panels, ridge flashing, vent screens and a raised bed.',
   'Steep sides shed rain and reduce exposure at the eaves.','Sloping walls reduce usable floor-side height. Connections must resist spreading.',
   'Cool rain and more exposed sites when the design meets local load conditions.'],
  ['Anchored frame, weatherproof roofing, reflective liner, vented removable clear panel, cot and insulated pad.',
   'Clear front admits daylight, and the panel limits drafts.','Condensation, overheating and panel damage become concerns without ventilation and inspection.',
   'Cool sunny or breezy weather. Remove the panel or move when conditions exceed the frame rating.'],
  ['Weatherproof canvas or oilcloth, two uprights, ridge support, stakes, guys and a cot. An example solo cover is 10 × 12 ft before allowance for laps.',
   'Serviceable fabric and a ventilated, roomy footprint.','Wet canvas is heavy and needs complete drying. Open ends and fabric seams can admit spray.',
   'Moderate rain at sheltered sites. Use design-rated fabric, poles and anchorage for exposed conditions.'],
  ['Sound structural logs, an approved anchored foundation, designed connections, chinking, flashing and finished roofing.',
   'Durable occupancy and broad enclosure when designed and maintained correctly.','Heavy material, substantial labor and ongoing inspection for decay and settlement.',
   'Extended occupancy in a range of conditions within the locally approved building design.'],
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
 function initialize(showLayer){
  const dialog=document.getElementById('fieldGuide');
  const refreshRules=initializeRules();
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
  const {entries:mushroomEntries,render:renderMushroom}=keystoneMushrooms.initialize(officialLink);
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
  function campArticle(entry){
   return article(entry[0],'',()=>{
    instructions.replaceChildren(...renderTopic(entry).slice(1));
    return instructions;
   });
  }
  const shelterGroups=tarpShelterGroups.map(([title,pitches])=>({title,children:pitches.map(
   ([name,size,materials,construction,rigging,advantages,disadvantages,weather,lines,caption])=>article(name,title,()=>{
    const sizing=document.createElement('p');
    sizing.textContent='Sizes are examples for a solo practice pitch. Usable space depends on pitch height, cut and tie-outs. Use reinforced anchor points and practice in fair weather.';
    instructions.replaceChildren(sizing,...renderTopic([name,[],[],{caption,art:lines.join('\n')}]).slice(1),fieldList([
     ['Materials',materials],['Example tarp dimensions',size],['Construction',construction],['Rigging',rigging],
     ['Advantages',advantages],['Disadvantages',disadvantages],['Weather suitability',weather],
    ]));
    return instructions;
   },lines.join('\n')),
  )}));
  shelterGroups.push({title:'Semi-Permanent Bushcraft Shelters',children:semiPermanentShelters.map((entry,index)=>{
   if(index===0)return campArticle(entry);
   return article(entry[0],'Semi-Permanent Bushcraft Shelters',()=>{
    const [,diagram,...guidance]=renderTopic(entry);
    const [materials,advantages,disadvantages,weather]=structuralShelterFields[index-1];
    const construction=document.createElement('h3');
    construction.textContent='Construction and rigging';
    instructions.replaceChildren(diagram,fieldList([
     ['Materials',materials],['Advantages',advantages],['Disadvantages',disadvantages],['Weather suitability',weather],
    ]),construction,...guidance);
    return instructions;
   },entry[3].art);
  })});
  const mushroomSeason=document.getElementById('mushroomSeason');
  const mushrooms={title:'Mushrooms',icon:'🍄',tone:'moss',filter:document.getElementById('guideMushroomFilter'),children:
   mushroomEntries.map(profile=>({
    ...article(profile.name,profile.aliases+' '+profile.taxon,()=>{
     renderMushroom(profile);
     return mushroomPanel;
    }),seasons:profile.seasons,
   })),
  };
  const campEntry=name=>campArticle(campcraft.find(entry=>entry[0]===name));
  const home={title:'Field guide',children:[
   {title:'Hunting and fishing',icon:'🎣',tone:'water',children:Object.entries(species).map(([id,entry])=>article(entry.name,id,()=>{
    renderSpecies(entry);
    return hunting;
   }))},
   {title:'PA Regulations',icon:'📜',tone:'stone',children:[...rules.map(rule=>article(rule.title,rule.id+' regulations',()=>{
    refreshRules(rule.id);
    return regulations;
   })),article('What’s New',"what's new regulation updates",()=>regulationUpdates)]},
   {title:'Shelter',icon:'⛺',tone:'bark',children:[{...campEntry('Shelter'),title:'Shelter basics'},...shelterGroups,campEntry('Pennsylvania camping rules')]},
   {title:'Fire',icon:'🔥',tone:'bark',children:[campEntry('Fire'),campEntry('Tinder and fire lays')]},
   {...campEntry('Water treatment'),icon:'💧',tone:'water'},
   {...campEntry('First Aid'),icon:'✚',tone:'stone'},
   {title:'Wild Edibles',icon:'🌿',tone:'moss',children:[...ediblePlants].sort((a,b)=>a.name.localeCompare(b.name)).map(plant=>
    article(plant.name,plant.scientific,()=>{
     renderPlant(plant);
     return ediblePanel;
    }))},
   mushrooms,
   {...campEntry('Food'),title:'Camp food',icon:'🥣',tone:'bark'},
  ]};

  const list=document.getElementById('guideBrowse');
  const reader=document.getElementById('guideReader');
  const library=document.getElementById('guideLibrary');
  const search=document.getElementById('guideSearch');
  const back=document.getElementById('guideBack');
  const heading=document.getElementById('guidePageTitle');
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
    symbol.textContent=entry.thumbnail||entry.icon||parent.icon||current.parent?.icon||'📖';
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
  function renderPage(){
   const {page,query,top,searching}=current;
   library.append(...reader.children,...filterSlot.children);
   const reading=Boolean(page.show&&!page.children&&!searching);
   heading.textContent=searching?'Search':page.title;
   exit.hidden=step>0;
   back.hidden=!step;
   search.hidden=!searching;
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
 root.keystoneFieldGuide={initialize,officialLink,troutRules,fishing,pheasantInfo,pfbcStocking,regulationEditions,regulationFreshness};
})(globalThis);
