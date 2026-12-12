# Project Whitetail terrain validation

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
