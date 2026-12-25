(function(root){
 const usgs=['USGS · Topographic map symbols','https://pubs.usgs.gov/gip/TopographicMapSymbols/topomapsymbols.pdf'];
 const topo=['USGS · US Topo maps for America','https://www.usgs.gov/programs/national-geospatial-program/us-topo-maps-america'];
 const declination=['NOAA · Magnetic declination','https://www.ncei.noaa.gov/products/magnetic-declination'];
 const history=['USGS · Historical Topographic Map Collection','https://www.usgs.gov/programs/national-geospatial-program/historical-topographic-map-collection'];
 const deer=['Penn State Extension · Deer and Forest Research','https://extension.psu.edu/deer-and-forest-research'];
 const pressure=['Rosenberger et al. · Appalachian hunter selection','https://doi.org/10.1002/wsb.1356'];
 const wind=['NWS · Local winds and valley circulation','https://www.weather.gov/source/zhu/ZHU_Training_Page/winds/Wx_Terms/Flight_Environment.htm'];
 const pa=['Pennsylvania DCNR · Interactive maps','https://www.pa.gov/agencies/dcnr/interactive-maps'];
 const layers=['USGS · 3D Elevation Program','https://www.usgs.gov/3d-elevation-program'];
 const path=d=>`<path d="${d}"/>`;
 const ellipse=(x,y,rx,ry)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
 const label=(x,y,value)=>`<text x="${x}" y="${y}" fill="#1c3024" stroke="none">${value}</text>`;
 const panels=[
  [path('M30 56H190 M30 70H190 M30 84H190 M30 125H190 M30 164H190'),
   label(32,49,'1,080 ft'),label(32,100,'1,040 ft'),label(32,188,'1,000 ft'),label(210,76,'Steeper'),label(210,148,'Gentler'),
   label(210,183,'20 ft interval')],
  [path('M20 136 C20 55 83 38 119 82 Q180 111 236 82 C273 39 338 55 340 136 C336 181 264 184 231 146 Q180 124 130 146 C95 184 25 181 20 136Z'),
   ellipse(80,114,40,32),ellipse(80,114,19,16),ellipse(280,114,40,32),ellipse(280,114,19,16),
   label(37,39,'Higher ridge'),label(218,39,'Higher ridge'),label(144,117,'Low saddle'),label(35,194,'Climb toward either closed high area')],
  [path('M24 74 L126 74 L180 32 L234 74 L336 74 M24 111 L126 111 L180 69 L234 111 L336 111 M24 148 L126 148 L180 106 L234 148 L336 148'),
   path('M180 39 V187 M175 178L180 187L185 178'),label(27,64,'1,080 ft'),label(27,103,'1,060 ft'),label(27,140,'1,040 ft'),label(202,189,'Water flows downhill')],
  [path('M20 70H159 M20 81H159 M20 133H159 M20 145H159 M20 156H159'),
   path('M190 160 L222 121 L290 111 L340 54'),path('M179 30V170'),
   label(23,55,'Contours'),label(195,43,'Side profile'),label(36,110,'Wide gap'),label(230,100,'Gentle shelf')],
  [ellipse(85,98,68,55),ellipse(85,98,49,38),ellipse(85,98,25,20),
   ellipse(274,98,68,55),ellipse(274,98,49,38),ellipse(274,98,25,20),
   path('M249 98H259 M289 98H299 M274 78V88 M274 108V118 M225 98H234 M314 98H323 M274 60V69 M274 127V136 M206 98H215 M333 98H342 M274 43V52 M274 144V153'),
   label(42,179,'Hill rises in'),label(210,179,'Depression drops in')],
  [path('M36 158 L100 127 L155 140 L229 79 L307 68'),path('M36 179H329 M36 179V35'),
   label(42,177,'Start'),label(254,62,'End'),label(136,159,'Dip'),label(227,117,'Steep pitch'),label(44,37,'Elevation'),
   label(124,197,'Distance along route')],
  [path('M22 70H336 M22 84H336 M22 98H336 M22 147H336 M22 162H336'),
   '<path d="M94 176V53" stroke="#235988" stroke-width="3"/><path d="M217 176V123H279V53" stroke="#275e42" stroke-width="3"/>',
   label(79,194,'A'),label(205,194,'B'),label(24,56,'Higher'),label(282,184,'Lower')],
 ];
 const lessons=[
  ['Topo fundamentals','contours intervals elevation scale slope bearing true north magnetic declination index',
   [['Read the legend first','A contour connects points at the same elevation. The interval is the vertical difference between adjacent contours. Darker index contours are labeled. With a 20-foot interval, the third contour uphill from 1,000 feet is 1,060 feet. A point between two lines is an estimate.'],
    ['Read spacing and scale','At the same map scale, closer contours mean a steeper slope. Use the on-screen scale bar after zooming. On a printed 1:24,000 map, one inch is 2,000 feet on the ground. That is horizontal distance.'],
    ['Orient the map','Start north-up and match a ridge, trail junction or stream bend to what you see. Paper maps may show true, grid and magnetic north. Apply local magnetic declination when transferring a true bearing to a magnetic compass. A phone heading can be distorted by nearby metal.']],
   [0],[usgs,topo,declination]],
  ['Recognizing landforms','ridge saddle bench draw hollow spur knob valley point depression hachures',
   [['Start with high and low ground','A ridge is an elongated high area. A spur or ridge point projects downhill from higher ground. Contour noses on a spur point downhill. A draw is a small valley or drainage. Its contour Vs point uphill and the water flows the other way. A hollow is a local name for a small valley.'],
    ['Find the connection and the shelf','A saddle is a low point along a ridge with higher ground in two directions and falling ground on the other sides. An asymmetric gap is still a saddle. A bench is a shelf on a hillside. Look for a wide band between tighter lines above and below, then follow it sideways to see where it ends.'],
    ['Read closed contours','A knob is an isolated or projecting high spot. Confirm that the elevations rise inward. Hachures on a closed depression contour point into the low ground. A tight loop alone cannot tell you which it is.']],
   [1,2,3,4],[usgs,topo]],
  ['Reading terrain for hunting','funnel pinch point bedding security cover trail wind corridor pressure deer',
   [['Start with the terrain you can measure','A funnel is a constriction between usable route alternatives. A pinch point is its narrowest useful passage. A saddle may offer a crossing, and a bench may offer a sidehill corridor. Walk the alternatives before concluding either is constrained. A gap with several gradual approaches may have no meaningful pinch.'],
    ['Separate cover, access and evidence','A quiet sidehill, upper spur or shelf can suggest potential bedding terrain if field cover and escape options are present. Pennsylvania’s Deer-Forest Study combines GPS and forest measurements. A contour map alone cannot identify a bed, deer presence or time of use. Appalachian hunter tracking also found that travel and stand selection differ, so distance from roads is an access clue.'],
    ['Plan for wind changes','Slope Aspect shows which way a slope faces. Use Wind for the forecast and compare an approach from each side. Sunlit slopes can develop upslope flow and cooling slopes downslope flow under suitable conditions. Check the wind in the field, particularly near a gap or hollow junction.']],
   [1],[deer,pressure,wind]],
  ['Pennsylvania mountain examples','ridge and valley tremont weiser schuylkill allegheny plateau hollow mountain',
   [['Ridge and Valley near Tremont and Weiser','Open the map around Tremont or Weiser State Forest and trace the long crests before zooming in. Follow a crest across a gap to the next high section. Compare the terrain on both sides and look for a bench that continues along the slope. The diagrams are schematic practice examples and contain no measured locations.'],
    ['Allegheny Plateau comparison','On the plateau, start with a stream and follow its tributary Vs upstream into side hollows. Compare broad upland flats with the steep slopes into dissected valleys. A short horizontal shortcut across several hollow mouths can involve repeated climbs.'],
    ['Verify in the field','Check public-land boundaries, designated access and closures. Mark a junction or recognizable drainage as a check point. Compare mapped contours with what you can see from a legal trail before attempting a cross-slope approach.']],
   [2,3],[pa,topo]],
  ['Combining map layers','topo satellite hybrid slope angle slope aspect remoteness historical imagery cover',
   [['Read shape, then surface','Start with Topo for elevation geometry. Switch to Satellite to inspect visible cover and openings. Hybrid keeps contours visible over imagery. Image date, shadows and leaf cover affect what you see. Historical Imagery can show change if dates and coverage are available. Verify present conditions before relying on an old opening or road.'],
    ['Use each layer for a separate question','Slope Angle shows steepness in degrees. Slope Aspect shows downhill-facing compass direction. Remoteness is straight-line distance from mapped access, subject to coverage. Gates, unmapped roads and missing data can change interpretation. None of these establish walking difficulty, permission or hunting pressure.'],
    ['Compare with a consistent view','Keep scale and orientation steady while switching layers. Check contour spacing against Slope Angle and see whether the line of a bench agrees with the surrounding slope. The sketch pairs the same shelf in plan and profile.']],
   [3],[topo,layers,history]],
  ['Field navigation and hazards','elevation profile access climb grade contour navigation hazards route crossing',
   [['Build an approach with alternatives','Start at verified parking or legal entry. Check boundaries, gates and current restrictions. Use recognized features such as a junction, crest or drainage to confirm progress. Set a turnaround point and use a downloaded area or paper map before losing service.'],
    ['Read the elevation profile','Trace the route you intend to walk. Compare distance, total ascent and the steepest segment. A route that climbs 100 feet over 400 horizontal feet has 25 percent grade, about 14 degrees. The profile sketch illustrates why end minus start can understate total climbing. A point-to-point bearing is straight-line guidance.'],
    ['Check hazards out of view','Closely spaced contours flag steepness. They may miss ledges, loose rock, ice, dense vegetation or swollen streams. Broad contours do not establish crossing safety. If data are missing or the field conditions disagree with the map, use your verified alternative or turn back.']],
   [5],[usgs,layers,pa]],
  ['Illustrated practice exercises','quiz practice contour interval slope saddle draw bench spur depression answers',
   [['1. Find the higher ground','In the closed-contour illustration, decide which sketch could collect water. Answer: the right sketch. Hachures point inward toward lower ground. Check the contour legend and elevations before deciding.'],
    ['2. Pick out a drainage and a saddle','Which way does water move across the Vs? Where is the ridge crossing between the two knobs? Answer: the water flows away from the pointed ends. The saddle is between the higher loops where the connecting crest is lowest. A separate stream valley lacks that high ground along the connecting ridge.'],
    ['3. Compare two approaches','Routes A and B begin and end at the same heights. Which gains less elevation, and where are the steepest pitches? Answer: both gain the same amount on this sketch, and both hit the tightly spaced upper lines. B follows a gentler middle shelf for longer but still climbs the steep band. Weigh total distance, access and footing separately.']],
   [4,2,1,6],[usgs,topo]],
 ];
 const captions=[
  'Concept diagram. Count the same 20 feet between lines. Closely spaced lines show steeper ground at the same scale.',
  'Concept diagram. Follow the connecting strip between the two closed highs. The saddle is the low part of that strip.',
  'Concept diagram. Compare the 20-foot steps. The draw bends uphill while water goes toward the lower contours.',
  'Concept diagram. Look for a wide gap between tighter contours above and below. The matching profile shows a gentler shelf between steep segments.',
  'Concept diagram. On the left, the closed contours rise inward. On the right, hachures point toward lower interior ground.',
  'Concept profile. The route climbs, dips and climbs again. The elevation at the end misses the climb before the dip.',
  'Concept diagram. Blue A and green B cross the same contour levels. B adds distance while staying in the wider band.',
 ];
 const naip=['PASDA · Pennsylvania 2022 NAIP imagery and reuse metadata','https://www.pasda.psu.edu/uci/FullMetadataDisplay.aspx?file=NAIP2022.xml'];
 const mast=['McShea and Schwede · Acorns and deer foraging in Virginia','https://doi.org/10.2307/1382439'];
 const adultMovement=['Hunsaker et al. · Adult male movement in southwestern Wisconsin','https://doi.org/10.1002/ece3.71589'];
 const excursions=['Karns et al. · Adult male breeding excursions in Maryland','https://doi.org/10.1656/058.010.0104'];
 const terrainLessons=[
 [
  "Cover Funnels",
  "cover-funnels",
  "vegetation transition wooded strip corridor pinch wetland Stony Valley",
  [
   [
    "Starts with a bottleneck in cover",
    "A cover funnel is a place where concealment narrows between two larger patches. Stand at one end and imagine following vegetation that hides an animal at body height. If that route narrows between a wet opening and a field, or between a logged strip and the base of a steep slope, it may be a funnel. The constriction must be judged against other routes. A narrow strip beside a continuous forest may simply be one choice among many. Conversely, a fairly wide strip can concentrate movement if everything around it is exposed."
   ],
   [
    "Compare three kinds of constriction",
    "A bridge of shrubs between larger woodlots is a cover-only funnel. A wooded strip beside saturated ground can combine cover and footing. A bench narrowing between a draw and a recent opening is a combined vegetation and terrain funnel. Each can change at a different pace. Ground contours are durable, vegetation can change after harvest, mowing or leaf drop, and wet footing can change after a storm. Read the opening, the cover and the slope separately before deciding which part does the concentrating."
   ],
   [
    "Read the contours first, then ask what they leave out",
    "Trace the slope from higher labeled contours to lower ones. Find the breaks in steepness where a deer could hold elevation rather than descend, then climb again. Trace bends around drainage heads and compare routes around both ends of the opening. In Stony Valley the contours describe the slope and low valley floor. They cannot show whether the wooded margin is browsed open underneath. A wider detour may be easier than the apparent neck. Compare contour spacing, steepness and likely footing along both lines before circling either one."
   ],
   [
    "Read the image as a cover map with a date",
    "In the aerial view, follow texture as well as color. A rough crown pattern beside smooth grass is stronger evidence of a transition than a single patch of dark pixels. In this 2022 image, a grassy opening and open wetland are separated by trees. Start at the narrowest visible connection and trace it outward to see whether tree cover opens onto usable patches. Then look for continuous alternative cover uphill. Shadows, seasonal leaf color and image seams can create false edges. A closed canopy can hide an open forest floor. The photograph shows what was visible from above in 2022."
   ],
   [
    "Why deer might pass through",
    "A deer can avoid crossing exposed ground by following cover between a rest area and a food patch. It can also bypass the strip where an uphill route provides similar screening. If there is fresh browsing at one end and convincing bedding sign at the other, a connection between the two becomes a reasonable field hypothesis. The signs can also belong to different animals or different dates. GPS-based studies describe patterns of space use at the scale measured by the collars. Penn State’s Deer-Forest Study pairs deer locations with observations of the forest to investigate use and impacts. An aerial image cannot assign a deer, age class, direction of travel or daily schedule to a particular trail."
   ],
   [
    "Seasonal use and mature bucks",
    "A strip that screens deer with foliage in September may be thin by late fall. Check whether stems, evergreens or terrain still block sightlines after leaf drop. Use the same logic when an opening greens up, crops are harvested or a fresh acorn drop shifts feeding into the woods. A rut excursion can take an adult buck through unfamiliar cover, while another buck stays near familiar ground. Adult-male telemetry shows substantial individual variation. A heavy track or rub may justify a closer look, but neither tells you that a mature buck repeatedly uses the strip in daylight."
   ],
   [
    "Wind, thermals and displaced movement",
    "Start with the forecast, then examine where the opening meets the slope. On calm mornings, sun reaching one side of the valley can change local air movement before shaded terrain warms. Cooling can produce downslope drift, while stronger prevailing winds may dominate either situation. Verify with an indicator at the entry and setup. Human traffic can also change the usefulness of a neck. A maintained trail beside it may see repeated disturbance, even where the trailhead is far away. Look for a quieter parallel route and signs showing whether animals actually take it."
   ],
   [
    "Plan a setup and a ground check",
    "Treat the Stony Valley example as a comparison exercise. Start where you can legally see the cover from its edge. Compare the wooded margin with the next uphill band and a route around the opening. Look across each at deer height. Check fresh tracks after rain or snow and record substrate and time since the last precipitation. If a trail continues toward plausible food and cover, a position off the corridor reached from the flank may avoid walking the route itself. Walk your exit while you can see the footing, wet ground and boundary markers. Abandon the setup if the only legal line crosses suspected bedding or pushes scent through the neck. Recheck under different cover and wind conditions before calling it a dependable route."
   ]
  ],
  [
   [
    "topo",
    "Stony Valley · Read the slope to the valley floor. Compare the grade above the wooded strip with the lower ground before identifying a route."
   ],
   [
    "hybrid",
    "Stony Valley · The same extent and 40-foot contours over 2022 aerial photography. Follow canopy between grass and wetland, then trace the continuous forest above it.",
    true
   ],
   [
    "annotated",
    "Stony Valley · The gold tint isolates a narrow woody margin. Check whether shrub cover continues between the two openings and whether the uphill forest offers just as much screening.",
    true
   ],
   [
    "variation",
    "Stony Valley · At the broader scale, an uphill forest route runs alongside a narrow lowland margin. The valley-level strip is only one of several alternatives.",
    true
   ]
  ]
 ],
 [
  "Ridge Lines",
  "ridge-lines",
  "crest divide ridgeline upper sidehill mountain Triester Mountain Seven Mountains",
  [
   [
    "Read the divide as a connected landform",
    "A ridge is elongated high ground with terrain falling away on at least two sides. The crest is the high line traced along it. It can rise onto a knob, dip through a saddle and rise again without ceasing to be the divide. A shoulder runs lower along the ridge where the slope changes. In Pennsylvania’s Ridge and Valley province, folded rocks of differing resistance weather at different rates. This often leaves long ridges parallel to valleys. Tributaries erode into the sides and create points, interruptions and locally steep flanks."
   ],
   [
    "Broad crests, sharp crests and offset shoulders",
    "On a sharp ridge a small move sideways can put you on steep ground. On a broad top there may be several workable travel lines and no single obvious crest on foot. Some ridges have benches or irregular shoulders. A bench is a sidehill shelf and can sit below either kind of crest. On branching terrain, the parent ridge continues along the main divide while a spur descends from a junction into a hollow. These distinctions matter because a simple line drawn down the center cannot tell you where the easier footing or better concealment is."
   ],
   [
    "Draw three cross-sections",
    "At Triester Mountain, follow the high labels from southwest to northeast. Picture one short cross-section perpendicular to the crest at the west end, another in the middle and a third near the eastern rise. On each, elevation should increase toward the crest and fall away on both sides. Check several cross-sections so a local knob does not fool you into following the wrong branch. Compare areas of close contours with wider spacing. Use an elevation profile to check suspected breaks, keeping in mind that short shelves and abrupt rock features can be smaller than the underlying terrain model resolves."
   ],
   [
    "Separate vegetation from shape in the hybrid view",
    "The matching aerial view shows canopy texture changes across the same mountain. A dark band can reflect shadow rather than dense cover, and a bright line can be a cleared road well below the crest. Use the contours as the geometry and the visible vegetation as an independent clue. Compare where canopy openings are continuous along a shoulder with where they run directly down a slope. A line that crosses successive contours may be a road or skid trail instead of a comfortable route parallel to the ridge. Verify whether any mapped or visible route is legal and open."
   ],
   [
    "Deer use, age and season",
    "Travel along a shoulder can link bedding and feeding areas without repeated descents and climbs. An open crest may make movement conspicuous, while a brushy flank offers concealment at the cost of steeper footing. Neither route wins everywhere. Look for mast on productive slopes in fall and compare fresh browse and shelter later in the season. Rut travel may cross the ridge where it connects areas used by does. GPS studies of adult males show individuals differ in movement, and some make breeding-season excursions. A mature buck that uses one shoulder occasionally may spend most of its time elsewhere."
   ],
   [
    "Wind across both flanks",
    "A crosswind that feels consistent on the crest may become variable immediately below it on the sheltered side. Heating can differ on sunny and shaded flanks. Under lighter winds, warming may drive uphill flow and cooling may drive downhill flow, with weak or reversing movement during transitions. Timber and breaks in the ridge add variation. Use slope aspect to identify which side receives sun at the time of the planned entry. Check wind at the low approach, shoulder and stand rather than extrapolating from a single reading on the skyline."
   ],
   [
    "Pressure, access and an offset setup",
    "Ridge-top roads and hiking routes can make distant sites easy for people to reach. Conversely, a near-road shoulder may get little foot traffic if the access is uninviting. Research tracking hunters in the Georgia Appalachians found differences between where they traveled and where they selected stands. Use that distinction to check routes and stopping points in Pennsylvania, where rules and local effort differ. If fresh tracks favor the shoulder, consider an offset setup you can enter without crossing the route. Compare its approach and exit with those of a crest position. Verify ownership, access, footing and safe shooting directions first."
   ],
   [
    "Field exercise at Triester Mountain",
    "Read the overview, then compare the cross-slope close-up with the aerial view. Identify the highest continuous line before examining which flank steepens. When scouting a comparable ridge, walk a short cross-section from a legal approach and compare trails, feeding sign and concealment on both sides. Where one trail crosses your line, follow only far enough to see whether it parallels the shoulder or drops into a hollow. Look for evidence from more than one day. The skyline, a worn foot trail and a deer travel line can occupy three different elevations on the same ridge."
   ],
   [
    "Set a test that could prove you wrong",
    "Before returning, write down which shoulder you expect to see used and why. Then inspect the opposite shoulder over a similar length and on similar ground. If tracks are easier to see on one side, record that difference instead of treating it as evidence that fewer deer crossed the other."
   ]
  ],
  [
   [
    "topo",
    "Triester Mountain · Trace the long high axis. Read the elevations across three sections and confirm that both flanks descend."
   ],
   [
    "hybrid",
    "Triester Mountain · Same extent and 40-foot contours. Trace the crest with contour values, then compare the canopy bands that cross or parallel it.",
    true
   ],
   [
    "annotated",
    "Triester Mountain · The orange tint highlights the high axis. Compare contour spacing on the northwest and southeast flanks without treating either as a mapped deer trail."
   ],
   [
    "variation",
    "Seven Mountains · Two distinct divides bracket the low terrain in the middle. A change in contour direction around a gap does not join the two crests."
   ]
  ]
 ],
 [
  "Edges",
  "edges",
  "vegetation transition habitat edge clearcut timber opening browse Tremont Weiser",
  [
   [
    "An edge is a transition with width",
    "An edge is the band between contrasting cover or habitat. It can be abrupt, as where canopy ends at an opening, or gradual, as where shrubs thicken between mature trees and knee-high growth. It can run inside the same forest between a stem-dense patch and an open understory. Pennsylvania mountain edges form through timber harvest, agriculture, wetness, roads, wind damage and succession. Their structure changes as plants regrow. A harvest date, tree crown or map color cannot tell you how dense the transition is today."
   ],
   [
    "Locate the contour relationship",
    "Draw a line where you see the change in vegetation, then compare it with the contour bends. An edge running along a bench may offer travel at a relatively constant elevation. An edge running uphill across tightly spaced contours requires a climb. A shallow draw can break an otherwise continuous edge. The Tremont illustration shows open vegetation against canopy near a slope break. Start by identifying the open patch and the tree line. Then trace where a route could bypass the corner by staying in timber. The corner only concentrates movement if the alternatives are less attractive under the same conditions."
   ],
   [
    "Compare abrupt and soft boundaries",
    "Look for smooth grass or low cover next to contrasting crown texture. A gradual transition may show irregular isolated crowns or a belt of mixed textures before the canopy closes. A hard edge can be a mowed margin, a road, a powerline or a fresh harvest. These settings look alike at small scales and have different access, browse and screening. On a hybrid view inspect contours on both sides, then use the topo view to check anything the photo obscures. Treat the date on the photo as evidence of past land cover and verify the current boundaries on the ground."
   ],
   [
    "Food, cover and seasonal movement",
    "An edge can shorten the transition from concealed resting cover to food, or offer neither. Young growth can provide browse. An opening may also be mowed, shaded out or poor in palatable plants. In Virginia, telemetry and field observations found changes in use tied to acorn availability. The study concerned a different population and does not tell you where a Pennsylvania buck will feed. Use the implication you can test. Check for fresh mast and feeding sign inside the woods as well as around the opening, and revisit when the crop or leaf cover changes."
   ],
   [
    "Mature bucks and the inside edge",
    "A mature buck could stage under cover short of an opening or pass it without entering. Dense stems, terrain screening and available food help explain why either is plausible. Buck age effects in telemetry studies differ from a universal pattern. Keep observations separate by time, wind and direction. A rub on the inside edge may support recent buck use but rarely resolves the travel direction or hour. During breeding, movement may follow areas where does spend time rather than a food edge that was productive earlier in fall. Recheck which side has current sign."
   ],
   [
    "Wind and human traffic",
    "An open patch and wooded slope can heat and cool differently. On light-wind days the boundary can mark a change in how scent drifts. Prevailing wind, terrain and canopy height can all matter. Test the actual wind on the forest side and at the proposed stand. Check obvious vehicle pull-offs, trail junctions and mowed corridors for human use. An edge that appears secluded on a photo may be visited from the opposite side. Conversely, roadside vegetation can screen a pocket even when a nearby trail is busy. Compare real disturbance and cover on both approaches."
   ],
   [
    "Choose a setup by the observed crossing",
    "A hardwood and clearcut transition near a narrow bench is a useful candidate if the openings and harvest records confirm that history. Check the route around the opening, the route just inside timber and any routes up or down the draw. If repeated fresh evidence clusters on a screened crossing, an offset stand on the legal side can let you observe it without walking across it. Plan the exit as carefully as the entry. Avoid a line through feeding deer on the opening at last light or through bedding when coming down the slope. Check that you have a safe direction and adequate visibility on the ground."
   ],
   [
    "Ground-truth the Tremont example",
    "Compare the two opening margins shown in the photographs. Measure how far into the trees you can see at body height and identify what has actually been browsed. Record snow or mud conditions because tracks may be easier to detect on exposed ground than under leaf litter. Check a second edge on similar terrain as a control. If the sign is inconsistent or the transitions have regrown, redraw the edge to match today's cover. Mark the lines of vegetation and deer sign separately. A sharp visible boundary is an invitation to inspect it, and physical sign is what earns it a place in a hunting plan."
   ],
   [
    "Compare the two scales",
    "From farther out, the Weiser image shows a linear opening crossing broader forest. At close range, a narrow strip can still be a hard edge where it is maintained. Map it separately from ragged regeneration if walking sign favors the latter."
   ]
  ],
  [
   [
    "topo",
    "Tremont area · Compare wide and narrow contour spacing before adding habitat context. A bare-earth map cannot identify the open patch."
   ],
   [
    "hybrid",
    "Tremont area · Same extent and 40-foot contours. The opened ground and continuous canopy have visibly different texture. Check where the boundary intersects the slope.",
    true
   ],
   [
    "annotated",
    "Tremont area · The gold tint marks part of the irregular canopy edge. Compare the open patch with the closed canopy and look for a screened inside route during a field visit.",
    true
   ],
   [
    "variation",
    "Weiser area · A linear cleared strip and a broader, irregular canopy transition are both visible. Different structure and maintenance can make them function differently, even at the same elevation.",
    true
   ]
  ]
 ],
 [
  "Saddles",
  "saddles",
  "col notch hourglass ridge gap ram hill strausbaugh hill Michaux East Big Flat Ridge",
  [
   [
    "A saddle is a low spot on high ground",
    "A saddle is a low connection between two higher parts of a ridge, with falling ground on opposite sides of the connecting axis. Walk the crest and you descend, then climb. Cross the ridge at that low spot and you climb toward it, then descend. A broad one can feel almost flat on foot. Opposing drainages eroding into the divide can narrow it. Differences in layers and erosion rates make many Appalachian examples asymmetric. A road may cut through an existing saddle or create a notch in a slope. Start with the natural shape outside the graded strip."
   ],
   [
    "Find four directions and test them",
    "Identify the two higher shoulders and follow their contour labels toward the connection. Then check the two directions across the ridge. In both, values should drop away. Tight contour curves may look like an hourglass, but an asymmetric col can have gently sloping ground on one side and tightly spaced contours on the other. The useful test is the four directions and their connection, even if the contours are irregular. A creek valley with rising sides does not pass that test along the supposed ridge axis. Zoom out far enough to see where both drainages go."
   ],
   [
    "Broad, narrow and compound examples",
    "Compare the lower connection at East Big Flat Ridge with its two shoulders. The plan view gives an impression of the width, while the close-up helps you read the opposing slopes. A steep notch may give fewer convenient crossing options. A broad col can contain several crossings spread over hundreds of feet. Parallel ridges can create a series of low spots and leave a route simpler than crossing the first col you see. Use an elevation profile along the crest and one across it to check the distinction, and verify narrow relief with the actual ground and a more detailed contour interval when available."
   ],
   [
    "Compare the hybrid image at the same scale",
    "Keep north and the extent fixed as you switch. Draw the pattern first on topo, then check where forest, clearing and linear corridors intersect it. In the Michaux example, the light linear clearings are separate from the slope relationships that establish the saddle. Also look beyond the throat into the adjacent slopes. A continuous strip of brush across the shoulder may provide a more concealed crossing. A slope that appears smooth under the canopy may hold rock, stormfall or eroded banks. Do not let the aerial image substitute for a footing and cover check."
   ],
   [
    "When a lower crossing may matter to deer",
    "A saddle can reduce climbing between valleys or between shoulders carrying food and cover. Compare the full route rather than the crossing alone. An easy col at the head of a steep draw may be bypassed by a gentler route around the top. If you confirm oak on both sides, check whether fresh acorns occur on one shoulder, both, or neither. A fall mast shift can change the direction that matters. During the breeding period an adult male may make an excursion that crosses a divide, but that does not establish repeated use of the easiest mapped pass. Check tracks on shoulders and sidehill alternatives too."
   ],
   [
    "Test wind on the two approaches",
    "Forecast wind gives the larger pattern. Air can accelerate or turn near the low gap, and the two drainages may warm or cool at different times. Verify direction at the stand and at the last place you can still change plans. An upwind access on a regional forecast could put scent into the draw you need to leave undisturbed as the slope cools. Stay away from assumptions that wind always follows the saddle axis. Record the hour, cloud cover and whether your field indicator agrees with the forecast."
   ],
   [
    "Human access and selecting a stand",
    "Obvious passes are attractive to hikers and hunters as well as deer. A parking area and direct trail can make a distant pass busy. Compare tracks, boot sign and routes in the adjacent draws before assuming deer avoid or favor the main crossing. If repeated deer sign concentrates on a shoulder rather than the throat, an offset position may give you a quieter approach and preserve crossing cover. Evaluate entry and exit against legal boundaries, safe shooting directions and actual visibility. If the route crosses the same trail you plan to observe, consider another wind, entry or site."
   ],
   [
    "Verify the four directions and alternatives on foot",
    "At a legal location, walk a small cross around the suspected low divide. Check that the crest rises away both ways and that both flanks descend. Inspect a contour-width band rather than one pin. Find two alternate crossings and compare recent tracks, cover and climbing effort under equivalent conditions. A saddle with little fresh sign is still a saddle. A saddle with tracks only during certain conditions may matter then. If a cluster is on the edge of the pass, move your interpretation to that part of the landform instead of forcing the animals to fit the map."
   ],
   [
    "Compare the contour interval before judging steepness",
    "The closer map uses 20-foot contours, so it shows more lines than the overview for the same elevation change. A denser-looking field of lines on the detailed plate does not by itself mean the ground is steeper. Compare vertical gain against the distance scale."
   ]
  ],
  [
   [
    "topo",
    "East Big Flat Ridge · Read along and across the divide. The low point along the crest remains above the two flanking drainages."
   ],
   [
    "hybrid",
    "East Big Flat Ridge · Same extent and 40-foot contours. Linear clearings are visible but do not define the low divide. Check where both shoulders connect under forest.",
    true
   ],
   [
    "annotated",
    "East Big Flat Ridge · Orange highlights the connecting strip through the col. The other two callouts mark lower ground on the opposite flanks."
   ],
   [
    "variation",
    "East Big Flat Ridge · Twenty-foot contours on a tighter view show asymmetry along the blue cross-slope line. Compare the broad crest band with the two descending slopes instead of looking for a perfect hourglass."
   ]
  ]
 ],
 [
  "Points and Spurs",
  "points-and-spurs",
  "nose spur ridge point lobe valley outlook secondary primary downhill hollows bench Kettle Creek",
  [
   [
    "Name the spine, junction and nose",
    "A spur is a descending ridge branch. Its point is the projecting end, where the higher strip tapers or drops into the lower terrain. Begin on the parent divide, trace the branch from its junction, then follow it down to the nose. A primary point in this guide projects directly from that parent ridge. A secondary point projects from one of the major branches. The names are relative to the scale and divide chosen. A small point can look like a parent ridge on a close zoom. Trace the uphill connection fully before naming it."
   ],
   [
    "Points come in several shapes",
    "A long gradual point has widely spaced contours along much of its axis and may link several elevations. A short steep point has several tightly stacked curves before reaching its nose. A point projecting into a hollow may separate two draws that join below the tip. A branch may also carry a secondary rib on one flank. Flowing water and differential erosion deepen the hollows on either side and leave fingers of higher ground between them. Resistant beds, differences in erosion or old grading can create local breaks in steepness. Those breaks matter for footing and cover, and they need separate verification."
   ],
   [
    "Learn which way the bends point",
    "Find three labeled contours and read them from high to low on the spur axis. Around the nose each line wraps in a U or V whose closed end points toward lower elevation. In the hollow next door, the bends point uphill, usually toward the head of the drainage. Check the value on each contour and the adjacent floor before applying the rule. Both shapes can appear close together and have equally sharp bends. If the contours close completely around rising ground, check whether that is a knob on the spur or an isolated hill. A road bend can imitate the outline without matching the elevation pattern."
   ],
   [
    "Read the overview, then the close-up",
    "Start with the forested Kettle Creek overview and follow the annotated divide through its junctions. Trace the long branch and short rib from their uphill connections to their tips. Compare each side slope against the adjacent draw. The Kettle Creek example is from the Appalachian Plateau. Its branching contour pattern is especially clear and the same interpretation applies in Ridge and Valley hollows. In the close-up, look for the tightly spaced part of the nose and the wider band where the slope eases. A local widening can mark a gradual shoulder or a shelf. A bench requires evidence of a sidehill shelf with steeper terrain above and below. Check a cross-slope elevation profile and compare across the wider band before calling it a bench."
   ],
   [
    "Use imagery to check what topography cannot tell you",
    "Switch between the paired topo and hybrid maps without changing scale or orientation. Follow canopy openings and visible changes in texture across the spur, hollow and junction. An evergreen-looking patch, shadow or open crown pattern cannot resolve tree species or screening at ground level. Compare current imagery where available and verify in person. A point overlooking a vegetation edge may be a useful place to compare travel around the tip with travel along the flank. It can also be too steep, too exposed, or regularly used by people."
   ],
   [
    "Bedding and the leeward hypothesis",
    "A leeward point with thick stems and several unobstructed exits can offer concealment and access to different slopes. Shelter, ground cover and local wind may matter more than the point shape. A mature buck may choose a point in some conditions and use another part of its range as cover, pressure and food change. Adult-male tracking studies find considerable individual variation, and Pennsylvania collar research cannot establish a rule about where bucks bed on points. Fresh beds in a screened location support a bedding interpretation. A single depression or a GPS cluster cannot determine the animal, its age or how it approached."
   ],
   [
    "Compare the side, tip and junction",
    "Going around a gradual tip can connect two flanks at nearly the same elevation. On a steep tip, a side trail may cut across farther uphill to avoid footing or exposed rock. At the junction, a low saddle or shoulder can link the point to another ridge and let animals change slope without dropping to the hollow. In fall test where fresh acorns, browse or adjacent fields actually draw feeding. During breeding, check connections to doe-use areas. After leaf drop, see whether the same spur still screens travel. Trace alternative routes into thick cover. They can be escape options, but a deer disturbed by people can leave by another route entirely."
   ],
   [
    "Check air on both faces and plan legal access",
    "The windward and sheltered slopes of a point can differ within a short walk. A hollow on the sunny side can warm before its shaded neighbor. Late-day cooling may draw scent down one flank while regional flow continues across the crest. Check at the bottom, junction, intended position and along the exit. Repeated pressure at a tip or along a ridge trail could make a nearby screened route more plausible. Assess tracks and boots on the adjacent trail before drawing that conclusion. Choose an offset position only after checking the observed trail, property access, local wind, footing and safe shooting directions."
   ],
   [
    "Ground exercise for a Pennsylvania spur",
    "Locate the broad junction first and walk a legal cross-section. Identify the side where contour values climb toward the high finger and the side where they fall into the draw. Check for a parallel trail, then compare the tip with the shelf or shoulder farther uphill. Mark fresh tracks separately from older rubs and beds, and record footing and direction. If terrain suggests two escape lines, see if each actually connects to cover. Avoid repeated visits through likely bedding. You have confirmed the shape when you can trace the junction and both falling flanks. You have evidence of deer use only when the sign supports it under the conditions you observed."
   ],
   [
    "Use a close-up profile with the plan view",
    "A profile across the spur should rise on the flank you are approaching and fall into the hollow on the far side. A line along the point will generally drop toward the nose. If those two profiles look nearly identical, recheck whether the mapped branch is actually a draw or whether your cross-section missed the spine."
   ]
  ],
  [
   [
    "topo",
    "Kettle Creek uplands · Start at the shared high ground across the top. Look for long high fingers projecting downhill, divided by hollows whose contours bend the opposite way."
   ],
   [
    "hybrid",
    "Kettle Creek uplands · Same extent and 60-foot contours over 2022 aerial photography. Continuous forest makes it possible to compare the branches without a town or broad valley taking over the view.",
    true
   ],
   [
    "annotated",
    "Kettle Creek uplands · Gold shades the parent ridge. Orange highlights the projecting point bodies; blue shades the hollow between them. Compare the brown contour bends against both shapes."
   ],
   [
    "detail-topo",
    "Kettle Creek uplands · Close-up with 40-foot contours. Read the repeated downhill lobes of the central finger and compare them with upstream-facing bends in the hollow to its east."
   ],
   [
    "detail-hybrid",
    "Kettle Creek uplands · The exact close-up extent over aerial imagery. Canopy texture helps locate openings to inspect. Use the contour values to identify the branch and determine downhill direction.",
    true
   ],
   [
    "detail-annotated",
    "Kettle Creek uplands · Follow the shaded body from the junction to the tip. Gold isolates the smaller rib. Read the brown contours across the orange side slope into the blue draw."
   ]
  ]
 ]
];
 const concepts={
  'cover-funnels':[['concept','Find the strip that remains covered between open areas. Trace a second route before calling the strip a funnel.']],
  'ridge-lines':[['concept','Read across high ground. A ridge crest has lower ground on both sides.']],
  'edges':[['concept','Look for a change in cover texture. A soft edge can be a band of shrubs rather than a sharp line.']],
  'saddles':[['concept','Test four directions. Climb toward either high shoulder and drop toward either adjacent slope.']],
  'points-and-spurs':[
   ['concept','Follow the orange body downhill from its parent ridge. Higher values are above the point. The tip projects toward lower contours.'],
   ['branches','Trace the orange primary branches back to the parent ridge. The short rib branches from a primary point, and the unshaded gap separates the fingers.'],
   ['comparison','Both examples descend toward the bottom. Compare how the same contour levels bend downhill on the orange point and uphill in the blue draw.'],
  ],
 };
 root.keystoneTopoGuide=lessons.map(([title,keywords,sections,figures,sources])=>({
  title,keywords,sections,sources,
  figures:figures.map(index=>({caption:captions[index],svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 204" width="360" height="204" role="img" aria-label="${captions[index]}" style="display:block;width:auto;max-width:100%;height:auto;margin:auto;border-radius:5px"><rect width="360" height="204" fill="#f4efe0"/><g stroke="#80512d" stroke-width="2.3" stroke-linejoin="round" fill="none" font-family="system-ui,sans-serif" font-size="13">${panels[index].join('')}</g></svg>`})),
 })).concat(terrainLessons.map(([title,slug,keywords,sections,plates])=>({
  title,keywords,sections,sources:[usgs,layers,naip,deer,adultMovement,excursions,mast,pressure,wind,pa],
  concepts:concepts[slug].map(([view,caption])=>({
   src:'field-guide-photos/terrain-'+slug+'-'+view+'.svg',
   caption:'Concept diagram · '+caption,
   conceptual:true,
  })),
  figures:plates.map(([view,caption,aerial])=>({
   src:'field-guide-photos/terrain-'+slug+'-'+view+'.jpg',
   caption:caption+' '+(aerial?'USDA–FSA Aerial Photography Field Office, 2022 NAIP via PASDA, with USGS 3DEP contours.':'USGS 3DEP bare-earth elevation.'),
  })).concat(slug==='points-and-spurs'?[{src:'field-guide-photos/terrain-points-and-spurs-profiles.jpg',caption:'Kettle Creek uplands · USGS 3DEP cross-section and downhill profile. The first transect crosses the point crest and falls into the draw; the second follows the point toward its nose.'}]:[]),
 })));
})(globalThis);
