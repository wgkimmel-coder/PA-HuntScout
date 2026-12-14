# Project Whitetail terrain validation

## Scout bench and funnel development samples

Five windows were interpreted from the archived official USGS Topo exports before examining the detector output. The supplemental JSON inherits the source URL, map extent, pixel scale, and PNG hashes from the existing site records. It identifies Jacks Narrows and the Pine Creek gorge throat as valley constrictions, two provisional contour shelves above Jacks Narrows and near Smallaugh Hill, and one developed-slope control at Blue Knob. These are single-reviewer interpretations at previously used map sites. The shelf labels require corroboration, and the constrictions do not establish that a crossing is usable. The frozen corpus and unopened reserves are unchanged.

The bench experiment kept the same 40 m profiles, 7 m shoulder contrast, 20 m continuity in each direction, and shortlist. When the strongest profile failed continuity, it tried other profiles that independently cleared the same relief floor. Both versions found zero of four same-class candidates and displayed zero of four within tolerance. No unsupported shortlist picks or duplicates appeared inside the five windows. One drainage outside the Pine Creek tolerance remained unscored. Candidate precision and localization error are undefined because there were no matched outputs. The Blue Knob control is a single sample and gives no estimate of general false-positive rates.

The two provisional shelves reached only 1.67 m and 2.01 m of eligible shoulder strength within 55 m. No cells there failed the 35% prefilter. The experiment never reached its continuity fallback inside either tolerance. At the Smallaugh Hill annotation, the north–south profile descended from 601.1 m to 588.0 m across 160 m with no clear central shelf. The corresponding Jacks Narrows profile descended from 485.9 m to 476.3 m, with a gentler northern approach and stronger fall to the south. The profiles leave scale, geometry and the shelf labels themselves in question. They give no basis for lowering the contrast threshold. Neither version classifies funnels. Independent verification of the shelf geometry and a separately validated constriction detector remain open, as do saddle and ridge misses.

Reproduce the baseline with `KEYSTONE_TERRAIN_SPLIT=bench-funnel KEYSTONE_TERRAIN_TRACE=/tmp/bench-funnel.json node --use-env-proxy tests/terrain-benchmark.cjs`. Compare an experimental HTML file by setting `KEYSTONE_TERRAIN_CANDIDATE` and passing the baseline HTML as the positional argument. All five aligned USGS rasters were 66,695 bytes each. The first fetch run stopped on a USGS export failure and the unchanged retry completed.

## Relative relief shortlist promotion

Reproduced the existing balanced-ranker experiment and froze its scoring and spacing rules before evaluating the three V17 reserve sites. Both versions used the same approved 10 m 3DEP samples, window centers, class definitions and localization tolerances. The runtime change reproduced these reserve results. It retains the existing road strength penalty when mapped road screening is used. The terrain benchmark compares unpenalized ranking.

| Split | Windows | Raw matches | Displayed matches, previous → updated | Unsupported picks, previous → updated |
| --- | ---: | ---: | ---: | ---: |
| Known validation | 16 | 7/12 | 3/12 → 4/12 | 0 → 0 |
| V17 reserve | 13 | 6/8 | 3/8 → 4/8 | 1 → 0 |

Neither comparison added duplicates. The known validation recovered Ellicott Run upper incision at 31.6 m. The previously unopened Trough Creek site recovered Laurel Run and Great Trough Creek junction at 53.9 m. The unsupported marker at Cucumber Run above the falls in Ohiopyle dropped out without a new match there. McConnells Mill scored the same. Combined reserve window-scoped F1 increased from 0.50 to 0.67. These three sites are now evaluated and should not be reused for blind tuning. Other reserves stayed unopened.

The improvement concerns shortlist selection for mapped terrain. No improved raw saddle, ridge, bench or funnel detection, biological deer-use accuracy, or crossing safety follows from these results.

## Scout-only corridor grade correction

The released bench improvement rejects a synthetic shelf with a 4 m rise in one 10 m interval where the previous detector counted the shelf continuously. On identical 3DEP grids at 16 scored validation windows, both versions displayed 3/12 positives and detected 7/12 raw, with zero scored unsupported picks or duplicates. No scored bench positives were available.

The Scout-only correction enforces the existing 55% diagonal grade limit using the maximum absolute endpoint derivative of bilinear elevation along the edge. A 10 m grid fixture with equal diagonal endpoints and higher flanking cells changed from one false feasible link to zero. The low-grade control remains linked. This measures consistency with the existing slope constraint. It does not establish real-world passability or animal use.

| Frozen corridor reference | Baseline | Corrected |
| --- | --- | --- |
| Tuscarora primary and alternative | 1,157 m each. 90/91 and 91/91 vertices inside 55 m. | Identical metrics. |
| Ellicott primary | 1,304 m. 109/109 vertices inside 55 m. Median offset 11.4 m. | 1,310 m. 110/110 inside. Median offset 12.2 m. |
| Ellicott alternative | 1,329 m. 61/109 vertices inside 55 m. Median offset 29.0 m. | 1,329 m. 60/109 inside. Median offset 31.1 m. |

Each pair used the same decoded samples and reference coordinates. The Ellicott export succeeded on a targeted retry. No reserve labels were opened. The correction removes a reproducible geometric failure. The two reference comparisons do not show an improvement in reference-line agreement. [Corridor references](tests/terrain-corridor-references.json)

## Habitat and Scout stabilization · December 14, 2026

Compared the released detector with a lab-only saddle orientation check on identical 10 m 3DEP exports for all 44 scored windows outside the reserve set. The variant retains any existing saddle and otherwise tries every high/low profile pair that meets the same 3 m relief and crossing-angle gates, selecting the pair with the strongest weaker axis. Search extents, grid registration, frozen tolerances and shortlist were held fixed. The already reviewed test partition was included as a retrospective comparison. Reserve windows stayed unopened.

| Metric | Release | Alternate saddle pairing |
| --- | ---: | ---: |
| Same-class raw matches | 14 / 33 | 14 / 33 |
| Displayed positive matches | 7 / 33 | 7 / 33 |
| Displayed saddle matches | 0 / 2 | 0 / 2 |
| Displayed ridge matches | 3 / 14 | 3 / 14 |
| Scored unsupported picks / duplicates | 0 / 0 | 0 / 0 |
| Mean matched offset | 34.1 m | 34.1 m |
| Median detector and shortlist | 36.5 ms | 37.1 ms |

Candidate counts were identical for every window. The released detector's validation split matched 3 of 12 displayed and 7 of 12 raw, including 1 of 4 ridge references, 2 of 7 channel references displayed, and no match for its scored saddle. There were no independently scored bench positives in the evaluated corpus. The alternate saddle pair was withheld. Overall precision remains limited to annotated windows, with 47 displayed picks outside scoring windows. These are terrain metrics.

The five mapped road-margin controls and 12 natural reference anchors repeated the established road-distance comparison. The 25 m and 50 m screens each excluded 3 of 5 road controls and 0 of 12 natural positives. The 100 m screen excluded the same three road controls and 2 of 12 natural positives. Two controls lacked a returned nearby centerline. At least one road provider was unavailable in 11 of the 17 query windows, so distances apply to returned geometry. Road-margin controls do not establish grading. Retain the existing options and default. The preview now identifies an empty shortlist caused by mapped-road exclusions and reports the exclusion count. [Frozen annotations](tests/terrain-lab-expansion.json) · [Benchmark](tests/terrain-benchmark.cjs) · [Road audit](tests/road-buffer-lab.cjs)

## V17 · 100 frozen reference windows

Added 13 independently interpreted windows from official USGS Topo exports. Ohiopyle has five, Trough Creek has four and McConnells Mill has four. The eight positives cover closed crests, a connected spur and mapped channels. The five controls cover open water, planar flanks, a developed valley floor and a mapped road junction. The junction is an artificial surface control with unverified grading. None of the channel windows establishes crossing safety.

The new windows were digitized before detector evaluation by one reviewer using the displayed contours and mapped features. The JSON records the source URLs, exact PNG SHA-256 hashes, pixel anchors, derived WGS84 centers, estimated dimensions where defensible, rationale and confidence. New positives use 55 m tolerance and controls use 40 m, matching the previous expansion. Native elevation resolution and field agreement remain unverified. The three footprints are at least 115.7 km, 22.4 km and 154.3 km from the nearest prior footprints in the Web Mercator source projection. The integrity check confirmed the three downloaded image hashes, 13 unique in-image anchors, and exact semantic preservation of previous annotations, which remain in their original partitions.

The combined corpus now totals 100. The new windows are reserves. No detector was run against them, and no detection accuracy or generalization gain follows from this expansion. Existing reserves also remain unopened by detector runs. [Frozen annotations](tests/terrain-lab-expansion.json)

## V14 · Frozen reserve expansion and channel placement

Two new 1,100-pixel USGS Topo exports at Ricketts Glen and Kettle Creek add 10 single-reviewer reference windows, bringing the corpus from 77 to 87. The six positives comprise mapped incised channels, a confluence, upland crests and a connected spur. The four controls include open water, planar flanks and an explicitly mapped engineered dam. The dam supplies a clear artificial feature control. It does not validate road cuts or switchbacks. Export URLs, SHA-256 digests, pixel annotations and frozen tolerances are recorded. The new sites are at least 67.7 km and 10.3 km from the nearest nonreserve footprints in map-projected coordinates. They remain held out from detector runs. These are interpreted topo references, with no field check or second reviewer. [Frozen annotations](tests/terrain-lab-expansion.json)

An orthogonal placement experiment projected each existing V12 corner-connected representative point to its supporting official flowline. The experiment changed neither component membership nor candidate count. All 20 prior snapshot checksums matched. On those existing windows, development and validation localization stayed at 4/5 and 6/7, with zero of eight planar controls. Mean nearest matched validation error changed from 18.65 m to 17.58 m. Development gained one extra in-window duplicate and validation duplicates stayed at two. The small error change is insufficient for promotion. The published detector and shortlist remain unchanged. [Per-window comparison](research/terrain-channel-placement-v14.csv)

## V13 · Centerline-reach grouping

Each previously supported valley cell was projected to the closest segment of the official USGS flowline. The lab grouped by along-line station on the same polyline. Runs split across more than two native grid steps and emitted the supported sample nearest the run midpoint. Flowline parts and branches remain independent. The experiment does not measure banks, ford suitability or safe passage. It uses the same 20 exact V12 recorded responses with the same frozen tolerances and no reserve evaluation.

| Reference group | Released displayed matches | Shared-corner components / localized references / extra in-window representatives | Centerline runs / localized references / extra in-window representatives |
| --- | ---: | ---: | ---: |
| Development channels (5) | 1 | 20 / 4 / 3 | 18 / 4 / 2 |
| Validation channels (7) | 2 | 18 / 6 / 2 | 15 / 5 / 0 |
| Planar controls (8) | 0 | 0 / 0 / 0 | 0 / 0 / 0 |

Centerline grouping removed three extra in-window candidates overall but lost one validation reference. Juniata at Jacks Narrows, Potter Run lower bend and Ellicott Run tributary junction did not have in-tolerance centerline-run representatives. The centerline method localized Pohopoco Creek wide bend, which the shared-corner method missed. The mean nearest matched validation error rose from 18.6 m to 27.4 m. This trade-off does not justify promotion. The benchmark corpus stays at 77 windows and the production and preview terrain algorithms keep their existing behavior. [Per-window results](research/terrain-channel-reaches-v13.csv) · [Experiment](tests/terrain-channel-reaches.cjs)

## V12 · Connected hydrography candidate experiment

The lab now groups four-neighbor 80 m geomorphon valley cells after the existing 20 m 3DHP support screen. Each component records cell count and map-aligned extent. Its representative is the supported cell nearest the centroid. The benchmark reports both nearest member and representative distance against the original frozen tolerance, so a long component cannot claim waypoint-level localization simply because one pixel intersects the reference. Bounding-box extent measures footprint span. Neither component size nor its representative establishes a traversable crossing, channel origin or animal use. Closely spaced channels may merge in coarse rasters and diagonal structures may fragment.

Three synthetic cases cover cell adjacency, raster row boundaries and choosing a supported cell when the centroid lies off the component. Initial live runs stopped on 3DHP connection timeouts. Bounded requests with one retry retrieved exact official 3DHP and 10 m USGS raster snapshots for all 12 channel and eight planar controls. The 20 raster payloads matched the V11 checksums. No channel anchors, tolerances or reserve references changed.

| Reference group | Released displayed matches | Supported cells | Shared-edge groups / representative matches | Shared-corner groups / representative matches |
| --- | ---: | ---: | ---: | ---: |
| Development channels | 1/5 | 251 | 42 / 4 of 5 | 20 / 4 of 5 |
| Validation channels | 2/7 | 570 | 23 / 6 of 7 | 18 / 6 of 7 |
| Planar controls | 0/8 | 0 | 0 / 0 of 8 | 0 / 0 of 8 |

All 12 channels had a supported cell within tolerance. Both grouping methods missed Juniata at Jacks Narrows and Pohopoco Creek wide bend when represented by a single cell per component. The closest in-tolerance representative averaged 23.1 m in both methods. Shared corners reduced extra representatives inside positive windows from 15 to five and the total components from 65 to 38. Potter Run specifically had 38 supported cells in three components, with two in-tolerance representatives at 22.4 m and 42.4 m. This establishes a candidate localization result in a mapped-channel subset and reveals residual duplication. It does not measure whole-landscape precision, final shortlist gain, crossing safety or deer use. Median 80 m WhiteboxTools and raster registration time was 69.5 ms per window in the lab. Downloads used 1,333,900 raster bytes and 64,131 vector bytes. Neither method was run on reserve windows or promoted into Scout. [Per-window measurements](research/terrain-channel-connectivity-v12.csv) · [Grouping implementation](tests/terrain-geomorphon-audit.cjs) · [Synthetic cases](tests/terrain-channel-groups.test.cjs)

## V11 · Topological prominence and upstream geomorphons

The laboratory independently implemented a descending superlevel merge tree. When two higher connected regions join, the lower peak’s elevation above the merge measures local prominence. The model tests component area and rejects peaks on the raster edge. This differs from a fixed-radius directional profile. A synthetic two-peak ridge produced the expected pass and lower summit. On the same USGS 10 m rasters, development stayed at 3/12 raw and 3/12 displayed positives. Validation stayed at 7/12 raw and 3/12 displayed. Both mapped saddles remained unmatched within tolerance. Median build and ranking time went from 34 to 39 ms in development and from 30 to 30 ms in validation. The retained variant is a bounded local analysis, with no assumption that tile-edge prominence equals mountain prominence. [Merge-tree implementation](tests/terrain-prominence.cjs)

The optional lab adapter ran upstream WhiteboxTools Geomorphons with 40 m and 80 m searches and 1.5° flatness on the exact elevation samples from the released detector’s padded windows. The adapter checked output raster cell centers against NAD83 / UTM 18N. Class equivalents were fixed as peak for closed crest, ridge or spur for ridge end, and valley for mapped channel. The taxonomy has no saddle class. These results measure raster class availability near each annotation. They cannot be counted as discrete shortlist precision, recall, or F1.

| Reference category | Development 40 / 80 m | Validation 40 / 80 m |
| --- | --- | --- |
| Closed crest | 2/4 · 2/4 | 2/4 · 3/4 |
| Ridge end | 1/2 · 1/2 | No references |
| Mapped channel | 4/5 · 5/5 | 7/7 · 7/7 |

The 80 m classes are evidence for a subsequent hybrid channel experiment when intersected with verified flowlines and a bank or valley measurement. The dataset currently establishes centerline agreement and nearby geomorphon support separately. It does not establish crossing safety, improved display, or independent validation of deer movement. No V11 alternative was run on held-out sites. End-to-end lab classification took about 71–77 ms median per reference per scale, including executable launch, export and grid registration checks. No extra provider download was needed for the classifier. A separate three-window Weiser run measured Linux process peak RSS of 80,244 KiB for the released method and 79,092 KiB for the prominence variant. These figures include Node, libraries, decoding and transfer. The small difference is not evidence of a browser memory improvement. This does not measure browser compute or peak browser memory.

GRASS GIS describes geomorphons as adaptive line-of-sight surface patterns, distributed as part of its GPL codebase. WhiteboxTools publishes a separate MIT implementation. SAGA’s documented terrain metrics and landform tools remain useful reference points for a multiscale comparison. External binaries and their dependencies are lab-only. No external source was imported into the mobile bundle. [GRASS manual](https://grass.osgeo.org/grass-stable/manuals/r.geomorphon.html) · [GRASS license](https://github.com/OSGeo/grass/blob/main/COPYING) · [WhiteboxTools implementation](https://github.com/jblindsay/whitebox-tools/blob/master/whitebox-tools-app/src/tools/terrain_analysis/geomorphons.rs) · [WhiteboxTools license](https://github.com/jblindsay/whitebox-tools/blob/master/LICENSE.txt) · [SAGA tool library](https://saga-gis.sourceforge.io/saga_tool_doc/9.11.0/ta_morphometry.html) · [Jasiewicz and Stepinski](https://doi.org/10.1016/j.geomorph.2012.11.005)

Reproduce the upstream class audit with a local WhiteboxTools executable and GDAL command line.

```sh
KEYSTONE_TERRAIN_CORPUS=extended KEYSTONE_TERRAIN_SPLIT=validation \
  KEYSTONE_TERRAIN_CONTEXT=80 KEYSTONE_GEOMORPHON_BIN=/absolute/path/to/whitebox_tools \
  KEYSTONE_TERRAIN_RESULTS=/tmp/geomorphons.json node --use-env-proxy tests/terrain-benchmark.cjs
```

### Shortlist verification

On the same 68-window corpus, the existing experimental balanced score and spacing rules left raw recall unchanged and held the five-marker limit. Development displayed 3/12 positives with either ranking. Validation displayed 4/12 with the balanced score versus 3/12 with the release. There were zero scored unsupported or duplicate picks in both. Out-of-window picks fell from 10 to 9 in development and from 21 to 20 in validation. This is a rerun on reference partitions already inspected by the team. It does not supply new held-out evidence. Keep the release ranking and test a frozen variant on fresh geographically separated sites. The original seven audited shortlist misses remain recorded under V10.

### Hybrid channel evidence and new reserve sites

The lab intersected 80 m valley geomorphon cells with live USGS 3DHP flowlines using a fixed 20 m map-alignment screen. A cell satisfied both sources within tolerance in all 5 development and 7 validation channel windows. None of the 8 controls contained a supported cell within tolerance. Across the 12 channel windows the audit still produced 821 supported cells inside the 180 m search radii. This evidence is too dense for a finished shortlist. The next meaningful test is to group continuous segments, measure bank and lateral approach terrain, and score independent drainage and crossing references. This run establishes overlap between two types of data with possible shared lineage. It does not establish a new detector’s precision, safe crossing conditions or deer use. [Hybrid audit](tests/terrain-geomorphon-audit.cjs) · [USGS flowline layer](https://hydro.nationalmap.gov/arcgis/rest/services/3DHP_all/MapServer/50)

Hammersley and Bald Eagle add nine single-reviewer reference windows, including a low-confidence saddle held for review. Neither was run through a detector. Their nearest nonreserve map extents are at least 33.5 km and 38.6 km away in the source projection. The combined archive and pilot now have 77 interpreted windows across 20 maps. Independent second review, confirmed graded-structure and safe-hunting-access validation, and the remaining reference count are outstanding. [Frozen annotations](tests/terrain-lab-expansion.json)

## V10 candidate-generation audit · December 12, 2026

The released detector was traced on the frozen extended corpus, using all scored windows in the existing development, validation and test splits. Preserve the reserve sites for a future independent check. The earlier test sites are now part of the root-cause review and must not be reused as a blind holdout. All ten official USGS Topo exports matched the hashes recorded with the annotations. The audit reviewed map crops around the missed references, raster cell alignment, local derivatives, the four scaled profiles, local candidate gates and the production shortlist. One reviewer made the original interpretations. This audit adds no second reviewer, field survey or modified annotation.

| Partition | Scored windows | Raw positive matches | Displayed positive matches | Median released compute |
| --- | ---: | ---: | ---: | ---: |
| Development | 13 | 2 / 10 | 2 / 10 | 30 ms |
| Validation | 16 | 7 / 12 | 3 / 12 | 33 ms |
| Previous test | 12 | 4 / 9 | 1 / 9 | 36 ms |

The released detector missed 25 of 31 positives on display. Eighteen misses had no same-class candidate within tolerance. Seven passed candidate generation and failed during type caps or spacing suppression. There were zero scored unsupported picks and zero scored duplicates. The 45 out-of-window picks were unscored. Window-scoped precision cannot be extrapolated to a landscape-wide false-positive rate. The nominal 10 m downloads were 66,695 bytes each for 41 raster windows, about 2.74 MB total excluding topo image exports. Each raw elevation response was 45 × 45 cells. The lab measured compute wall time and transfer bytes. Peak browser memory remains unmeasured.

Both saddle coordinates had enough surrounding grid cells for the 40 m detector and had grades within the 25% saddle limit. At the annotation center neither had a qualifying opposed-rise or opposed-drop profile. Topo review shows a low divide amid tilted contours at East Big Flat Ridge and a broader open divide between steep shoulders at Blue Knob. Neither has independently measured width or axis. Broad closed crowns can lack paired drops in 40 m, and mapped bends in broad channels can lack paired rising banks at this scale. Those channel references mark mapped water, which differs from the classifier’s definition of steep-sided concave terrain. Neither result establishes a bad coordinate, a native-resolution limit or a crossing opportunity. Blue Knob summit grading and the road margins at Jacks Narrows need separate artifact validation. The release raster traces do not identify a measured road cut those classifications.

### Missed windows

Center signals are from the released 40 m gate. Up and down are qualifying paired profile strengths. A zero can reflect magnitude, the inner shoulder test or monotonicity. The audit HTML includes each window’s profile points, rejection counts and displayed picks for that distinction.

| Partition | Independent reference | Failure stage | Center signal |
| --- | --- | --- | --- |
| Development | Good Spring Creek broad bend | No same-class candidate within 180 m | 9.0%, 0.0 m up, 0.0 m down |
| Development | Ram Hill enclosed crown | No same-class candidate within 180 m | 0.1%, 0.0 m up, 0.0 m down |
| Development | Strausbaugh Hill lower crown | No same-class candidate within 180 m | 2.4%, 0.0 m up, 0.0 m down |
| Development | East Big Flat Ridge col | No same-class candidate within 180 m | 10.2%, 0.0 m up, 0.0 m down |
| Development | Birch Run near trail junction | No same-class candidate within 180 m | 2.9%, 0.0 m up, 0.0 m down |
| Development | Birch Run western spur termination | Nearest same-class candidate 80.6 m | 23.0%, 0.0 m up, 0.0 m down |
| Development | Juniata at Jacks Narrows | No same-class candidate within 180 m | 0.0%, 0.0 m up, 0.0 m down |
| Development | East north-wall spur nose | Nearest same-class candidate 155.2 m | 37.6%; rejected before profiles |
| Validation | Potter Run lower bend | Spacing suppression | 8.5%, 0.0 m up, 0.0 m down |
| Validation | Pohopoco Creek wide bend | Nearest same-class candidate 107.7 m | 0.5%, 0.0 m up, 0.0 m down |
| Validation | Ellicott Run lower bend | Type cap | 53.0%; rejected before profiles |
| Validation | Ellicott Run upper incision | Spacing suppression | 28.7%, 19.1 m up, 0.0 m down |
| Validation | Ellicott Run tributary junction | Type cap | 15.6%, 2.7 m up, 0.0 m down |
| Validation | Western ridge 2100 ft crown | Nearest same-class candidate 67.1 m | 1.8%, 0.0 m up, 0.0 m down |
| Validation | Herman Point closed crest | Nearest same-class candidate 142.1 m | 9.6%, 0.0 m up, 0.0 m down |
| Validation | Blue Knob summit crown | No same-class candidate within 180 m | 8.3%, 0.0 m up, 0.0 m down |
| Validation | Herman Point to Blue Knob divide | No same-class candidate within 180 m | 11.2%, 0.0 m up, 0.0 m down |
| Test | West rim 1900 ft closed crest | No same-class candidate within 180 m | 10.6%, 0.0 m up, 0.0 m down |
| Test | East rim nested closed crest | No same-class candidate within 180 m | 2.9%, 0.0 m up, 2.7 m down |
| Test | Stowell Run northward bend | Spacing suppression | 27.6%, 18.0 m up, 0.0 m down |
| Test | West tributary closed 600 ft crest | Spacing suppression | 2.9%, 0.0 m up, 0.0 m down |
| Test | Northwest 540 ft crown | No same-class candidate within 180 m | 7.9%, 0.0 m up, 1.9 m down |
| Test | Upper Doubling Gap Creek | No same-class candidate within 180 m | 4.6%, 0.0 m up, 0.0 m down |
| Test | Lower Doubling Gap Creek | No same-class candidate within 180 m | 5.2%, 0.0 m up, 0.0 m down |
| Test | McCabe Run bend | Type cap | 5.1%, 4.0 m up, 0.0 m down |

### Connected-contour saddle experiment

The lab traces four-connected above- and below-center components inside 80 m. It requires opposing, alternating high and low lobes with a near-center connection and outer relief. The synthetic asymmetric saddle passed and a plane, bowl and weak-relief case produced no saddle at their centers. On identical padded rasters, neither independently annotated saddle was recovered at candidate generation, and neither development nor validation changed raw or displayed matches. Median compute increased from 49 to 63 ms in development and 41 to 66 ms in validation. No holdout was used for the experiment. The model stays in the lab. The results suggest a wider connected-landform interpretation is worth investigating, but this local excursion-component design supplied no evidence for promotion.

For the next variant, freeze class definitions and tolerances first. Require it to improve candidate recall and localization for its targeted class on geographically separate validation and new held-out sites, with no new scored road-control false positives or material deterioration in other classes. Confirm that final display preserves the benefit, and measure runtime, payload and peak browser memory at the usual Scout radius before promotion.

```sh
KEYSTONE_TERRAIN_CORPUS=extended KEYSTONE_TERRAIN_SPLIT=validation \
  KEYSTONE_TERRAIN_AUDIT=/tmp/terrain-audit.html KEYSTONE_TERRAIN_TRACE=/tmp/terrain-trace.json \
  node --use-env-proxy tests/terrain-benchmark.cjs

KEYSTONE_TERRAIN_CORPUS=extended KEYSTONE_TERRAIN_SPLIT=validation \
  KEYSTONE_TERRAIN_CONTEXT=80 KEYSTONE_TERRAIN_MODEL=connected-col \
  node --use-env-proxy tests/terrain-benchmark.cjs huntscout-preview.html
```

### Drainage-specific flow experiment

The lab compares an eight-neighbor downslope graph with the released profile classifier. It uses strict descent, clipped within-window contributing area of at least 3,000 m² and two bank rises of at least 1.5 m at the local cross section. A synthetic convergent valley passed and flat and sloping planes produced no candidate. Flats, pits and absent inflow beyond the map bound limit interpretation. This is a terrain-axis hypothesis with no hydrological conditioning or crossing assessment. [Experimental detector](tests/terrain-flow.cjs)

Using the same padded 10 m rasters and reference windows, development retained 1 of 5 raw and displayed mapped-channel matches. Validation retained 6 of 7 raw and 2 of 7 displayed. The experiment added six unscored displayed picks in development and two in validation, without an increase in scored matches. Median elapsed compute was about 49 ms for both on development, and 47 ms baseline versus 46 ms experimental on validation. Run-to-run timing variation is larger than the small apparent difference. No holdout was used. Keep the model in the lab.

Both legacy USGS NHD and current 3DHP vector queries returned centerlines within the frozen tolerance at all 12 mapped-channel anchors in these two partitions. Those vectors and USGS Topo may share source lineage. This demonstrates provider geometry and local coverage, with no independent confirmation of terrain, bank height, safety or navigability. Treat mapped water and DEM-derived valley confinement as separate observations. [3DHP vector metadata](https://hydro.nationalmap.gov/arcgis/rest/services/3DHP_all/MapServer/50) · [NHD vector metadata](https://hydro.nationalmap.gov/arcgis/rest/services/nhd/MapServer/6) · [Coverage audit](tests/hydrography-audit.cjs)

### Weiser and road coverage

A new USGS Topo export in the Lower Anthracite district adds four interpreted windows. The DCNR subtype query put the South Branch feeder bend and planar flank anchors inside the Weiser boundary. The closed contour near Upper Evergreen Lane and the road-margin control were outside the returned State Forest polygon. The three scored windows used the development partition. The baseline displayed the closed crest at 41.2 m, missed the channel before shortlisting, and made no pick inside the planar control. The corpus now holds 68 interpreted windows across 18 maps. This is still single-reviewer map interpretation, and boundary membership does not establish public access or permission to hunt. [Reference data](tests/terrain-lab-expansion.json) · [DCNR State Forest layer](https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/State_Forests/MapServer/4)

Adding two mapped road-junction controls in the Weiser vicinity produced a coverage failure. All five providers responded at both points, but none returned a centerline inside the search window. Each tested buffer still excluded the original 3 of 5 controls. The 25 and 50 m buffers excluded 0 of 12 natural positives; 100 m excluded 2 of 12. Widening the exclusion would remove genuine terrain while leaving the provider gaps. Keep the released 25 m rule. These controls establish mismatches between road layers and the reference map; the amount or cause of grading requires independent evidence. [Road annotations](tests/road-buffer-references.json) · [Road-buffer lab](tests/road-buffer-lab.cjs)

## V9 road screen · December 12, 2026

The calibration used 12 existing geographically separated validation positives and three additional mapped road-margin controls interpreted against USGS maps: Jacks Mountain highway gorge, Maxatawny US 222 and Tuscarora Doubling Gap Road. Single-reviewer interpretation still applies. These are road-margin controls. They do not individually verify a detector false positive, ground grading or the natural extent of a nearby bench. The lab projects official centerline vertices into UTM 18N and measures point-to-segment distance. No classification thresholds or reference match tolerances were changed. [Road controls](tests/road-buffer-references.json) · [Reproducible lab](tests/road-buffer-lab.cjs)

| Buffer | Road controls excluded | Terrain positives excluded | Incomplete source sets |
| --- | ---: | ---: | ---: |
| 25 m | 3 / 3 | 0 / 12 | 0 / 15 |
| 50 m | 3 / 3 | 0 / 12 | 0 / 15 |
| 100 m | 3 / 3 | 2 / 12 | 0 / 15 |

Use 25 m as the provisional hard exclusion. Apply a linear within-type rank penalty from 25 to 100 m, beginning at 25% and falling to zero. This leaves measured terrain strength intact. The five sources were PennDOT state and local centerlines, PGC Game Lands roads, DCNR deer-season roads, and USFS motor vehicle roads. There is no comprehensive inventory of logging, unrecorded and restricted roads. The experiment assessed proximity to reference points. Candidate precision and recall with road screening, independently classified road-cut and graded-bench controls, and Weiser calibration remain open. No claims of improved natural-terrain or deer-use accuracy follow from these results.

## V9 curvature-col experiment · December 12, 2026

The laboratory estimates the signed Hessian on a 30 m stencil. Opposing principal curvatures orient an upslope and a downslope axis continuously. Direct paired profile checks require at least 2 m of relief in each direction at 30 m and at least 4 m at 80 m. A 25% local grade cutoff excludes ordinary steep slope cells. Axis interpolation does not increase DEM resolution. Synthetic fixtures passed for a 22° rotated saddle and rejected a plane, a dome and weak relief.

Compare the experiment and baseline on the same padded 10 m grids. The original development and validation partitions contain no scored saddles. They serve as specificity checks, not saddle recall evidence. Development matched 1 of 2 positive windows before and after. Original validation matched 2 of 8 displayed and 6 of 8 before shortlist in both runs. Neither run produced an additional scored false positive or duplicate. Median classifier plus ranking time increased from approximately 49 to 74 ms and 47 to 58 ms in those partitions. This excludes download and decoding.

The independently interpreted East Big Flat Ridge col in Michaux and Herman Point to Blue Knob divide were scored with the same code and unchanged reference tolerances. Neither had a same-class saddle candidate within its window before ranking, so the misses occurred before shortlist selection. Across all Michaux windows baseline and experiment both displayed 0 of 5 positives. Across Blue Knob both displayed 1 of 4 positives. The experiment stays in the lab. The inherited annotation limits apply and the held-out split was not evaluated.

```sh
KEYSTONE_TERRAIN_MODEL=curvature-col KEYSTONE_TERRAIN_CONTEXT=80 \
  KEYSTONE_TERRAIN_CORPUS=extended KEYSTONE_TERRAIN_SPLIT=development \
  KEYSTONE_TERRAIN_SITE=michaux node --use-env-proxy tests/terrain-benchmark.cjs huntscout-preview.html
```

Repeat with `KEYSTONE_TERRAIN_SPLIT=validation KEYSTONE_TERRAIN_SITE=blue-knob` for the separately located scored col. The next experiment should trace local and broader profile failures by direction at these windows and compare candidate position to the enclosing divide. Do not relax the benchmark tolerances.

## Diagnostic milestone · December 12, 2026

The frozen pilot has six positive references and two control windows on four USGS topo exports. It scores a 180 m search radius, a 55 m positive match tolerance and a 40 m control tolerance, with the first five displayed candidates. It predates the diagnostic code. Treat the pilot as development evidence. All references have already been inspected, and none can serve as held-out evidence. A single reviewer read the contours and hydrography. Field surveys and independent second-reviewer annotations are pending. [Reference pixels, map bounds and exact export URLs](tests/terrain-benchmark-references.json)

### Reproduce

```sh
git show b8875ae:huntscout-preview.html > /tmp/keystone-original.html
KEYSTONE_TERRAIN_TRACE=/tmp/keystone-terrain-trace.json node --use-env-proxy tests/terrain-benchmark.cjs /tmp/keystone-original.html
```

The optional JSON contains the USGS URL, source hash, TIFF georeference, accepted and rejected cell profiles inside the tolerance window, four cross-sections through the reference, and the shortlist. It distinguishes rejection during classification from suppression by spacing, per-type limits and display cutoffs. Traced and ordinary shortlists must match. The benchmark runs inference on the same decoded grid for the original and current detector. Measurements exclude network, decoding and trace generation. The eight exports had the expected NAD83 / UTM zone 18N projection, pixel-area registration, 10 m spacing and exact expected TIFF bounds. The feature coordinate is the cell center, half a sample inward from its corresponding pixel edges. Returned grid spacing describes the export, and the individual source resolutions underlying the mosaic remain unconfirmed.

### Results and causes

| Metric | Original `b8875ae` | Instrumented V4 |
|---|---:|---:|
| Positive matches within 55 m | 0 / 6 | 0 / 6 |
| Misses | 6 | 6 |
| Unsupported picks in the scored windows | 0 | 0 |
| F1 | 0 | 0 |
| Precision, localization error, duplicate rate | Undefined | Undefined |
| Median detector plus shortlist time | 39.6 ms | 39.0 ms |

Each positive window held 97 cells. The detector classified none of those 582 cells into any candidate class. Three Tionesta cells exceeded the global 35% grade limit. The other 579 had no eligible profile. Existing filters, proximity suppression and ranking cannot recover these misses. In this run the Tionesta example had a raw drainage candidate 70 m away and a shortlisted candidate 81 m away. The other five had no raw candidate of the expected class within 180 m.

| Reference | Diagnostic evidence |
|---|---|
| Swatara Creek meander | Best ascending two-sided profile inside tolerance was 1.81 m at 40 m. The mapped channel occupies a broad low floodplain and fails the 5 m two-sided relief requirement. |
| Bald Hill crest | Best descending two-sided profile was 2.70 m at 40 m. A cross-section shows 8–11 m of drop by roughly 80 m. The closed contour is broader than the classification profile. |
| Tionesta tributary trough | Best ascending two-sided profile was 4.78 m. Along the mapped channel the terrain descends consistently, while the 40 m cross-profiles are asymmetric near the reference. |
| Oley closed hilltop | Best descending two-sided profile was 2.47 m. The longer profile shows more relief. The annotated point need not coincide with the highest 10 m cell on the broad crown. |
| Hokendauqua spur high point | No profile met the two-sided step sequence anywhere inside tolerance. The central cell was near level, and an 80 m cross-section shows approximately 3–5 m of drop across the rounded crest. |
| Hokendauqua channel bend | Best ascending two-sided profile was 2.30 m. The annotated stream lies near the broad valley bottom with a steep bank on one side. A same-scale symmetric trough requirement is a poor representation of this reach. |

The analysis has 40 m of context outside the requested radius at usual resolution. The existing 80 m broad-support check is optional for interior candidates and cannot rescue a cell rejected by the 40 m classifier. An 80 m detector would need its own explicitly tested context rule. The 180 m benchmark is a restricted window and may differ from the default 457.2 m scouting radius.

### Acceptance criteria

Freeze tolerances and labels before scoring. Measure raw detection and final ranking separately. Report true matches, false positives, missed references and duplicates by class and landscape. Use geographic partitions with nonoverlapping analysis footprints. Compare to the original baseline on identical inputs. Require an improvement on independent, geographically separated validation and held-out areas without new false positives in matched controls before shipping a detector tuned on development evidence. Compare runtime and peak allocation at the standard radius. Priority experiments are broader crest support and asymmetric valley structure. Verified hydrography is needed for any creek-crossing assessment. Detector results address terrain recognition only.

## Geographic benchmark lab

Seven new map areas add 28 hand-annotated windows with evidence recorded before running model variants. The lab has 19 scored positives, seven controls and two unscored mapped road or trail intersections with waterways. The unscored crossings are future map-feature references, with no claim about road ownership, safe crossing or access. The pilot remains a separate development record. The three geographic splits keep different map areas apart and allow at least 1,200 projected meters between their map extents. Development uses the Tremont area. Validation uses Seven Mountains, Pohopoco and Sinnemahoning. Test uses Pine Creek, Maxatawny and Tuscarora. The split is fixed and should never be reassigned based on results. The test set has no independent second reviewer. [Frozen annotations and map hashes](tests/terrain-lab-references.json)

The label stores an exact pixel in the exported topo image, evidence, confidence, match tolerance, and an approximate contour footprint where visible. Its reproducible point coordinates come from the recorded map bounds and pixel center. Approximate footprints represent map contours. Native elevation source spacing is recorded as unknown when source identification is unavailable. The 100-reference target remains open. Categories that cannot be assigned defensibly from the available maps, such as a verified military crest, pinch point or ford, remain unscored.

```sh
KEYSTONE_TERRAIN_SPLIT=all KEYSTONE_TERRAIN_RESULTS=/tmp/lab-v4.json \
  node --use-env-proxy tests/terrain-benchmark.cjs /tmp/keystone-original.html
KEYSTONE_TERRAIN_SPLIT=validation KEYSTONE_TERRAIN_CONTEXT=80 \
  KEYSTONE_TERRAIN_MODEL=broad-crest KEYSTONE_TERRAIN_RESULTS=/tmp/broad-crest-validation.json \
  node --use-env-proxy tests/terrain-benchmark.cjs /tmp/keystone-original.html
```

The benchmark reports results by reference class and landscape, raw candidate nearest offset, recall, window-scoped precision, F1, duplicates, and computation time. Picks beyond an annotated window are unscored and counted separately. Region-wide precision would require exhaustive reference-area labeling. A geographically separated test set can evaluate the frozen version once. A subsequent variant informed by these results needs a new holdout.

### Experimental closed crests

The isolated lab candidate requires a grade at or below 12%, a local crown checked 20 m away in eight directions, and 80 m relative relief averaging at least 3 m with at least six directions dropping 2 m. A sector rising more than 1 m vetoes a closed crest. At least five sectors must also descend at 40 m. These conditions encode a broad, mostly enclosed crown. They do not identify branching ridges, narrow ridges or a true prominence surface. Angular sampling can interpolate between cells. The model adds candidates to the unchanged ranking for the comparison. It does not run in the public app. Both detectors receive 80 m of context during this comparison, including at the search edge.

### Baseline and comparative lab measurements

| Fixed sample | Detector | Raw positive matches | Displayed positive matches | Unsupported / duplicates | Window F1 | Median compute |
|---|---|---:|---:|---:|---:|---:|
| All 19 new positives, standard 40 m context | Original `b8875ae` | 11 | 5 | 1 / 0 | 0.400 | 34.6 ms |
| Same areas and context | V4 | 11 | 4 | 0 / 0 | 0.348 | 32.3 ms |
| All 19 new positives, 80 m context | V4 | 11 | 4 | 0 / 0 | 0.348 | 45.3 ms |
| Same areas and context | V4 plus broad crests | 15 | 8 | 0 / 1 | 0.571 | 57.3 ms |
| Eight validation positives, 80 m context | V4 plus broad crests | 7 | 3 | 0 / 0 | 0.545 | 52.6 ms |
| Nine test positives, 80 m context | V4 plus broad crests | 7 | 4 | 0 / 1 | 0.571 | 50.7 ms |

On the 26 scored lab windows, V4 window precision was 1.00 and recall was 0.211, versus 0.833 and 0.263 for the original. Mean offset was 30.3 m versus 28.2 m. V4 displayed 36 picks outside the scored windows, so the apparent perfect precision applies only to scored windows. The seven V4 raw-to-display losses had four spacing suppressions and three per-type-cap losses by reference. Both paths need attention. [Source of attached windows](tests/terrain-lab-references.json)

Broad crests found two of six previously missed pilot positives. Against the same 80 m context, the eight new matches included a duplicate in one scored window, and the extra crest class displaced some drainage picks. On the frozen validation split, three references matched the original and three matched the experiment, with a change in which were selected and worse mean localization. The published detector and scoring rules stay at V4 pending further evaluation.

The valley-axis experiment evaluated two-sided cross-sections at three stations along a monotonic axis. It raised pilot raw recall from 0 of 6 to 1 of 6 and left displayed recall at 0 of 6. The balanced-rank experiment left candidate generation fixed and scored normalized relief with a 0.25 bonus for wider support. It retained the three-per-class cap and the original spacing limit and recovered one more validation reference than V4, improving F1 from 0.400 to 0.545 across eight positives. This one small validation comparison does not establish a deployable ranker. Neither experiment reused the previously scored holdout for model selection.

### Native source and bounded sampling costs

The [USGS product metadata](https://www.sciencebase.gov/catalog/item/6ae2abd51ba49b24c59852bc) identifies a native 1 m lidar-derived bare-earth product that overlaps Tremont. The [3DEP mosaic](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer?f=pjson) also listed a 1/3 arc-second approximately 10 m source and older overlaps. Searches returned no local native 1/9 arc-second product. The 3 m comparison is an output grid. These mosaic observations do not identify the underlying source of each ordinary export cell.

```sh
node --use-env-proxy tests/terrain-native-source.cjs
```

The native tile response accepted byte ranges. Three bounded ranges reserved at most 1,507,331 bytes of the 344,842,114-byte file. Native TIFF metadata confirmed 1 × 1 m cells and UTM zone 18N. A 180 × 180 sample aligned to the original cells was compared to a 1 m ImageServer export locked to catalog raster 130700. The locked export used 263,335 bytes. Across 32,400 samples, RMS difference was 0.0057 m and the maximum difference was 0.0100 m. This is a provider consistency check over one window and says nothing about absolute vertical survey accuracy or statewide coverage.

| Output sampling, same three Tremont development windows | Typical TIFF per window | Median compute | Peak Node RSS, separate run | Displayed positive matches |
|---|---:|---:|---:|---:|
| 10 m | 66,695 B | about 33 ms | 81,320 KiB | 1 / 2 |
| 3 m | 263,335 B | 325 ms | 90,896 KiB | 1 / 2 |
| 1 m | 1,049,863 B | 2,969 ms | 145,856 KiB | 1 / 2 |

Each comparison used the same 180 m scoring radius and at least 40 m of edge context. The grid sizes were 45, 149 and 441 pixels per side. Peak RSS includes Node, dependencies, network buffers and two or three small runs. It is not a handset memory measurement. A 10 m grid remains the preview choice. The higher-resolution trial had higher cost and showed no final match gain on these three windows.

### Additional feature references and saddle trial

Six supplemental maps added 28 further annotations. There are now 64 annotated windows across 17 map exports, including the pilot. Of these, 46 describe positives, 15 are controls and three are unscored mapped crossings. The combined count includes 13 windows in locally reviewed reserve areas for later scoring. No detector output determined the annotations, and a second human review and the 100-reference target remain open. Two visually identified crest cols are medium confidence. The source spacing stays unknown where unverified. Their footprints, names and relation to connected higher ground are approximate map interpretations. [Supplementary evidence and geographic partitions](tests/terrain-lab-expansion.json)

The experimental saddle shape requires opposite vertical signs along perpendicular axes at 40 m and 80 m, local 20 m support, and a maximum grade of 25%. It records the minimum rise toward the two flanks, descent in the transverse directions and the distance between two 2 m descent points. The last value is a reproducible cross-span, rather than a claim about the usable width of the terrain. Synthetic saddles pass while a plane, knoll and weak saddle are rejected. The Michaux development window returned zero col matches within the fixed tolerance for both versions, out of one annotated col and five total positives. The first Blue Knob independent validation attempt was incomplete after USGS export retries. The successful rerun displayed one of four positives in both versions and missed the mapped col in both. The experiment stays outside the app.

### Corridor checks

Two independent topo axes were digitized before running the existing route model. The 55 m scoring buffer represents cartographic alignment only. The share of vertices inside it is a measure of proximity to a terrain axis.

| Map reference | Lower-grade path within 55 m | Contour-biased path within 55 m |
|---|---:|---:|
| Tuscarora ridge axis | 90 / 91, median offset 36.7 m | 91 / 91, median offset 19.5 m |
| Ellicott Run valley axis | 109 / 109, median offset 11.4 m | 61 / 109, median offset 29.0 m |

In the valley, the contour-biased path kept more similar elevation by leaving the mapped valley corridor. The experiment supports retaining both cost interpretations with clear descriptions. No support was established for selecting a best deer travel route or applying seasonal path weights. Actual creek passability requires independent field or authoritative route evidence. [Frozen terrain axes](tests/terrain-corridor-references.json)
