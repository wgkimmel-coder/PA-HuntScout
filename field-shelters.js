(function(root){
 const sources={
  site:['NPS site selection and minimum impact','https://www.nps.gov/articles/leave-no-trace-seven-principles.htm'],
  tarp:['DD Hammocks tarp configurations','https://www.ddhammocks.com/pages/tarp-tutorial'],
  basic:['DD Hammocks A-frame, diamond and lean-to setup','https://www.ddhammocks.com/pages/setting-up-your-dd-tarp'],
  bowline:['Bowline reference','https://www.animatedknots.com/bowline-knot'],
  tautline:['Taut-line hitch reference','https://en.wikipedia.org/wiki/Taut-line_hitch'],
  wood:['American Wood Council timber design standard','https://awc.org/resources/2024-nds/'],
  logs:['NPS log building construction and preservation','https://www.nps.gov/orgs/1739/upload/preservation-brief-26-log-buildings.pdf'],
  fire:['CDC carbon monoxide safety','https://www.cdc.gov/carbon-monoxide/about/index.html'],
 };
 // Each drawing uses its own footprint, support lines and roof or wall panels.
 const plans={
  'Pyramid':{
   kit:'One 10 × 10 ft square tarp with reinforced center and perimeter loops, one capped adjustable pole, 4 corner stakes, 4 edge stakes and up to 4 short guys. Use a separate groundsheet that fits inside the finished drip line.',
   site:'Choose a flat, well-drained patch with room on all four sides. Put the movable door edge on the lee side.',
   steps:['Lay the tarp flat and loosely stake all four corners in a square. Leave the door edge accessible.',
    'From inside, fit the capped pole to the reinforced center. Extend it just until the four panels take shape, then tighten opposing corners in turn.',
    'Stake reinforced edge centers and secure the door independently. Leave a protected vent gap and check the exit from inside. Re-angle any panel that holds water.'],
   rig:'Use a bowline at a fixed reinforced tie-out and a taut-line hitch at an adjustable stake guy. Put pole pressure on the reinforced center only.',
   correction:'A crooked pole usually means one corner is pulling harder. Loosen it and restore equal tension before extending the pole again. A plain flat tarp needs a reinforced door arrangement to close this pitch.',
   anchor:'4 corner stakes', support:'Capped center pole', roof:'Perimeter skirt and door gap',
   ground:'33,103 68,76 167,76 207,103', frame:'M120 92V31 M33 103H207', panels:['33,103 120,31 68,76','120,31 68,76 167,76','120,31 167,76 207,103','33,103 120,31 207,103'],
   guys:'M33 103l-12 5 M207 103l12 5',
  },
  'Modified pyramid':{
   kit:'One 10 × 10 ft square tarp with a reinforced off-center pullout, one capped adjustable pole or sound overhead line, 2 rear stakes, 2 wing stakes, 1 front guy and stake, and 2 spare stakes.',
   site:'Pick a sheltered pad with the low rear edge toward the most likely wind. Allow room to spread both front wings and leave a clear route in.',
   steps:['Stake the rear edge low at the two rear corners. Identify a reinforced forward peak point before loading the fabric.',
    'Raise that point, slightly forward of center, on the capped pole or a suspension line. Run its guy away from the door path.',
    'Fold down and stake each wing separately. Check that the side panels slope continuously and that the sheltered entrance and upper air gap stay open.'],
   rig:'Bowline at the reinforced peak pullout, taut-line hitch at its guy stake. Use independent wing ties so closing one wing does not unload the other.',
   correction:'If a wing pools or flaps, reorient its stake to pull out and down. Move the peak back toward center if the forward pullout is strained.',
   anchor:'Low rear and separate wings',support:'Forward peak and guy',roof:'Folded wings leave a lee entry',
   ground:'36,103 65,76 175,76 203,103',frame:'M136 99V35 M65 76H175',panels:['36,103 136,35 65,76','65,76 136,35 175,76','175,76 136,35 203,103'],
   guys:'M136 35l85 71',
  },
  'Plow point':{
   kit:'One 9 × 9 or 10 × 10 ft square tarp, 3 corner stakes, 1 capped adjustable pole or approved high support, 1 front guy with its own stake when using a pole, plus 2 spare stakes.',
   site:'Use a sheltered spot with firm soil and a predictable wind direction. Allow the raised corner to face away from the wind and clear of runoff.',
   steps:['Rotate the tarp to a diamond. Stake the rear corner into the wind, then the two side corners low.',
    'Raise the opposite corner. If using a pole, set its foot on firm ground and guy it outward along the long diagonal before lifting fully.',
    'Re-tension both side corners and add supported side tie-outs only if needed. Keep the opening clear and lay the groundsheet inside the drip line.'],
   rig:'Tie the high corner with a bowline and adjust the front guy at the stake using a taut-line hitch. Aim the guy opposite the low rear corner.',
   correction:'A side corner pulling inward creates slack. Reset it outward. If rain blows straight through the opening, turn the pitch or switch to a protected shelter.',
   anchor:'Three low corners',support:'High front corner',roof:'Long diagonal drains to rear',
   ground:'118,62 44,89 118,110 195,89',frame:'M118 110V27 M118 27L118 62',panels:['44,89 118,62 118,27','118,62 195,89 118,27'],
   guys:'M118 27L218 111',
  },
  'Adirondack':{
   kit:'One 10 × 10 ft square tarp with reinforced intermediate edge loops, 2 adjustable poles or a supported front line, 2 front guys, 2 rear stakes, 2 wing stakes and 2 spares.',
   site:'Face the high opening toward the lee and choose a pad with extra width for the two wing stakes.',
   steps:['For this open-floor variation of the Adirondack wind shed, lay out the tarp and mark the supported front line one panel back from the front edge. Stake the rear edge low.',
    'Raise both ends of the front line evenly and guy the supports out from the opening.',
    'Fold each remaining front corner down and back into a wing. Stake the two wings separately, leave the front clear, and check that their folds shed water outward.'],
   rig:'Bowlines attach front and wing guys to reinforced loops. Use a taut-line hitch at each adjustable stake. Guy the front supports independently.',
   correction:'If one wing pulls the front support sideways, slacken that wing first, balance the front guys, and restake the wing with less tension.',
   anchor:'Low rear plus wing stakes',support:'Raised front line',roof:'Folded wings, open lee front',
   ground:'36,109 64,70 176,70 204,109',frame:'M51 103V40H186V103 M64 70H176',panels:['64,70 176,70 186,40 51,40','36,109 64,70 51,40','176,70 204,109 186,40'],
   guys:'M51 40L15 104 M186 40l37 64',
  },
  'Enclosed A-frame':{
   kit:'One 10 × 12 ft rectangular tarp, 2 compatible end panels or fitted doors, 2 adjustable poles, 2 ridge guys, 4 eave stakes, and at least 2 extra stakes for separate ends.',
   site:'Find a sheltered, drained pad with enough room to guy both ridge ends and place the door on the lee side.',
   steps:['Position the tarp’s long centerline along the intended ridge. Loosely stake four eave corners in opposite pairs.',
    'Raise and guy the ridge ends. Retension both eaves evenly before adding the panels.',
    'Attach each end panel to its own rated tie-outs. Check that the lee door releases from inside and retain a protected vent gap. Keep the groundsheet inside the roof edges.'],
   rig:'Use separate bowlines at the ridge and door-panel loops and separate adjustable guys. Set eave tension first so the door ties carry their own panel only.',
   correction:'Do not solve a sagging ridge by pulling doors tighter. Re-tension the ridge, then adjust the doors. Open a protected vent if the inside gets wet from condensation.',
   anchor:'Opposed eave stakes',support:'Two poles on the ridge',roof:'Separate panel with a lee exit',
   ground:'35,108 74,76 165,76 203,108',frame:'M73 76V30L150 49V108',panels:['35,108 73,30 150,49 112,108','73,30 165,76 203,108 150,49','112,108 150,49 203,108'],
   guys:'M73 30L22 69 M150 49l69 60',
  },
  'Holden tent':{
   kit:'One 10 × 10 ft square tarp with a reinforced front-edge midpoint, one capped pole or permitted overhead support, 4 corner stakes, 1 front guy and stake, plus 2 optional side stakes.',
   site:'Choose firm ground with the far edge facing the prevailing weather and room to move both front corners inward.',
   steps:['For this square-tarp adaptation of the documented rectangular pitch, mark diagonal folds from the raised edge midpoint to its opposing corners. Stake those back corners first.',
    'Raise the reinforced midpoint of the opposite edge. Guy it forward, then bring its two corners down and inward.',
    'Stake the front corners with the doorway still usable. Adjust the corners independently until the sloping panels drain outside the floor.'],
   rig:'Bowline at the raised midpoint, taut-line hitch on the forward guy, and low corner loops at the four stakes.',
   correction:'If the front corners are spread too wide, the peak may flatten or a fold may catch rain. Move them inward in small increments. This is a square-tarp adaptation, rather than a claim about Holden’s original dimensions.',
   anchor:'Back corners first',support:'Front edge midpoint rises',roof:'Low front corners flank entry',
   ground:'58,75 174,75 189,107 80,107',frame:'M136 106V31 M58 75H174',panels:['58,75 80,107 136,31','58,75 174,75 136,31','174,75 189,107 136,31'],
   guys:'M136 31L220 110',
  },
  'Traditional lean-to':{
   kit:'One 8 × 10 ft tarp, one ridgeline and 2 tree straps or 2 adjustable poles and 2 front guys, 2 rear stakes and 2 optional side stakes.',
   site:'Choose a dry, sheltered site where the open front can face away from the wind. Allow a clear drip strip behind the low edge.',
   steps:['Lay the tarp with its long front edge facing the lee. Stake the long rear edge low.',
    'Lift the long front edge on two poles or onto a line between approved supports. Tension the ends without pulling the rear stakes loose.',
    'Set the same slope across the whole roof. Position the bed inside the drip line, then pull loose side loops outward to shed water.'],
   rig:'Tie a bowline to a fixed front support loop and put a taut-line hitch at each pole guy stake. Keep a ridgeline off bark with broad straps.',
   correction:'If wind blows through the front, lower the front edge or repitch. Raise a soft spot by balancing the front supports, not by wedging a sharp stick into the fabric.',
   anchor:'Rear edge low',support:'High front beam or line',roof:'Single slope sheds behind bed',
   ground:'36,104 78,75 170,75 207,104',frame:'M36 104V38L168 38V103 M78 75H207',panels:['36,38 168,38 207,104 78,104'],
   guys:'M36 38l-19 68 M168 38l50 68',
  },
  'Open A-frame':{
   kit:'One 8 × 10 or 10 × 12 ft rectangular tarp, one ridgeline, 2 supports or poles, 4 eave stakes, and 2 extra ridge guy stakes when using poles.',
   site:'Choose a sheltered pad where neither open end faces the weather. Keep the guy lines outside walking paths.',
   steps:['Align a ridgeline along the tarp’s long centerline. Secure it to two sound supports or two independently guyed poles.',
    'Drape the tarp evenly across the ridge. Stake the four eave corners in opposing pairs.',
    'Adjust ridge height before retightening eaves. Lower both sides for splash protection and keep both ends open for ventilation.'],
   rig:'Use broad straps on permitted trees, with a fixed bowline at one end and a tensioning hitch or rated adjuster at the other. On poles use two separate end guys.',
   correction:'If rain blows through an end, turn or lower the pitch or fit compatible end panels. When one eave is slack, correct its stake angle before raising the ridge.',
   anchor:'Four eave corners',support:'Long ridge between supports',roof:'Two open ends',
   ground:'31,107 69,76 165,76 204,107',frame:'M67 76V28L153 53V107',panels:['31,107 67,28 153,53 106,107','67,28 165,76 204,107 153,53'],
   guys:'M67 28L20 73 M153 53l65 59',
  },
  'Diamond fly':{
   kit:'One 9 × 9 or 10 × 10 ft square tarp, one diagonal ridgeline or 2 poles, 2 side guy stakes, and 2 more stakes if the ridge poles need end guys.',
   site:'Use a sheltered site where narrow ends are acceptable and the opposing side guys fit off the travel path.',
   steps:['Rotate the tarp so opposite corners align with the ridge. Raise those two corners first.',
    'Guy the other two corners out to opposite sides. Start at the same height and tighten evenly until neither roof half twists.',
    'Lower side corners for rain. Check that the groundsheet remains inside the taper at both ends.'],
   rig:'Bowlines at high ridge corners and adjustable hitches or tensioners in the two side guys. Use independent guys for both ridge poles.',
   correction:'If the ridge twists, back off the tighter side guy. Move to a wider tarp or rectangular pitch when bedding sticks out at an end.',
   anchor:'Opposing side stakes',support:'Opposite corners raised',roof:'Diagonal ridge with tapered ends',
   ground:'39,73 101,108 205,99 155,70',frame:'M39 73V30L205 56V99',panels:['39,30 101,108 205,56','39,30 155,70 205,56'],
   guys:'M101 108L72 113 M155 70l29 -9 M39 30L13 76 M205 56l23 49',
  },
  'Wedge':{
   kit:'One 8 × 10 ft rectangle with a reinforced front-midpoint loop, one capped low pole, one front guy, 2 rear corner stakes, 2 side stakes and 1 guy stake.',
   site:'Pick a firm, drained spot with the broad rear edge facing the wind. Allow an unobstructed exit at the low front.',
   steps:['Stake the broad rear edge and rear side loops to make a low windward base.',
    'Lift the reinforced front midpoint with the low pole and guy it forward in line with the center of the rear edge.',
    'Pull the side edges down and away from the opening. Check that both halves slope to the ground and the short front remains usable.'],
   rig:'Bowline at the front-midpoint loop and a taut-line hitch at the front guy stake. Pull side ties down and away from each other.',
   correction:'An over-high front presents more fabric to wind and reduces rear tension. Shorten the pole and reset the front stake before re-tensioning the sides.',
   anchor:'Broad rear edge low',support:'Low front midpoint',roof:'Rising wedge and low entry',
   ground:'30,82 172,82 184,109 65,109',frame:'M145 109V48 M30 82H172',panels:['30,82 65,109 145,48','30,82 172,82 145,48','172,82 184,109 145,48'],
   guys:'M145 48L219 111',
  },
  'Storm configurations':{
   kit:'Use a 10 × 12 ft tarp, 2 low poles, 1 releasable end panel, 2 ridge guys and 6–8 stakes for the low A-frame. For the low plow alternative use a 10 × 10 ft square, 1 pole, 1 front guy and at least 4 stakes.',
   site:'Move out of exposed ridges and drainage channels before pitching. Use firm soil and a safe lee exit. A tarp is not lightning or flood protection.',
   steps:['For the illustrated low A-frame, stake opposing eaves and keep the ridge low. For the low plow alternative, rotate a square tarp to a diamond and stake the rear and both sides low.',
    'Guy two ridge poles for the A-frame or the single raised lee corner for the plow. Check all reinforced anchors and balance opposing tension.',
    'On the A-frame, secure a separate releasable panel at the windward end. On the plow keep the lee opening clear. Leave protected ventilation and check that no runoff pools beneath you.'],
   rig:'Use fixed loops at each reinforced ridge or corner, adjustable hitches at the guys and separate ties on the A-frame end panel. Check slick cord for slippage and use compatible tensioners as needed.',
   correction:'If a stake creeps, move it to firmer ground. Lower or abandon the pitch if the fabric or anchors cannot hold. Keep a clear exit and relocate for dangerous wind, snow loading, rising water or lightning.',
   anchor:'Low A-frame shown',support:'Short ridge supports',roof:'Windward panel, lee exit clear',
   ground:'27,108 66,76 165,76 211,108', frame:'M115 76V44L119 66V108',panels:['66,76 115,44 119,66 27,108','115,44 165,76 211,108 119,66','66,76 115,44 165,76'],
   guys:'M115 44L180 64 M119 66l96 46',
  },
  'Timber-frame lean-to':{
   timber:true,kit:'One framing bay uses 4 posts, 2 bearing beams, rafters at the designed spacing, knee and lengthwise bracing, 4 approved post bases and footings, and the specified roofing and flashing. Lay out the bed and clear access first, then get spans, pitch, members and footings sized for the site.',
   site:'Use an authorized, drained bench with the open front facing the lee. Leave a runoff strip beyond the low rear eave. Have the design reviewed before excavation.',
   steps:['Set out and square four footing centers by comparing the diagonals. Install approved footings and anchored post bases before fitting the high front and low rear posts.',
    'Assemble a front and rear post-and-beam frame on the ground. Use the specified connectors or fitted mortise-and-tenon joints with approved pegs. Raise each frame with rated lifting gear and temporary braces, then connect the frames with permanent knee and longitudinal bracing.',
    'Seat and secure rafters on both bearing beams. Fit decking or purlins at the roof maker’s spacing, lap roofing from the low rear edge upward, and fit drip edges and flashing. Keep the front clear and put an insulated raised bed within the dry footprint.',
    'Check each post base, brace end, joint and roof edge before occupancy and after storms. Keep timber out of splashback and replace softened wood or loose fasteners before reoccupation.'],
   rig:'Use a bowline only on a nonstructural line such as a removable wind screen. The frame needs designed bearings, connectors and uplift anchors. Use rated lifting equipment and designated temporary braces during assembly.',
   correction:'If a raised frame can rack sideways, stop work. Reinstate temporary diagonal bracing and verify the specified permanent bracing before adding roofing. Never size the frame by copying the illustration.',
   anchor:'Four anchored post bases',support:'High front and low rear frames',roof:'Single slope with rear drip edge',
   ground:'36,108 78,78 167,78 203,108',frame:'M36 108V43H175V108 M78 78V66H203V108 M36 43L78 66 M175 43L203 66 M36 73l27 -30 M175 73l-27 -30 M78 78L36 43 M175 108L203 66',
   panels:['28,39 176,39 212,69 74,69'],guys:'',
  },
  'Substantial A-frame shelter':{
   timber:true,kit:'Each bent uses 2 rafters, a bottom tie and approved apex and foot connectors. Use at least the end bents shown, with intermediate bents and supports at the spacing specified by the design. Allow for a clear door, insulated raised floor, roof deck, fasteners, ridge flashing and covered vents.',
   site:'Use an approved drained location with room for runoff at both eaves. Lay out the entry and usable bed width before dimensioning the roof.',
   steps:['Set out the two parallel footing lines and install anchored supports. Check the clear entrance and tie positions on the plan before cutting.',
    'Assemble matching rafter pairs with their apex joint and bottom tie on the ground. Raise and temporarily brace each bent, then add permanent bracing or designed structural sheathing along the length.',
    'Install roof panels and flashing starting from the eaves. Close the ridge under flashing while maintaining specified high exhaust and sheltered low intake openings. Set an independent insulated sleeping deck inside the dry area.',
    'Inspect the lower ties, apex fasteners, anchor bolts and flashing before each stay. Stop using the shelter if ties separate or rafters deflect. Have load damage assessed before reentry.'],
   rig:'Use rated lifting gear and designed temporary braces to stand the frames. Structural ties and anchors resist spreading and uplift. A cord lashing cannot take the place of the bottom tie.',
   correction:'If a tie crosses a doorway, redesign the entry with the designer before cutting. Do not notch or remove ties to gain walking clearance.',
   anchor:'Two anchored footing lines',support:'Paired rafters and bottom ties',roof:'Ridge flashing, runoff on both sides',
   ground:'26,109 70,76 166,76 209,109',frame:'M26 109L97 30L161 109Z M70 76l62 -57 77 90H161 M97 30l35 -11 M26 109l44 -33',
   panels:['22,109 96,25 132,15 67,77','96,25 132,15 214,110 161,110'],guys:'',
  },
  'Super shelter':{
   timber:true,kit:'Use one approved anchored lean-to frame, one weatherproof roof sized to its drip edge, one compatible reflective liner, one removable clear front panel sized to its opening, vent ties, and one raised bed with an insulated pad.',
   site:'Choose a drained, sheltered location with daylight and a clear escape route. Set the panel away from all flames and potential embers.',
   steps:['Construct and brace the anchored frame to its approved dimensions. Finish the main roof first with a low edge that drains beyond the bed and footings.',
    'Attach the reflective lining on the inside, keeping the specified gap. Set a raised insulated bed and keep protected high and low vents open.',
    'Fit the transparent panel to its own reinforced ties, leaving a separate clear exit. Test that the panel can open or come off quickly. This is a passive build. Do not place a fire in front of the panel.',
    'Dry the liner and check for pooling, damaged ties and condensation. Open or shade the panel if solar heat builds up, and remove it before loads exceed the design.'],
   rig:'Use bowlines at removable panel loops and adjustable tensioners on its nonstructural ties. The timber frame and roof rely on designed structural fasteners.',
   correction:'If the clear panel blocks a vent or door, move it to separate attachment points. Keep the sleeping area ventilated. Combustion equipment stays outdoors and clear of openings.',
   anchor:'Anchored lean-to base',support:'Braced frame and liner',roof:'Clear panel independent of roof',
   ground:'36,108 79,74 170,74 209,108',frame:'M36 108V39H169V108 M79 74V68H209V108 M36 39L79 68 M169 39L209 68 M36 70l24 -31 M169 70l-23 -31 M62 96h79',
   panels:['28,37 174,37 216,70 76,70'],clear:'48,53 156,53 156,103 48,103',guys:'',
  },
  'Traditional longhunter canvas and oilcloth camp':{
   kit:'One weatherproof 10 × 12 ft canvas or compatible oilcloth cover as a solo starting size, 2 anchored uprights, one supported ridge member rated for the span and wet fabric weight, 4 pole guys, 4 side stakes, 4 guy stakes and one raised cot with insulated pad.',
   site:'Use an authorized durable pad with clear approaches to the ends, room for opposing guys and enough slope for drainage outside the sleeping footprint.',
   steps:['Lay out the canvas and guy stakes before lifting. Set the two upright supports on firm bases and fit the ridge using its specified fittings.',
    'Raise and steady the supports using opposed guys before placing the canvas. Drape the cover evenly over the ridge and stake the lower hems in opposing pairs.',
    'Keep eave runoff outside the cot footprint and preserve a clear end opening. Lap any separate fly over the ridge with a ventilation gap. Keep all fabric away from flame, sparks and heaters.',
    'Re-tension wet or loosened canvas evenly. Inspect pole feet, fittings and worn ties after wind or rain. Air-dry the cover completely before storing it.'],
   rig:'Use a bowline at each reinforced guy attachment and tension at the stake. Fit the ridge with the selected rated hardware. Use cord to secure removable fabric or gear, never as an unverified substitute for structural joints.',
   correction:'Loose wet canvas can collect water and load the ridge. Release pooled water from outside, then re-tension evenly or take the cover down if the frame shifts.',
   anchor:'Guy stakes outside the hems',support:'Ridge member on two uprights',roof:'Canvas faces with open end',
   ground:'25,105 65,74 168,74 205,105',frame:'M65 74V28L155 47V105 M56 93h54',panels:['25,105 65,28 155,47 100,105','65,28 168,74 205,105 155,47'],
   guys:'M65 28L13 74 M65 28L20 108 M155 47l68 21 M155 47l72 62',
  },
  'Small woodland log cabin':{
   timber:true,kit:'One approved anchored foundation, sill logs, matched courses of sound structural logs, engineered window and door hardware, roof framing, compatible chinking, flashing and approved insulation. Take log count, diameter, notch and opening sizes from the approved plan and the actual graded timber.',
   site:'Use an authorized dry building site with drainage away from the sill, access for lifting equipment, and room to place materials without damaging waterways or standing trees.',
   steps:['Set out and square the footprint. Finish the approved drained foundation and sill anchors first. Separate the wood from soil and splashback.',
    'Lay the sill logs on their bearing surfaces. Work a course at a time, marking and fitting the specified interlocking notches or other approved corner joint. Check level and fit before placing the next course. Use rated log-handling equipment.',
    'Install designed openings and settlement details before closing up the wall. Fit roof ties, rafters, flashing and eaves, then apply compatible chinking and the specified insulation. Preserve a clear exit and weather-protected ventilation.',
    'Inspect sill ends, notches, flashing and chinking each season. Fix leaks before sealing finishes. Vacate if logs move, connections open, decay compromises a bearing, or the exit sticks because of movement.'],
   rig:'Use rated slings and controlled lifting for logs. Interlocking notches carry load through fitted bearing surfaces, and the design specifies anchorage. Utility cord knots are for light removable fixtures only.',
   correction:'A rocking course or a tight, sticking opening can signal uneven bearing or settlement. Stop and have the affected construction checked. Do not use chinking to fill a structural bearing gap.',
   anchor:'Foundation and raised sill',support:'Courses interlock at corners',roof:'Eaves and flashing keep sill dry',
   ground:'32,108 88,85 207,85 151,108',
   frame:'M32 108V62H151V108l56 -23V39l-56 23 M32 72h119l56 -23 M32 84h43 M106 84h45l56 -23 M32 96h43 M106 96h45l56 -23 M32 108h43 M106 108h45 M75 108V78h31v30',
   walls:['32,62 151,62 151,108 106,108 106,78 75,78 75,108 32,108','151,62 207,39 207,85 151,108'],
   panels:['24,64 92,29 159,64','92,29 148,6 215,41 159,64'],guys:'',
  },
 };
 const palette={ground:'#bdc7a8',pole:'#e4b17c',rope:'#bce9fb',tarp:'#859752',inset:'#aabe77',line:'#17231c'};
 function diagram(plan,stage){
  const label=[plan.anchor,plan.support,plan.roof][stage];
  const node=(tag,attributes={})=>{
   const element=document.createElementNS('http://www.w3.org/2000/svg',tag);
   for(const [name,value] of Object.entries(attributes))element.setAttribute(name,value);
   return element;
  };
  const svg=node('svg',{viewBox:'0 0 240 136',role:'img','aria-label':label});
  const title=node('title');
  title.textContent=label;
  svg.append(title,node('rect',{width:240,height:136,rx:5,fill:'#223127'}));
  const paint=(tag,attributes)=>svg.append(node(tag,attributes));
  paint('polygon',{points:plan.ground,fill:'none',stroke:palette.ground,'stroke-dasharray':'4 3'});
  const lowAnchors=plan.lowAnchors??[0,1,2,3];
  for(const [index,point] of plan.ground.split(' ').entries()){
   if(!lowAnchors.includes(index))continue;
   const [x,y]=point.split(',').map(Number);
   if(plan.timber)paint('rect',{x:x-3,y:y-2,width:6,height:4,fill:palette.ground});
   else paint('path',{d:'M'+(x-2)+' '+(y+3)+'l4 -6',stroke:palette.ground,'stroke-width':2.5});
  }
  if(stage===2){
   for(const points of plan.walls||[])paint('polygon',{points,fill:'#78583d',stroke:palette.line});
   for(const [index,points] of plan.panels.entries())paint('polygon',{
    points,fill:index%2?palette.inset:palette.tarp,stroke:palette.line,'stroke-width':1.2,
   });
   if(plan.clear)paint('polygon',{points:plan.clear,fill:palette.rope,'fill-opacity':.35,stroke:palette.rope});
  }
  if(stage>0){
   paint('path',{d:plan.frame,fill:'none',stroke:palette.pole,'stroke-width':plan.timber?2.2:1.6,
    ...(stage===2&&{'stroke-opacity':.85}),
   });
   if(plan.guys)paint('path',{d:plan.guys,fill:'none',stroke:palette.rope,'stroke-width':1.6,'stroke-dasharray':'4 2'});
  }
  const caption=node('text',{x:8,y:128,fill:'#f4f7ee','font-size':10,'font-family':'system-ui, sans-serif'});
  caption.textContent=label;
  svg.append(caption);
  return svg;
 }
 plans['Plow point'].lowAnchors=[0,1,3];
 plans['Diamond fly'].lowAnchors=[1,3];
 plans['Storm configurations'].alternative={
  anchor:'Low plow: three ground corners',support:'Guy the short lee support',roof:'Low rear and open lee entry',
  ground:'118,62 44,89 118,110 195,89',frame:'M118 110V53 M118 53L118 62',
  panels:['44,89 118,62 118,53','118,62 195,89 118,53'],guys:'M118 53L218 111',lowAnchors:[0,1,3],
 };
 const knots=[
  'Bowline for a fixed loop. Make a small loop in the standing line. Pass the free end up through it, around the standing line and back down through the small loop. Dress and snug the knot, leave a tail and pull-test it.',
  'Taut-line hitch for an adjustable guy. After passing the line around the stake, wrap the free end twice around the standing line on the stake side. Make a third wrap outside those turns, tuck the free end through the last wrap, then snug it. Slide it with the load off and pull-test it. Use a compatible tensioner if the cord slips.',
 ];
 root.keystoneShelters={plans,diagram,sources,knots};
})(globalThis);
