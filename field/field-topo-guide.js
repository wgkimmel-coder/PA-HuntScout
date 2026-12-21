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
   label(32,49,'1,080 ft'),label(32,188,'1,000 ft'),label(210,76,'Steeper'),label(210,148,'Gentler'),
   label(210,183,'20 ft interval')],
  [path('M20 136 C20 55 83 38 119 82 Q180 111 236 82 C273 39 338 55 340 136 C336 181 264 184 231 146 Q180 124 130 146 C95 184 25 181 20 136Z'),
   ellipse(80,114,40,32),ellipse(80,114,19,16),ellipse(280,114,40,32),ellipse(280,114,19,16),
   label(37,39,'Higher ridge'),label(218,39,'Higher ridge'),label(150,118,'Saddle'),label(36,197,'Two high areas and a lower connection')],
  [path('M24 74 L126 74 L180 32 L234 74 L336 74 M24 111 L126 111 L180 69 L234 111 L336 111 M24 148 L126 148 L180 106 L234 148 L336 148'),
   path('M180 39 V187 M175 178L180 187L185 178'),label(27,64,'Higher'),label(27,171,'Lower'),label(202,189,'Water flows downhill')],
  [path('M20 70H159 M20 81H159 M20 133H159 M20 145H159 M20 156H159'),
   path('M190 160 L222 121 L290 111 L340 54'),path('M179 30V170'),
   label(23,55,'Contours'),label(195,43,'Side profile'),label(44,114,'Bench'),label(237,104,'Shelf')],
  [ellipse(85,98,68,55),ellipse(85,98,49,38),ellipse(85,98,25,20),
   ellipse(274,98,68,55),ellipse(274,98,49,38),ellipse(274,98,25,20),
   path('M246 97H259 M289 97H301 M274 74V85 M274 110V122'),
   label(42,179,'Hill rises in'),label(210,179,'Depression drops in')],
  [path('M36 158 L100 127 L155 140 L229 79 L307 68'),path('M36 179H329 M36 179V35'),
   label(40,153,'Start'),label(253,58,'End'),label(132,163,'Dip'),label(225,101,'Steep pitch'),
   label(124,197,'Distance along route')],
  [path('M22 70H336 M22 84H336 M22 98H336 M22 147H336 M22 162H336'),
   path('M94 176 L94 53 M217 176 L217 123 L279 123 L279 53'),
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
  'Equal contour interval, different slope. North is up in plan sketches.',
  'Plan view of a saddle. The inner closed contours are higher.',
  'Plan view of a draw. The Vs point uphill.',
  'The wider space between contours and the gentler profile describe the same shelf.',
  'Plain closed contours rise inward here. Inward tick marks indicate a depression.',
  'Illustrative route profile with a descent followed by another climb.',
  'Route B adds travel along the middle shelf before climbing again.',
 ];
 root.keystoneTopoGuide=lessons.map(([title,keywords,sections,figures,sources])=>({
  title,keywords,sections,sources,
  figures:figures.map(index=>({caption:captions[index],svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 204" width="360" height="204" role="img" aria-label="${captions[index]}" style="display:block;width:auto;max-width:100%;height:auto;margin:auto;border-radius:5px"><rect width="360" height="204" fill="#f4efe0"/><g stroke="#80512d" stroke-width="2.3" stroke-linejoin="round" fill="none" font-family="system-ui,sans-serif" font-size="13">${panels[index].join('')}</g></svg>`})),
 }));
})(globalThis);
