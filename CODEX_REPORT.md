# Keystone Fieldcraft development report

## Production 1.3.89 · Pennsylvania Timber Harvest coverage

The existing Timber Harvest toggle now queries DCNR and PGC alongside USFS FACTS. It preserves polygon styling, age bands, planned-harvest dashes, opacity and the existing zoom threshold. Each agency has a viewport request and its own status, so an unavailable or incomplete source does not block results from the others. The app skips repeated source IDs and exact duplicate geometry and treatment records while keeping distinct treatments on the same land.

DCNR reported 4,396 records statewide with published harvest years from 2005 through 2025, including 17 records coded to State Game Lands 229. These are inventory records and do not represent complete statewide coverage. Popups retain the official treatment detail, such as Clearcut, Overstory Removal and first-entry Shelterwood, along with acreage and source. Where DCNR supplies only a harvest year, age is labeled a calendar-year estimate. The USFS age calculation still uses completed dates. PGC completion age uses its completion-date field only, with separate proposed and unknown states.

PGC NEW_PUBLIC layer 40 returned zero records in both statewide MapServer and FeatureServer count queries. Its Tremont/SGL 229 map export was transparent, and the alternate PGC_PUBLIC layer 40 returned a service error. No separate verified PGC polygon archive was located. SGL 229 features shown in this release come from the DCNR publication. [DCNR timber harvests](https://gis.dcnr.pa.gov/agsprod/rest/services/BOF/HuntStateForest/MapServer/2) · [PGC timber harvests](https://pgcmaps.pa.gov/arcgis/rest/services/PGC/NEW_PUBLIC/MapServer/40) · [USFS FACTS](https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_TimberHarvest_01/MapServer/8)

All 95 unit checks, the preview build and both focused browser regressions passed. Staged and live desktop and Android-profile Chromium rendered DCNR overstory removal 3059 near Tremont/SGL 229, DCNR clearcut 2360 in Weiser and a USFS polygon in Allegheny National Forest. Tests verified treatment popups and layer removal. The public map, timber script and both workers matched the staged release. The initial public browser run reached the iframe before the map finished initializing. The test now waits for the map, and the rerun passed both profiles. Physical handset behavior was outside verification.

Source `b1220b7`, production `cf763c0`, rollback `rollback-before-timber-pa-coverage` at 1.3.88 `9803ed1`. [Production](https://keystonefieldcraft.com/) · [Production verification](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/52741607345) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-timber-pa-coverage)

## Production 1.3.88 · Layer Favorites

Each entry in Layers has a star. Favorites appears at the top when populated. Starring a layer leaves its enabled state as it was. Category entries remain in place and share the active toggle state and settings with Favorites. With Favorites expanded, a category's Options button leads to the same settings control.

Favorites are saved locally, included in the existing records and Complete Local Backup exports, and carried in the existing account sync payload. The merge tests cover independent edits, removals and legacy payloads without a favorites field. No database configuration or live account records were changed. Cross-device synchronization with a live account and physical handset behavior were outside verification.

All 94 unit tests and the preview build passed. Staged desktop and Android-profile Chromium checks passed for favoriting a disabled layer, toggling it from both locations, sharing its opacity control, reopening the app and removing the last favorite. The Complete Local Backup browser tests passed on both profiles, including restoring a favorite and recovering from injected restore failures. Live production passed the Favorites checks on both profiles. The public map, layer assets and both service workers matched the staged release.

Source `490e257`, production `9803ed1`, rollback `rollback-before-layer-favorites` at 1.3.87 `d8cb4e2`. [Production](https://keystonefieldcraft.com/) · [Production verification](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/52740137858) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-layer-favorites)

## Production 1.3.87 · Springs & Seeps

Layers → Outdoor Attractions now contains an off-by-default Springs & Seeps overlay with blue water-drop markers. It activates at zoom 10 and renders markers inside the viewport. Popups contain names where supplied, source record coordinates, the feature type, provenance links and available source details. PaGWIS positions are labeled approximate. NHD positions are labeled historical and their dates describe record edits. Each popup states that water availability, water quality and public access are unverified and that untreated water should never be assumed safe. The existing Mark and Navigate flows use the selected marker coordinates.

The snapshot contains 2,673 source records at 2,640 marker locations. The DCNR public service returned 2,563 records, of which 2,479 had usable coordinates within the Pennsylvania extent. Eighty-three lacked geometry and usable coordinate attributes, and one was outside the extent. The USGS National Hydrography Dataset returned 199 FCode 45800 features in the Pennsylvania envelope, of which 194 fell inside the Census cartographic state boundary. Coincident coordinates and 25 unambiguous cross-source matches were grouped. Cross-source grouping uses a one-to-one match within one meter or the same specific name within 35 meters. Every grouped source record and original coordinate remains in the popup data. The state source excludes springs used for public water supplies. The inventories may omit other springs and seeps. [DCNR PaGWIS](https://www.arcgis.com/home/item.html?id=cbbd85c613e54d40b97d75f3878b7a99) · [USGS NHD Point](https://hydro.nationalmap.gov/arcgis/rest/services/nhd/MapServer/0)

All 93 unit tests and the preview build passed. Staged Android-profile and desktop Chromium tested actual marker clicks on Schuylkill County PaGWIS record 1721 near Tremont and Somerset County NHD record 125294002. The tests verified the warning and source links, saved an isolated waypoint at the PaGWIS point, and verified the GPS navigation target equals the NHD coordinates. Closely spaced markers in the Tremont sample overlapped at zoom 15. They were individually selectable at zoom 18. Physical handsets were outside testing.

The public site passed the marker, popup, waypoint, navigation and disable checks in both profiles. Published HTML, the attractions script, both workers and the complete inventory matched the staged files.

Source `6b1941c`, production `d8cb4e2`, rollback `rollback-before-springs-and-seeps` at 1.3.86 `8a4f8d2`. [Production](https://keystonefieldcraft.com/) · [Pages workflow](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/52737628084) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-springs-and-seeps)

## Production 1.3.86 · Timber Harvest age

The existing Timber Harvest layer now uses bold five-pixel outlines and groups completed harvests by full elapsed years since the USFS FACTS `DATE_COMPLETED` anniversary. The colors are yellow (0–2), orange (3–5), bright green (6–10), teal (11–20), blue (over 20) and gray (unknown completion date). Planned records retain a distinct dashed purple outline. Age is calculated on render and popup opening. A timer refreshes active polygon styles at UTC midnight. Popups show completed year, elapsed years, treatment type, agency, acreage where available and the source. The existing opacity control, zoom requirement and provider coverage were retained.

USFS layer 8 confirms the Accomplished stage and publishes separate completed, planned and awarded date fields. Only completed dates on accomplished records drive age classes. Planned and fiscal-year fields were excluded from that calculation. The live Tremont viewport returned no mapped USFS records. Live Allegheny National Forest polygons rendered and opened their source-linked details. Coverage remains the existing federal inventory. [USFS FACTS layer](https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_TimberHarvest_01/MapServer/8)

All 93 unit checks passed. The two focused browser regressions verified completed versus planned styling, popup content and opacity. The staged live browser checks passed in Android-profile and desktop Chromium at zoom 15. The first wider desktop viewport test failed to produce a visible polygon at zoom 13. The smaller viewport around the known harvest passed. Physical handsets were outside verification.

The published 1.3.86 shell, map, Timber Harvest script and both workers matched the staged assets. The public site passed the live coverage, rendered polygons and popup checks in both browser profiles.

Source `9c415bf`, production `8a4f8d2`, rollback `rollback-before-timber-harvest-age` at 1.3.85 `bcbbdb1`. [Production](https://keystonefieldcraft.com/) · [Pages workflow](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/52735628633) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-timber-harvest-age)

## Production 1.3.85 · Tree Species Distribution

Layers → Habitat now has one off-by-default Tree Species Distribution toggle with a species selector, adjustable opacity and five consistent biomass colors. The legend gives the original source resolution, display resolution and the circa-2018 data date. Nonforest, source no-data and zero modeled biomass are transparent. The maps estimate live-tree aboveground biomass in dry tons per acre across ownerships. Individual tree locations and current mast need field verification.

The live USDA BIGMAP image endpoint returned HTTP 403 in testing. The integration uses the official downloadable FIA BIGMAP 30 m species products and their published 2× overviews. Archives were range-read, with the extracted overview bytes checked against their ZIP CRCs. The source world files and Albers metadata establish the spatial alignment. The statewide tiles use nearest-neighbor Web Mercator resampling and viewport-only requests from zoom 9. [USDA BIGMAP source](https://data.fs.usda.gov/geodata/rastergateway/bigmap/index.php)

The 17 selections are white oak, chestnut oak, northern red oak, black oak, American beech, hickory, black walnut, eastern hemlock, white pine, red pine, black cherry, sugar maple, red maple, aspen, yellow birch, sweet birch and yellow poplar. Hickory uses the available modeled values from FIA codes 400, 402, 403, 405, 407, 408, 409 and 412. Aspen uses codes 743 and 746. American chestnut was withheld. Six of eight sampled Pennsylvania validation groups had no nonzero plots despite model estimates above zero. This included the groups checked near Tremont (0 of 855) and the Allegheny Plateau (0 of 925).

All 93 unit checks and the preview build passed. All 1,088 sampled tile pixels matched the classified rasters across Tremont, the Allegheny Plateau, Laurel Highlands and Delaware Water Gap. Every selection had positive model values in the reference tiles for each of those regions. The staged Forest Stand Age regression passed on both browser profiles. Production Chromium checks passed on Android and desktop profiles for viewport-bounded loading, two distinct oak renderings near Tremont, red maple on the Allegheny Plateau, legend, opacity, toggling and coexistence with Forest Stand Age. Tremont activation took approximately 424 ms and 506 ms in the recorded runs, including menu interactions. Public HTML, both service workers, the overlay script and a representative tile matched release assets. The cached app and Field Guide reopened offline. The 129.6 MB statewide tile set is on demand and remains outside the mandatory offline package. Physical handsets were outside the verification scope.

Source `6bdc1f6`, production `bcbbdb1`, rollback `rollback-before-tree-species-distribution` at 1.3.84 `7bf8efc`. [Production](https://keystonefieldcraft.com/) · [Pages workflow](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/52670876568) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-tree-species-distribution)

## Production 1.3.84 · Forest Stand Age

Layers → Habitat includes Forest Stand Age, off by default, with five distinct classes (0–10, 11–20, 21–40, 41–80 and over 80 years), source attribution and adjustable opacity. The overlay loads viewport tiles from zoom 8 and uses nearest-neighbor display. Existing basemaps, habitat overlays, settings and offline packages require no migration.

The official USFS FIA BIGMAP service describes numeric stand age in band 2 for 2014–2018. Its metadata and image service requests returned HTTP 403 in testing. The USFS TreeMap 2023 gateway documents a newer nationwide model and publishes a plot-ID raster, but its direct-download options do not include stand age and the required archive lookup could not be retrieved. DCNR's published recent timber harvest data covers State Forest treatment locations. The NASA/ORNL 2020 status classification uses three categories that cannot produce the requested five classes. [USFS FIA BIGMAP metadata](https://www.arcgis.com/home/item.html?id=73b9ca41aa5e4b05b9f45cd3875f65c9) · [USFS TreeMap](https://data.fs.usda.gov/geodata/rastergateway/treemap/) · [DCNR harvest layer](https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/HuntStateForest/MapServer/2) · [NASA/ORNL classification](https://doi.org/10.3334/ORNLDAAC/2345)

The selected source is Besnard et al., Global Age Mapping Integration v2.1, published by GFZ Data Services under CC BY 4.0. It provides modeled 2020 stand age at approximately 100 m, independent of ownership. The released tiles classify the per-cell median of valid estimates from the 20-member ensemble after rounding to whole years. The raster was clipped to the Pennsylvania boundary, reprojected at native tile-grid alignment and resampled with nearest neighbors. Approximately 10.26 million Pennsylvania source cells had usable age values. Nonforest and unavailable cells are transparent. The published overlay represents 2020 model conditions and is intended for regional interpretation, with no inference of present canopy density, bedding use or stand-scale precision. [GAMI v2.1 source and citation](https://doi.org/10.5880/GFZ.1.4.2023.006) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

All 70 sampled tile pixels matched the corresponding classified raster pixels at Tremont, the Allegheny Plateau, Laurel Highlands and Delaware Water Gap. The candidate passed 93 unit checks and its preview build. Staged Android-profile and desktop Chromium verified live same-origin tile pixels near Tremont and the Allegheny Plateau, no-data transparency, legends, opacity, default off, removal, and coexistence with Hybrid and Winter Thermal Cover. Existing PGC habitat and subsequent habitat-and-access browser checks passed on both profiles. The layer does not bulk-download the 11.1 MB tile set or add it to mandatory offline storage.

Public Android-profile and desktop Chromium both passed the production layer check. Tremont activation took approximately 2.4 and 2.9 seconds, respectively, in the recorded runs, including menu interactions. The deployed map, tile, versioned script and both service workers matched the staged files. A disconnected Android-profile reload reopened the cached map and Field Guide. Physical handsets were outside the test scope.

Source `19f5468`, production `7bf8efc`, rollback `rollback-before-forest-stand-age` at 1.3.83 `695bd1e`. [Production](https://keystonefieldcraft.com/) · [Successful Pages job](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/52648548827) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-forest-stand-age)

## Production 1.3.83 · Historical PGC food plots and managed openings

Layers → Habitat now includes an independent, off-by-default PGC Food Plots & Managed Openings overlay. Only explicit PGC food-plot codes use gold. Managed openings use mint. Popups show the PGC classification, source game land number, record date where available, source link and a historical-condition warning. The existing DCNR openings overlay remains available.

| Official classification | Published polygons |
| --- | ---: |
| Food Plot / Hedgerow Complex | 101 |
| Cool Season Mix | 1,271 |
| Warm Season Grasses | 1,235 |
| Sharecrop | 1,140 |
| Legumes | 887 |
| Small Grains | 530 |
| Cool Season Perennial | 513 |
| Agricultural Crop Rotations | 392 |
| Warm Season Forage | 43 |
| Total | 6,112 |

The official kiosk snapshot contains no standalone Food Plot code records. Managed opening categories were limited to identified crop, forage and planted-cover codes with the source's historical Yes flag. That flag describes the source record and does not confirm present maintenance. The snapshot excludes unclassified, proposed, reverting and other unsupported categories. Duplicate boundaries were removed 207 times, with explicit food-plot records taking precedence. Coordinates were left at source precision. The 149 same-origin chunks are loaded by viewport at zoom 12 and above.

Dated records span 2006-10-18 to 2020-12-10. Thirteen lack a date. Food plot/hedgerow complexes span 2011-11-08 to 2017-10-25. SGL 229 near Tremont contains 20 managed openings, all dated 2014-03-10, consisting of nine warm-season grass polygons, six cool-season mix polygons and five small-grain polygons. No explicit PGC food-plot code appears at SGL 229. Independent query comparisons confirmed all vertices and source codes for the 101 food plot/hedgerow complexes and all 20 SGL 229 records. [Official PGC kiosk service](https://pgcmaps.pa.gov/arcgis/rest/services/PGC/Kiosk2/MapServer/3)

All 93 unit checks passed. Staged and public Android-profile and desktop Chromium verified all 20 SGL 229 polygons, visible SGL 30 food-plot-complex styling, actual polygon taps and clicks, popups, legends, bounded lazy requests and removal on toggle. Public SGL 229 activation measured approximately 515 ms on the Android profile and 241 ms on desktop in these runs. Physical handsets were outside the test scope. Public shell, map, catalog and both workers matched the staged release. The full generator stopped at its separate Whitetail Research PDF profile-count check. Release packaging used the verified 1.3.82 shell and left guide files and PDFs intact.

Source `fe1e334`, production `695bd1e`, rollback `rollback-before-pgc-historical-habitat` at 1.3.82 `483e5be`. [Production](https://keystonefieldcraft.com/) · [Pages workflow](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/52436398421) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-pgc-historical-habitat)

## Production 1.3.82 · Habitat and access layers

Official services checked December 29, 2026. Five integrations are off by default and use the existing layer families and preference handling. Existing DCNR openings, PGC ponds and wetlands, species-based habitat, and public roads remain available.

| Layer | Integration and source limits |
| --- | --- |
| Prescribed Burn Areas | Orange completed polygons and separate yellow planned notice markers. The supplied service returned ArcGIS 404. Official replacement inventories reported 3,758 completed polygons and 175 planned notices. Completed popups show recorded treatment date and acres when available. Planned popups show the expected date when recorded. Markers are approximate notice locations. Planned perimeter and schedule confirmation are unavailable. |
| PGC Food Plots | Withheld. The supplied PGC Food Plots query and alternate PGC Food Plots and Herbaceous Openings public count queries returned zero features. |
| Statewide Wetlands | USFWS NWI polygons styled by primary classification. The popup retains the official wetland type, source code and reported acres. The viewport query is bounded and indicates when more zoom is required. Inventory gaps are possible. |
| Vegetation Height and Canopy Cover | USGS LANDFIRE LF2025 source at 30 m, with separately classified height and cover, adjustable opacity and transparent unclassified cells. The viewer loads only the current area, caps output dimensions and retains a five-image session cache. The visualization describes mapped vegetation structure. |
| Winter Thermal Cover | Independent DCNR toggle. The source counted 6,418 polygons and represents mapped State Forest cover classes. |
| Accessible Hunting Routes | The official PGC disability route flags identify 173 segments in the service. Popups show the mapped designation and link to current permit information. Access remains subject to the applicable permit, route restrictions and closures. A mapped route does not establish general motor-vehicle permission. |

Live source queries also checked sample windows in northwestern, central and northeastern Pennsylvania. Native rendering and source-linked popups were exercised near Tremont, at separate planned and completed burn locations, and on State Game Lands 58. Android-profile and desktop Chromium checks verified visible paths and markers, both LANDFIRE raster products, opacity and layer removal. In local diagnostics, the headless-default desktop user agent received HTTP 500 responses for federal services. A standard desktop Chrome user agent rendered the same sources successfully. The release uses the existing application request handling. All 93 unit tests and six focused browser regressions passed. Physical handset and authenticated sync tests were outside the scope of this release. No user records were accessed.

Published 1.3.82 passed the live rendering test on both Chromium profiles. Public HTML and both service workers matched release files byte for byte. A disconnected Android-profile reload reopened the app shell, map controls and Field Guide. New provider overlays use live data. The LANDFIRE session cache can retain previously loaded views until the page closes.

Source `4c625f3`, production `483e5be`, rollback `rollback-before-habitat-access-expansion` at 1.3.81 `9d1ece1`. [Production](https://keystonefieldcraft.com/) · [Pages workflow](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/52425484433) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-habitat-access-expansion) · [USFWS NWI](https://www.fws.gov/program/national-wetlands-inventory/data-download) · [LANDFIRE height](https://landfire.gov/vegetation/evh) · [LANDFIRE cover](https://www.landfire.gov/vegetation/evc) · [DCNR thermal cover](https://gis.dcnr.pa.gov/agsprod/rest/services/BOF/HuntStateForest/MapServer/5) · [PGC accessible routes](https://www.arcgis.com/home/item.html?id=08e3f4cccf844d179df65eb9d9726ec6)

## Production 1.3.81 · Permanent layers from four original KMZ exports

All four named files were retrieved from the owner-provided Drive folder. The converter preserves source coordinates, point and multipart line membership, and descriptive fields as inert text. Embedded styling and transforms were excluded. Position and feature checks were performed with the supplied data.

| Layer | Source and coverage | Integration |
| --- | --- | --- |
| Best Fishing Waters — Streams | November 2024 PFBC export, 216 stream features with 233 line parts. All 216 GIS keys match live PASDA layer 11. The export covers mapped Pennsylvania Best Fishing Waters stream sections. | The original Best Fishing Waters preference now selects the bundled streams through the same internal key. Lakes are available on a separate toggle using live PASDA layer 12. The map and legend use a bold blue line with a dark edge. |
| PGC Public Shooting Ranges | 31 points from the 2021 export. Checked against the official listing on December 29, 2026. Nineteen coordinate matches. Three archived positions differ from the current listing coordinates, and nine lack a comparable official coordinate in the checked listing. | Individual popups show verified listed status only for coordinate matches. Remaining markers are labeled as historical or unverified. Popups link to current PGC closures, hours and permit information. |
| Appalachian Trail | 4,549 line features. The export attributes identify contributing sources and clubs. Its survey or publication date is unspecified. | Orange trail line under Outdoor Attractions. The historical alignment may coincide with existing general hiking networks and may differ from current reroutes. |
| Appalachian Trail Shelters | 290 locations in 13 states, including 24 Pennsylvania points. Source date is unspecified. | Shelter symbols under Motorized Recreation and Camping. No near-coordinate overlap was found with the three DCNR public primitive trail shelter points reviewed. Some locations are expressly approximate. Check current shelter availability and camping rules. |

Streams and trail load on demand in viewport chunks. A staged and deployed test checked that startup fetched none of the four data sets before activation and that a representative trail view loaded fewer than 12 trail chunks. Browser profiles verified all four controls, visible geometry, source popups and toggling. All 93 unit tests and six focused browser regressions passed. A published Android-profile session reopened the app shell, map controls and Field Guide after a disconnected reload. The new source files are fetched on demand and are outside the mandatory offline download. Physical handsets were outside the verification scope.

Source `82d6132`, production `9d1ece1`, rollback `rollback-before-permanent-kmz-layers` at 1.3.80 `ab86fd1`. Public shell, versioned map, guide-layer script, dataset index and service workers matched staged files. [Production](https://keystonefieldcraft.com/) · [Official PGC ranges](https://www.pa.gov/agencies/pgc/huntingandtrapping/where-to-hunt/shooting-ranges) · [PFBC stream layer](https://mapservices.pasda.psu.edu/server/rest/services/pasda/PAFishBoat/MapServer/11) · [NPS trail maps](https://www.nps.gov/appa/planyourvisit/maps.htm) · [Pages workflow](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/52420938258) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-permanent-kmz-layers)

## Production 1.3.80 · Research-based field observations

Mature Oak Stands is a selectable Habitat overlay sourced from the official DCNR HuntStateForest layer 3. Its 9,979 live polygons match the reported count from the June 2024 KMZ export. The original archive was unavailable for file-level comparison. DCNR metadata describes eligible forest types and dominant or co-dominant trees over 12 inches in diameter and records a September 16, 2025 metadata revision. Individual survey dates and numerical positional accuracy are unspecified. The official coverage is mapped State Forest stands only. Count queries found records in representative Weiser, Rothrock, Michaux and north-central windows. The overlay describes potential mast habitat and directs users to verify current acorns and access in the field. The viewport query starts at zoom 12, requests up to 350 features and bounds each response to 2 MB. The existing layer status handles incomplete or unavailable results. [Official DCNR item and terms](https://www.arcgis.com/home/item.html?id=6ab37719c5224025ac0758d24a4cc3ce) · [Live dataset](https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/HuntStateForest/MapServer/3)

Journal now records dated Hunter Activity and Mast observations with their respective evidence, abundance, optional species and notes. Saved waypoint Observations append to the existing Journal using a stable link in the records. Dates remain individually visible, ordered newest first. The same waypoint remains the map marker. Existing records storage carries the observations and link through offline use, sync and both backup formats. The Whitetail Research checklist is a nine-item field aid with temporary checks and searchable text.

All 93 unit checks and six focused Guide regressions passed. The Complete Local Backup rehearsal preserved observation links and values after restore on both browser profiles. The existing two-device sync rehearsal carried a linked mast observation through the records payload. Staged and production mobile and desktop Chromium runs rendered official DCNR polygons, verified bounded requests and zoom behavior, created dated observations, exercised offline editing and reload persistence, and verified JSON backup export. The live viewport rendered in approximately 1.0 s on mobile and 0.5 s on desktop in this run. A separate live mobile run opened the checklist and waypoint history after a disconnected PWA reload. Live authenticated cross-device syncing and physical handsets were outside this verification. Test records were isolated in browser storage.

Source `e9c9ab3`, production `ab86fd1`, rollback `rollback-before-research-observations` at 1.3.79 `640abf4`. Production shell, versioned map, Guide script and service workers matched the staged release. [Production](https://keystonefieldcraft.com/) · [Pages workflow](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/52184779959) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-research-observations)

## Production 1.3.79 · Whitetail Research Quick Reference

Field Guide → Whitetail Research now opens with a Quick Reference tile. The page includes twelve collapsible sections on bedding, feeding, movement, terrain, rut, hunting pressure, wind and thermals, weather, moon phases, seasonal behavior, scouting and mature bucks. Each section separates published findings, practical interpretation, field checks and common misconceptions. Links point to supporting studies already used by the guide. The existing ten long-form articles remain available. Guide search indexes the new article’s full text, and its content and controls come from the existing offline assets. Source websites require connectivity.

All 93 unit checks and six focused mobile and desktop browser regressions passed. Staged and live Chromium profiles expanded every section, checked that supporting links appeared, found the page through search and reopened it after a disconnected reload. Public HTML, versioned map, guide assets and workers matched the staged build. Tests used isolated browser profiles. Physical handsets were outside the verification scope.

Source `8d3544b`, production `640abf4`, rollback `rollback-before-whitetail-quick-reference` at 1.3.78 `904dbf1`. [Production](https://keystonefieldcraft.com/) · [Pages workflow](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/52158119165) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-whitetail-quick-reference)

## Production 1.3.78 · Emergency SOS backup and cloud sync

Complete Local Backup now includes the locally saved SOS name and emergency phone numbers. The app warns that the file is unencrypted and may contain personal contact information. Restoring an older backup that has no SOS settings preserves the current settings. Restoring a backup with SOS settings requires confirmation and shows how many numbers will replace the current list. Records-only JSON, GPX and manual cloud snapshots continue to exclude SOS.

Linked devices sync SOS in the approved nullable `sync_heads.sos_payload` column. SOS has an independent conflict comparison and shares the existing atomic revision check and authenticated owner policies. A missing value is distinct from an intentionally cleared list. An old client’s records-only write leaves SOS intact. The local setting remains available for offline SOS, and activation and message delivery code paths retain their existing controls.

The production Pages deployment succeeded and the served shell, SOS and backup assets, versioned map and workers matched the staged release. Two browser profiles signed in to the real Supabase project and verified deployed synchronization, offline editing, test-mode preparation, deletion, conflict resolution and reload. A separate real authenticated account could not read the owner’s fixture contacts. An isolated rolled-back SQL test verified owner read and write, denial of cross-account reads and writes, and preservation of SOS after a legacy records update. The two disposable test accounts were removed. A follow-up query confirmed zero remaining fixture accounts, sync heads or backup snapshots. No actual user records were used and no emergency messages or calls were sent.

All 93 unit checks, four focused browser regressions and the mobile and desktop backup rehearsals passed. The backup rehearsals covered multiple contacts, restoration from a pre-SOS backup, interrupted restore and failed restore protection. Physical handset behavior was outside these browser-profile tests.

Source `c95244a`, production `904dbf1`, rollback `rollback-before-sos-sync` at 1.3.77 `ebf076b`. The additive nullable column can remain in place during a frontend rollback without discarding contacts. [Production](https://keystonefieldcraft.com/) · [Pages workflow](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/52043077845) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-sos-sync)

## Production 1.3.77 · Saved waypoints in 3D Terrain

The 3D viewer draws the same saved waypoint records with a single terrain-rendered symbol layer. It applies the active Map property selection and displays the saved name, type, property, notes and supported stored pin color. The current production 2D map has no separate category filter, so the viewer adds no second filtering system. Topographic and satellite imagery use the same waypoint layer.

Mark Location arms the next deliberate terrain tap. Panning and zooming cancel pending taps. The pinned MapLibre renderer rejects picks without a rendered terrain hit. The selected latitude and longitude open the existing Mark form, which saves through the production waypoint function with the active property and existing sync behavior. Save and Cancel return to the same 3D camera. The 2D property layer draws the saved point without adding a duplicate marker. If the point falls outside the 2D view, that view centers on it at the existing zoom. The storage format, backup schema, sync code and provider configuration were unchanged.

The staged desktop and mobile browser tests showed real 3D terrain with both basemaps, a saved waypoint popup, property filtering, creation in both directions, stable stored coordinates across relief settings, reload, edit, and confirmed deletion. The additional mobile run passed gesture protection, mark cancellation, exact transfer to 2D, and verified the exported JSON contained the exact 3D-created record and unchanged existing record. All 91 unit checks passed, including isolated sync and conflict rehearsals. Seven focused browser cases passed with one desktop skip for an explicitly mobile Mark case. No real account, physical handset, or production record was used.

The production HTML, versioned map, terrain viewer, layout and service workers matched the staged files. A serial Android-profile browser run on the public site verified both basemaps using live tiles, property filtering, the waypoint popup, gesture protection, exact saving, and the resulting 2D marker. Concurrent and repeated-view software-WebGL checks exceeded the test environment’s memory limit. The serial production smoke and fresh single-site browsers passed. Reference projection checks near mapped ridge, saddle, steep flank and valley samples measured 2.9–5.7 meters between the projected reference coordinate and the resulting screen tap. This measures the test projection and tap, not GPS accuracy or elevation survey accuracy. The saved coordinates exactly matched the terrain pick. No physical-device performance benchmark or authenticated production sync run was performed. Hosted browser regression passed 166 cases with four expected skips. Hosted terrain checks passed and the general provider-health job failed. [Source CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/52039319739)

Source `c1b1b10`, production `ebf076b`, rollback `rollback-before-3d-waypoints` at production 1.3.76 `05bc80a`. [Production](https://keystonefieldcraft.com/) · [Pages workflow](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/52039559368) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-3d-waypoints)

## Production 1.3.76 · Greenland Tract and designated campsite coverage

On 1.3.75 all four Greenland Tract points rendered at zoom 9 under the Motorized layer. The state GIS labels all four Motorized and the old popup repeated that broad category. The reservation inventory describes G001 and G003 as Roadside and G002 and G004 as Roadside Hike-in. The primitive layer filtered all four out because none has a primitive GIS type. The renamed **DCNR roadside & hike-in campsites** toggle keeps the existing saved layer key and zoom threshold. Its popups show the documented subtype and link to the individual booking page. The primitive layer points users to the roadside toggle for hike-in sites. Existing roadside permit and reservation guidance remains in effect. [DCNR Camping GIS](https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/Camping/MapServer/0) · [Weiser booking inventory](https://pennsylvaniastateparks.reserveamerica.com/camping/weiser-state-forest/r/campgroundDetails.do?contractCode=PA&parkId=880253)

| Site | Official type | Reservation facility GPS | Map coordinates from DCNR GIS |
| --- | --- | --- | --- |
| G001 | Roadside | 40.57067080, −76.59110850 | 40.57067894, −76.59111077 |
| G002 | Roadside Hike-in | 40.56180333, −76.61891854 | 40.56181146, −76.61892081 |
| G003 | Roadside | 40.55868120, −76.61117204 | 40.55868933, −76.61117430 |
| G004 | Roadside Hike-in | 40.56121959, −76.59316635 | 40.56122772, −76.59316861 |

Compared 801 public GIS features with 634 classified reservation listings across the 18 inventories referenced by the GIS. The popup lookup includes 475 Roadside, 96 Roadside Hike-in and 63 State Forest Equestrian listings. Of those, 13 had missing or different GIS booking IDs and matched official site coordinates within one meter. Added 14 GPS points absent from the public GIS inventory, ten in Buchanan, three in Tioga and one in Rothrock. Nearby sites remain separate. The Tioga and Susquehannock booking filters advertised eight additional listings the paged audit did not return. GIS records without a verified subtype keep the broad source classification. Sites without reliable published coordinates, dispersed camping, physical access and closures remain outside the verified coverage.

The staged and public builds rendered all four Greenland GIS points and opened their visible popups and booking links in desktop Chromium and on modern and legacy Android-compatible Chromium profiles. Public mobile checks confirmed loaded USGS topo tiles and the primitive layer status directing users to the correct toggle. The legacy profile disabled the newer AbortSignal APIs. The staged Buchanan site SH010 rendered and opened at zoom 16 on all three profiles. The staged Rothrock 004 site rendered and opened in the modern Android profile. An overview attempt at Buchanan had overlapping touch targets. Zooming in separated the tap targets. No physical handset or campsite visit was performed.

All 91 unit checks and six focused browser checks passed. The live provider contract probe passed 33 of 46 checks through the environment proxy, including DCNR campsites and the primary PASDA fishing service. The 13 PASDA fishing fallback checks returned the provider’s “service not started” error. The first broad browser run placed generated fixtures outside the server root and produced false missing-file failures. The corrected local browser run served fixtures from the repository and passed the focused campsite cases. The broader run repeated an offline-preview timeout also seen on the unchanged 1.3.75 baseline. Hosted terrain checks passed, and the hosted provider-health job failed. The full browser suite had no recorded final result at report time. [Hosted source checks](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/52034242089)

Production HTML, versioned map and worker matched the staged 1.3.76 release. Source `fba20cc`, production `05bc80a`, rollback `rollback-before-greenland-campsite-correction` at 1.3.75 `351f4f4`. No user records or production settings were modified. [Production](https://keystonefieldcraft.com/) · [Pages workflow](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/52033972565) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-greenland-campsite-correction)

## Production 1.3.75 · DCNR primitive campsite coverage

The previous layer excluded DCNR’s public Camping Area category and hid all campsite markers below zoom 12. The live Designated Campsites inventory had 801 public points. These included 726 Motorized, 36 Primitive, 35 Primitive (Water Trail), three Primitive (Trail Shelter), and one Camping Area. The extra category restores Horsey Hilton 001 in Susquehannock. Public points now appear from zoom 9. Queries use ordered 200-record pages and mark incomplete coverage if ArcGIS repeats a page or exceeds the bounded retrieval limit. A statewide live Motorized query returned 200, 200, 200 and 126 points. The old 1,000-feature service cap was not the cause of missing markers in the audited inventory. [DCNR public GIS](https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/Camping/MapServer/0) · [DCNR camping viewer](https://maps.dcnr.pa.gov/bof/camping/)

Added six DCNR river-island campsites with explicit GPS entries in the February 2021 North Branch guide linked by DCNR. The current GIS had no point within 26 km of any of the six. These are guide-sourced water-trail markers with a separate source date and permit confirmation note. The live inventory and its supplements represent 81 primitive and camping-area points at audit time. The popup retains the published type and permit field and distinguishes reservation inventory from sites lacking a booking ID. Roadside guidance reflects DCNR's permit and reservation rule. [DCNR district guidance](https://www.pa.gov/agencies/dcnr/recreation/where-to-go/state-forests/find-a-forest/loyalsock/camping) · [North Branch coordinate tables](https://www.emheritage.org/wp-content/uploads/2021/04/Water-Trail-Maps-Brochure-Section-op.pdf)

The audit compared Bald Eagle’s 45 roadside points and Swift Run labels with its district inventory and brochure. The Tiadaghton maps and GIS include Naval Run and the BF trail shelter series. Tioga GIS includes the Pine Island water-trail series. Michaux lists backpack camping in district guidance but the live service carries 47 motorized points and no primitive points in that district. Delaware State Forest’s Buckhorn listing describes a boat-only permitted area without designated individual sites. The audited Pinchot brochure coordinates are entrances. The Juniata guide coordinates reviewed identify river access or a privately operated campground. Those coordinates were excluded from the campsite layer. Public service edit timestamps range from 2022 to 2026. A record timestamp does not certify current access or condition. Dispersed backpacking, temporary closures and sites without reliable published points remain gaps. [Bald Eagle](https://www.pa.gov/agencies/dcnr/recreation/where-to-go/state-forests/find-a-forest/bald-eagle/camping) · [Tiadaghton](https://www.pa.gov/agencies/dcnr/recreation/where-to-go/state-forests/find-a-forest/tiadaghton/camping) · [Tioga](https://www.pa.gov/agencies/dcnr/recreation/where-to-go/state-forests/find-a-forest/tioga/camping) · [Michaux](https://www.pa.gov/agencies/dcnr/recreation/where-to-go/state-forests/find-a-forest/michaux/camping) · [NPS Buckhorn guidance](https://www.nps.gov/upde/planyourvisit/camping.htm)

All 91 unit and synthetic checks and four focused browser cases passed, covering the retry, public filter and second page. Live staged and production checks using modern and legacy Android Chromium profiles verified viewport markers, coordinates and popups at Naval Run, Pine Island, Horsey Hilton, Swift Run Road and Harrigan Island. The legacy profile disabled AbortSignal.any and AbortSignal.timeout. Request cancellation on viewport change was observed. Tests used isolated browser data. Physical handset and on-site checks remain open.

Production commit `351f4f4`. Rollback `rollback-before-primitive-campsite-correction` points to 1.3.74 at `fb98617`. [Production](https://keystonefieldcraft.com/) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-primitive-campsite-correction)

## Production 1.3.74 · Points and Spurs geographic examples

Replaced all six Kettle Creek maps and the Kettle Creek elevation profile. Candidate sites were screened using clean, unannotated Pennsylvania 3DEP contours. The Weiser-area ridge had the clearest long, rounded nose. The Slate Run uplands show two shorter fingers separated by a draw. Each site has clean topo, matched 2022 NAIP hybrid, and an annotated map with four numbered callouts. The map triplets share the same crop, north orientation, scale and 60-foot contour levels. The annotations use callouts without terrain shading or polygon boundaries. [Weiser clean topo](https://keystonefieldcraft.com/field/field-guide-photos/terrain-points-and-spurs-topo.jpg) · [Slate Run clean topo](https://keystonefieldcraft.com/field/field-guide-photos/terrain-points-and-spurs-detail-topo.jpg)

The Weiser longitudinal sample was 1,437 ft at the parent ridge, about 1,297 ft near the nose and 879 ft in lower ground beyond it. The cross-section rose to 1,360 ft between substantially lower adjacent readings. At Slate Run, the upper and lower ribs sampled roughly 1,842 and 1,975 ft, respectively, with lower readings on both sides of each rib. The adjacent draw sample was about 1,707 ft. These values are approximate DEM samples. The guide retains the existing source credits. [USGS 3DEP](https://www.usgs.gov/3d-elevation-program) · [Pennsylvania NAIP metadata](https://www.pasda.psu.edu/uci/FullMetadataDisplay.aspx?file=NAIP2022.xml)

The three Points and Spurs conceptual diagrams and the other eleven lessons are unchanged. The text edits were limited to the site-specific paragraph, captions and search terms. The regenerated 52-page PDF contains the replacement maps and measured profile, and text extraction found no Kettle Creek references.

Staged and live mobile portrait, landscape and desktop Chromium passed online and offline guide checks. Image bounds and rendered aspect ratios showed that the full point, adjoining terrain and map frame fit without horizontal clipping. Visually reviewed the unannotated maps first, the full-resolution hybrids and annotated maps, and actual 360-pixel guide captures. The offline downloads matched the live PDF byte for byte. The isolated in-place update preserved a stored waypoint fixture. All 91 unit and synthetic checks and eight focused browser regressions passed. Physical handset and on-site verification remain open.

Production commit `fb98617`. Rollback tag `rollback-before-points-and-spurs-replacement` points to 1.3.73 at `d07eb9e`. [Production](https://keystonefieldcraft.com/) · [Updated PDF](https://keystonefieldcraft.com/field/guide-pdfs/keystone-reading-topographic-maps.pdf) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-points-and-spurs-replacement)

## Production 1.3.73 · Terrain guide visual audit

Audited 22 geographic plates and seven distinct foundational diagrams across 14 foundational placements. The illustration register records each baseline classification, the change and the final visual check. The five expanded lessons open with concept diagrams. Points and Spurs has separate illustrations for a single downhill point, a branched ridge, and the difference between point and draw contours. The revised Kettle Creek maps shade the parent divide, two point bodies, secondary rib and hollow. Measured USGS profiles check the descent. The seven foundational lessons and five expanded lesson bodies are preserved. [Illustration-by-illustration audit](TERRAIN_GUIDE_VISUAL_AUDIT.md)

The rebuilt PDF contains 52 pages. Staged and production Chromium checks passed in phone portrait, phone landscape, and desktop, including search, full-size viewing, disconnected reload and byte-matching offline PDF downloads. All 91 unit and synthetic checks and eight focused browser regressions passed. An isolated in-place upgrade retained a stored waypoint fixture. Physical handset and field verification remain open.

Source `ee159aa`. Production `d07eb9e`. Rollback `rollback-before-terrain-visual-audit` at `7f559df`. [Production](https://keystonefieldcraft.com/) · [PDF](https://keystonefieldcraft.com/field/guide-pdfs/keystone-reading-topographic-maps.pdf) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-terrain-visual-audit)

## Production 1.3.72 · Terrain and habitat guide quality correction

The guide retains all seven foundational lessons. The five revised chapters contain about 4,260 words of instructional prose, plus headings and captions. The Field Guide indexes chapter text and captions. Matching topo and hybrid plates use the same bounds, north-up orientation, scale and contour geometry. All 15 prior illustrations were redrawn or replaced and seven additional plates were added.

| Chapter | Prose | Plates | Field exercise |
|---|---:|---:|---|
| Cover Funnels | 795 words | 4 | Compare the grassy opening, wooded margin, open wetland and uphill alternatives in Stony Valley. |
| Ridge Lines | 818 words | 4 | Trace the Triester Mountain crest and compare flanks, then identify separate divides in the Seven Mountains view. |
| Edges | 824 words | 4 | Compare visible canopy and openings near Tremont and a linear clearing versus irregular canopy near Weiser. |
| Saddles | 826 words | 4 | Trace both shoulders and opposite slopes on East Big Flat Ridge. Read the asymmetry on a 20-foot contour close-up. |
| Points and Spurs | 997 words | 6 | Follow the Kettle Creek parent ridge through primary points, a secondary rib and the intervening hollow. Compare spur noses with uphill-pointing draw bends at two scales. |

The Kettle Creek uplands replace the Mount Union example in the Points and Spurs chapter. Kettle Creek is an Appalachian Plateau example chosen for its clear forested branches. A labeled wider contour band is a candidate shoulder and the lesson explains how to verify a bench before naming it. The other examples emphasize Ridge and Valley and nearby Pennsylvania mountain terrain. The plates have elevation labels, contour intervals, north arrows and scale bars. Cover lessons use visible vegetation transitions from dated aerial imagery. The aerial source is USDA–FSA Aerial Photography Field Office 2022 NAIP via PASDA, whose metadata allows derived use with credit. Contours were generated from registered USGS 3DEP elevation. The guide distinguishes field interpretations from Pennsylvania forest and deer research and regional tracking studies. [USGS 3DEP](https://www.usgs.gov/3d-elevation-program) · [PASDA reuse metadata](https://www.pasda.psu.edu/uci/FullMetadataDisplay.aspx?file=NAIP2022.xml) · [Penn State Deer and Forest Research](https://extension.psu.edu/deer-and-forest-research)

Verified 91 unit and synthetic tests and eight focused browser regressions covering topo lessons, Whitetail Research and Hunting Hours. Full-text indexing added a relevant Cover Funnels match for the existing downslope query. The regression now checks both that result and the existing Whitetail Research result. Staged and live tests on 360-pixel portrait, 800-pixel landscape and 1,280-pixel desktop Chromium opened all five chapters, decoded all 22 plates, checked keyword search, opened the full-size Points and Spurs close-up and repeated the checks disconnected. The 44-page PDF rendered with full-page plates and working page references. Offline downloads from all three profiles matched the live PDF byte for byte. An isolated in-place upgrade from 1.3.71 preserved a stored waypoint fixture and loaded the matching 1.3.72 guide and application shell. Production smoke tests used isolated browser profiles. Physical handset and ground-truth checks remain open.

Production deployment `7f559df` was verified at the custom domain. Rollback tag `rollback-before-terrain-guide-quality` points to production 1.3.71 at `7792f63`. [Production](https://keystonefieldcraft.com/) · [44-page PDF](https://keystonefieldcraft.com/field/guide-pdfs/keystone-reading-topographic-maps.pdf) · [Kettle Creek close-up](https://keystonefieldcraft.com/field/field-guide-photos/terrain-points-and-spurs-detail-annotated.jpg) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-terrain-guide-quality)

## Production 1.3.71 · Terrain and habitat interpretation guide

Reading Topographic Maps retains its seven original lessons and adds Cover Funnels, Ridge Lines, Edges, Saddles, and Points and Spurs. Each new lesson covers landform or cover formation, map and aerial recognition, seasonal whitetail use, wind, bedding and feeding relationships, pressure, legal access, possible setups and field checks. The examples distinguish visible terrain and dated cover from potential deer travel. They include Stony Valley, Triester Mountain, Tremont, East Big Flat Ridge in Michaux State Forest, and Jacks Mountain near Mount Union.

Each example uses matching topo, hybrid aerial and annotated views. The 40-foot contours are derived from USGS 3DEP elevation. The hybrid views use 2022 Pennsylvania NAIP orthophotography, credited to the USDA–FSA Aerial Photography Field Office via PASDA. These images show historical cover and cannot establish current timber conditions, oak composition or legal access. Full-size views are available from the article. The updated 18-page PDF includes all 12 lessons and five illustration plates. [USGS 3DEP](https://www.usgs.gov/3d-elevation-program) · [PASDA NAIP metadata and reuse terms](https://www.pasda.psu.edu/uci/FullMetadataDisplay.aspx?file=NAIP2022.xml)

All 91 unit and synthetic tests passed. Staged and live production Chromium passed the 360-pixel mobile and 1,280-pixel desktop guide checks. Both profiles opened all five articles, decoded all 15 images, found Saddles through a keyword search and opened the guide again after a disconnected reload. The mobile profile opened a full-size image. The offline PDF downloads matched the production PDF byte for byte. Physical handset and on-site field verification remain open.

Source `f86444e`. Production `7792f63`, verified on the public site. Rollback `rollback-before-terrain-habitat-guide` points to 1.3.70 at `05352d3`. [Production](https://keystonefieldcraft.com/) · [Guide PDF](https://keystonefieldcraft.com/field/guide-pdfs/keystone-reading-topographic-maps.pdf) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-before-terrain-habitat-guide)

## Production 1.3.55 · Approved regulation corrections

The Guide now shows extended antlerless regular firearms dates of December 26, 2026 through January 18, 2027 for WMUs 4A, 4C, 4D and 5A. It links both the official PGC table and digest. The Guide keeps statewide regular dates and the extended season separate.

Production regained the four missing reviewed source fingerprints, and the PGC table and digest landing page now exclude navigation content from their comparisons. The supported extended season compares structured dates and WMUs with the official digest. The workflow can accept an equivalent date revision when the PGC table and digest agree and the remaining reviewed digest text matches. New editions, unexpected layouts and unrelated regulatory changes still require review.

The manually dispatched monthly workflow verified all eight official sources. It advanced both PGC and PFBC last-successful dates to December 22, 2026 at 16:37:19 UTC. It found no further rule changes beyond the approved Guide correction. Public regulation data matched the workflow commit byte for byte. Staged and live desktop and portrait Chromium passed the four WMU cases, exclusion from an unaffected WMU, What’s New and portrait disconnected reload. All 88 unit and synthetic checks passed. No physical device was used. Production remains on the first-day monthly schedule. No paid service or data changes.

Source `564383c`, correction deployment `26b93b3`, and verified production snapshot `3218f40`. Rollback `rollback-before-extended-antlerless` points to `f4c042f`. [Production](https://keystonefieldcraft.com/) · [Monthly workflow](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/51111478379) · [Pages deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/51111811989)

## Production 1.3.55 · Journal, regulations publishing and land-cover recovery

Journal now exposes Add Entry and Edit Entry on the active screen and reuses the existing observation fields and records store. Edits retain extra fields on older entries. Existing deletion, Observation Patterns, backups and record synchronization use the same format and paths. Live production was checked with temporary browser data only.

The active production workflow on `main` runs on the first day of each month at 13:17 UTC and supports manual dispatch. It compares the production snapshot with official PGC and PFBC publications and monitors the hunting and trapping digest, announcements and fishing special-rule sources. Existing parsers auto-apply only validated supported rows and log verified changes. New editions and unfamiliar changes, including WMU and special-rule differences, require review. An affected agency keeps its previous rules and last successful check date when a related source fails or differs ambiguously. The build updates the Field Guide and matching offline shell versions.

Manual run `51101165495` retrieved the official sources, detected differences requiring review, and published the review status with **zero new rule changes**. PGC and PFBC both retained December 15, 2026 as their last successful verification date. GitHub Pages run `51101318328` deployed the snapshot from `f4c042f`. The workflow verified the public map, rule data and offline worker, then reported a failing review check to use standard GitHub Actions notifications. Email delivery depends on repository notification preferences and was not tested. The Pages source-setting API rejected a switch to Actions. The existing branch-based Pages configuration, custom domain and HTTPS were retained, and the authorized branch rebuild API succeeded.

The original 2021 NLCD MRLC layer returned valid 256 × 256 images for Tremont, State College and Pittsburgh after the earlier live 503. The existing dataset remains in use. A simulated 503 and recovery verified the explicit unavailable message, layer toggling and decoded tiles.

All 86 unit and synthetic checks passed. Isolated mobile and desktop Chromium verified Journal creation, editing, reload persistence, deletion, Observation Patterns and preservation of extra legacy record fields. Exact-build backup round trips and fault recovery passed on both layouts. Live Chromium verified Journal controls and the regulation notices on both profiles, with matching live and disconnected Field Guide content on the mobile profile. Physical handsets and real-account synchronization were outside these checks.

Source `fa45fcd` and `aa989a4`. Production application commit `fe46124`, workflow `3e242ff`, first published monthly verification `f4c042f`. Rollback `rollback-1.3.54` at `41b2807`. Before a later full production build, use the current production `field/field-regulation-update.js` as the source snapshot so a scheduled verification is carried forward. [Production](https://keystonefieldcraft.com/) · [Monthly run](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/51101165495) · [Pages delivery](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/51101318328) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.54)

## Production 1.3.54 · Settings and Complete Local Backup

Save All Settings and Restore Defaults now include habitat species, historical imagery year, and opacity for Wildlife Habitat, Historical Imagery, Slope Aspect, Remoteness and Timber Harvest. Desktop Settings points to the GPS controls on the map. Settings explains that temporary tool controls and the separate SOS save have their own scope. The production Settings path omits obsolete Scout guidance and retains archived preferences and code.

Settings → Backup, restore and account retains JSON records backup and restore, GPX import and export, and the existing cloud sync controls. Complete Local Backup adds saved map preferences and last view, completed and interrupted GPS tracks, imported KML/KMZ layers, and the entire existing local wildlife audio library with credits. Offline maps, SOS contacts and authentication data are excluded. The restore validates metadata and audio checksums before confirmation, replaces only included data, and uses a browser-local recovery journal and an atomic audio transaction. Sync uses its existing records payload and pauses while the local restore is in progress.

ZIP was evaluated. The versioned KFB file stores UTF-8 metadata and original binary audio without base64 inflation, a dependency, or recompressing MP3 and M4A. The file is unencrypted. Restore requires browser Web Locks support, one open app window and enough free storage to stage the replacement. The work is local and adds no infrastructure or cost.

The final production build passed all 84 unit and synthetic checks and the dedicated mobile and desktop round trips. Those round trips verified settings save and reset after reload, intact existing data after cancellation, corrupt audio and a simulated quota failure, replacement restore, original audio playback offline, and recovery from an interrupted cross-store restore. A staged returning installation updated from 1.3.53 to 1.3.54 without clearing storage, retained its settings and records, and exported them with the new app offline.

Legacy JSON restore and export preserved an unknown field, and GPX import and export passed in an isolated browser. Live mobile and desktop Chromium confirmed 1.3.54, preference persistence and reset, and a downloadable Complete Local Backup. The live backup module and service worker matched the staged files. Physical handsets and real-account synchronization were outside these checks.

The broader local browser run recorded 129 passes, 22 skips and three failures. The imported-popup assertion ran after the target popup had closed. The same assertion now runs while the popup is open, and both profiles passed on rerun. The desktop offline-map preview case and archived desktop Scout starting-point case timed out on both the candidate and the unchanged 1.3.53 source.

Source `8684e2a`. KML regression correction `4440715`. Production commit `41b2807`. Rollback tag `rollback-1.3.53` points to `73e2579`. [Production](https://keystonefieldcraft.com/) · [Pages deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/51076422421) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.53)

## Production 1.3.53 · Visible saved waypoint Locate popup

The owner’s physical-phone test of 1.3.52 failed. I reproduced the visible failure using touch events on that exact production build. Map Tools → Saved locations switched the shell to Saved while leaving the Tools dialog open inside the hidden map iframe. Locate marked the waypoint and activated Map, but the old Tools dialog still covered it and Locate did not open the popup. The earlier test started from the bottom Saved tab with the dialog closed and missed that navigation sequence.

The mobile Tools shortcut now completes its dialog exit before entering Saved. Locate also dismisses any remaining map dialog without initiating a browser-history Back action. It centers the selected marker after the map’s zoom has settled and opens the existing popup directly. The current zoom, basemap and overlays are retained.

Six focused Chromium cases passed. Staged and live mobile-profile touch and desktop checks verified repeated Locate actions from the visible Saved list, including entry through Tools on mobile and entry through the bottom Saved tab with Tools open. Each check verified that the current map and selected popup were visibly in the viewport, with the right waypoint and active layers. Normal guidance started for the last selected waypoint. Physical handset retesting was outside this release check. Data and sync were unchanged.

Source `f9c68ea`, production `73e2579`, rollback `rollback-1.3.52` at `17507ef`. Cost $0. [Production](https://keystonefieldcraft.com/) · [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50963653298) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.52)

## Production 1.3.52 · Saved waypoint Locate

Saved → Waypoints → Locate explicitly navigated to the shell’s legacy Field tools tab and initialized its independent map. That route explains the older controls and different layers even with fresh assets. The current root worker already resolves versioned field routes to their matching cache, and fresh root navigation requests the current release. No stale worker defect was reproduced. The release uses a new shell and matching map version without clearing browser data or changing the existing worker policy.

Locate now reuses the active Map iframe and displays a single selected waypoint marker with the existing waypoint popup. It centers at the current zoom and preserves the basemap, active overlays and saved preferences. It cancels pending startup GPS centering, pauses GPS follow and waits for any in-progress Leaflet zoom transition before centering. The popup still starts ordinary GPS guidance. Saved points, synchronization, local audio and offline map storage are unchanged.

Four mobile and desktop waypoint regression cases and three worker and production-link test files passed. Staged and live Chromium with synthetic records verified the current Map route, Satellite and State Game Lands layer retention, zoom retention, consecutive Locate actions after disconnecting, and starting and stopping waypoint guidance. Physical handset testing was outside these checks.

Source `9fb1880`, production `17507ef`, rollback `rollback-1.3.51` at `f99ce09`. Custom domain and HTTPS retained. Cost $0. [Production](https://keystonefieldcraft.com/) · [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50962003009) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.51)

## Production 1.3.51 · Personal Wildlife Calls library

The Field Guide now opens directly to the seven existing Wildlife Calls categories. Download Sounds, the built-in catalog and served audio assets, and Listen at the Source and other external sound links were removed. The Pennsylvania electronic-calling guidance and official regulations link remain. Saved source credits remain as text alongside their recordings.

The existing IndexedDB database and record format were preserved. No migration or automatic audio deletion runs. Personal MP3, WAV and M4A imports, previously saved downloads, offline playback, Play, Pause, Stop, Repeat, Volume, rename, move and confirmed delete continue through the existing local library. Audio still uses the operating system’s selected output, including Bluetooth where available. No audio research, sourcing or processing was performed.

Four focused browser regressions passed. Staged and live desktop and mobile-profile Chromium checks covered a previously saved catalog record, a personal WAV import, disconnected playback controls, rename, move and explicit deletion. The retired public audio URL returned HTTP 404. Physical Bluetooth hardware and native Safari were outside these checks.

Source `9ffd824`, production `f99ce09`, rollback `rollback-1.3.50` at `3f13206`. Cloud data, custom domain and HTTPS settings were left intact. Cost $0. [Production](https://keystonefieldcraft.com/) · [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50951294795) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.50)

## Production 1.3.50 · Whitetail audio benchmarks

Wide World of Hunting's benchmark HTML exposes these 12 exact WAV references. All returned HTTP 200 with WAV content and decoded end to end. They are 16-bit mono PCM at 11.025, 22.05 or 44.1 kHz. Signal levels vary. Seven clips contain samples at digital full scale, which leaves no peak headroom in those files. Call labels are the publisher's. Recording conditions and animal-versus-demonstration provenance could not be independently verified. [Benchmark page](https://wideworldofhunting.com/soundsofwhitetail/WhitetailDeerSounds.htm)

| Original recording | Duration | Sample peak |
|---|---:|---:|
| [Contact Calls](https://wideworldofhunting.com/soundsofwhitetail/nonagressive/contact45kb.wav) | 1.04 s | 0.0 dBFS |
| [Doe Grunt](https://wideworldofhunting.com/soundsofwhitetail/nonagressive/doegrunt17kb.wav) | 0.38 s | -13.2 dBFS |
| [Buck Grunt](https://wideworldofhunting.com/soundsofwhitetail/nonagressive/bkgrunt12kb.wav) | 0.26 s | -2.8 dBFS |
| [Tending Grunt](https://wideworldofhunting.com/soundsofwhitetail/nonagressive/tending369kb.wav) | 4.28 s | -0.1 dBFS |
| [Buck Bawl](https://wideworldofhunting.com/soundsofwhitetail/nonagressive/bawl98kb.wav) | 1.13 s | 0.0 dBFS |
| [Sparring](https://wideworldofhunting.com/soundsofwhitetail/nonagressive/sparring286kb.wav) | 13.26 s | 0.0 dBFS |
| [Rage Grunts](https://wideworldofhunting.com/soundsofwhitetail/nonagressive/rage176kb.wav) | 4.07 s | 0.0 dBFS |
| [Estrus Bleat](https://wideworldofhunting.com/soundsofwhitetail/nonagressive/estrusbleat41kb.wav) | 0.93 s | 0.0 dBFS |
| [Breeding Bellow](https://wideworldofhunting.com/soundsofwhitetail/nonagressive/bellow170kb.wav) | 3.95 s | 0.0 dBFS |
| [Sniff](https://wideworldofhunting.com/soundsofwhitetail/agressive/sniff26kb.wav) | 0.59 s | -5.1 dBFS |
| [Wheeze](https://wideworldofhunting.com/soundsofwhitetail/agressive/wheeze56kb.wav) | 1.30 s | -3.1 dBFS |
| [Aggressive Rattling](https://wideworldofhunting.com/soundsofwhitetail/agressive/rattle324kb.wav) | 15.00 s | 0.0 dBFS |

The publisher’s site-wide copyright notice permits personal viewing or interaction and expressly forbids duplication. Its local footer copyright link returns 404. Wildlife Calls links to the originals for listening and the working site-wide notice. The app does not host, cache or import these recordings automatically. Existing MP3, WAV and M4A imports remain available for files the user has permission to save. [Publisher notice](https://wideworldofhunting.com/copyright_information.htm)

Comparable dedicated sources are NWTF’s labeled turkey call page, FOXPRO’s predator sample and small-game listings, and Cornell Lab’s American Crow sound guide. NWTF’s plain hen yelp, kee-kee run and fly-down examples each decoded from the publisher MP3. FOXPRO’s free catalog exposes sample and download controls through its own interface. Formats and reuse rights vary, so these are external references. HME returned HTTP 403. No general observation archive searches, audio processing, outreach or paid service were used. [NWTF](https://www.nwtf.org/content-hub/the-sounds-of-the-wild-turkey) · [FOXPRO sample library](https://www.gofoxpro.com/products/soundpacks/free-sounds) · [FOXPRO small-game listings](https://www.gofoxpro.com/top-50-sounds) · [Cornell crow audio](https://www.allaboutbirds.org/guide/American_Crow/sounds)

Staged and live desktop and mobile-profile Chromium verified all 12 hrefs, comparative links, no automatic publisher requests and playback of a synthetic WAV through the unchanged local importer. Four guide and download regression cases passed. No benchmark recordings or new audio assets were deployed. Production `3f13206` from source `f10ee06`. Cost $0. [Live app](https://keystonefieldcraft.com/) · [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50944921843) · [Rollback to 1.3.49](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.49)

## Production 1.3.49 · Curated wildlife audio

Download Sounds now offers seven level-matched field excerpts (688,676 bytes total): whitetail fawn contact bleat, wild turkey gobble, clucks and purr with clucks, coyote lone howl, gray squirrel distress and American crow mobbing calls. Source, author, license, excerpt offsets and processing credits remain on each entry. The active download list omits lower-quality recordings. The 41 previous audio files remain at their existing URLs for older builds, and previously saved recordings and personal imports remain in the same local library. The excerpts use separate IDs so they cannot overwrite older downloads. Pennsylvania guidance and the device audio output path are unchanged.

The pass used source annotations, spectrograms and decoded level measurements to select short stretches with foreground calls. Filtering, fades and restrained peak control preserved timing and pitch. All seven files decoded cleanly, measured −25.19 to −22.33 LUFS integrated and peaked at or below −3.47 dBTP. A synthetic tone check provided no credible replacement for real call timbre or cadence. The sparring recording remained too faint and noisy, and no clean, licensed exact buck grunt, tending grunt, adult doe or estrus bleat, snort-wheeze, turkey yelp, cutting, kee-kee or fly-down cackle, coyote challenge howl, pup distress or rabbit distress passed the gate. No manufacturer or recordist was contacted.

Four focused browser regressions passed. Staged and live desktop and Android-profile Chromium checked on-demand downloads, deduplication, import preservation and offline playback. The live suite also held Repeat through the end of a clip. All seven public audio files matched the tested bytes. Bluetooth output continues through the operating system. Physical Bluetooth playback and native Safari were outside verification.

Source `1b026f1`, production `5b492f0`, rollback `rollback-1.3.48` at `33ed1b8`. No domain, HTTPS, sync or data schema changes. Cost $0. [Production](https://keystonefieldcraft.com/) · [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50922412279) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.48)

## Production 1.3.48 · Targeted priority wildlife calls

One exact gap was filled. StratiAudio’s Freesound recording 854418 documents a single Midwestern coyote howling in response to a distant ambulance siren. The recordist identifies the security-camera source and disclosed processing. The individual item is CC BY 4.0. The 24.92-second MP3 preview is hosted byte-for-byte, with the licensed source and recordist credited. Full decode passed. Level analysis measured −0.3 dBFS peak and −18.8 dBFS mean, and a spectrogram showed multiple distinct voiced passages. The label retains the siren context. [Source and individual license](https://freesound.org/people/StratiAudio/sounds/854418/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Whitetail deer

| Priority call | Result |
| --- | --- |
| Buck grunt | Still open. Exact Freesound and Internet Archive terms produced no eligible isolated adult-male grunt. Freesound 326267 is a composite video-game roar using a cough and some deer audio, under CC BY-NC. |
| Tending grunt | Still open. Freesound 635911 is a CC0 pig recording returned by the targeted query. A usable clip would require witnessed buck and tending context. |
| Adult doe bleat | Still open. Candidate iNaturalist 411636607 describes a doe with two older offspring observed after recording. The exact caller and call type are uncertain. |
| Estrus bleat | Still open. The doe-and-offspring clip provides no reproductive context, and no individually licensed exact demonstration was verified. |
| Snort-wheeze | Still open. The existing doe alarm recording documents repeated snorts after detecting an observer. It does not establish a buck snort-wheeze. |
| Antler rattling | Already supplied by `inat-1664035`. Actual observed bucks sparring, with a background siren disclosed. |

[Composite roar exclusion](https://freesound.org/people/iSaria/sounds/326267/) · [Pig result exclusion](https://freesound.org/people/mricken1/sounds/635911/) · [Doe group](https://www.inaturalist.org/observations/411636607) · [Alarm](https://www.inaturalist.org/observations/239635624) · [Antler rattling](https://www.inaturalist.org/observations/320108453)

### Wild turkey

| Priority call | Result |
| --- | --- |
| Hen yelp | Still open. NWTF supplies a specifically labeled plain hen yelp, but the audio page gives no individual redistribution grant. The two Paul Driver trial leads XC786182 and XC770958 are generic calls under CC BY-NC-SA. |
| Cutting | Still open. NWTF supplies a labeled example without a verified redistribution grant. The catalog’s clucks and nervous calls were left under their source labels. |
| Purr | Already supplied by CC0 `inat-727934`, a soft purr with clucks. Prior XC70534 remains CC BY-NC-ND. |
| Kee-kee run | Still open. Freesound 852644 is CC0 and labeled “Kee-Kee Run,” but the recordist describes only high chirps. Its 1.46-second spectrogram shows repeated sustained motifs with no clearly established terminal yelp. NWTF’s exact example has no verified redistribution grant. |
| Assembly call | Still open. NWTF supplies an old hen assembly yelp with no verified reuse grant. An Internet Archive compilation hit did not establish rights and provenance for a specific assembly call. |
| Fly-down cackle | Still open. NWTF’s labeled clip has no verified redistribution grant. XC586568 documents roost calls with wing noise and is CC BY-NC-SA. It is insufficient as an exact licensed fly-down cackle. |

[NWTF listening references](https://www.nwtf.org/content-hub/the-sounds-of-the-wild-turkey) · [XC786182](https://xeno-canto.org/786182) · [XC770958](https://xeno-canto.org/770958) · [Existing purr](https://www.inaturalist.org/observations/165915070) · [Freesound 852644](https://freesound.org/people/TheKingOfGeeks360/sounds/852644/) · [XC586568](https://xeno-canto.org/586568)

### Predators and other wildlife

| Priority call | Result |
| --- | --- |
| Coyote lone howl | Added `fs-854418`, CC BY 4.0. One documented animal responding to a siren. iNaturalist 335684254 alternatives were very quiet, with −60.4 dBFS mean for file 1747731. |
| Challenge bark/howl | Still open. Existing generic barks and howls and NPS group recordings do not establish a challenge context. |
| Pup distress | Still open. Pack yips and group howls do not identify a distressed pup or its age. |
| Cottontail distress | Still open. No targeted candidate established an eastern cottontail, distress context and reusable rights together. |
| Jackrabbit distress | Still open. Targeted Freesound returned no result and Internet Archive had no matching audio item. No eligible species-confirmed clip was verified. |
| Rodent distress | Already supplied by `inat-2221591`. A documented eastern gray squirrel during predation, with that context in the label. |
| Rabbit vocalizations | Still open. Rabbit squeal searches produced no species-confirmed, individually licensed recording. The Eastern Cottontail iNaturalist research-grade license screen had no available result. |
| Black bear vocalizations | Still open. The North American Bear Center supplied exact listening examples with no verified reuse grant. iNaturalist 165140438 offers CC BY but provides no observer call description, and file 722623 measured −53.3 dBFS mean. The NPS Yellowstone bear archive describes grizzly audio. |

[Quiet coyote alternative](https://www.inaturalist.org/observations/335684254) · [Existing rodent distress](https://www.inaturalist.org/observations/413230167) · [NPS Yellowstone audio](https://www.nps.gov/yell/learn/photosmultimedia/soundlibrary.htm) · [Bear Center examples](https://bear.org/bear-facts/vocalizations/) · [Black bear candidate](https://www.inaturalist.org/observations/165140438)

The search used exact call terms plus targeted variants, item pages, and recording-level metadata. Internet Archive produced no rights-cleared exact addition. Openverse requests failed in this environment. Cornell Macaulay’s request process and the Museum für Naturkunde sound archive did not establish an item-level grant for an exact priority clip during this pass. No human-operated demonstration met both identification and redistribution criteria. HME’s catalog and terms requests returned HTTP 403 or 503. Original recordists and redistribution rights could not be verified, so HME remains an external source. [Macaulay media requests](https://macaulaylibrary.org/how-to/request-media/) · [Tierstimmenarchiv](https://www.museumfuernaturkunde.berlin/forschung/sammlung/tierstimmenarchiv) · [HME](https://www.hmeproducts.com/sounds-download/)

Production now has 41 recordings, totaling 15,844,666 bytes (15.11 MiB). All 40 previous file bytes, catalog metadata and IDs were verified unchanged. Four focused Field Guide and download browser tests passed. Staged and public desktop and mobile-profile Chromium verified the new attribution, one same-origin request, single saved entry, exclusion from the install cache, and playback after an offline reload. The live audio matched the inspected preview byte-for-byte. Native Safari and physical devices were outside this check.

Source `666e81f`, production `33ed1b8`, rollback `rollback-1.3.47` at `5d7c760`. Pennsylvania restrictions, domain and HTTPS settings were retained. Cost $0. [Production](https://keystonefieldcraft.com/) · [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50919381101) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.47)

## Production 1.3.47 · Wildlife sound library expansion

Field Guide → Wildlife Calls → Download Sounds contains 40 distinct field recordings across 13 species. The complete catalog totals 15,296,541 bytes (14.59 MiB). All audio is served from the existing Pages origin on demand and excluded from the required installation cache. Individual and category downloads, stable duplicate IDs, local IndexedDB playback and manual imports remain available. The three previous downloadable IDs are unchanged. HME remains an external link.

| Species | Recordings |
| --- | ---: |
| White-tailed deer | 5 |
| Wild turkey | 8 |
| Coyote | 4 |
| Red fox | 4 |
| Gray fox | 2 |
| Bobcat | 2 |
| Eastern gray squirrel | 3 |
| American crow | 3 |
| Raccoon | 3 |
| Barred owl | 1 |
| Great horned owl | 2 |
| Eastern screech-owl | 1 |
| Northern saw-whet owl | 2 |
| **Total** | **40** |

Individual licenses comprise 20 CC BY 4.0, 13 CC0 1.0, four CC BY-SA 3.0, two CC BY-SA 4.0 and one U.S. public-domain NPS recording. Credits, original source and license remain available in the catalog and saved library. The source files were converted to mono MP3 with no cuts or pitch changes. License and observed call context were checked against item metadata and recordist descriptions. FFmpeg screened decoded duration and levels. All released MP3s decoded end to end and had distinct file hashes. Field background noise varies. [Commons turkey example](https://commons.wikimedia.org/wiki/File:Meleagris_gallopavo_-_Wild_Turkey_XC136045.ogg) · [NPS coyote source](https://www.nps.gov/yell/learn/photosmultimedia/sounds-coyote.htm) · [iNaturalist alarm-snort example](https://www.inaturalist.org/observations/239635624) · [Xeno-canto sample](https://xeno-canto.org/136045)

Priority calls without a release-quality, specifically labeled and eligible file were buck and tending grunts, adult doe bleat, snort-wheeze, turkey hen yelp, cutting, kee-kee and assembly call, and coyote lone howl, challenge bark and pup distress. Rabbit and black bear recordings also remain unavailable. The catalog includes eastern gray squirrel distress documented during predation. Labels leave unverified behavioral contexts open. Xeno-canto leads did not clear the exact-call and permissions screen together. The checked USFWS and USGS routes yielded no eligible item. Pennsylvania electronic-calling guidance remains in the existing category pages.

Four mobile and desktop browser regression cases passed. Staged and public Chromium checks verified no audio fetched during install, blocked-download fallback, individual and batch downloads, duplicate prevention, saved imports, and playback after a disconnected reload. All 40 live audio files matched the staged bytes. Browser emulation covered mobile and desktop. Physical devices and native Safari were outside verification.

Source `926ad8c`, production `5d7c760`, rollback `rollback-1.3.46` at `2310121`. Custom domain and HTTPS remained in place. Cost $0. [Production](https://keystonefieldcraft.com/) · [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50916560740) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.46)

## Production 1.3.46 · Wildlife Calls downloads

Field Guide → Wildlife Calls → Download Sounds opens the source catalog grouped by species and call type. Three original-provider MP3s from Wikimedia Commons support individual downloads and Turkey Download All. File names, category and attribution are saved automatically in the existing browser IndexedDB library. Requests stream progress and batch downloads run sequentially. Stable catalog IDs prevent duplicate stored recordings, including recordings renamed or moved to another category. Existing manual MP3 import and playback are preserved. The importer also accepts the original WAV and M4A formats used by fallback sources, subject to the browser’s audio support.

The directly downloadable recordings are Jonathon Jongsma’s gobble XC136045, nervous calls and foraging XC104532, and agitated juvenile calls XC104533. Their catalog pages identify CC BY-SA 3.0, and the provider MP3s returned an audio response with CORS permission. The records retain source, author and license. Keystone does not alter or host the clips. [Gobble](https://commons.wikimedia.org/wiki/File:Meleagris_gallopavo_-_Wild_Turkey_XC136045.ogg) · [Nervous calls](https://commons.wikimedia.org/wiki/File:Meleagris_gallopavo_-_Wild_Turkey_XC104532.mp3) · [Juvenile calls](https://commons.wikimedia.org/wiki/File:Meleagris_gallopavo_-_Wild_Turkey_XC104533.mp3)

The catalog links to the original clips for the CC0 fawn, wild turkey clucks and red fox cry from iNaturalist, plus the public-domain NPS coyote group howl. These original files were accessible but omitted the CORS permission needed for a cross-origin in-app download. The red fox cry is labeled without inferring distress. HME returned HTTP 403 and no redistribution permission was verified. HME remains an external link. Categories without a verified catalog item still support personal imports. No recording was bundled, mirrored or proxied. [iNaturalist fawn](https://www.inaturalist.org/observations/377032898) · [Turkey clucks](https://www.inaturalist.org/observations/165915070) · [Red fox](https://www.inaturalist.org/observations/406389768) · [NPS coyote](https://www.nps.gov/yell/learn/photosmultimedia/sounds-coyote.htm) · [HME](https://www.hmeproducts.com/sounds-download/)

Four focused browser regressions passed. Staged and public Chromium desktop and Android-profile checks downloaded all three actual files, inspected progress and request counts, confirmed fallback after a blocked request, and played audio after a disconnected reload. Existing imported audio remained available and manual MP3 import still worked offline. Physical-device and native Safari testing were outside the scope of these checks.

Source `7db4970`, production `2310121`, rollback `rollback-1.3.45` at `d12d3ad`. Custom domain and HTTPS enforcement were preserved. Additional cost $0. [Production](https://keystonefieldcraft.com/) · [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50914081176) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.45)

## Production 1.3.45 · Wildlife Calls

Field Guide → Wildlife Calls adds seven searchable categories. Each supports importing single or multiple MP3s, renaming, moving between categories, deleting, and seeing total local audio usage. An IndexedDB store keeps recordings in the browser for offline playback. Audio uses one shared player with Play, Pause, Stop, Repeat and Volume. The device selects the output, including paired speakers. On devices that reserve volume control for the system, use the device volume buttons. Playback stops when leaving the guide or map.

The category pages summarize the electronic-caller rules checked in the official 2026–27 PGC digest. Deer and turkey playback is educational. The digest lists limited hunting exceptions for bobcats, coyotes, foxes, raccoons, crows and snow geese in the conservation season. Users should check applicable species and season rules. HME's page returned HTTP 403 during review and redistribution permission could not be verified. The guide links to HME and includes no HME or other bundled recordings. [PGC digest](https://www.pa.gov/content/dam/copapwp-pagov/en/pgc/documents/hunttrap/law/pa%20game%20hunttrap%20digest%2026-27.pdf) · [HME sound library](https://www.hmeproducts.com/sounds-download/)

Staged and live desktop, Android-profile and iPhone-profile Chromium checks played two generated MP3 fixtures, verified playback controls and only one active track, renamed and moved a recording, and played and deleted it after a disconnected reload. Deletion survived a second reload. No HTTP audio upload was used. Six Field Guide and SOS browser checks and eight worker and synthetic sync checks passed. Playwright WebKit could not run with the host libraries available. Physical Android, Safari on iPhone and Bluetooth output were outside verification.

Source `9616b6b`, production `d12d3ad`, rollback `rollback-1.3.44` at `377af36`. Existing saved records, SOS, synchronization and custom-domain settings were preserved. GitHub Pages reported HTTPS enforced and the certificate approved. No added cost or app dependencies. [Production](https://keystonefieldcraft.com/) · [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50911904399) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.44)

## Production 1.3.44 · Emergency SOS

The compact map SOS control prepares an emergency message after a three-second hold and release. A short tap or keyboard activation instead opens an explicit confirmation with immediate Call 911 access. Map Tools → Settings → Emergency SOS saves a name and multiple numbers only in local browser storage. Test mode labels the prepared text as a test and hides Call 911. No message is transmitted by the app.

The existing GPS controller supplies its best available remembered fix while a one-shot reading is requested. The text includes coordinates, estimated accuracy in meters, UTC fix time and a Google Maps link where a fix exists. Last-known fixes include their age. An unavailable fix does not produce coordinates. The app prepares messages offline after its offline files are present. A native messaging handler and messaging service are required to send. No background tracking, automatic dispatch, satellite access or delivery confirmation was added.

Android-style and desktop SMS links use the RFC 5724 body parameter. Android offers both grouped and individual links. iPhone and iPad use Apple's documented recipient-only link and instruct the user to copy and paste, avoiding reliance on unsupported message-body parameters. Manual select and copy is available if clipboard access fails. Actual native composer behavior varies by device and app. [SMS URI specification](https://www.ietf.org/rfc/rfc5724.txt) · [Apple SMS links](https://developer.apple.com/library/archive/featuredarticles/iPhoneURLScheme_Reference/SMSLinks/SMSLinks.html)

Staged and live Chromium checks covered a simulated Android fresh fix and disconnected reload, an iPhone-profile stale fix, and desktop GPS denial. They verified touch hold and cancellation, explicit confirmation, recipient link formats, timestamp, accuracy, test text and copy fallback. Four focused browser cases passed with two profile-specific skips. Three worker and production-link test files passed. No real messages or calls were made. Physical GPS, native app handoff and carrier delivery were outside the test. No live accounts or records were used.

Source `f4ed7ec`, production `377af36`, rollback `rollback-1.3.43` at `8629a27`. Custom-domain and HTTPS settings were left in place. Pages reported HTTPS enforcement off and certificate state `dns_changed` before publishing, while the HTTPS URL remained available. Additional cost $0. [Production](https://keystonefieldcraft.com/) · [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50859053912) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.43)

## Production 1.3.43 · Reading Topographic Maps

The Field Guide adds seven searchable lessons covering contour fundamentals, terrain forms, hunting interpretation, Pennsylvania mountain examples, map layers, navigation and illustrated exercises. Seven original contour and profile diagrams illustrate the same content in the guide and the eight-page Letter PDF. Pennsylvania examples are map-reading exercises. The guide separates measured topography from deer behavior and access assumptions. NOAA, DCNR and Penn State reference links responded during verification. The USGS host returned HTTP 403 from this environment, so direct access to those links could not be reconfirmed.

Six focused mobile and desktop Chromium cases and eight worker and synthetic sync checks passed. Confirmed the page count, printed exercise content and diagram layout. A staged build and the live custom domain both passed disconnected reload, exercise rendering and PDF download after offline assets were cached. No saved-data schema, synchronization logic, custom-domain or DNS settings were changed. The live HTTPS URL served the release. During verification GitHub Pages reported HTTPS enforcement off and certificate state `dns_changed` while the domain remained verified. No Pages settings were edited by this deployment.

Source `756f27b`, production `8629a27`, rollback `rollback-1.3.42` at `76827be`. Cost $0. [Production](https://keystonefieldcraft.com/) · [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50817427375) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.42)

## Production 1.3.42 · Property access and mobile navigation

Select Property now exposes Add Property through the existing save and sync path. Show on map and Clear Selection remain available. The picker preserves its pending selection when another same-origin document receives a storage update. Mobile production now keeps the bottom navigation fixed across Map, Saved and Journal and reserves its space above the map. Desktop retains its existing layout.

Staged and live Chromium checks passed in mobile portrait, mobile landscape and desktop. They covered adding a property, rejecting a case-insensitive duplicate, preserving a saved boundary and waypoint, reload, Journal scrolling, tab changes and browser Back. Nine worker and synthetic synchronization checks passed. No live account was modified. Physical handset testing was outside these checks.

Source `8c9201e`, production `76827be`, rollback `rollback-1.3.41-domain` at `c0d7c1e`. The custom domain and HTTPS configuration were preserved. Cost $0. [Production](https://keystonefieldcraft.com/) · [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50712749142) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.41-domain)

## 1.3.41 · Domain-compatible build deployed, domain cutover pending

The owner confirmed personal noncommercial use, completed backups, and accepted a fresh local setup. Migration utilities and mandatory transfer of old local-only data are no longer prerequisites for this owner. The existing production URL now serves the compatible 1.3.41 build from commit `c13f831`, based on source `93cb53b`. Confirmed the live shell references the matching map file and verified the map and Layers in two desktop sizes and phone portrait and landscape emulation. Pages still reports no custom domain. The production rollback is `pre-domain-launch-1.3.41`. [Live app](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50691594022) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/pre-domain-launch-1.3.41)

Live Supabase catalog inspection confirmed RLS on `sync_heads` and `backup_snapshots`. Authenticated reads and inserts require `auth.uid() = user_id`. Sync-head updates enforce ownership before and after the update. Nine focused tests passed, including synthetic account isolation, conflict handling, offline reconnect, deletion and rollback. No account, stored record, schema or policy was changed. Live sign-in, confirmation delivery and end-to-end sync on the new hostname remain unverified. The connected Supabase tools provide database inspection but no project Auth configuration operation. In Supabase **Authentication → URL Configuration**, add `https://keystonefieldcraft.com/index.html` and retain the current `https://wgkimmel-coder.github.io/PA-HuntScout/index.html` callback. Leave Site URL on the current site until cutover so the existing flow and rollback keep working. At cutover, sign in again and link the new browser origin once to the existing account. [Supabase redirect settings](https://supabase.com/docs/guides/auth/redirect-urls)

Personal noncommercial use meets Open-Meteo’s purpose condition, subject to its published limits and attribution. The app’s offline packages do not bulk-download OpenStreetMap tiles or Mapterhorn imagery. The offline downloader uses USGS topo, elevation and optional hydrography, and also offers separately selected state boundary, road, trail, parking and gate data. Personal use does not establish permission to store those optional agency records. Leave those options unchecked where the exact layer permissions remain unresolved. Use online map layers under their respective attribution and traffic conditions. No offline permission was inferred for Esri tiles, and Photon remains a limited demo service. [Open-Meteo terms](https://open-meteo.com/en/terms) · [OSM tile policy](https://operations.osmfoundation.org/policies/tiles/) · [Mapterhorn attribution](https://mapterhorn.com/attribution) · [Dataset review](GEOSPATIAL_PROVIDER_REVIEW.md)

In GitHub account **Settings → Pages**, request the domain verification TXT value. In Spaceship, open **Advanced DNS** for `keystonefieldcraft.com` and enter that TXT record at the host GitHub specifies. If the domain uses other authoritative nameservers, apply the record there. Complete GitHub ownership verification, then coordinate the GitHub repository Pages custom-domain setting and the Spaceship apex A and optional AAAA records from the checklist below. Preserve existing unrelated records. Enable Enforce HTTPS after GitHub validates the configuration and issues the certificate. Keep the current Pages configuration until the owner and DNS are ready. No custom-domain activation, DNS change or paid service was used.

## 1.3.41 · Official domain launch readiness

**Cutover is blocked by migration readiness.** Production remains on GitHub Pages at its original URL. Pages reports branch `main`, folder `/`, HTTPS enforced and no custom domain. A public resolver returned `34.216.117.25` for the proposed apex during this check. Registrar access and control of the domain were outside the verification. No DNS, Pages, Supabase or production changes were made.

### Application and accounts

- The built shell uses relative local assets and iframe paths. Both service workers derive their URLs and cache keys from their registration scopes. The production manifest uses relative start URL, ID, scope and icons. Chromium verified the existing build under `/PA-HuntScout/` and the prepared candidate under `/`. The test loaded the map iframe, activated both workers, fetched the manifest icons and reopened Layers after a disconnected reload at the root. A two-origin fixture demonstrated that existing local keys were isolated. Three existing production link and worker tests passed. These checks used loopback and synthetic data.
- The current release hard-codes the signup email confirmation redirect to the GitHub Pages project path. The unshipped candidate resolves `index.html` against the current app URL, producing the right destination under both paths. For cutover, add the exact `https://keystonefieldcraft.com/index.html` Supabase Auth redirect while retaining `https://wgkimmel-coder.github.io/PA-HuntScout/index.html` during migration and rollback. Set the Supabase Site URL to `https://keystonefieldcraft.com` at cutover once the destination works. Existing sign-in uses email and password. The new origin requires fresh sign-in and one-time device linking to the same account. Keep the existing Supabase project, tables, row policies and backups. Current production redirect allow-list, confirmation email delivery and account isolation were not live-tested or changed. [Supabase redirect settings](https://supabase.com/docs/guides/auth/redirect-urls)
- The current device link reads the existing sync head for the authenticated user. An empty new device with a valid cloud head pulls that copy. A populated local copy that differs from the cloud can prompt for a choice. Its backups and revision checks are not a record-by-record merge. Back up and reconcile the old copy before linking, verify the correct account with a disposable test fixture, and compare the resulting records before approving any conflict resolution. No private records, credentials or session state were read or copied.

### What must cross origins

| Data | Existing storage and migration path |
| --- | --- |
| Waypoints, properties, journal and fields in the main records object | `pahuntscout1`. Export privately from Settings on the old URL and verify the cloud head where linked. On the new URL, pull a verified cloud copy or use the local JSON restore for unsynced records after comparing backups. Restore replaces the current records object. Avoid restoring over a newer cloud copy. |
| Recorded tracks and interrupted recordings | Local Storage, `keystone-recorded-tracks-v1:` plus the field path. Current cloud sync and normal JSON backup omit them. No supported bulk export and restore was found. A verified transfer path is required before switching a browser with tracks. |
| Imported KML/KMZ layers | Local Storage, `keystone-kml-layers-v1:` plus the field path. Reimport the original files and reapply layer visibility. If any original files are unavailable, preserve the old browser copy and arrange a verified transfer before cutover. |
| Offline areas | IndexedDB, `keystone-field-preview-maps:` plus the field path. Includes downloaded map images, elevation and selected overlays. List the existing areas privately, download them again at the new origin, verify coverage and reload disconnected. Any required download that cannot be recreated needs a verified transfer path. |
| Map preferences and temporary state | Local keys for field settings, last map center, map orientation and last offline area use the field path. Save a private reference of persistent preferences and reapply them. Forecast cache and app caches can rebuild. The installed PWA and service-worker caches are origin-scoped. Sign in again and reinstall the PWA from the new URL only after verification. |

The field path changes from `/PA-HuntScout/field/` to `/field/` in addition to the hostname change. GitHub Pages can redirect the old Pages URL once the custom domain is active, so complete exports and inventory **before** saving the custom domain. Keep the original browser profile, installation and exports until the migration is verified. Browser storage was not modified on either public hostname.

### Exact GitHub Pages and DNS settings for the approved cutover

1. At GitHub account Settings → Pages, verify ownership of `keystonefieldcraft.com` using the GitHub-generated TXT value at `_github-pages-challenge-wgkimmel-coder.keystonefieldcraft.com`. Keep the verification record. Domain ownership and the actual challenge value must come from the owner’s GitHub account. [GitHub domain verification](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
2. Once the migration and provider checks below pass, keep repository Settings → Pages set to **Deploy from a branch**, `main`, `/ (root)`. Set **Custom domain** to `keystonefieldcraft.com`. GitHub writes `CNAME` for a branch-published site. Check the saved value and the resulting file on `main`.
3. At the registrar, replace conflicting apex web records with four `A` records for `@` pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`. If serving IPv6, add the matching four `AAAA` records at `@` pointing to `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153` and `2606:50c0:8003::153`. For the optional `www` alias, set `www CNAME wgkimmel-coder.github.io.`, with no repository path. Preserve unrelated email and verification records. Wait for GitHub to validate DNS and provision the certificate, then enable **Enforce HTTPS**. [GitHub Pages DNS and HTTPS instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
4. Verify HTTPS at the apex, the signup confirmation URL, fresh and existing account sign-in, device linking, offline reload, the migrated inventory and live providers with the actual origin. Save current DNS values before the change. If rollback is needed, remove the Pages custom domain and its generated `CNAME`, restore the prior web DNS records and prior Supabase Site URL, and redeploy the retained production commit if needed. Keep both sets of local records and exports while DNS propagates.

### Public provider permissions

| Provider | Launch condition |
| --- | --- |
| Open-Meteo | Free service is noncommercial, requires attribution and has published request ceilings. Confirm the intended public launch qualifies and remains within those ceilings. Existing code uses it as weather fallback. [Terms](https://open-meteo.com/en/terms) |
| OpenStreetMap tiles and Photon | OSM public tiles require visible attribution, a valid web referrer, and compliant caching. Offline bulk downloads from these tiles are prohibited. Photon’s demo permits reasonable use and may throttle or withdraw it. Verify actual traffic fits both policies and make no availability commitments. [OSM tile policy](https://operations.osmfoundation.org/policies/tiles/) · [Photon demo policy](https://github.com/komoot/photon#demo-server) |
| Mapterhorn | Existing 3D viewer displays the attribution link. Verify imagery and elevation source-specific credits and usage conditions before expanding distribution. The free public endpoint has no guaranteed service level. [Mapterhorn attribution](https://mapterhorn.com/attribution) |
| Federal and Pennsylvania mapping services | Keep USGS/NWS and agency credits. Public service reachability does not establish blanket rights for third-party content, public packaging or offline redistribution. The existing review found no express blanket offline redistribution grant in the inspected PGC and DCNR metadata. Resolve the exact PGC, DCNR, PFBC, PASDA and Esri layer terms and CORS from the final origin before giving a public-launch clearance. Current GitHub usage and prior provider tests are not permission for a larger workload. [Provider review](GEOSPATIAL_PROVIDER_REVIEW.md) · [DCNR metadata](https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/State_Forests/MapServer/info/iteminfo?f=pjson) · [PGC metadata](https://pgcmaps.pa.gov/arcgis/rest/services/PGC/PGC_PUBLIC/MapServer/info/iteminfo?f=pjson) |

Owner actions before DNS changes are to verify domain ownership, confirm noncommercial use and any still-unresolved provider rights, and inventory old-origin data on each device. The outstanding technical acceptance is safe track transfer where tracks exist, recovery of any KML without originals and offline maps that cannot be recreated, plus live auth, isolation and sync checks using a disposable account. No new infrastructure or paid service was used. The current production rollback commit is `a0a6f4da0caf4227fa378884eb422e8eb60715c0`, retained at `pre-domain-launch-1.3.41`. [Current production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/pre-domain-launch-1.3.41)

## Production 1.3.41 · Desktop Layers menu height

The desktop Layers dropdown now uses the map frame height minus 60 px for the trigger and bottom clearance. The existing menu width limit, categories, layer controls and internal scrolling are preserved. The mobile Layers layout remains governed by its existing rules.

The production build and both worker test files passed. Staged Chromium comparisons against 1.3.40 measured 290 → 757 px at 1440 × 900 and 237 → 492 px at 1120 × 635, with the width still 280 px. Menu labels and mobile geometry matched the previous release. Live Chromium checks on the canonical URL confirmed the same desktop sizes, wheel scrolling inside the menu, basemap switching, closing the dropdown, and opening Layers in touch-emulated portrait and landscape. Physical device testing was outside this check.

Source commit `795d659`. Production commit `a0a6f4d`. Rollback tag `rollback-1.3.40` points to `b51eb0d`. Cost $0. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50689815281) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.40)

## Production 1.3.40 · Desktop layout cleanup

The embedded map repeated the production shell’s Map, Saved and Journal navigation and reserved a permanent 300–350 px sidebar. Desktop production now uses the shell navigation alone, a 36 px map header, compact controls and a full-width map. The existing Field Tools open in a collapsible right-side panel that leaves the map interactive. The phone layout keeps its existing controls and modal tools. No dependency, storage schema, synchronization logic or database changes were made.

Staged and public Chromium checks passed at 1440 × 900, 1120 × 635 and 960 × 740, with the map using the full viewport width. They covered opening and closing the panel, entering and returning from Find location, switching to Saved and back, and crossing the desktop/compact breakpoint with the panel open. Touch emulation passed at 390 × 844 and 844 × 390. The public screenshot shows decoded USGS tiles and the open panel. Focused browser regression returned seven passes and three profile-specific skips. All 84 unit and synthetic checks passed. The staged 1.3.39 → 1.3.40 update preserved synthetic records and a pre-existing offline area and passed backup export and restore and disconnected shell reload. Physical handset testing and real-account synchronization were outside these checks.

Source commit `0c2c7b3`. Production commit `b51eb0d`. Rollback tag `rollback-1.3.39` points to `c95a3ae`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50688601228) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.39)

## Production 1.3.39 · Final cleanup and stability

A cold map install previously depended on every guide photo and PDF downloading inside the service-worker install event. Core map, GPS, guide text and tool assets now install independently. The activated worker caches PDF and photo files in the background with bounded concurrency and caches them when accessed. Returning loads avoid refetching cached release assets. An unavailable asset can still require reconnection before it is usable offline.

The main worker keeps a previous shell, checks for the matching installed map release when offline, and serves exact-version cached iframe assets if the main worker receives the request. The field worker registration and offline download readiness are tied to the map version. No database migration is required. Existing archived Scout code and saved storage are preserved. Map popup content scrolls within the map viewport, obsolete Scout wording was removed from Offline maps, and the install button occupies space only when a native prompt is available. Map layout and bottom navigation retain their approved sizing.

A staged cold install passed with a forced guide-image HTTP 503. The 1.3.38 → 1.3.39 in-place browser test preserved a synthetic waypoint, property, journal entry, unknown legacy field, and an existing IndexedDB area. It verified backup export and restore and a disconnected reload. The staged mobile browser downloaded all four guide PDFs after disconnection. All 84 unit and synthetic checks passed, including the local sync rehearsal. All 44 live provider contracts passed through the configured network proxy. Physical Android installation and production synchronization with real accounts were not exercised.

The complete browser run yielded 120 passes, 22 skips and four failures. Three failures stop at the archived automated Scout starting-point action. The affected waypoint test had already passed its marker and popup checks. The remaining mobile offline-download case timed out under the concurrent suite and passed when run alone. No archived Scout behavior was promoted. GPS follow, breadcrumbs, heading, settings and the other active map and guide fixtures ran in the browser suite. These fixture checks do not establish real-time availability of every service or field coverage.

GitHub Pages run `50674177706` served matching HTML, the versioned map and both workers. On the canonical production URL, a fresh mobile browser verified disconnected map-shell reload and all four PDF downloads after both workers completed installation. The first offline attempt disconnected before the root worker had installed and failed. Live layers still depend on the relevant services and downloaded geography determines offline map coverage. [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50674177706)

Source commit `8ed223c`. Production commit `c95a3ae`. Rollback tag `rollback-1.3.38` points to `758eb68`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.38)

## Production 1.3.38 · Whitetail Research field guide

Field Guide → Whitetail Research adds ten searchable chapters covering seasonal and mature-buck movement, bedding, pressure, terrain, winds, feeding, breeding, weather and lunar evidence, and hunting myths. Each chapter separates findings, Pennsylvania mountain application, field considerations, study limitations, and references. Existing Journal and terrain and weather tools are linked by name as ways to inspect observations and conditions. No scoring, predictions, or scouting execution was added.

The evidence review drew on the existing curated primary-source knowledge base and rechecked the Penn State Extension project and hunting-season transcripts, the PGC species account, and publication records for the Wisconsin age and Oklahoma weather studies. The direct Deer-Forest Study site returned HTTP 403 again. The Extension accounts are described as local study design and individual examples. Quantitative results keep the sampled population and geography, including juvenile Pennsylvania dispersal, female-only Virginia mast observations, and Maryland adult male excursions. [Penn State project overview](https://extension.psu.edu/deer-and-forest-research) · [Penn State hunting-season examples](https://extension.psu.edu/white-tailed-deer-hide-and-seek) · [PGC species account](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/white-tailed-deer) · [Source catalog](research/whitetail-knowledge.json)

The existing PDF builder generates an 11-page Letter document from the same ten guide articles. The production build and six focused mobile and desktop browser cases passed. A disconnected staged mobile reload verified opening the guide, finding a topic through search, and downloading the 70,327-byte PDF. Mobile checks used device emulation. [PDF](https://wgkimmel-coder.github.io/PA-HuntScout/field/guide-pdfs/keystone-whitetail-research.pdf)

GitHub Pages run `50643126269` succeeded. The public guide module, PDF, map and service workers matched the staged artifacts. The production mobile browser verified the ten-topic list, article navigation, an official source link, search, and the PDF download. Offline verification used the staged build. [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50643126269)

Source commit `38d2c0b`. Production commit `758eb68`. Rollback tag `rollback-1.3.37` points to `08d6af7`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.37)

## Production 1.3.37 · Observation Patterns

Journal → Observation Patterns summarizes locally available `Deer sighting` records. It separates sighting records from reported animal totals, gives each chart its recorded sample size, and supports inclusive date and saved-property filters. Month and time use the timestamp as entered. Date-only records contribute to month counts and supply no time-of-day data. Optional buck and doe counts and wind and weather use existing structured values or explicit notes lines labeled `Bucks:`, `Does:`, `Wind:` or `Weather:`. General notes are not interpreted as observations. The patterns document recorded sightings without estimating population or movement probability.

View on Map displays temporary markers at valid recorded coordinates, with co-located records counted together and a Clear observations control. Property names without coordinates can contribute to location totals and are never geocoded into invented pins. The analysis does not write or upload records and works after an offline reload of the installed shell. Existing backup and synchronization logic is unchanged.

Two aggregation unit tests passed. Staged Chromium mobile and desktop checks used synthetic data to verify counts, missing values, date and property filters, exact map coordinates, marker removal, and offline reload with installed workers. The original synthetic local storage was compared after the checks.

GitHub Pages run `50639605012` succeeded and the public assets matched the build. The production mobile and desktop runs verified filtering, exact pins, offline Journal analysis after reload, and unchanged synthetic records. The field map worker did not finish a cold install within the production test window and the offline map frame reported a missing script. The staged installed-worker check passed without that error. The public run verified pins online and Journal analysis offline. [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50639605012)

Source commit `924f027`. Production commit `08d6af7`. Rollback tag `rollback-1.3.36` points to `da1b23f`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.36)

## Production 1.3.36 · Terrain Visibility

Map Tools → Terrain Visibility places a temporary observation point on the 2D map. Each tap moves the point. The height choices are 6, 10, 15, and 20 ft, initially 6 ft. The analysis radii are 100, 200, 300, and 500 yd, initially 200 yd. Green indicates ground that is theoretically visible, brown indicates obstruction by modeled terrain, and gray indicates missing or indeterminate elevation. Clear and Close remove the overlay and point. The tool does not write saved records.

The tool reuses the existing USGS 3DEP GeoTIFF adapter and compatible 10 m UTM downloads. It estimates ground-level sightlines in all directions by sampling each ray every half raster cell or less. It uses full compatible downloads first and can show gaps in partial downloaded coverage. Building, vegetation, and sub-grid obstructions are outside the terrain model. This is not a shooting safety tool. [USGS 3DEP](https://www.usgs.gov/3d-elevation-program)

Three unit tests and eight focused mobile and desktop Chromium checks passed. Tests covered flat terrain, blocked valleys, higher observer offsets, missing elevation, disconnected rendering from a seeded download, control changes and cleanup. The staged live Tremont check compared rendered pixels to five separate 3DEP point-sampled sightlines 300 m from the observer. Northeast and east were visible. Southwest, west, and northwest were obstructed. Browser tests used device emulation.

GitHub Pages run `50632277411` succeeded. The published shell, release-specific map, terrain module and service workers matched the staged build. On the canonical production URL, a mobile emulator repeated the five real Tremont sightline checks and verified Clear and Close. [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50632277411)

Source commit `332e909`. Production commit `da1b23f`. Rollback tag `rollback-1.3.35` points to `9b09090`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.35)

## Production 1.3.35 · Wind & Scent

Map Tools → Wind & Scent places a temporary stand on the 2D map. Another tap repositions it. Clear removes the marker and cone while leaving the tool open. Close exits the tool. Visualization distances are 100, 200, 300, and 500 yards, with 200 selected initially. The cone points 180° away from the meteorological wind-from bearing. Its fixed schematic width and selected distance are illustrative and do not model a measured plume, detection distance, or terrain airflow. The tool writes no saved records.

Weather mode reuses the Wind overlay's current NWS forecast and existing Open-Meteo fallback. It displays the provider, reported speed, wind-from and downwind directions, and forecast valid time in Eastern Time. Unavailable, expired, variable-direction and calm wind do not generate an invented cone. Manual mode uses the selected direction without a network request. Superseded requests are canceled. [National Weather Service](https://www.weather.gov/documentation/services-web-api) · [Open-Meteo](https://open-meteo.com/)

Two unit tests and eight focused mobile and desktop Chromium cases passed. The test calculation checked all eight directions and all four distances, and browser checks covered successful and unavailable weather, manual planning while disconnected, repositioning, Clear, Close, and the existing Measure, Elevation Profile and Wind tools. Staged mobile testing used live Open-Meteo data after NWS was unavailable and displayed SSW at 3 mph with the cone pointing NNE. Mobile checks used device emulation.

GitHub Pages run `50619669726` succeeded. Public HTML, the versioned map, the tool module and service workers matched the staged build. The canonical production URL repeated the live Tremont forecast, disconnected manual placement, repositioning, Clear and Close on the emulated mobile viewport. [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50619669726)

Source commit `71046a0`. Production commit `9b09090`. Rollback tag `rollback-1.3.34` points to `54b1614`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.34)

## Production 1.3.34 · Timber Harvest

Layers → Hunting → Timber Harvest is off by default and loads only mapped Pennsylvania records from USDA Forest Service FACTS. The overlay uses calendar-year age bands based on a reported completion date. Accomplished records without a usable date appear as unknown age. Planned records require a reported plan date and planned units with no documented completion and use a dashed outline. The interface includes adjustable opacity, a compact legend, and a details popup with year, treatment, acreage type, agency, and source.

The official FACTS metadata lists no access constraints and limits use for legal boundaries, title, ownership, jurisdiction, and restrictions. It describes self-reported federal work with incomplete spatial reporting. The live state envelope query returned zero mapped records meeting the explicit plan criteria. Planned styling and details passed with a synthetic record. No comparable authorized DCNR, PGC or PASDA feed with both polygon footprints and harvest status or completion dates was verified in the catalogs reviewed. DCNR’s habitat-opening layer contains habitat type and polygon area and has no harvest status or date fields. State Game Lands, State Forest and private harvests are outside this layer's verified coverage. No vegetation condition or regeneration stage is inferred from dates. [USFS FACTS metadata](https://data.fs.usda.gov/geodata/edw/edw_resources/meta/Actv_TimberHarvest.xml) · [USDA digital rights](https://www.usda.gov/about-usda/policies-and-links) · [USFS map service](https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_TimberHarvest_01/MapServer)

Two unit tests and eight focused mobile and desktop Chromium checks passed. The staged mobile viewport loaded 66 actual polygons in Allegheny National Forest and identified a 2023 overstory removal cut with source acreage and agency details. Mobile checks used device emulation.

GitHub Pages run `50618921897` succeeded. Published HTML, map, timber module and workers matched the staged release. The public mobile browser verified the 66 live records, a 2023 details popup, independent selector states for Remoteness, Slope Aspect and Historical Imagery, and toggle-off cleanup. [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50618921897)

Source commit `7e70712`. Production commit `54b1614`. Rollback tag `rollback-1.3.33` points to `0a8adec`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.33)

## Production 1.3.33 · Remoteness

Layers → Hunting → Remoteness is off by default. The adjustable overlay shows five straight-line distance bands from mapped roads and access points. It does not measure hunting pressure, walking difficulty, or legal access. It uses the existing PennDOT local and state roads, PGC Game Lands roads, parking and gates, DCNR seasonal roads and State Forest hiking access points, and USFS motor vehicle roads. USFS queries retain the existing fallback. This is a mapped-access measure with incomplete coverage of informal roads and access. [PennDOT via PASDA](https://mapservices.pasda.psu.edu/server/rest/services/pasda/PennDOT/MapServer) · [PGC via PASDA](https://mapservices.pasda.psu.edu/server/rest/services/pasda/PennsylvaniaGameCommission/MapServer) · [DCNR forest data](https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/State_Forests/MapServer) · [USFS motor vehicle use data](https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_MVUM_02/MapServer)

Queries extend at least 1,025 m beyond the viewport so offscreen features can affect the 1,000-yard result. Raster generation is capped at 150 × 150 samples and uses a spatial index of projected centerline segments and points. A failed or potentially truncated source suppresses all except confirmed 0–250 yard shading. The same conservative rule applies near the generalized Census coverage edge. Outside Pennsylvania is transparent. The overlay requires a connection. The release reuses existing free road and access sources without adding an account, infrastructure, or bulk mapping download. The bundled coverage outline is from Census TIGERweb and generalized for display. [U.S. Census Bureau state boundaries](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/State_County/MapServer)

Two unit tests and eight focused mobile and desktop Chromium cases passed. The tests covered the exact distance thresholds, an offscreen access point, a source failure, opacity, and independent Wind, Slope Angle and Slope Aspect controls. Eight road and access endpoints responded successfully on the staged mobile viewport. The five rendered Tremont pixels matched separate centerline-distance calculations of approximately 50, 459, 569, 774 and 1,458 yards. Mobile checks used device emulation.

GitHub Pages run `50568041290` succeeded. The published shell, map entry, module, coverage geometry and service workers matched the staged release. The production mobile emulator repeated the five live Tremont band checks and verified the opacity control and toggle-off cleanup. [GitHub Pages deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50568041290)

Source commit `54b266d`. Production commit `0a8adec`. Rollback tag `rollback-1.3.32` points to `7931e74`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.32)

## Production 1.3.32 · Slope Aspect

Layers → Terrain → Slope Aspect displays eight downhill directions referenced to true north. The overlay is off by default and starts at 55% opacity. The legend identifies the eight compass colors. Slope Angle and Wind remain independently selectable. The layer is transparent where elevation is missing, where adjacent samples are missing, and where measured slope is below 0.5°.

The layer reuses the established USGS 3DEP GeoTIFF request and registration checks. It computes downhill from centered elevation differences on a north-aligned grid. Compatible saved 10 m UTM elevation grids are sampled onto the same north-aligned grid so UTM convergence does not shift the compass classes. Online requests are limited to the visible area with a small derivative margin at zoom 12 or closer, capped at 384 × 384 samples. Offline coverage comes from existing downloads and can show gaps where adjacent samples are unavailable. No new download format or saved-data migration was introduced. [USGS 3DEP](https://www.usgs.gov/3d-elevation-program)

Three unit tests and eight mobile and desktop Chromium checks passed. The suite verified all eight bearings, transparent flat and missing data, offline rendering from a synthetic stored UTM grid, opacity, and independent Wind and Slope Angle controls. Live 3DEP raster pixels near Tremont agreed with separate point-sample checks at 40.620° N, 76.388° W (97°, E) and 40.634° N, 76.388° W (197°, S). The first raw export timed out. The final build uses a 32-second deadline for live requests. Browser checks used device emulation.

GitHub Pages deployment `50567165952` succeeded. The live app served the staged HTML, map entry, aspect module, offline module and service workers. A mobile browser emulator confirmed both real reference directions, adjustable opacity, and simultaneous rendering with Slope Angle. It also verified that turning off Slope Aspect left Slope Angle visible. [Deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50567165952)

Source commit `186025e`. Production commit `7931e74`. Rollback tag `rollback-1.3.31` points to `4ea6ea9`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.31)

## Production 1.3.31 · Historical Imagery

Historical Imagery is off by default under Layers → Imagery. The online overlay offers Pennsylvania NAIP acquisitions from 2004, 2008, 2010, 2013, 2015, 2017, 2019, 2022 and 2024. The selector starts at 2024 and opacity starts at 65%. The map displays the acquisition year and source and reports absent or partial coverage separately from request failures. Imagery appears above the basemap and below existing overlays and markers.

PASDA hosts distinct year-specific USDA NAIP exports without an account or key. The dataset metadata identifies no access restrictions. It asks for USDA-FSA Aerial Photography Field Office credit on newer vintages and describes quality and replacement caveats on older vintages. The app credits USDA-FSA and PASDA. USGS EarthExplorer provides archive access, and the tested National Map NAIP and NAIP Plus mosaics do not advertise a time-enabled series for these years. PASDA supplies the year-specific display directly. [PASDA dataset catalog and metadata](https://www.pasda.psu.edu/uci/SearchResults.aspx?Keyword=NAIP) · [USDA NAIP](https://www.fsa.usda.gov/resources/programs/naip-imagery) · [USGS image services](https://imagery.nationalmap.gov/arcgis/rest/services) · [USGS EarthExplorer](https://earthexplorer.usgs.gov/)

The layer requests the visible extent after the map settles at zoom 8 or closer. Exports are capped at 800 pixels on the longest edge, superseded requests are canceled, and opacity changes need no new request. Transparent pixels expose gaps. Historical imagery is online only. Existing offline download and saved-record modules matched the previous production release.

Two unit tests and ten focused Chromium mobile and desktop cases passed. Live provider probes returned imagery near Tremont and transparent exports outside the data for all nine years. On the published mobile viewport, live 2024 and 2004 imagery rendered over Satellite. Year switching, opacity, location and zoom preservation, marker visibility, out-of-coverage status and toggle removal passed. Testing used mobile emulation.

Source commit `49bda7a`. Production commit `4ea6ea9`. Rollback tag `rollback-1.3.30` points to `d5f8767`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [GitHub Pages deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50531202786) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.30)

## Production 1.3.30 · Elevation Profile

Map Tools → Elevation Profile draws a temporary route using map taps and the existing Measure tool's geographic distance calculation. Finish graphs USGS 3DEP elevations with distance, start and end elevation, high and low, and estimated ascent and descent. Clear resets the route for more input. Close removes it. The tool creates no saved record.

The profile reuses the existing georeferenced 10 m elevation adapter and compatible offline elevation coverage when available. It includes each route vertex and samples at intervals of at most 20 m. Between cell centers it interpolates the elevation. Median smoothing and a 3 m reversal threshold reduce spurious climb and descent totals. Missing samples leave graph gaps and suppress cumulative ascent and descent. The tool limits requests to 24 terrain grids with three concurrent loads. [USGS 3DEP](https://www.usgs.gov/3d-elevation-program)

The production build passed. Three unit tests verified route geometry, raster coordinates, and noise filtering. Eight focused mobile and desktop browser tests passed, covering the new tool and existing Measure, Hunter Access, and Stream Conditions functionality. Tests used device emulation. The staged Tremont route measured 356 yd versus 356.30 yd calculated separately from the three tap coordinates. Its start was 779 ft versus 780.59 ft at the nearby rounded coordinate in the separate USGS point query. The endpoint comparison request timed out. The profile displayed a 779 ft high, 756 ft low, zero filtered ascent, and 21 ft filtered descent. [USGS Elevation Point Query Service](https://epqs.nationalmap.gov/v1/docs/)

GitHub Pages deployment `50530130510` succeeded. Published HTML, the release-specific map entry, module and service workers matched the staged build. On the public URL, the mobile emulator tapped the route, rendered the live 3DEP profile, then verified Clear and Close. No physical handset was used. [GitHub Pages deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50530130510)

Source commit `5765128`. Production commit `d5f8767`. Rollback tag `rollback-1.3.29` points to `63d7773`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.29)

## Production 1.3.29 · Hunter Access

Hunter Access is off by default under Layers → Hunting. At zoom 12 or closer, it queries the visible map extent for current PGC agreements covering big and small game, waterfowl, and trapping. Open Access, Reservation Required, and Landowner Permission Required have distinct colors. Identical boundaries are grouped and activity-specific tiers and restrictions are shown individually. The popup uses the active PGC property reference for acreage and designated parking. Drive Here is offered only for confirmed parking coordinates. Official reservation and permission links open PGC's site. Posted rules and current agreements govern entry.

The current PGC public map provides attribution and modification terms. The layer credits PGC and discloses the coordinate rounding and grouping in the display. The separate legacy service expressly restricts reuse and was excluded. Source queries returned agreement, acreage and parking data, with records dated December 19, 2026 UTC. Source record dates describe the data, and do not establish agreement validity. The trapping source did not support querying a reliable date field. Missing acreage, parking or restrictions are labeled. Parking results are limited to the visible map extent. Reservation and permission pages resolved without submitting any information. [Current PGC web map and terms](https://www.arcgis.com/home/item.html?id=8474d534df964cc2a00b2a29eaa0a79e) · [PGC Hunter Access rules](https://www.pa.gov/agencies/pgc/landowner-resources/hunter-access-program/for-hunters.html)

The production build, six focused Node tests and eight focused mobile and desktop Chromium tests passed. The staged mobile build rendered a real agreement near Tremont and verified acreage, designated parking, the Drive Here link, reservation link, and toggle-off cleanup. Browser tests used device emulation.

GitHub Pages run `50528650179` succeeded. Public HTML, the release-specific map entry, Hunter Access module and service workers matched the staged build. The live mobile browser test repeated the Tremont-area interaction with official PGC data, then verified the layer cleared on toggle-off. No reservation was submitted. [GitHub Pages deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50528650179)

Source commit `8e79739`. Production commit `63d7773`. Rollback tag `rollback-1.3.28` points to `69a93c9`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.28)

## Production 1.3.28 · Stream Conditions

Added Stream Conditions under Layers → Fishing, off by default. The overlay queries the USGS Water Data OGC API v1 without an API key or app infrastructure. At zoom 10 or higher, requests are limited to the visible extent and latest temperature, flow and gauge-height series reporting within the past 30 days. Site metadata restricts the markers to Pennsylvania stream gauges. An in-memory cache, debounced viewport requests and a zoom-in message for transfer limits constrain network use. Legacy Water Services returned HTTP 503 in the initial probe and is not used. [USGS Water Data API](https://api.waterdata.usgs.gov/docs/ogcapi/) · [USGS API keys and limits](https://api.waterdata.usgs.gov/docs/ogcapi/keys/)

Gauge details show the source's values, date and time for each measurement, provisional flags, and the latest available timestamp. Temperature is converted from Celsius when applicable. Blank or invalid values display as unavailable. Measurements older than two hours are labeled stale. Trend compares the latest fresh flow or, when unavailable, gauge height against a reading in the same series 30–90 minutes earlier, preferring the one closest to an hour. Changes within 5 percent or 1 CFS, whichever is larger, count as steady for flow. For height the threshold is 0.05 ft. Missing history produces no trend.

The build passed. Five focused Node tests and eight mobile and desktop browser cases passed. The staged mobile production build displayed real readings from Tulpehocken Creek near Bernville, including temperature in Fahrenheit, flow, gauge height and a steady 60-minute trend. The existing track and saved-record modules were untouched. These checks used browser emulation, without a physical handset.

The deployed HTML, release-specific map entry, module and service workers matched the build. Live mobile Chromium displayed provisional readings of 45.1 °F, 127 CFS and 2.13 ft at Tulpehocken Creek near Bernville, with a steady 60-minute flow trend. Swatara Creek near Pine Grove displayed its actual flow and correctly marked temperature unavailable. The production toggle, details and USGS link were verified.

Source commit `2187b67`. Production commit `69a93c9`. Rollback tag `rollback-1.3.27` points to `c7a97cd`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback tag](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.27)

## Production 1.3.27 · Record Track visibility

The live 1.3.26 Tools menu showed Record Track in a fresh emulated Android session. An in-place staged upgrade reproduced the reported failure with a 1.3.25 field worker still active. The 1.3.26 parent shell loaded, but the older field worker supplied its cached 1.3.25 map HTML, which has no recorder control. The shared map now opens a release-specific HTML path. The installed field worker caches its own release entry for offline navigation and leaves other release paths to the network. Record Track is first under Map and GPS. The production recorder script and storage keys are unchanged.

The staged upgrade loaded the correct map while the older field worker was held active. A synthetic waypoint and an existing interrupted draft survived. After the new worker installed, a disconnected reload still exposed the control. The staged mobile recording test verified Start, Stop, Save and track management using synthetic GPS. Three service-worker tests and five focused browser tests passed, with one expected desktop skip for the mobile toolbar. Physical Android hardware was not used.

The published app HTML, release-specific map HTML, worker and recording script matched the release. The live 360 × 640 mobile layout showed Record Track and Start without scrolling. A separate live mobile interaction test passed Start, Stop, Save, interruption recovery, and preservation of synthetic saved data.

Source commit `4afd7bc`. Production commit `c7a97cd`. Rollback tag `rollback-1.3.26` points to `d553a1f`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback tag](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.26)

## Production 1.3.26 · GPS track recording

Map Tools → Record Track starts and stops capture using the existing geolocation watch. The map shows the route, accumulated distance, elapsed recording time, and recording or interruption status. Stop opens the naming and save controls. Saved → Recorded tracks offers View on map, Hide and confirmed Delete. Tracks stay in separate local browser storage. The existing waypoint, journal, property, backup and synchronization formats are unchanged.

The recorder rejects fixes older than 10 seconds or with reported horizontal accuracy worse than 25 m, suppresses stationary jitter and rejects implausibly large jumps. It writes each accepted point to the recoverable draft. It stops capture on document hiding, freezing, page closure or loss of the GPS watch. Resume starts a fresh segment, and gaps do not add distance. A draft holds up to 5,000 accepted points. Keeping the app visible and the screen awake is required. The browser Geolocation specification conditions delivery on document visibility. Simulated freeze and page closure were verified. Locking a physical phone and its particular OS power-management behavior were not tested. [W3C Geolocation](https://www.w3.org/TR/geolocation/)

The production build passed. Twelve focused mobile and desktop Playwright tests passed. A staged Chromium session activated both service workers, disconnected, reloaded, and recorded a synthetic GPS route without network access. The test verified weak-fix rejection, distance and time display, recovery of the preserved draft, discontinuity across resume, and Saved controls. Existing synthetic waypoint records survived. Offline GPS still requires a device to supply a usable fix.

The public production HTML, recorder, stylesheet and service workers matched the release. The same synthetic route passed against the live URL in mobile Chromium, including visible route segments, interruption recovery and named track management. A physical walk and authenticated cloud operations were not part of these checks.

Source commit `4d42430`. Production commit `d553a1f`. Rollback tag `rollback-1.3.25` points to `fd5a302`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback tag](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.25)

## Production 1.3.25 · Tracks & Signs

Added 18 Pennsylvania wildlife profiles under the existing Field Guide, including separate red and gray fox entries. Each profile covers track measurements in inches, foot shape, gait, droppings, nearby signs and common look-alikes. The guide uses the same two-column, 145 px illustrated tiles as Tree Identification and supports searches by common or scientific name. The original track drawings are schematic, with front and hind diagrams where applicable. They are bundled with the profiles in the field shell. The new guide has no external asset dependency for its illustrations or text.

The source review used the Missouri Department of Conservation field guide, Pennsylvania Game Commission species material, MassWildlife, Cornell Lab and species-specific Beartracker references. Several track lengths are approximate field ranges, with substrate, age and whether the full heel registers affecting the apparent print. Seven species-specific scat image galleries are linked with source attribution and need connectivity. No outside photographs were copied into the app. [MDC Field Guide](https://mdc.mo.gov/discover-nature/field-guide/white-tailed-deer) · [Pennsylvania wildlife](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife) · [Cornell Ruffed Grouse](https://www.allaboutbirds.org/guide/Ruffed_Grouse/lifehistory) · [Beartracker scat galleries](https://www.bear-tracker.com/animalscat.html)

Eight focused browser tests passed in mobile and desktop Chromium, covering all 18 profiles and rendered illustrations, scientific-name search, existing guide navigation, credited tree photography and Outdoor Attractions. The production build passed. The staged production build activated both service workers and passed a disconnected reload, reopened the guide, rendered the images and preserved synthetic saved records. No physical handset was used.

The published production HTML, guide module and service workers matched the release. On the live site, mobile Chromium opened Tracks & Signs, displayed all 18 illustrated tiles, opened Ruffed Grouse details and found Fisher by scientific name.

Source commit `60918de`. Production commit `fd5a302`. Rollback tag `rollback-1.3.24` points to `687b2e4`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback tag](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.24)

## Production 1.3.24 · Pennsylvania Outdoor Attractions

Added seven default-off categories in Layers → Outdoor Attractions. State Parks draws DCNR park locations and general park boundaries. Hiking Trails and Trailheads draws park hiking routes marked for public use and DCNR State Forest hiking-access points. Campgrounds covers mapped State Park campground entrances. Natural Attractions covers mapped State Forest natural areas. Water Recreation covers mapped State Park boat launches. Waterfalls includes 91 named geographic points from the November 2, 2026 USGS Pennsylvania GNIS extract. Scenic Overlooks starts with Canyon Vista and Hyner View, cross-checked against DCNR visitor information.

Live DCNR requests are limited to the visible extent, selected fields and 400 records per query. ArcGIS responses with errors, transfer limits or oversized bodies are shown as unavailable or incomplete. Marker locations and park navigation destinations are distinct. Drive Here uses published park navigation coordinates or a mapped campground entrance. It is omitted when vehicle access is unverified. The app labels missing accessibility information and distinguishes mapped hiking access from parking. [DCNR park service](https://www.gis.dcnr.pa.gov/agsprod/rest/services/Parks/State_Parks/MapServer) · [DCNR interactive maps](https://www.pa.gov/agencies/dcnr/interactive-maps)

DCNR data is displayed from the provider's public service for general reference. Park boundary metadata permits general park-location identification. No DCNR dataset is bundled or cached for offline redistribution. The USGS archive metadata lists no access or use constraints and requests USGS acknowledgment, which is included in waterfall popups. PASDA's 2017 trail waypoints list DCNR use as a constraint, so they were excluded. The DCNR CCC inventory includes historical camp coordinates on sites without verified visitor access. Historic Outdoor Sites was therefore withheld. Scenic overlook coverage is explicitly limited to the two vetted points. [PASDA park metadata](https://www.pasda.psu.edu/uci/FullMetadataDisplay.aspx?file=DCNR_StateParks202503.xml) · [USGS GNIS extract and metadata](https://prd-tnm.s3.amazonaws.com/StagedProducts/GeographicNames/DomesticNames/DomesticNames_PA_Text.zip)

The production build passed. Ten focused mobile and desktop Playwright cases passed, including default-off state, bounded requests, park boundary geometry, duplicate point suppression, directions coordinates, waterfalls, Measure, KML and waypoint deletion. A real-data mobile test exposed the close control overlapping floating GPS and Layers controls. Attraction details now open in a compact native dialog on mobile and retain the anchored popup on desktop. The corrected candidate passed the real-data mobile test, including opening and closing the Ricketts Glen details, switching basemaps and opening the Dingmans Falls details. Bounded DCNR probe responses ranged from roughly 0.7 to 1.2 seconds in this environment. This is not a physical handset performance benchmark.

The public production HTML, attraction files and service workers matched the release. The mobile Chromium smoke test passed on the published URL with the real Ricketts Glen marker and boundary, Drive Here, basemap switches and the Dingmans Falls details. Separate staged browser checks rendered campground, launch, natural-area, hiking and scenic-overlook data and verified toggling each category. No physical handset, authenticated account or disconnected update test was used.

Source commits `bf50e03` and `50dbbde`. Production commit `687b2e4`. Rollback tag `rollback-1.3.23` points to production commit `1814875`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback tag](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.23)

## Offline Land Ownership · downloadable source audit

Stopped before implementation because neither priority county had a verified current ownership dataset with permission for redistribution and offline storage through the app. This audit found newer official county services beyond those reviewed in the previous live-service investigation.

- **Dauphin County.** The newer county-hosted Parcel Boundaries feature service reports a December 4, 2026 data edit timestamp. Its query returned 117,832 features, including 117,818 with a nonempty parcel ID, 114,645 with a nonempty last-name field and 114,090 with positive acreage. The publisher describes countywide coverage and approximate tax-mapping linework. The assessment-table companion describes its data as a periodic extract that may lag current records. The boundaries catalog marks the data for reference use only and supplies no explicit permission for redistribution and app-side offline storage. The companion has no license text. The service lists export formats, which does not establish reuse terms. PASDA's separate owner-bearing county ZIP is a May 2022 snapshot, confirmed by archive metadata. [County boundaries catalog](https://www.arcgis.com/home/item.html?id=972c40628478453abd29addfc38888e9) · [Assessment table catalog](https://www.arcgis.com/home/item.html?id=0596c7d380da423a92e23e7f304c9387) · [PASDA county archive](https://www.pasda.psu.edu/uci/DataSummary.aspx?dataset=1789)
- **Schuylkill County.** The county-hosted Parcels layer returned 90,067 features and 90,051 with positive mapped or assessment acreage. It exposes parcel IDs and supports extract operations. It has no owner field and no verified countywide owner export or redistribution terms. The item modification date is July 18, 2025. That date does not establish a current tax-roll vintage. The county's separate parcel lookup remains available for individual searches. [County parcels catalog](https://www.arcgis.com/home/item.html?id=9135e7afd3b14eb4a7af531d4c59ec10) · [County assessment office](https://www.schuylkillcountypa.gov/departments/tax_assessment_office/index.php)
- **Pennsylvania Spatial Data Access.** The December 2026 statewide ZIP is about 1.18 GB and its companion service exposes parcel ID and source dates but no owner names. PASDA describes it as incomplete. The live companion returned a May 2022 source date near Harrisburg and zero records with a Schuylkill county source label. A bounded query near Tremont also returned no parcels. The statewide package date therefore does not establish current county data. [PASDA statewide archive](https://www.pasda.psu.edu/uci/DataSummary.aspx?dataset=1696) · [Statewide layer schema](https://apps.pasda.psu.edu/arcgis/rest/services/PA_Parcels/MapServer/1?f=pjson)

Verified with live catalog metadata, aggregate counts, bounded source-date queries and archive HEAD requests. No county archives or individual owner records were downloaded. No application changes were made, so application tests and deployment did not apply. Production and saved data remain unchanged.

## Land Ownership · source audit

Stopped before implementation under the zero-cost source condition. The DEP service identifies itself as a partial WorldView and PracticeKeeper dataset. Both target counties returned boundaries, but the statewide distinct-county query timed out, so statewide completeness is unverified. The service exposes parcel IDs, county, acreage and owner-name fields, with no explicit public/private classification, source as-of date, published accuracy specification or confirmed third-party reuse terms in the service metadata reviewed. Schuylkill returned 89,885 records with non-null OWNER_NAME. Dauphin returned zero with that field populated. Dauphin's fallback owner-field queries timed out. [DEP service metadata](https://gis.dep.pa.gov/depgisprd/rest/services/Parcels/PA_Parcels/MapServer?f=pjson) · [Layer schema](https://gis.dep.pa.gov/depgisprd/rest/services/Parcels/PA_Parcels/MapServer/0?f=pjson)

The official live Dauphin GIS layer includes parcel ID and acreage and has no owner-name attribute. Its PASDA archive includes owner-name fields, but the published snapshot is from May 2022. The archive's metadata describes the linework as a reference representation and advises a survey for precise boundaries. Schuylkill offers a county parcel lookup. The candidate hosted parcel catalog entry lacks license and source-date metadata and its layer request returned Invalid URL. No current, authorized, browser-ready owner feed covering both counties was verified. [Dauphin GIS](https://gis.dauphincounty.org/arcgis/rest/services/Parcels/MapServer/1?f=pjson) · [Dauphin archive metadata](https://www.pasda.psu.edu/uci/FullMetadataDisplay.aspx?file=DauphinCountyParcels202205.xml) · [Schuylkill assessor](https://www.schuylkillcountypa.gov/departments/tax_assessment_office/index.php) · [Schuylkill candidate metadata](https://www.arcgis.com/sharing/rest/content/items/1c8f36ae44c8493789114f69ed663b2e?f=pjson)

Viewport probes near Tremont and Harrisburg returned 685 and 998 polygons and about 303 kB and 437 kB of GeoJSON respectively, with CORS allowing the production origin. The service caps responses at 1,000 records. Both equivalent requests timed out at 12 seconds in emulated mobile Chromium from production during this check, so responsive mobile delivery remains unverified. No layout, source code, production deployment or user data changed. Production remains at 1.3.23.

## Production 1.3.23 · Missing Delete Waypoint action

Reproduced the missing action on live 1.3.22 in mobile Chromium. The popup shown right after saving through Mark used the generic location popup. The property waypoint renderer already added Delete Waypoint. Both now use the same saved-waypoint popup builder with a separate, full-height Delete Waypoint button. Deletion still uses the existing confirmation, local persistence and linked-device sync scheduling. On success the clicked pin and any corresponding session-list entry are removed. Imported KML/KMZ popups are unchanged.

Nine focused Playwright checks passed, with one expected desktop skip for the mobile Mark workflow. Four synthetic sync and device-link checks passed. The production candidate also passed cancellation, deletion, Measure, and saved-record checks in mobile Chromium.

The public production assets matched the release. Reopened the same mobile Chromium profile used on 1.3.22 without clearing storage. It acquired the new root service worker and loaded the new map shell on normal reload. The waypoint saved on 1.3.22 and newly saved waypoints both showed the button. Cancellation, immediate marker removal, preservation of the other synthetic records, and the Measure regression passed. The nested field worker did not report active during this live check, so offline cache activation is unverified. No physical handset or authenticated production sync was used.

Source commit `66768df`. Production commit `1814875`. Rollback tag `rollback-1.3.22` points to `3d66c1a`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback tag](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.22)

## Production 1.3.22 · Measure distance label

The app was calculating distance but sending it to a status panel hidden in production. Measure now displays a high-contrast label beside the latest point on the measurement line. It adds the geographic distances of all segments and switches from yards to miles at one mile. Finish leaves the line and label on the map. Clear measure and starting a new measurement remove both.

The production candidate passed real tap and click checks in mobile and desktop Chromium across Topographic, Satellite and Hybrid. The focused Playwright run passed five tests with one expected desktop skip for the compact toolbar. For a two-leg test near Tremont, Leaflet calculated 2,243.68 m and PROJ's independent WGS 84 ellipsoidal calculation returned 2,247.24 m, a 0.16% difference. Measure represents horizontal map distance between points. The fix does not write saved records.

The public production HTML, map stylesheet and service workers matched the release. The mobile and desktop interaction checks also passed against the live URL. These checks exercised the three basemap selections and the locally rendered line and label with external tile requests blocked. A physical handset was not used.

Source commit `071e313`. Production commit `3d66c1a`. Rollback tag `rollback-1.3.21` points to `22b9f90`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback tag](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.21)

## Production 1.3.21 · Delete Waypoint

Saved waypoint popups on the 2D map now offer Delete Waypoint. Cancel leaves the record and marker in place. Confirm uses the same deletion and persistence path as the Saved list, including the existing cloud sync scheduling for linked devices. The marker is removed immediately after local persistence succeeds. The shared action checks that the clicked record still matches and that the saved records have not changed in another tab before writing. KML/KMZ and other map popups retain their existing actions.

Six focused Playwright checks passed across mobile and desktop, covering cancellation, immediate marker removal, persistence after reload, preservation of other records and KML/KMZ isolation. Four synthetic synchronization and device-link checks passed, including propagation of deletions between linked devices. No real user records were used.

The deployed HTML and service workers matched the release. Live mobile and desktop Chromium checks confirmed the actual popup, cancellation, marker removal and saved-record preservation after reload. Physical handset behavior and authenticated production sync were not exercised.

Source commit `7f1e881`. Production commit `22b9f90`. The `rollback-1.3.20` tag points to the preceding production commit `6495dec`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback tag](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.20)

## Production 1.3.20 · Mark and Tools toolbar

Reproduced the disappearance in 1.3.19. The outer page could scroll, while the map frame height was calculated from the fixed navigation bar and the scrolled header. Resizing at a 120 px scroll offset made the frame 120 px too tall. Returning to the top left the toolbar below the navigation bar until another resize. The active 2D map now uses a viewport-height layout that reserves space for the header and navigation and fills the remaining space with the map frame. The 40 px production buttons and their actions were preserved.

Seven focused browser checks passed, with one expected desktop skip for the compact toolbar. The staged 1.3.19 upgrade installed both updated service workers on normal reopen without clearing storage. Synthetic waypoint, property, journal, preferences and device-link metadata remained byte-identical. Disconnected reload and a cached Field Guide PDF download passed.

The live production HTML and both service workers matched the release. Mobile Chromium verified portrait, landscape, the original failure sequence, Saved and Journal returns, an open KML popup, return from a separate directions tab, closing the 3D viewer, and a simulated resume event. Both buttons remained visible and clickable above navigation. Google Maps navigation was intercepted to test the handoff. Physical handset resume, external directions, and authenticated cloud sync were outside these checks.

Source commit `f7cb17d`. Production commit `6495dec`. Rollback tag `rollback-1.3.19` points to `e88762f`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback tag](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.19)

## Production 1.3.19 · Drive Here

Promoted the approved preview change into the existing 2D map. Location popups offer Drive Here alongside existing actions. Long-press on a phone or right-click on desktop opens driving directions for the chosen point. The Google Maps URL uses full coordinate precision and leaves the origin to Google Maps. The link opens separately so the map remains in place. The sync client, 3D viewer, and KML importer are byte-identical to 1.3.18.

The staged same-profile upgrade from 1.3.18 installed both new shell caches. A normal reopen loaded 1.3.19 without clearing storage. Synthetic records, preferences, and device-link metadata remained byte-identical, and offline reload and cached PDF download passed. Staged and live production mobile and desktop browser checks verified the gestures, coordinates and return to the unchanged map. The checks verify the Google Maps handoff URL with a simulated destination page. In-car guidance and authenticated cloud sync were not exercised.

Source commit `2f215e6`. Approved preview `59f64a0`. Production commit `e88762f`. The previous production build is retained at `rollback-1.3.18`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback tag](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.18)

## Drive Here · isolated preview

Added a Google Maps driving link to existing location popups, including saved waypoints, fishing access, parking and gates, and imported KML/KMZ features. Selected and searched location markers also expose the action. Imported lines and polygons pass the selected coordinates rather than a centroid. The link retains coordinate precision, requests driving mode, and leaves the origin to Google Maps so it can use current location. Google Maps opens separately, preserving the original map and walking navigation.

Long-press and desktop right-click open a location popup on the 2D map. The touch hold cancels on movement, multiple fingers, drag or zoom, and stays out of drawing, measuring, and map controls. No permanent control, API key, or paid service was added.

Fourteen focused browser checks passed across mobile and desktop, including fishing and parking fixtures, waypoint popups, walking navigation, imported geometry, and long-press and right-click behavior. Two broader GPS readout assertions failed identically on the pre-change map shell, which also showed Follow paused instead of the expected ±15 m. The published preview passed the import and gesture checks in both browser profiles. Tests intercepted the Google Maps navigation to verify its exact URL and the return to the unchanged app state. Real-device route guidance was not exercised.

Source commit `53772fd`. Preview commit `59f64a0`. Production remains at `73d5ed8`. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/)

## Production 1.3.18 · KML/KMZ import

Promoted the preview-approved local map importer into the production shell. Layers → Import KML/KMZ fits the map to uploaded points, lines, and polygons. Names and plain-text descriptions appear in feature popups. Each file is a separate layer with independent visibility and deletion. Import records use a separate local storage key. The sync client and 3D viewer are unchanged. The offline guide PDFs were regenerated with creation timestamp differences only.

A staged 1.3.17 → 1.3.18 upgrade replaced both versioned service-worker caches. A normal reopen after field worker activation loaded the update without clearing storage. Synthetic waypoints, properties, journal data, preferences, and device-link metadata remained byte-identical. Offline reload and a cached PDF download passed. Mixed KML and compressed KMZ imports passed in staged mobile and desktop Chromium. No authenticated cloud session or real records were used.

Public production HTML, importer, and both workers matched the staged build. Live online import checks passed on mobile and desktop, including toggle, delete, and return after reload. A separate live mobile session imported a KML while disconnected and restored its geometry after another offline reload. An initial combined run timed out waiting for the field worker, and one desktop run hit a reload timing failure before the separate online checks passed. The held-open public 1.3.17 sessions timed out installing the old field cache before rollout. Same-profile upgrade preservation was verified in staging. Source commit `31de4fd`. Production commit `73d5ed8`. Production 1.3.17 is retained at `ec78e1c` and tagged `rollback-1.3.17`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Rollback tag](https://github.com/wgkimmel-coder/PA-HuntScout/tree/rollback-1.3.17)

## Local KML/KMZ map layers · isolated preview

Layers → Import KML/KMZ accepts point, line, and polygon placemarks, including supported shapes inside MultiGeometry. Imports zoom the map to the new layer. Selecting a feature opens its name and plain-text description. Each file is a separate layer with its own persisted visibility and Delete button. Imports are stored under a separate browser-local key. The importer has no account, cloud sync, or existing saved-record writes.

Reused the previous bounded ZIP reader for single-KML KMZ archives, including deflate compression. It rejects unsafe paths, XML document types and entities, and malformed archives. KML styles, embedded media, and network links are outside this import scope. Limits include 10 MiB input and expanded archive size, 5,000 placemarks, 100,000 coordinates, and one million serialized characters across stored import layers.

Five focused Playwright cases passed in mobile and desktop Chromium with one expected desktop-only skip on mobile. The import cases verified mixed KML rendering, compressed KMZ, initial zoom, popup text and script removal, independent toggling and deletion across reloads, rejection of a document type, and unchanged synthetic saved records. The import cases also passed against the published preview on both browser profiles. Production main remains at `ec78e1c`. Source commit `d0a3957`. Isolated preview commit `ecf73ac`. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/)

## Production 1.3.17 · Approved 3D Terrain viewer

Promoted the owner-approved isolated preview viewer into the existing production shell. Layers → Terrain → 3D Terrain opens with USGS Topographic and 2× relief. Satellite, 1× through 4× visual relief, tilt, rotation, zoom, the compact selector panel, and Back to 2D are included. The viewer HTML is byte-identical to the approved preview. Existing 2D map, records, and sync logic were preserved. The bundled Supabase client is byte-identical to 1.3.16. The existing offline PDFs differ only in creation timestamps.

Staged upgrade verification used one Pixel 7 emulated Chromium profile, starting with cached 1.3.16 and synthetic waypoints, properties, journal entries, map settings, device-link owner, and sync revision metadata. The field worker installed in the background. A normal reopen loaded 1.3.17, with the seeded storage intact byte for byte. The upgraded shell reopened offline and downloaded the cached Wild Edibles PDF. No actual accounts or user records were used. On public production, mobile Chromium rendered topo and satellite near Tremont, applied all four relief settings, and returned to the previous 2D view. The held-open 1.3.16 browser reached the 1.3.17 shell on a normal reload, but timed out waiting for its new field worker and cache. Full same-profile production offline upgrade verification remains open. A fresh production browser profile successfully reopened offline and downloaded all three existing Field Guide PDFs. Live authenticated cloud sync was not exercised. Candidate source `dd4d140`. Approved preview `a684064`. Production commit `ec78e1c`. Previous production commit `fe791d1` remains the rollback point. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/)

## 3D Control Size · isolated preview

Reduced the 3D selector panel’s inset, padding, row spacing, and control height. In Pixel 7 emulation the panel measured 215 × 89 CSS px, with 32 px-high native selectors. The visual-only note is shorter. Basemap and relief options, defaults, camera behavior, and Back to 2D are preserved.

The staged and public preview mobile checks verified both live basemaps, all four relief factors, and a return to the same 2D view near Tremont. Source commit `35f0877`. Isolated preview commit `a684064`. Production main remains at `fe791d1`. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/)

## 3D Terrain Relief · isolated preview

Added a Terrain Relief selector with 1×, 2×, 3×, and 4× options. The viewer starts at 2× and uses MapLibre’s native terrain exaggeration. The setting is labeled visual only. The underlying DEM, 2D elevations, and slope measurements are unchanged.

Live Tremont testing on the staged build and public preview in Pixel 7 emulation verified all four factors, unchanged center, zoom, pitch, bearing and selected basemap, switching between topo and satellite, and return to the original 2D view. Source commit `9570915`. Isolated preview commit `0b33bb1`. Production main remains at `fe791d1`. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/)

## 3D Topographic View · isolated preview

The owner confirmed the earlier 3D Terrain viewer worked on his phone. The viewer now opens on the existing USGS National Map topographic tiles, with Mapterhorn satellite imagery available in a Basemap selector. Switching changes raster layer visibility in the existing 3D scene and retains the elevation surface, center, zoom, pitch, and bearing. The 2D map and saved data are unchanged.

Six focused mobile and desktop browser tests passed. Pixel 7 emulation checks on the staged and public preview builds rendered both live basemaps near Tremont, verified their visual difference, and returned to the same 2D center and zoom. The owner’s physical handset confirmation applies to the earlier viewer. Source commit `7e19acd`. Isolated preview commit `4f76077`. Production remains on 1.3.16 at `fe791d1`. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/)

## 3D Terrain Phase 1 · development candidate, production held

Implemented an online-only MapLibre GL JS 5.16.0 viewer under Layers → Terrain. It starts at the Leaflet center and equivalent ground scale. MapLibre zoom is one number lower than Leaflet zoom because its world scale starts at 512 px. The renderer only loads after opening the viewer and its iframe is removed on close. The viewer uses Mapterhorn imagery because permission for reuse of the existing Esri layer in a separate renderer was unverified. The 2D map and its Esri layer retain their existing behavior.

Mapterhorn permits its public tile endpoint for commercial and noncommercial use under the source licenses and asks users to link to the source attribution. The viewer includes that link. Live Terrarium tiles decoded in Tremont, Pittsburgh, the Poconos, and Erie. At Tremont, terrain tiles returned through zoom 16 and imagery through zoom 13 in the sampled requests. The viewer caps terrain requests at zoom 14 and imagery at zoom 13, then overzooms. [Mapterhorn FAQ](https://mapterhorn.com/faq) · [Mapterhorn data access](https://mapterhorn.com/data-access) · [Mapterhorn attribution](https://mapterhorn.com/attribution)

Eight focused mobile and desktop browser regressions passed. The 1.3.17 candidate build rendered genuine Tremont terrain in Pixel 7 emulation with live tiles. MapLibre reported 253.6 m at the center and about 238 m of sampled relief. Zoom controls and two-finger tilt and rotation worked. Back to 2D removed the viewer and restored the unchanged Leaflet center and zoom. Offline activation displayed the connection notice without loading MapLibre. A renderer-load failure also returned cleanly to 2D.

The optimized viewer opened in about 2.3 seconds with 11 successful tile responses in the measured run. With pixel ratio capped at 1.25 and a bounded tile cache, the camera animation still rendered two frames over about 1.2 seconds using Chromium’s SwiftShader software renderer. Physical handset performance remains unverified. Production was held at 1.3.16. Source commit `72a3e41`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/)

## 3D Terrain compatibility evaluation · stopped before implementation

MapLibre GL JS supports elevation-based terrain with pitch, rotation, and zoom. Its built-in terrain renderer takes tiled, encoded raster DEM images. Keystone Fieldcraft uses Leaflet, and its current USGS 3DEP export supplies one band of floating-point elevation in GeoTIFF. The live 3DEP service metadata exposed no tiled cache. A live 256 × 256 Web Mercator sample near Tremont decoded to 65,536 valid elevations ranging from 224.9 to 366.2 m. The response was 263,322 bytes. This confirms usable height data and reprojection for the sampled area. It does not establish native resolution, a production terrain tile source, or mobile performance. [MapLibre terrain example](https://maplibre.org/maplibre-gl-js/docs/examples/3d-terrain/) · [MapLibre raster DEM source specification](https://maplibre.org/maplibre-style-spec/sources/#raster-dem) · [USGS 3DEP service](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer)

Sample requests near Tremont for the existing USGS topo tile, Esri satellite tile, and USGS contour WMS tile returned HTTP 200 with cross-origin access. Hybrid is currently Leaflet satellite imagery plus a separate contour layer with zoom-specific WMS requests. Those results establish that the sampled imagery can load across origins. They do not establish a working 3D hybrid style or offline imagery support.

Preserving the requested behavior would require a second renderer or a Leaflet replacement. A separate MapLibre view would still need bounded DEM tile conversion and caching with NoData handling, raster basemap and contour integration, synchronization of live GPS, waypoints and property geometry, camera handoff, offline coverage handling and mobile WebGL testing. Existing offline elevation is stored as bounded grids, and offline map packages are handled by Leaflet. They are not ready MapLibre terrain or basemap tile pyramids. This exceeds a drop-in layer change under the owner's rebuild limit. No application changes, costs, mobile 3D tests, or deployment. The public application continued to serve 1.3.16. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/)

## Production 1.3.16 · Downloadable Field Guides

Added Download PDF inside Wild Edibles, Mushrooms, and Tree Identification. The production build renders the existing profiles into print-ready PDFs with one profile per page, a linked table of contents, and numbered pages. The export retains photos, identification traits, safety text, and source and license links. The files are versioned and cached with the Field Guide so they can download after the first online cache install. Together they add about 9.2 MB to the offline cache.

Verified Wild Edibles at 34 profiles and 34 photos, Mushrooms at 30 profiles and 33 photos, and Tree Identification at 30 profiles and 90 photos. Eight focused mobile and desktop browser tests passed. All three downloaded files matched the staged build byte for byte online and after a disconnected reload of production in Pixel 7 emulation. Two production checks timed out waiting for the already-open frame to become controlled. A fresh test waited for the field worker registration to activate before disconnecting and reloading, then passed all three downloads. Source commit `f59e180`. Production commit `fe791d1`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/)

## Production 1.3.15 · Mushroom photo tiles

All 30 mushroom species and their search results now use the same two-column, 145 px tiles as Tree Identification and Wild Edibles. The full-width thumbnail uses the first existing profile photo, with the species name below it. Profile content, safety warnings and seasonal filtering are preserved.

The build and eight focused mobile and desktop browser tests passed. The staged and deployed builds passed a disconnected reload in Pixel 7 emulation. Two initial public sessions timed out waiting for the field service worker. All public cache URLs responded successfully and the next fresh session passed. The check verified all 30 tile photos against their profiles, the Poison Control link, and seasonal search for destroying angel. Source commit `f223ca8`. Production commit `b6ba12e`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/)

## Production 1.3.14 · Wild Edibles expansion

Added garlic mustard, common blue violet, common lamb’s quarters, and blackhaw, bringing Wild Edibles to 34 profiles. Each addition follows the existing profile format and includes identification, harvest timing, preparation, hazardous look-alikes, and a credited offline photo. NC State Extension supplied the botanical and photographic references. BONAP county maps confirmed Pennsylvania occurrence. The blackhaw photo is explicitly labeled as immature fruit. [NC State Extension Plant Toolbox](https://plants.ces.ncsu.edu/) · [BONAP North American Plant Atlas](https://bonap.net/Napa/TaxonMaps/Genus/State)

Wild Edibles and its search results now use the existing two-column, 145 px photo tile layout from Tree Identification. The production build and six focused mobile and desktop tests passed. Disconnected reloads of the staged and deployed builds in Pixel 7 emulation verified all 34 thumbnails and profile photos, the safety warning, and scientific-name search. The first public offline run timed out waiting for the field worker. A fresh session passed. Source commit `ff6f6b6`. Production commit `96272f4`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/)

## Production 1.3.13 · Tree photo visibility

Tree Identification and tree search results use 145 px tiles in the existing two-column grid. Photos fill the available tile width and retain their aspect ratio through a centered crop. Names appear beneath the photos. The original bundled photographs and profile images are unchanged.

The production build and six focused mobile and desktop browser tests passed. A disconnected reload in Pixel 7 emulation verified all 30 tiles, 90 profile photos, and scientific-name search on the staged and deployed builds. The first public offline run timed out waiting for the service worker. A fresh session passed. Public release files matched the build. Source commit `ae9041e`. Production commit `831a344`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/)

## Production 1.3.12 · Tree thumbnail size

Tree thumbnails now measure 80 × 46 CSS px, up from 64 × 37. The same sizing applies to search results. Tree buttons retain the 88 px height, two-column layout, common names and original bundled photographs.

The build and six focused mobile and desktop browser tests passed. Pixel 7 emulation verified the staged build and the public production site after a disconnected reload, including all 30 thumbnails, 90 profile photos and scientific-name search. The first public offline run timed out waiting for the service worker. A fresh session passed. Public HTML, CSS and workers matched the build. Source commit `4a29ab1`. Production commit `d824982`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/)

## Production 1.3.11 · Tree Identification buttons

All 30 species buttons and their Field Guide search results reuse the foliage photograph from the corresponding tree profile. Reviewed the 30 images against the species names and source metadata. The existing two-column grid, common-name labels and 88 px button height are preserved. The release adds no image files and makes no changes to the species profiles or saved data.

The production build succeeded. All 57 unit tests and six focused mobile and desktop browser tests passed. Disconnected reloads of both the staged build and the deployed production site in Pixel 7 emulation decoded all 30 thumbnails and all 90 profile photographs and verified scientific-name search. The public HTML, guide, styles and service workers matched the staged production build. A physical handset was not used.

Source commit `847618c`. Production commit `8e2d5e7`. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [GitHub Pages deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50147258932)

## Production 1.3.10 · Tree Identification

Field Guide now has 30 searchable Pennsylvania tree profiles, including deciduous trees and evergreens. Each profile includes summer and winter identification, habitat, practical wood uses, look-alikes and three local photographs. The reproductive views show fruits, nuts, cones or catkins as labeled. Winter twig and bud cues are written. The 90 WebP photographs add 5.23 MB to the offline field bundle. Individual credits, source pages and licenses appear beside each image. Some photographs are licensed for noncommercial reuse only. [NC State Extension Plant Toolbox](https://plants.ces.ncsu.edu/) · [Wikimedia Commons](https://commons.wikimedia.org/)

The production build succeeded. All 57 unit tests and 10 focused mobile and desktop browser tests passed. In Pixel 7 emulation, a disconnected reload of the staged production build opened all 30 profiles, decoded all 90 photos and found Eastern hemlock by scientific name. The broader browser run was inconclusive. Its scratch output exhausted disk space, some fixtures were outside the served directory, and the mobile map spacing and GPS follow assertions also failed on the unchanged baseline. No physical handset was tested.

Source commit `a05153929d2c3349c0045ee0aff78de7d3da2340`. Production commit `07be41f4dcaec63b12c0063d2275fcf6625741fb`. Public HTML, service workers and tree data matched the staged build. The public mobile online check opened every profile, decoded every photograph and passed scientific-name search. The first deployed offline attempt timed out waiting for the field worker. On the canonical URL, the worker activated with 182 cached entries and a fresh Pixel 7 emulation session passed the disconnected reload, opening all 30 profiles, decoding all 90 photos and finding Eastern hemlock by scientific name. No stored records or sync code were changed. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [GitHub Pages deployment](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/50144434013)

## Camera identification · evaluated, release criteria unmet

Reviewed BioCLIP and published ONNX exports for a shared, on-device plant and fungus identifier. The official model packages contain weights of about 599 MB for BioCLIP and 1.71 GB for BioCLIP 2. The smallest reviewed quantized ONNX image encoder was 87,384,964 bytes, before runtime and candidate embeddings. The workspace had about 25 MB free during evaluation. Model metadata was checked, but mobile inference and identification performance were not measured. [BioCLIP](https://huggingface.co/imageomics/bioclip) · [BioCLIP 2](https://huggingface.co/imageomics/bioclip-2) · [Quantized ONNX export](https://huggingface.co/Virien/naturdex-bioclip-onnx)

A ranked match list alone does not establish when to return **Unable to Identify**. Release still requires independent testing on mobile devices with locally relevant edible species, poisonous look-alikes, poor-quality photos, and unrelated images, plus verification that uncertain inputs are rejected. A photo match cannot establish whether a specimen is safe to eat. Independent expert confirmation is required before consumption. The evaluation added no camera UI, model assets, uploads, or production changes.

## Production 1.3.9 · Map space and GPS status

Production commit `055a8dd` reduced the six main mobile map controls from 48 px to 40 px and sized the map frame so Mark and Tools sit fully above the unchanged navigation bar. It removed the numeric accuracy readout. Six focused browser tests passed. The deployed mobile check measured the six controls at 40 px, the navigation buttons at 54 px, and verified that an 8 m test fix was still tracked internally.

Follow-up production commit `cc0e81b` hid the map GPS status badge with a CSS-only change and kept the 1.3.9 version. The deployed mobile page still displayed the location marker after GPS was started. GPS logic, control sizing, saved data, and sync code were unchanged. The owner confirmed the map looked good. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/)

## Production 1.3.8 · Bottom navigation

Production commit `1d777df` set the bottom navigation explicitly to three equal-width columns for Map, Saved, and Journal. Live mobile emulation verified centered icons and labels at 320, 393, and 851 px, with three 119 px columns at 393 px. Map and Select Property assets were unchanged. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/)

## Production 1.3.7 · Map property selection

Production commit `8daf4a41bfe262f40f3e33d959b9c02c416586d7` from source `616aa61`. The map now opens the existing saved-property selector directly. It fits saved boundaries and waypoints, or uses geotagged journal entries when neither is available. Existing name-only properties without coordinates show a message and leave the view alone. Clear Selection removes the property overlay without changing map layers or stored records. The public mobile build passed selection, clearing, tapping, GPS navigation and waypoint saving with isolated fixtures. All 57 unit and loopback checks passed. The app did not modify the storage schema or cloud sync code. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/)

## Production 1.3.6 · Interface simplification

Deployed as `79208556b2ad286cf597f090f0274247e06f5ea2` from source `7997e6a`. Bottom navigation now has Map, Saved, and Journal. Tools → Settings → Backup, restore and account opens the existing backup, restore, authentication, and sync controls. The active guide and search include only PA Regulations, Wild Edibles, and Mushrooms. Other content remains in source. Moon Phases uses the same locally computed lunar information as the deer forecast. The deployed mobile smoke test verified the Settings handoff, a byte-equivalent seeded JSON export, archived-topic exclusion, WMU 2D antler rules, offline Moon Phases, and unchanged seeded records. The full browser suite passed 84 cases with 20 configured skips. No private account was used for this verification. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/)

## Production 1.3.5 · Pennsylvania antler restrictions

Published as `99860f97e02b8bd92b041f1e9a407111fd9d1489` from source `788dbb7`. Both Deer entries share the existing WMU selector. The 2026–27 PGC digest identifies WMUs 1A, 1B, 2A, 2B and 2D as three-up units. The guide explains the one-inch projection rule, main beam tip, brow tine, and statewide exemptions. The existing digest monitor retains the verified publication fingerprint and flags changes for review. All 57 unit and loopback tests and both focused browser tests passed. The deployed app displayed the 2D and 2C rules, exemptions, and link on an offline mobile reload. [Official PGC digest, printed page 25](https://www.pa.gov/content/dam/copapwp-pagov/en/pgc/documents/hunttrap/law/pa%20game%20hunttrap%20digest%2026-27.pdf#page=27) · [Production](https://wgkimmel-coder.github.io/PA-HuntScout/)

## Production release 1.3.4

Released production commit `6dff341e868a3b8c212648bde2b566452633afb8` from stabilization source `011b647`. The original production account, device-link, records, journal, backup, and conflict interfaces remain in the host shell. The current field map runs inside it, including habitat, slope, guides, and the deer forecast. A map mark uses the host's local waypoint save and existing sync path. Linking a nonempty device exports its existing local records before establishing the first link. Supabase, authentication settings, and billing were unchanged. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/)

The deployed HTML, map shell and root worker matched the tested bundle. The deployed app passed a two-browser test with intercepted Auth and synthetic records, covering the existing JSON export, one-time linking, offline waypoint save, reconnect upload and second-device adoption. The legacy installed-worker upgrade was rehearsed locally with a production-format fixture. Waypoints, properties, journal entries and unknown fields survived the update and a disconnected reload without clearing cache. All 56 unit and synthetic tests passed, including conflict preservation and deletion propagation. No signed-in private account was used. Existing private records were neither accessed nor exported from the test environment. The earlier production source archive remains the code rollback reference at `96206d2`.

Production mobile Chromium rendered all seven forecast days with live Open-Meteo weather and local lunar details. Weather attribution is displayed, and unavailable weather is labeled. The existing project and Free plan were reused. No paid infrastructure was added.

## Finish and deploy order · device-link safeguard tested

The existing production root hosts the legacy authentication, backup, and synchronization controls and embeds the map. The current preview standalone shell does not contain that production account flow. Replacing the production root with the preview would remove access to the existing account workflow. Production stayed on the existing release.

The stabilization source now requires a one-time device link before sync and prevents a browser already linked to one account from uploading or restoring a different account's records. Existing snapshot format, sync revision preconditions, conflict choices, and JSON safety exports are retained. A fresh linked device with empty local records can adopt the cloud copy. Failed local storage writes prevent synchronization and leave cloud records intact. Updates remain eligible for automatic synchronization after local edits, on reconnect, and on focus.

Three targeted tests ran the legacy application's actual sync code against controlled storage and cloud fixtures. They covered linking, pre-existing waypoints/properties/journal, offline edits and reconnect, wrong-account blocking, same-account convergence, deletions, a newer remote revision, conflict preservation, and the pre-restore JSON export. The complete unit/synthetic suite passed 56 tests. This verifies candidate behavior against fixtures. It does not verify authenticated writes against the existing live database.

An upgrade rehearsal must verify the integrated production shell and a private export using the existing authenticated account workflow or an isolated authorized test account on the same project. End-to-end account-linked synchronization, private export, automatic PWA update, and the combined production application remain unverified. No private records or production settings were changed. Google OAuth is outside this release. Production automatic sync and deployment remain blocked by the missing live acceptance evidence, not by optional enhancements. [Current production](https://wgkimmel-coder.github.io/PA-HuntScout/)

## Production resume · connectivity verified, release gated

Production Auth settings returned HTTP 200 and reported Google disabled. A read-only catalog query confirmed RLS on `sync_heads` and `backup_snapshots`. Both tables have authenticated owner-only SELECT and INSERT policies. Sync updates use owner predicates for both row selection and the incoming row. A read-only transaction under a synthetic authenticated identity returned zero visible records in each table. This checks policy metadata and negative visibility. A real two-account sign-in and cross-account write/deletion test remains outstanding. No private rows were read.

The existing private records were left in place. A secure database export and restore rehearsal were not performed. The workspace had no approved private database connection for exporting a backup. The owner needs to configure Google OAuth for the existing project through their Google Cloud and Supabase dashboards and provide a secure backup route, such as a scoped connection delivered through the environment's secret configuration. Credentials belong in those settings, never in chat or Git. Automatic sync, migration, offline reconciliation, conflict/deletion testing against production, and production acceptance were left pending those prerequisites.

The Tremont NWS points request still returned HTTP 403. A live Open-Meteo request returned HTTP 200 with 168 hourly values for the required weather fields. The noncommercial isolated build now shares the existing Open-Meteo request helper for its fallback and credits the provider. Live mobile Chromium rendered weather and lunar information for all seven days. The build, four focused unit checks and two focused browser checks passed. The fallback remains scoped to isolated development while production licensing applicability and the release are reviewed. [Open-Meteo terms](https://open-meteo.com/en/terms)

Production and the public preview were left on their existing deployments. No production settings, data, billing, backup, or release tag changed. Production promotion remains subject to the remaining acceptance checks and explicit owner approval.

## Production corrective orders · investigation completed, release blocked

The corrective assignment reached read-only investigation and stopped at the owner handoff. Before this report update, repository history still ended at `1b18956` and the report was unchanged. No implementation or deployment followed the corrective checks. This entry records the checks already performed.

| Requirement | Actual result |
| --- | --- |
| Recover Supabase connectivity | Management metadata for the existing PA-HuntScout project returned `ACTIVE_HEALTHY`. The security advisor reported hibernation and a read-only policy query timed out. An unauthenticated Auth health request returned HTTP 401 for a missing API key, which only established that the gateway responded. Auth health and provider settings requests using the existing publishable key returned HTTP 526. Database and Auth connectivity remain unverified. No restore or configuration change was performed. |
| Verify Google sign-in and permissions | Blocked by the Auth and SQL failures. Google authentication, redirects, sessions, production row-level security, and account isolation remain unverified. |
| Protect and synchronize actual records | No private records were read, exported, or migrated. A recoverable database backup and restore check, migration, automatic saving, cross-device reconciliation, offline saving, deletion propagation, and conflict handling remain unfinished. The earlier source archive is a code rollback point only. Production retains legacy opt-in sync. |
| Correct forecast weather | Reviewed Open-Meteo's published terms. Free API use is restricted to non-commercial use. The earlier NWS HTTP 403 remained unresolved. No fallback was implemented and no live forecast response was verified during the corrective assignment. [Open-Meteo terms](https://open-meteo.com/en/terms) |
| Production release | Production acceptance checks, update verification, and a verified candidate for owner approval remain outstanding. No corrective deployment, production version, stable tag, database change, or billing change was made. Production remains at `96206d2`. Development 1.3.3 remains on the isolated preview. [Production](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Isolated preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) |

**Owner intervention.** Open the existing PA-HuntScout project dashboard. If it offers **Restore project** or **Resume project**, use that action on the existing Free plan. If the dashboard shows the project as active, run `SELECT 1;` in SQL Editor. If the query times out, contact Supabase Support with the active-versus-hibernated status discrepancy, the query timeout, and HTTP 526 on `/auth/v1/health` and `/auth/v1/settings`. Keep keys and passwords private. A successful `SELECT 1;` clears the immediate database connectivity check. Auth, backups, sync, and acceptance checks still need independent verification before the owner is asked to approve production promotion. [Project dashboard](https://supabase.com/dashboard/project/fowzbykfviwdfblbzppu) · [Supabase Support](https://supabase.com/support)

## Development 1.3.3 · Deer forecast and production readiness

The isolated Field Tools build adds a Pennsylvania Deer Movement Forecast. Its seven days use Eastern local dates and GPS or the selected map point. The hourly chart marks approximate dawn and dusk windows. It uses no lunar or weather activity weights, individual animal locations, or probability claims. The one-hour windows are a display convention based on broadly crepuscular activity, with separate seasonal context. [Webb et al.](https://doi.org/10.1155/2010/459610) · [PGC whitetail account](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/white-tailed-deer)

Astronomy Engine 2.1.19 is bundled with its MIT notice for offline use. At Tremont on January 15, 2026, sunrise, sunset, moonrise, moonset, upper transit, illumination, and new moon agreed with USNO to the displayed minute or within one minute. The February full moon also agreed within one minute. The DST unit cases cover 23-hour and 25-hour days and a date with no moonrise. Lower transit is computed by the library. The USNO daily endpoint does not provide an independent lower-transit reference. [USNO daily reference](https://aa.usno.navy.mil/api/rstt/oneday?date=2026-01-15&coords=40.628,-76.388&tz=-5) · [USNO moon phase reference](https://aa.usno.navy.mil/api/moon/phases/date?date=2026-01-15&nump=3)

The NWS client reads hourly forecast conditions and grid gusts when available. It caches the latest successful forecast per most recently used location, labels cached or expired data and retains offline astronomy. Live NWS requests from this environment returned HTTP 403, including the legacy forecast endpoint. The cache and weather display passed with controlled fixtures. Reliable pressure trends and live weather remain unavailable or unverified. A Pixel 7 emulation test confirmed a service-worker-controlled disconnected reload, new coordinates and day-seven local astronomy. A physical phone and dual-device production synchronization were not tested.

The GitHub Pages production source is `main` at `96206d2a06ef06f22b481bb8e1236234120f7077`. A source archive was created and byte-compared against the public HTML, worker and manifest, establishing a source rollback point. No production restore was performed. The archive contains public source only. It does not back up browser storage, private records, or the production database. [Current production](https://wgkimmel-coder.github.io/PA-HuntScout/)

The legacy production client requires explicit device linking before revision-checked snapshot sync. The newer preview records rehearsals are synthetic and disconnected from production authentication. The Supabase production project was listed, but the metadata-only SQL request timed out and security advisors reported hibernation. Production Google OAuth, redirect settings, RLS, account isolation, backup restoration, free-tier use, and cross-device offline reconciliation remain unverified. Automatic cloud sync was left disabled in the new candidate pending safe migration and verification. The synthetic sync checks do not substitute for production tests. No database or authentication settings were changed. Production promotion and a stable tag require verification and release approval.

Development source `4952481` deployed to the isolated preview as `2c86b179d7da591c5749862b8cc1a9407c070f39`. Final build passed, with 80 browser cases passing, 20 configured skips, and 52 unit and synthetic loopback checks passing. An earlier Tools regression caught placement under Field guides. The forecast button was moved to Map and GPS and the unchanged full suite passed. The public preview matched the tested shell and passed a Pixel 7 emulated offline reload with changed location and day-seven astronomy. The public production URL returned HTTP 200 on fresh mobile and desktop browser profiles and showed the legacy device-link control and no Google sign-in button. No production version or tag was issued. GitHub Pages documents a 1 GB site limit and a 100 GB/month soft bandwidth limit. Supabase advertises 500 MB database, 1 GB file storage, 5 GB egress and 50,000 monthly active users on Free. Account usage remains unverified. [Isolated preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [Supabase limits](https://supabase.com/pricing)

## Wildlife Habitat overlay

Layers → Habitat now includes one Wildlife Habitat toggle, off by default. Choose one species and adjust opacity from 10% to 80%, starting at 40%. The layer displays potential habitat features from PA DCNR's State Forest inventory at zoom 12 or closer. Green marks published State Forest polygons. Unshaded areas are unassessed. The service metadata does not provide survey dates for the used classes, so current conditions remain unverified. The map requests only layers needed for the chosen species in the visible bounds. [DCNR service and layer descriptions](https://maps.dcnr.pa.gov/agsprod/rest/services/BOF/HuntStateForest/MapServer)

- Whitetail deer uses mature oak stands, herbaceous openings, and winter thermal cover. Wild turkey uses mature oak stands and herbaceous openings. [PGC deer](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/white-tailed-deer) · [PGC turkey](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/turkey)
- Ruffed grouse uses young aspen stands. Black bear and gray and fox squirrels use mature oak stands as mast context. Current mast and other cover remain unknown. [PGC grouse](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/ruffed-grouse) · [PGC bear](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/black-bear) · [PGC squirrels](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/squirrels)
- Eastern cottontail, ring-necked pheasant, and American woodcock show a coverage explanation. The available classes lack dense escape cover, suitable combinations of pheasant cover, or moist soil beneath young cover, respectively. [PGC pheasant](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/ring-necked-pheasant) · [PGC woodcock](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/american-woodcock)

PGC NEW_PUBLIC statewide queries returned zero features for herbaceous openings, food plots, mature oak, young aspen, winter thermal cover, timber harvests, and wild pheasant recovery areas. Its mapped wetland polygons lack the specific soil and vegetation combination needed for woodcock. Annual NLCD land-cover classes cannot identify oak stands, young aspen or their age, or confirm the understory and soil conditions at this scale. Those sources were evaluated and excluded from the new species shading. Existing independent map overlays are preserved. [PGC map service](https://pgcmaps.pa.gov/arcgis/rest/services/PGC/NEW_PUBLIC/MapServer) · [USGS Annual NLCD data access](https://www.usgs.gov/centers/eros/science/annual-nlcd-data-access)

The build passed. The full local regression passed 78 browser cases with 20 configured skips, and 49 unit and loopback tests passed. Live Pixel 7 Chromium rendered 39 DCNR polygons near Tremont at zoom 13 on Topographic and two young-aspen polygons near Forbes State Forest at zoom 14 on Hybrid. It verified visible bounds, paths, contours, 40% default opacity, adjustment to 45%, and removal. This was browser emulation.

Release staged as preview commit `10043d6f4e115bd30d2e5d54e72cf802419bc3c9` from stabilization source `d9df371`. The first hosted attempt passed 35 of 44 provider contracts and logged nine connection timeouts. Hosted browser regression passed 86 cases with two skips and failed ten existing live-provider cases. Habitat cases passed. The provider-health job failed again on retry, so the staged build was held and public deployment was not verified. [Hosted release checks](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49700650091)

The corrective release published the staged preview commit `10043d6f4e115bd30d2e5d54e72cf802419bc3c9`. Before rollout the public HTML served the previous shell and contained no habitat layer. After rollout the public HTML and worker matched the staged files. Live Pixel 7 Chromium checks on the deployed URL confirmed the menu toggle, legend, opacity, species switching and removal. The map rendered 39 whitetail, 31 turkey and 15 polygons each for bear and squirrel near Tremont, then two young-aspen polygons for grouse in Forbes State Forest. Hosted provider health passed 44/44 and terrain references passed. The hosted browser run passed 95 cases and failed one existing mobile 2021 land-cover tile assertion. The unchanged prior public preview also returned HTTP 503 for those tiles. The isolated release proceeded based on the verified existing outage and passing habitat checks. Production and user data were untouched. [Deployed preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Hosted results](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49700650091/attempts/3)

## Slope Angle overlay

Terrain now includes an optional Slope Angle layer, off by default. It requests one bounded Float32 raster per settled view at zoom 12 or closer. The USGS **Slope Degrees** rendering rule returns numerical degrees. The separate **Slope Map** rule returns precolored pixels, so it was excluded. The five classes use exact lower bounds of 0°, 10°, 20°, 30° and 40°. Missing values remain transparent. The raster uses 45% opacity and sits beneath the contour and feature panes. [USGS 3DEP service metadata](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer?f=pjson)

Around Tremont, a separate Horn calculation from USGS bare-earth elevation yielded 0.00° on the valley floor and 43.24° on a steep slope in the UTM comparison. The service returned 0.00° and 43.51°. In the Web Mercator comparison used by the overlay, the median absolute difference was 0.17°, the 95th percentile was 0.48°, and the largest observed difference was 0.68°. These comparisons check the numeric units and raster processing against the reference DEM. They provide no field survey or assessment of walking safety.

The overlay keeps four recent rasters in memory during the current session. It needs a connection for new views. The preview's existing downloads are independent of this overlay. Each request is capped at 384 pixels per side, with a nominal minimum requested ground spacing of about 10 m. Effective terrain detail varies with source coverage and zoom.

The preview build passed. The full local run passed 76 browser cases with 20 configured skips and 49 unit and loopback checks. The focused mobile and desktop cases cover class boundaries, transparent no-data pixels, layer toggling, and provider failure. Real USGS images rendered over Topographic, Satellite, and Hybrid in Chromium across mobile portrait, landscape, and desktop, and map corner alignment was checked at zooms 14 and 15. A wider request timed out and produced the unavailable state. Disconnected reload used the versioned shell and kept uncached slope transparent. Testing used browser emulation. Source commit `24e45f03f33d8db1190a8a7edff043dc21d5a190`. [Hosted checks](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49695511428)

Hosted browser regression and terrain references passed after the failed-job retry. The initial browser run hit an existing desktop address-search backoff assertion. Provider health improved from 30/44 to 35/44 on retry, with nine remaining connection timeouts on existing Pennsylvania DCNR and PGC endpoints. The isolated preview was held at `4d2ee7bde1c08942c8c763bcc56582a66fc88d49`. Production main was verified at `96206d2a06ef06f22b481bb8e1236234120f7077`. [Hosted retry](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49695511428/attempts/2)

The subsequent release check passed all three hosted jobs. The isolated preview was updated to `5ab56aab34ca4f8a8d0ff099ed7bb727fde74c37`. Before deployment its HTML and service worker were on the previous shell version, and the public slope script returned HTTP 404. After deployment all three public files matched the release. A Pixel 7 browser profile upgraded its old service worker without clearing storage. In the deployed app, Slope Angle appeared under Layers → Terrain, started unchecked, loaded a live USGS raster over Tremont at zoom 14, and removed the raster and legend when unchecked. [Release checks](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49696750231) · [Isolated preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/)

## Shelter construction overhaul

Field Guide 3.2 retains the 16 shelter entries and existing tile navigation. Each entry now includes a materials list, siting guidance, numbered setup, rigging, weather limits, a correction for a common mistake, and safety guidance. There are 51 locally bundled SVG drawings across the entries. The sequence shows anchors or footings before supports, then the completed cover. Storm configurations shows both pitches. Existing advantages, disadvantages, and weather summaries were retained.

| Shelter | Construction and diagram checks |
| --- | --- |
| Pyramid | Square perimeter, capped center pole, and sheltered movable entry |
| Modified pyramid | Low rear edge, forward supported peak, and independently staked wings |
| Plow point | Three low corners and forward guy aligned with the raised corner |
| Adirondack | High supported front line and folded wings on the open-floor adaptation |
| Enclosed A-frame | Two ridge supports, opposing eaves, separate end panel, and releasable exit |
| Holden tent | Raised midpoint and four ground corners in the square-tarp adaptation |
| Traditional lean-to | High open front and single slope draining beyond the low rear edge |
| Open A-frame | Long-axis ridge, opposing eave stakes, and open ends |
| Diamond fly | Two raised opposite corners and two lower side ties |
| Wedge | Wide low rear, one low front support, and forward guy |
| Storm configurations | Separate low A-frame and low plow footprints, supports, and completed pitches |
| Timber-frame lean-to | Anchored post bases, braced front and rear frames, and low rear drip edge |
| Substantial A-frame shelter | Anchored support lines, paired rafters, bottom ties, and roof |
| Super shelter | Braced lean-to, raised bed, and separately tied clear panel for fire-free use |
| Traditional longhunter canvas and oilcloth camp | Two ridge uprights, opposed guys, and open-ended canvas |
| Small woodland log cabin | Raised sill, courses drawn clear of the door, and overhanging roof |

The guide links to DD Hammocks’ documented configurations and knot references, the American Wood Council timber design standard, and NPS log construction and preservation guidance. The named pitches use the variants described in the guide. They are not universal patterns or historical reproductions. Structural dimensions and loads require approved site-specific design. Physical construction and load testing were outside this review. [DD Hammocks tarp tutorial](https://www.ddhammocks.com/pages/tarp-tutorial) · [DD Hammocks basic tarp pitches](https://www.ddhammocks.com/pages/setting-up-your-dd-tarp) · [American Wood Council NDS](https://awc.org/resources/2024-nds/) · [NPS log building guidance](https://www.nps.gov/orgs/1739/upload/preservation-brief-26-log-buildings.pdf)

All 16 entries passed the final published Pixel 7 Chromium offline check. The check opened each entry and verified its numbered steps, corresponding thumbnail, topic-specific SVGs, and layout without horizontal overflow. The first public worker installation timed out during the rollout. The retry succeeded. The build passed, as did 47 unit and loopback checks and 74 browser regression cases with 20 configured skips. The 16-entry live run covered the final drawing-alignment changes after the full regression run. Source `f8ac63b6b42db1d43ccada546da0262d27fbd82b` and preview `4d2ee7bde1c08942c8c763bcc56582a66fc88d49`. Production main was verified at `96206d2a06ef06f22b481bb8e1236234120f7077`. No additional cost. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Pages deployment](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/actions/runs/49691878768)

## Field Guide 3.1 back navigation and descriptions

Field Guide steps now use the app’s browser-history stack. Android-style browser Back and the in-app arrow return one step at a time. Returning restores scroll, tile focus, search text and the mushroom season filter. The existing tile layout and shelter construction text and diagrams were preserved. Updated species, water, fire, food, first aid, regulations and identification overviews to explain practical checks, how to use the source information, and where to verify local exceptions. [CDC water treatment](https://www.cdc.gov/drinking-water/prevention/water-treatment-hiking-camping-traveling.html) · [NPS Leave No Trace](https://www.nps.gov/articles/leave-no-trace-seven-principles.htm) · [PGC ruffed grouse](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/ruffed-grouse) · [PFBC seasons and limits](https://www.pa.gov/agencies/fishandboat/fishing/regulations/seasons-sizes-and-creel-limits) · [Mushroom identification checklist](https://www.mushroomexpert.com/identifying.html)

The build passed. All 47 unit and loopback checks and 74 local browser regression cases passed, with 20 configured skips including opt-in live map-provider cases. Verified an offline shelter topic and one-step browser Back and in-app Back in the published Pixel 7 Chromium profile. Physical Android hardware was unavailable for this check. Source `b77ccc6428e03729ce0ab54e2007e3011e8ecdde` and preview `fa146fef397640472793207e6222ea3ea6e51931`. Production main remained at `96206d2a06ef06f22b481bb8e1236234120f7077`. [Isolated preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Pages deployment](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/actions/runs/49689087614)

## Field Guide 3.0 tiles

The Field Guide now uses the same two-column tile grid for the main index, subject lists, and search results. The main screen gives direct access to Shelter, Fire, Water treatment, First Aid, Wild Edibles, Mushrooms, Camp food, Hunting and fishing, and PA Regulations. The compact header has one back arrow, a title, and a search icon. Back restores the preceding screen, scroll position, and tile focus. Shelter tile thumbnails reuse the existing diagrams. Shelter instructions and full illustrations are preserved.

The build passed. All 47 local unit and loopback checks and 72 browser regression cases passed, with 20 configured skips, including opt-in live-map cases. Browser coverage included offline access to all 16 shelter entries and the 30 plant and 30 mushroom profiles, map actions, WMU regulations, search, and back navigation. On the public preview, the returning Pixel 7 browser profile started from shell `e06cd7e6b45884c852fd` and reached `0c09b3ddb0bc90a0dc03` using ordinary reloads without clearing its cache. The tiled guide then reopened offline. The public HTML, guide, CSS, worker, and regulation state matched the release files.

Source `b77764b25f7d13a26957701a94ab766b23202cbf` and preview `1ded8123fd416389b2ecd6de5e7761b4e4291cbd`. Production main was verified at `96206d2a06ef06f22b481bb8e1236234120f7077`. No additional cost. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Pages deployment](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/actions/runs/49654249233)

## Field Guide 2.0 deployment correction

The redesign existed in development commit `add3bf5` while the isolated public preview still served `8e80c34`. The live Field tools → Field guide route opened the only guide dialog and showed the old category and species dropdowns. The deployed offline shell also contained that release. Published the existing redesign as preview `8e3ae559992fcc9b109e8c6796e802a790986d34` and verified the public HTML, worker, guide assets, and regulation state against the release files. Production main remained at `96206d2a06ef06f22b481bb8e1236234120f7077`.

Captured before and after screenshots on the same public route with the same Pixel 7 viewport configuration. The published app showed the new search field and three category rows, then opened the Pyramid shelter instructions and diagram after a disconnected reload. During Pages rollout one returning-browser reload still showed the old page. A controlled same-origin upgrade with the exact old and new deployments replaced shell cache `4a008fde1010360e553d` with `e06cd7e6b45884c852fd` and opened the new guide offline in the returning browser. A clean browser on public Pages also cached the new shell and opened it offline. The worker code and shelter content were preserved. [Pages deployment](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/actions/runs/49646962615)

## Complete shelter assignment

Organized Field Guide → Bushcraft → Shelter into three collapsible categories. **Tarp Tents** contains Pyramid, Modified pyramid, Plow point, Adirondack, Enclosed A-frame, and Holden tent. **Tarp Shelters** contains Traditional lean-to, Open A-frame, Diamond fly, Wedge, and Storm configurations. **Semi-Permanent Bushcraft Shelters** retains the timber-frame lean-to, substantial A-frame, super shelter, longhunter canvas and oilcloth camp, and small woodland log cabin.

All 16 entries include a bundled diagram, materials, construction and rigging guidance, advantages, disadvantages, and weather suitability. The tarp entries give example tarp dimensions for a solo practice pitch and the longhunter entry retains a canvas sizing example. Semi-permanent guidance remains conceptual and preserves landowner permission, Pennsylvania public-land restrictions, construction safety, and fire guidance. The Holden entry is a modern square-tarp interpretation. Its historic geometry could not be confirmed from a primary source.

Both targeted offline browser tests and all 47 local unit and loopback checks passed. Verified each of the 16 shelter entries individually after a disconnected reload on the published preview in portrait, landscape, and desktop Chromium. Source `cdd23ee341875c06abfc6dc47ac82f6ebade8256` and preview `8e80c349f3b209d778ac0d28bd590ac251ba25e0`. Production main was verified at `96206d2a06ef06f22b481bb8e1236234120f7077`. No additional cost. [Isolated preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Pages deployment](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/actions/runs/49638883282) · [Hosted source regression](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49638850746)

## Shelter order amendment

Added a collapsible **Semi-Permanent Bushcraft Shelters** section under Field Guide → Bushcraft → Shelter. It covers timber-frame lean-tos, substantial A-frames, passive super shelters, traditional longhunter canvas and oilcloth camps, and small woodland log cabins. Each entry includes an offline construction diagram and guidance on extended occupancy, stability, roofing, drainage, ventilation, raised beds, and maintenance. The existing A-frame and lean-to tarp entries remain available alongside a dedicated tarp-tent entry. The five new structural diagrams are conceptual and omit engineering dimensions and load ratings. The super shelter uses a passive, fire-free setup at its clear front.

The guide covers landowner permission, local building requirements, structural and fire safety, and public-land restrictions. Pennsylvania state forest structure and timber rules, state park camping permits, State Game Lands rules, and federal National Forest System rules are cited separately. [State Forest structures](https://www.pacodeandbulletin.gov/Display/pacode?file=/secure/pacode/data/017/chapter21/s21.122.html) · [State Game Lands](https://www.pacodeandbulletin.gov/Display/pacode?file=/secure/pacode/data/058/chapter135/s135.41.html) · [National Forest System improvements](https://www.ecfr.gov/current/title-36/chapter-II/part-261/subpart-A/section-261.10)

Both targeted mobile and desktop offline browser cases passed, along with all 47 local unit and loopback checks. The published preview passed a disconnected reload in portrait, landscape and desktop Chromium, showing all eight diagrams and the permission guidance. Public HTML, guide, worker, and regulation state matched the tested build. Source `b017ee4f0835712adafd409f558de002beb6914a` and preview `6fe8936cae997be71d1661e1b57778ba64149750`. Production main was verified at `96206d2a06ef06f22b481bb8e1236234120f7077`. No additional cost. [Isolated preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Pages deployment](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/actions/runs/49633947346)

## Weather Forecast overlay

Added Forecast under Layers → Weather, off by default and saved through the existing Save All Settings workflow. Tap a marker for temperature, feels-like temperature, wind and gusts, precipitation probability and type, humidity, sea-level pressure, sunrise and sunset, and expandable 24-hour and seven-day forecasts. The popup shows the provider, valid time, and retrieval time. The Open-Meteo response supplies no model issue timestamp. Open-Meteo's free noncommercial endpoint supplies the complete Forecast view from a single provider. The Wind overlay retains its separate NWS-first provider path. [Open-Meteo terms](https://open-meteo.com/en/terms)

Forecast batches up to two rounded map locations per request and reuses up to 24 locations in memory. It debounces map movement, cancels outdated requests, and refreshes at forecast expiry or within 15 minutes. During an outage or disconnection, matching cached forecasts are labeled stale for up to six hours. Uncached areas report unavailable weather. The cache is limited to the current app session.

Verified the staged and public preview against unmodified live responses in portrait, landscape, and desktop Chromium. Near Tremont the public preview displayed 56–57°F, northwest wind near 8 mph, gusts near 15 mph, and 19–20% precipitation probability. The checks opened both forecast lists and verified 24 hourly entries and seven daily entries. Public HTML, CSS, service worker, and the existing regulation state matched the reviewed build byte for byte. Production main remained at `96206d2a06ef06f22b481bb8e1236234120f7077`. Source `a29116455a233346e117769e24ca32ee6d877bca` and preview `1a1146f090b31edb0b54ce145ef32c40efd54811`. No additional cost. [Isolated preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Pages deployment](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/actions/runs/49630935873)

All 47 local unit and loopback checks passed. The final local browser run passed 70 cases with 20 configured skips. The hosted browser job enabled live map-provider cases and passed 88 with two profile-specific skips. The terrain reference job passed. The initial provider-health job passed 33 of 44 contracts, with timeouts at existing USFS, PGC and DCNR map endpoints. The provider-health retry passed, leaving all three hosted jobs successful. The separate Wind overlay displayed 8 mph and a downwind bearing of 124° in the three live browser profiles. [Hosted source regression](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49630719304)

## Corrective orders: live Wind and Pennsylvania regulation validation

**Wind.** The official NWS point endpoint continued to return HTTP 403. Wind still tries NWS first and uses Open-Meteo's free noncommercial service if NWS fails or times out. The fallback uses forecast wind at 10 m and labels the source, forecast window, and retrieval time. It points the arrow away from the provider's reported wind-from bearing and rounds speed to whole mph. It rejects incomplete or expired forecast values. The provider does not supply a model issue timestamp for these values. Its free endpoint is appropriate for this personal, noncommercial preview. [Open-Meteo terms](https://open-meteo.com/en/terms)

Four focused mobile and desktop Wind cases passed. The published app was tested with unmodified live requests in portrait, landscape and desktop Chromium. Near Tremont, all three profiles displayed 4 mph with a downwind bearing of 359°, matching the Open-Meteo response at the time of the check. This was forecast data rather than a field observation. Source `d8263c11bd1d54528f285c2ad908102471b0195b` and Wind preview `68165526e278d618c5b867034ff4e7d330a3a096`. All three hosted Wind source jobs passed. [Wind deployment](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/actions/runs/49514736715) · [Wind source CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49514613143)

**Regulations.** The monthly checker now validates regular squirrel, cottontail rabbit and pheasant daily and possession limits, and inland trout and bass size and daily limits in the supported harvest periods. It retains the existing grouse and walleye/saugeye checks. The two primary publications and six supporting sources cover edition and amendment monitoring. Supporting sources are the PGC digest page and current PDF, PGC announcements, PFBC trout rules, statewide season and creel guidance, and PFBC announcements. Changed official source context, updated links, unavailable sources and new editions trigger review. Related rule writes are held when a supporting check fails. Changes to deer or turkey regulations, WMU exceptions, special-water restrictions, season formats outside the implemented rules, and new-edition rules still require manual verification. Newsroom link monitoring is supplemental and does not establish that every amendment has been captured. Verified rules are retained during review, and the added review notices remain available offline with the guide.

All 47 unit and synthetic tests passed. The local browser suite passed 68 cases with 20 configured skips. The staged and public guide passed portrait, landscape and desktop browser checks including disconnected reload. The hosted manual dispatch ran the monthly path against eight official sources, found no verified rule changes, and updated the last-check timestamp on Pages to `2026-12-15T10:12:13.357Z`. The calendar trigger itself has yet to run. Source `c4105e21f2eccbaae837a01534d399d5bbae5cd8`, preview release `9ab521a7c046976d94d7c965894ccb036a417c05` and latest deployed check `acb03e72dba6a6fad10f689bb49127177a2a64b8`. Production main was verified at `96206d2a06ef06f22b481bb8e1236234120f7077`. No user records, paid services or production files were changed. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Monthly check and deployment](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/actions/runs/49515868076) · [Regulation source CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49515669462)

Hosted regulation source CI passed the browser and terrain jobs. The initial provider-health job passed 35 of 44 layer contracts. The failures included connection timeouts to PGC and DCNR map services after three attempts. The provider-health retry passed, leaving all three hosted jobs successful. The separate hosted regulation publication workflow succeeded and the updated check state was verified on public Pages.

## Monthly Pennsylvania regulation checks

Rechecked Wind first. The published overlay still handles unavailable forecasts, and the official NWS point endpoint again returned HTTP 403 from this workspace. Live Wind success remains unverified here.

Added an offline **What’s New** section within Field Guide → PA Regulations. It shows the bundled edition, each agency’s last successful check, official publication links and validated changes with before/after text and effective dates. The checker compares official PGC page text and the official PFBC PDF against verified publication fingerprints. The current automatic validation covers the PGC ruffed grouse dates and limits and the PFBC statewide walleye/saugeye length and daily limits. New editions, changes outside those rows, unexpected formats and unavailable sources flag review or unavailability and retain the last verified rules. No new legal changes were found on the successful real run.

Installed the monthly workflow on the public isolated preview repository, at 13:17 UTC on the first day of the month. It uses standard GitHub-hosted Actions and existing Pages, with no paid services. The legacy Pages settings change was denied by GitHub HTTP 403. The Actions artifact deployment worked with the existing configuration, so no Pages settings change was required. Manual dispatch performed the same validation path as the schedule, checked both real official publications, committed the update and deployed preview `61dc231c5875d70bff563137ca50c0eaedbb1ef4`. The calendar trigger itself has yet to fire. PFBC’s first hosted run flagged an extractor layout difference. A later run verified the byte-identical official PDF and matching rule row, and recorded successful checks for both agencies. Preserve the automation-maintained `field-regulation-update.js` when rebuilding the preview, and version the shell when updating that file.

Source `251b23d52025a5d01993a3afa9ec3f934b871653`. The initial local release suite passed 84 browser cases with two expected skips. Final local unit and synthetic checks passed 44 cases, and all three final hosted source jobs passed. Public index, service worker and regulation state matched the workflow commit. Public portrait, landscape and desktop Chromium verified editions, check dates, source links and What’s New after a disconnected reload. Production main was verified at `96206d2a06ef06f22b481bb8e1236234120f7077`. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Monthly run](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/actions/runs/49512875895) · [Hosted source regression](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49512824086)

## NWS Wind overlay

Verified the existing Shelter assignment before adding Wind. Both offline browser profiles passed the Shelter topic checks, including the A-frame and lean-to illustrations and Pennsylvania camping guidance. The branch and backlog contained no separate unfinished Shelter task.

Added Wind under Layers → Weather, disabled by default. It samples the NWS hourly forecast at up to three points across the map view. Arrows show where the wind is blowing and align with map rotation. Badges show mph or a forecast speed range. Tap a badge for its forecast window, NWS update time and retrieval time. The layer refreshes after map movement and at forecast expiry or after five minutes. Disabled and offline views do not request or display live wind. The existing Save All Settings workflow persists the layer choice. The same free NWS hourly provider serves the archived Scout forecast and Wind. This is sampled regional forecast data without simulated local airflow.

Published source `6f2348a7c7693b1c74df08b963faac9dd81b00dc` to isolated preview `224a46261d3e1d1f8f89b273358fe24b90fcb1c3`. All 41 unit and synthetic checks and 84 browser cases passed, with two expected skips. All three hosted jobs passed. The public HTML and worker matched the built bundle. Public portrait, landscape and desktop Chromium displayed direction, speed and forecast freshness with controlled NWS responses. Unmocked public tests displayed the unavailable status. Direct NWS point and API-root requests from this workspace returned HTTP 403, so successful live forecasts could not be verified from this environment. Production main was verified at `96206d2a06ef06f22b481bb8e1236234120f7077`. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Hosted regression](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49507880842)

## Hybrid basemap

Added Hybrid under Base map. It combines the existing Esri World Imagery tiles and USGS contour service with contrast styling for contour lines and their elevation labels. The original Topographic, Satellite and Street options and the independent USGS contours overlay remain available. Hybrid follows map rotation and saves through the existing basemap preference. Downloaded USGS topographic maps continue to display offline. Hybrid resumes when returning to the online map. No subscription or billing was added.

Published source `36229f5033b1762ab2d0d8a76d5a0f5827eae1cd` as preview `c69571afe979ff04a6f2f364b23f6c24b49fe124`. All 41 unit and synthetic checks and 82 browser cases passed, with two expected skips. The initial browser run exposed stale basemap count assertions and a live-test route that blocked the official Esri tiles. Both were corrected before the full rerun. All three hosted jobs passed. The public HTML and service worker matched the bundle. Public Chromium rendered both providers in portrait, landscape and desktop, and staged screenshots were reviewed for contour and elevation label contrast. Production main was verified at `96206d2a06ef06f22b481bb8e1236234120f7077`. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Hosted regression](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49504044272)

## Regulations and duplicate shortcuts cleanup

Removed the standalone PA Regulations shortcut. The same regulations browser is available through Tools → Field guide → PA Regulations, including WMU and species selection, date and edition warnings, official source links, and the live PFBC stocking calendar. Removed the desktop More tab because it contained only a duplicate Field Guide shortcut. Hid Mark Location in mobile Tools because the mobile map's Mark button opens the same dialog. Desktop Mark Location and contextual mark actions remain available. Maps, layers, guide content, settings and storage are outside the change.

Published source `32263081154bebf53b815a1eba32f0540a562503` as isolated preview `925674de495672ab6493a388e863f3ec0ca7c56e`. All 41 unit and synthetic checks and 82 browser cases passed, with two expected skips. The first local browser run exhausted workspace disk space. Removing generated test fixtures allowed the full rerun to complete. The browser suite verified regulations from Field Guide on a disconnected reload. Local checks also passed all 44 provider contracts and both regulation editions. All three hosted jobs passed after an unchanged retry of live provider and layer-rendering failures. Public HTML and the service worker matched the build. Public portrait, landscape and desktop Chromium verified shortcut placement, trout regulations and official stocking link, Bushcraft content, and Back navigation. Production main remained at `96206d2a06ef06f22b481bb8e1236234120f7077`. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Hosted regression](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49457325929)

## Field Guide shortcut cleanup

Moved Field Guide into the former standalone Bushcraft slot under Tools → Field guides, ahead of PA Regulations. Removed its duplicate shortcut under Personal records. Bushcraft remains in the Field Guide selector with all existing topics, photographs, and offline content. The desktop More shortcut remains available.

Source `8191c2c6310d01c87f14b2ddc6874e8775aa5634` was published as isolated preview `d2e5599c7519cc75f743ee0129ba8e04b69dd8b5`. All 41 unit and synthetic checks and 82 browser cases passed, with two expected skips. Local verification passed all 44 provider contracts and both official regulation edition checks. The hosted provider job failed twice before passing on the unchanged third attempt, with USFS connection timeouts reported on the second attempt. All three hosted jobs passed before publication. Public HTML and the service worker matched the bundle. Public portrait, landscape and desktop Chromium verified the new placement, Bushcraft topics, mushroom safety guidance and Back to Field tools. Production main was verified at `96206d2a06ef06f22b481bb8e1236234120f7077`. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Hosted regression](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49455061948)

## Automated Scout retired

The owner retired automated scouting. Public preview builds hide the mobile and desktop Scout controls, the search-to-Scout and starting-point actions, and the Scout-only road preference controls. They always open in map mode and reject scan execution, including attempts through the old Scout URL or the archived Run handler. Map selection still supports navigation and marking. Build fixtures retain Scout so the existing engine and offline terrain tests remain executable.

The settings keys and storage schemas are unchanged. Hidden Scout preferences remain serializable. The download controls still support elevation and other map components. Existing property, journal, navigation, GPS, map, guide and isolated storage behavior remains in place. The shell upgrade test now opens an archived Scout-capable build, saves GPS and WMU preferences, then installs the retired build and checks the settings and unavailable Scout controls on a disconnected reload.

Published source `f0ed268311d970e9f4c94d1adbb131131ed2a48d` as isolated preview `1d5571a42d3699b543be122a18ebe25a9fcb1c9e`. All 41 unit and synthetic checks passed. The final local browser run passed 82 cases with two expected profile skips, including the archived Scout regression tests, settings and offline upgrade, and the retired build's direct-execution guard. All three hosted jobs passed. Public HTML and worker matched the build. Public Chromium smoke checks rendered real map tiles in portrait, landscape, and desktop, verified selection and GPS guidance, and confirmed the old Scout URL and direct handler did not run a scan. These were browser checks with simulated GPS. Physical handset validation remains open. Production main was verified at `96206d2a06ef06f22b481bb8e1236234120f7077`. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Hosted regression](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49453474669)


## Hourglass contour saddle benchmark

Recovered the interrupted connected-crest experiment by letting synthetic grids without a coordinate reference bypass the geographic road check. Both connected-crest variants finished all 50 windows, including 46 field windows and four synthetic grids. Both recovered 0/2 frozen natural references within 55 m, preserved the 41 m road-screened Nancys Saddle result, and displayed zero saddles inside the 28 negative-control tolerances.

The hourglass experiment first searched for four alternating contour sectors on rings at 60, 100, 140 and 180 m on the existing 10 m USGS grids. It then checked the center elevation and required at least 1.5 m of relief in each sector. Nearby candidates were consolidated before the existing shortlist and available 25 m road screening. The synthetic asymmetric saddle produced one candidate 20 m from its center. The synthetic bowl, plane and one-sided shelf produced none.

| Configuration | Original natural references matched | Negative controls with a displayed saddle inside tolerance | Control shortlists gaining a saddle outside the annotation at 457 m |
| --- | ---: | ---: | ---: |
| Released detector | 0/2 | 0/28 | Baseline |
| Hourglass, one supporting ring | 1/2 | 1/28 | 16/28 |
| Hourglass, one ring and 10% grade limit | 1/2 | 0/28 | 5/28 |
| Hourglass, two rings and 15% grade limit | 0/2 | 0/28 | 3/28 |
| Hourglass, two rings and 10% grade limit | 0/2 | 0/28 | 2/28 |

The single-ring Blue Knob candidate was 22 m from its map annotation but had 8.4% local grade and lacked support at a second ring. Its relation to the DEM-derived ridge join, which is about 85 m from the annotation, remains unconfirmed. East Big Flat Ridge and Bressler Gap remained misses. Belltown and Nancys Saddle retained their baseline matches. The extra markers outside annotated control windows are unverified, so they cannot be counted as confirmed false positives. The single-ring Elk Gap marker was inside a scored negative-control window. [Frozen terrain references](tests/terrain-lab-expansion.json)

All 41 existing unit and synthetic tests passed. These experiments stayed outside the runtime because the apparent gain lacked corroboration and the wider lists contained more unverified markers. This documentation-only commit retains the release baseline at source `e05343d` and isolated preview `c778865`.

## Simplified ridge-first saddle experiment

Tested two lab-only approaches against the released saddle detector. One identified a crest and compared the highest ground in neighboring cross sections along the ridge. The other followed connected crest cells in both directions, allowing lateral drift to follow a bend. Both looked for higher ground in each direction and lower terrain on both sides of the pass. Nearby experimental candidates were consolidated before the existing shortlist and screened with the existing 25 m road filter where cached centerlines were available.

The four completed cross-section variants recovered 0 of 2 original natural saddles at the fixed 55 m tolerance. They preserved the road-screened Nancys Saddle result at 41 m. None added a saddle inside the tolerance of the 28 previously annotated controls. All four added an unverified marker outside the annotated Mountville Road pond control in the wider shortlist. The connected-crest experiment retained the Nancys Saddle result in the completed rows. Its consolidated candidates nearest the original Blue Knob and East Big Flat Ridge references were about 71 m and 78 m away, respectively, before road screening.

The connected-crest benchmark stopped during shortlist evaluation because the synthetic raster had no geographic bounds for the road-screening helper. After the interruption, the Cloud control plane reported the instance running, but the selected executor remained unavailable for shell commands. The complete comparison and regression suite could not be rerun. The experiment has no verified release gain. This documentation-only commit records the partial results. Runtime `e05343d` and the last verified preview `c77886580b95e37a5bee6f2f60d8bdc74e77f4e4` remain the release baseline. [Frozen terrain references](tests/terrain-lab-expansion.json)

## Adaptive saddle sampling experiment

Kept the released 40 m and 80 m uphill / 120 m downhill checks as the baseline. The lab-only fallback chose the shortest supported endpoint for each of four arms independently, using 20 m steps from 60 m to 240 m on 10 m USGS 3DEP rasters. The endpoint had to clear a relief floor or a higher distance-scaled floor. The check also required halfway support, growth beyond halfway, and transverse uphill and downhill axes. A local maximum check consolidated neighboring pixels before the existing shortlist and, where cached official centerlines were available, the existing 25 m road screen.

Four conservative variants tested relief floors of 1.15–1.60 m, distance multipliers of 0.008–0.012 m per meter, and grade limits of 10–12%. Three relaxed variants admitted up to 0.65 m of opposite-sign inner relief and tested floors of 1.40–1.90 m with multipliers of 0.010–0.015 m per meter. The conservative variants found the synthetic broad asymmetric saddle within 29 m and produced zero candidates on the synthetic plane, bowl and one-sided slope.

| Field check | Released detector | Released detector plus adaptive candidates |
| --- | ---: | ---: |
| Original frozen references, displayed within 55 m | 0/2 | 0/2 across all seven variants |
| Nancys Saddle, displayed with the available PennDOT 25 m screen | One match at 41 m | One match at 41 m across all seven variants |
| Existing negative-control windows with a displayed saddle inside the annotated tolerance | 0/28 | 0/28 across all seven variants |
| New USGS Topo annotations at Belltown and Bressler gaps, displayed within 55 m before road screening | 1/2 | 1/2 across all seven variants |

The Belltown match was present in the baseline at 22 m. Bressler remained a miss. These two contour interpretations were recorded before evaluating the DEM, at NAD83 / UTM 18N coordinates 295093.17 E, 4511278.89 N and 288082.11 E, 4530134.53 N respectively. Belltown is road-adjacent. Neither annotation establishes legal access. [USGS Topo](https://basemap.nationalmap.gov/arcgis/rest/services/USGSTopo/MapServer) · [USGS elevation](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer)

The closest new displayed candidates at the original sites in the relaxed trials were 76 m from Blue Knob and 60 m from East Big Flat Ridge, outside the frozen tolerance. The 457 m shortlist gained an unverified saddle outside the Mountville Road pond control's annotated window in every variant. Individual variants also added unverified results outside two other annotated controls. With no additional verified natural-saddle matches and more unverified results, the adaptive changes did not meet the release gate.

All 41 unit and synthetic project tests passed. This commit records the experiment only. The runtime remains at `e05343d`, and the public preview repository was verified at `c77886580b95e37a5bee6f2f60d8bdc74e77f4e4`. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/)

## Wider saddle thresholds

Compared an exploratory grid of 945 asymmetric uphill/downhill profile configurations on existing 10 m USGS 3DEP samples. Sampling distances ranged from 40 m to 320 m, endpoint relief from 1 m to 3 m, and inner shoulder thresholds from −0.25 m to 0.5 m. Eight configurations advanced to shortlist comparison. The shipping candidate adds an 80 m uphill and 120 m downhill check with 2 m minimum relief on each arm, the existing 0.5 m inner and outer shoulder checks, transverse directions, and a 25% grade limit. The 40 m detector remains the first check, and the wider check uses existing raster coverage. The road filters, ranking formula and provider requests are unchanged. The 240 m uphill and 160 m downhill variant recovered one original reference at display stage but also produced 104 added raw saddle candidates within 180 m at Blue Knob. That variant stayed in the lab.

| Comparison | Baseline | 80 m uphill / 120 m downhill |
| --- | ---: | ---: |
| Original frozen natural saddles, raw and displayed within 55 m | 0/2 | 0/2 |
| Nancys Saddle, raw candidates within 55 m | 1 | 8 |
| Nancys Saddle, displayed within 55 m with PennDOT screening at 25, 50 and 100 m | 0 | 1 at every buffer |
| Previously evaluated stream gaps with an in-tolerance saddle marker | 0/9 | 0/9 |
| Fresh stream gaps with an in-tolerance saddle marker | 0/7 | 0/7 |
| Independently annotated terrain controls with an in-tolerance saddle marker | 0/12 | 0/12 |

Nancys Saddle uses GNIS feature 1182156 and USGS contours. The displayed result was 41 m from the reference in the raster comparison and 42 m in the staged browser build. Mobile and desktop Chromium rendered it with the default 25 m screening and live elevation and road data. Wymps Gap, a separately reviewed road-crossed pass, went from zero to one displayed match within 55 m in the unscreened 180 m comparison. The nearest displayed candidate there was 17.3 m from a PennDOT centerline and was screened out at 25 m. Another candidate at 27.8 m survived the 25 m buffer and was removed at 50 m. The default 500 yd all-terrain shortlist with PennDOT screening displayed neither version within 55 m at Wymps Gap. Road-crossed passes are terrain checks. The two original misses and broader natural-saddle generalization remain open. [USGS named features](https://carto.nationalmap.gov/arcgis/rest/services/geonames/MapServer/5) · [Frozen terrain references](tests/terrain-lab-expansion.json)

The 41 unit and synthetic checks passed, including the new shallow asymmetric saddle, bowl, one-sided slope, raster edge and three road-buffer cases. The full local browser suite passed 82 cases with two expected profile-specific skips. All three hosted jobs passed for source `e05343d`. Published isolated preview `c77886580b95e37a5bee6f2f60d8bdc74e77f4e4` and verified that the public HTML and service worker matched the built bundle. The previous public release returned no matching result at Nancys Saddle in mobile or desktop Chromium. The new public release returned one match in each profile at 42 m from the reference and 182 m from the nearest mapped road, with 25 m road screening active. Physical handset verification remains open. Production main was verified at `96206d2a06ef06f22b481bb8e1236234120f7077`. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Hosted regression](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49413951960)

## Saddle detection investigation

Tested the released detector at baseline `0a777893272cee673c58570c38657ba3b313bb96` against lab-only variants using the same 10 m USGS 3DEP elevation grids and shortlist. The prototype used elevation connectivity to locate where two higher terrain regions join. A second variant accepted observed rises at the grid edge as evidence of ridge continuity and required opposing higher branches, local grade at or below 25%, and descent in both transverse directions at two of three distances.

The two original misses occurred during candidate generation. At Blue Knob and East Big Flat Ridge, 87 and 97 cells respectively passed the grade gate, but zero met both opposed 3 m relief gates on the 40 m profiles. Wider grids showed likely ridge joins 85 m and 100 m from the frozen reference coordinates. Those offsets exceed the 55 m scoring tolerance and are DEM estimates without independent survey confirmation.

| Benchmark at 55 m tolerance | Released detector | Second lab variant |
| --- | ---: | ---: |
| Original natural saddles, raw matches | 0/2 | 0/2 |
| Original natural saddles, displayed matches | 0/2 | 0/2 |
| Waggoners Gap and Sterretts Gap, raw and displayed matches | 0/2 | 2/2 |
| Negative-control windows with displayed saddle markers | 0/9 | 0/9 |

The two new matches were road-crossed passes, localized at 32 m and 42 m. Scout road filtering was outside the experiment. Neither version displayed a matching saddle at Nancys Saddle or Opperman Pass. Blazer Gap's reference coordinate remained provisional, and Fox Gap was excluded after the elevation export failed. The wider variant also added a candidate 436 m from a Myers Gap control center, outside its annotated window. The control results therefore establish only the observed false-positive count inside the nine scored windows.

All 30 existing scouting tests passed (`node tests/scouting.test.cjs`). The prototype fell short of the natural-saddle release requirement. This documentation-only commit records the completed investigation on `stabilization-v1.3`. The last verified preview remains `54f613e5ddda726bd1fad88fe0229cbb5686000f`. [Frozen references](tests/terrain-lab-expansion.json) · [USGS elevation service](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer)

## Scout detection and field checks

Added five supplemental terrain windows interpreted from USGS Topo contours, with two constrictions, two provisional shelf interpretations, and one developed-slope control. Both the current detector and an experimental alternate-axis bench detector found zero of four same-class candidates and displayed zero of four within tolerance. Neither generated an unsupported displayed marker in those windows. The experiment stayed in the lab. Broad saddle and ridge misses, confirmed natural benches, and funnel detection remain open. [Terrain validation](TERRAIN_VALIDATION.md)

Scout details now distinguish screening cover from repeated bedding evidence, current forage availability from feeding evidence, and a single set of tracks from recurring travel. The checks draw on existing curated evidence and add no behavior weights. Independent animal-use accuracy was outside this benchmark. [Whitetail research](WHITETAIL_KNOWLEDGE_BASE.md)

Published source `e61278baf08e2ab97a34f12ff4ce5effbd2792b0` to isolated preview `54f613e5ddda726bd1fad88fe0229cbb5686000f`. All 40 unit and synthetic checks passed. The full local browser run with live layers passed 82 cases and skipped two profile-specific cases. An earlier invocation used a fixture directory outside the HTTP server root, causing 404s, and also saw USFS road rendering time out. The full rerun used the correct fixture path and passed the live geometry checks. All three jobs in hosted CI passed. Public HTML, service worker, and Scout script matched the bundle. Mobile and desktop Chromium each rendered two live Scout results and exercised the field check and modeled corridor control. Physical handset testing remains open. The production branch was verified at `96206d2a06ef06f22b481bb8e1236234120f7077`. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Hosted regression](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49408688571)


## Scout ranking and evidence

Replaced fixed terrain-class priority with the previously evaluated class-normalized relief and broad terrain support score. Existing road exclusions, distance penalty, terrain filter and five visible slots remain. The independent test reproduced the laboratory results using the exact runtime shortlist. On 13 previously unopened windows, displayed positives rose from 3/8 to 4/8 and unsupported picks fell from one to zero. On 16 previously evaluated validation windows, displayed positives rose from 3/12 to 4/12. No validation or reserve duplicates were added. The recovered matches were drainage references, so these results support shortlist accuracy. Raw candidate recall and unresolved saddle, ridge, bench and funnel detector limitations remain. [Terrain validation](TERRAIN_VALIDATION.md)

The existing result cards keep their terrain-specific bedding, feeding or movement interpretation when the season changes. Existing details now identify the seasonal interpretation explicitly as a hypothesis. Evidence-based field checks remain separate from measured terrain and ranking. Non-Scout development remains frozen.

Published isolated preview `de752ab099241d8fb976bc3ea5e80e7993cd83c5` from tested source `5a5b4e2`. Local regression passed 82 browser cases with two expected skips and 39 unit and synthetic cases. All three hosted jobs passed. Public HTML and worker matched the bundle. Mobile and desktop Chromium each displayed two live Scout results and the modeled corridor control and evidence-linked field checks passed. Production main and actual records were untouched. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Hosted regression](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49406345765)

## Scout-only stabilization

The preceding `5051a9a` bench and cross-tab backup fix had already reached isolated preview `5d5017e` when the Scout-only order arrived. Its hosted run was `49364909551`, with 82 local browser passes, two expected skips, 38 unit and synthetic checks and three successful existing-storage upgrade profiles. Records and sync development is paused. The subsequent source and preview bundle changes are Scout only.

The corridor model now checks both endpoint gradients of the bilinear DEM surface on diagonal steps. The maximum of those gradients enforces the existing 55% limit. Equal endpoints no longer hide a steep intermediate rise. Cardinal checks, ranking weights and terrain classification remain unchanged in this checkpoint. Existing result details give feature-specific field checks drawn from the curated cover and forage records `B-DFS-COVER` and `C-PA-FORAGE`. Pressure wording uses `D-GA-HUNTERS` to keep access geometry separate from actual hunter activity. These checks add no behavior weight and confirm no bedding, feeding or movement site. [Whitetail evidence](WHITETAIL_KNOWLEDGE_BASE.md)

On the preceding bench change's 16 evaluated validation windows, both versions displayed 3 of 12 positives and detected 7 of 12 before ranking. The synthetic ramp false positive was removed. The benchmark has no independently scored benches. The new Scout-only corridor comparison and synthetic defect reproduction are documented separately. [Terrain validation](TERRAIN_VALIDATION.md)

Published Scout-only source `4021b64e738be76d3e768711436c9684864df6c7` as isolated preview `eb45c04bb3b8de57dc6a5a6a4798ee5649032cfb`. Local regression passed 82 browser cases with two expected skips and 39 unit and synthetic checks. Hosted provider and terrain jobs passed and the browser job passed unchanged on retry after a location-search fixture timeout. Public HTML and worker matched. Portrait, landscape and desktop smoke checks passed. Public mobile and desktop Scout each rendered two live-elevation results, showed the evidence-based field check and exercised the modeled corridor control. No actual user records were accessed and production main remained at `96206d2a06ef06f22b481bb8e1236234120f7077`. [Preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Hosted gate](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49403226643)

## Stabilization resumed after the Android acceptance hold

Resumed the unpublished `eeceb90` GPS follow repair and retained its permanent test. Corrected three additional issues at `d70a801`.

- The online basemap and tile overlays selected while viewing a downloaded map now use the same state as Save All Settings, reload, and return to the online map. The downloaded image stays active while those preferences change.
- Finishing a drawn Scout area leaves the starting point optional and does not arm the next map tap as a starting point. Terrain classification and scoring are unchanged.
- A synthetic backup read cannot supersede a newer edit. The regression delays the file read, makes an edit and exports the resulting records to check storage. Production records are outside this test.

Permanent Chromium coverage exercises all three cases and the GPS follow repair in both browser profiles. All 38 unit and synthetic checks, all 44 provider contracts and both official regulation edition checks passed.

USGS's legacy REST contour export failed both local browser profiles and direct requests for the same reference tile, including a format retry. USGS metadata advertised its WMS. Its GetCapabilities identified the contour scale groups, and a GetMap request rendered a nonempty 256 × 256 image at the failing extent. Source `f4409b1` uses this official contour transport and retains the layer control, live tile checks and simulated outage recovery. [Official WMS](https://carto.nationalmap.gov/arcgis/services/contours/MapServer/WMSServer?service=WMS&request=GetCapabilities)

The first full local run failed two contour assertions. Its hosted run also had DCNR and PGC live-layer timeouts. A contour scale assertion initially ran before the Leaflet layer was attached. Source `f13f923` verifies the same scale IDs on an attached layer and still requires live rendering. Its build matches `f4409b1` byte for byte. The two focused contour and hydrography cases passed. The staged bundle rendered live contours and restored the offline basemap in three viewports after an intermittent staged tile timeout. Existing-storage upgrade checks in the same three viewports preserved synthetic properties, waypoints, journal records, saved preferences, legacy sentinels and downloaded map and elevation hashes. Disconnected Scout used both adjacent packages. The final local browser suite passed 82 cases with two expected skips, and all three hosted jobs passed on the exact tested revision. [Hosted regression](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49303550686)

Published exact source `f13f9235008ec0ebd3d1e920db22b6217084a2fc` as isolated preview `5573d59e069846e765c6e711dcebd5ce82098589`. The public HTML and worker matched the gated artifact. Public phone portrait, phone landscape and desktop Chromium all rendered real WMS contour images and restored the selected basemap after a downloaded-map reload. The same runs verified live habitat, location search, campsite and ATV layers, trout geometry and disconnected guides. Android hardware, native Back and installed Android PWA lifecycle remain outside these emulated checks. Production main and actual user records were untouched. [Verified preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/)

## Final development audit

**Release gate closed.** The existing public preview remains at `855740bb2260f3bb0d93577eed864a105d5759b7`. Production main remains at `96206d2a06ef06f22b481bb8e1236234120f7077`. The candidate repair is `eeceb90050767ae29f09e2729ea16dd899e8af8b` on `stabilization-v1.3`. This environment provides Linux Chromium and Android handset emulation. No Android device, Android runtime, or device-test service was available. Android Chrome and installed PWA behavior, native Back, real GPS and storage behavior on a handset therefore remain unverified. A complete acceptance pass cannot be claimed.

Reproduced the GPS default defect on the public preview in a disposable Android-shaped Chromium profile. An explicit tap to recenter and resume changed live follow but saved the old paused default. The candidate now updates that default from either explicit resume control. Temporary suspension on map movement leaves the follow preference intact. Both browser profiles verified save, reload and a later GPS start. The removed audio preference is no longer advertised in Settings or the field checklist.

| Audit | Observed result |
| --- | --- |
| Public app and providers | Phone portrait, phone landscape and desktop Chromium passed live address/place selection, map tiles, habitat geometry and detail, campsites, ATV routes, stocked trout geometry, retired asset checks and disconnected Food guides. The public HTML and worker matched the recorded released artifact. All 44 provider contracts and both bundled regulation editions verified. |
| Layer controls and settings | Individually switched all 26 overlays and three basemaps with provider requests blocked. Confirmed each control changed the map state and that a saved Satellite basemap and all 26 selected overlays restored together across reload in three profiles. Geometry and raster tests use separate live checks. |
| Same-origin upgrade | From the exact prior public artifact on a disposable local origin, downloaded two overlapping official topo and scouting packages, saved settings and seeded legacy sentinels. Activated the candidate worker, disconnected and reloaded. Stored preferences, legacy sentinels, package metadata, topo hashes and elevation hashes matched before and after. Adjacent Scout used both packages and screened roads in all three profiles. |
| Automated coverage | Full local regression passed 82 cases with two profile-specific skips. The exact candidate hosted browser, provider and terrain jobs all passed. All 38 unit and synthetic checks passed. Workflows covered Scout, tool navigation and browser Back, GPS and temporary marks, guide content, provider failures, offline download and deletion, and synthetic backup, sync and account isolation. Six terrain references were evaluated, which establishes neither complete terrain accuracy nor biological validity. |
| Unverified or outside the released preview | Physical handset behavior and every live-data and control combination remain unverified. Real production waypoint, property and journal workflows remain outside the isolated preview. The dedicated PFBC in-app stocking feed and independent bench and road-grading accuracy remain open. No actual records were accessed during the audit. |

The emulated device and same-origin upgrade checks complement the regression suite. The physical Android release requirement still blocks publishing the candidate. [Current public build](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Hosted candidate regression](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49185701476)

## Habitat and terrain stabilization

Verified the DCNR opening layer's metadata and distinct value query. Every returned type uses the provider's shared meadow, food-plot and herbaceous-opening category. The dedicated PGC layer 15 returned zero records in a count-only query. The existing openings control now exposes a source-linked detail explaining the shared category, and the guide uses the same language. No dedicated food-plot control or inferred coordinates were added. Official MRLC land-cover tiles and PGC wetlands and ponds remain separate. [DCNR opening metadata](https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/HuntStateForest/MapServer/4) · [PGC food-plot count](https://pgcmaps.pa.gov/arcgis/rest/services/PGC/PGC_PUBLIC/MapServer/15/query?f=json&where=1%3D1&returnCountOnly=true)

Scout now reports the number of candidates excluded by mapped roads. When screening removes all eligible terrain candidates, the result explains the exclusion. Complete queries with no centerlines have separate status from absent or partial coverage. Detection, preset buffers and ranking are preserved pending evidence. The 16 focused mobile and desktop browser cases passed for search, recreation, habitat and offline Scout. The established 44-window evaluation matched 7 of 33 displayed positives for both the release and a lab-only saddle profile pairing. Neither recovered the two scored saddles, and three of 14 ridges matched. No scored bench positives were available. The road comparison kept 25 m as the default on the evidence from the available centerlines. No detector or ranking experiment was promoted. [Terrain validation](TERRAIN_VALIDATION.md)


### Verification and release

The staged artifact passed actual habitat geometry and source details, live Photon selection, live campsite and ATV geometry, PFBC geometry, and disconnected Food guides in three viewports. All 38 unit and synthetic synchronization checks passed. Initial full runs exposed stale Scout status expectations and intermittent official provider timeouts. The corrected local revision passed 80 browser cases with two expected skips. Its hosted run passed provider and terrain jobs but timed out on USFS full-size road rendering in mobile and exposed timing variation in a synthetic search cooldown. The final test revision sets known timestamps for the cooldown and retains all live rendering assertions. Its HTML and service worker bytes match the staged build. The final local run at `5be2c7affa9e5d4eba3d21a14d305ceedad1500f` passed all 80 active browser cases with two expected skips. The first hosted attempt at that revision passed 79 with two skips and one desktop live USFS ATV timeout. The unchanged hosted retry passed all three jobs with the full assertion set intact. [Hosted regression](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49184224641)

Published source `5be2c7a` as isolated preview commit `855740bb2260f3bb0d93577eed864a105d5759b7`. Public HTML and service worker matched the tested bundle. Live habitat geometry and its classification popup, Photon selection, campsite and ATV geometry, PFBC water geometry, retired-asset absence and disconnected Food guides passed in portrait, landscape and desktop Chromium. Production main stayed at `96206d2a06ef06f22b481bb8e1236234120f7077`. Physical device verification and the independent terrain gaps remain open. [Verified preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/)

## Search and recreation stabilization

Rechecked the prior stabilization repairs with 12 passing browser cases across mobile and desktop, including GPS, navigation, synthetic records, offline guides and all five live recreation layers.

### Find location

Verified that Photon returned the official-name Pennsylvania game-lands query with a point and a browser-compatible CORS response. Search now ignores individual malformed results, identifies ZIP codes in result labels, retries empty results on later submission and expires positive in-memory results after five minutes. An exposed HTTP-date Retry-After header now extends the request cooldown. The existing 30-second cooldown protects the provider when that header is absent or hidden by CORS. Coordinate lookup remains local and offline. Photon remains an external best-effort service.

### Recreation and camping

Verified live geometry for both USFS motor-vehicle layers, both DCNR campsite layers and DCNR deer-season roads. DCNR metadata and bounded sample queries confirmed the published campsite type, visibility and permit fields and the actual road schedule date types. Added one bounded retry for transient DCNR recreation requests. The existing overlay retains its previous geometry on failure and existing notices still direct users to confirm closures, permits and legal access. No control was removed because all five rendered in both profiles. PFBC stocked-water geometry and the official calendar remain available. A supported in-app stocking feed is still unverified.


### Regression and release

Tested source `2be1712fa4759f83529c629eea9f9a38c97a7ac0`. All 38 unit and synthetic synchronization checks passed. The staged bundle passed live search, campsite and ATV geometry, existing PFBC geometry, removal of retired assets and disconnected Food guides in phone portrait, phone landscape and desktop.

The first local and hosted full runs each passed 78 cases, skipped two expected profile cases and failed two live MRLC land-cover tile assertions. Direct Chromium verification then decoded 256-pixel PNG tiles at the same reference extent, including a passing instrumented desktop replay of the unchanged assertion. The unchanged full local retry passed 80 with two expected skips. The unchanged hosted browser retry passed and all three hosted jobs succeeded. [Hosted regression](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49181225448)

Published isolated preview commit `0f7fb6e933ab8964563481e87f18edfdaf535f55` from tested source `2be1712`. Public HTML and service worker matched the built bytes. The same public smoke passed portrait, landscape and desktop, including real Photon result selection, live campsite and ATV geometry, and disconnected Food guides. Production main remained at `96206d2a06ef06f22b481bb8e1236234120f7077`. [Verified preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/)

## Updated stabilization orders

### Retired tools and Bushcraft
Bigfoot was removed in the previous checkpoint. Wildlife Calls, its six bundled recordings and its preview-scoped audio cache are now retired as well. Existing personal imports remain untouched on the device, with no preview code reading them. Bushcraft now has Fire, Water, Shelter, Food and First Aid. Food opens the existing Wild Edibles and Mushroom collections with local photos and poisoning guidance. The earlier recording-completion assignment is superseded. Eight focused browser checks passed, including a disconnected shell update and inspection of both bundled guide collections.

### GPS, breadcrumbs and navigation
Continuous tracking now rejects missing and excessively future-dated timestamps and ignores older in-window samples. Guidance retains manual zoom or panning while waiting for the initial GPS fix. Existing watch ownership, temporary breadcrumbs and device-local preferences remain in use.

### Waypoints, properties, journal and backups
The isolated preview exposes backup and sync only through the synthetic records workspace. The audit exercised save, reload, conflict, rollback, account separation, restore, malformed and orphaned records, and production-storage isolation. Valid synthetic backups now restore regardless of JSON key order while still rejecting extra fields and unknown records. When two file selections overlap, the superseded read cannot apply afterward. Production waypoint, property and journal access remains outside the preview.

### Regression and release verification
Source `e679647390fe400e2738ced7a7d756198e760b8f` passed 76 local Chromium cases with two expected profile skips and 38 unit and synthetic synchronization checks. The staged static bundle passed phone portrait, phone landscape and desktop smoke checks. Both retired scripts and a representative audio asset returned HTTP 404. Live tiles and PFBC stocked-water geometry rendered. A fresh topo download and both Food guides, including photographs, worked after disconnecting.

Hosted provider-health and terrain-reference jobs passed in run `49178604230`. The first hosted browser attempt passed 66 cases, skipped two and failed ten live checks while waiting for PGC and DCNR geometry across both profiles. The same rendering assertions passed locally. The unchanged hosted browser retry passed and all three hosted jobs succeeded. [Hosted regression](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49178604230)

Published tested source `e679647` as isolated preview commit `6b225d158bd8a24b1d38c56f81bfb7b2acd312aa`. The public HTML and service worker matched the tested bytes. The first public cold install timed out preparing offline mode. An unchanged rerun passed all three viewports and verified retired asset 404s, official live tiles and PFBC stocked-water geometry, a completed map download, and offline Food photographs and safety text. Production main remained at `96206d2a06ef06f22b481bb8e1236234120f7077`. Physical GPS and handset validation remain open. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Pages deployment](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/actions/runs/49179795359)

## Stabilization feature removal and provider checks

### Bigfoot retired

Removed the layer, archive link, markers, importer, dedicated lab, runtime asset and shell-cache entry. Old preferences restore normally and a subsequent Save All Settings omits the retired option. Existing browser-local import records are left untouched and are no longer read by the app. Five focused Chromium cases passed with one expected profile skip, covering the 26 retained overlay controls, legacy preference and data isolation, and disconnected GPS/WMU settings restoration.

### Wildlife Calls acquisition and playback

Six of 20 calls have verified packaged recordings. The targeted turkey archive checks found no new usable recording. The research register lists what is still needed for each of the 14 missing entries. Both browser profiles passed explicit playback and offline download/deletion regression and verified that each unavailable entry has no playback control. No replacement audio was added.

### Official PFBC stocking

The agency's trout stocking program page responded and links to its live adult schedule. The schedule landing page returned HTTP 200 directly. The embedded browser request returned HTTP 500, and the cross-origin date request returned HTTP 503 without CORS headers. The agency frontend uses its own HTML search response. No supported live, browser-readable event feed was verified. The trout guide and regulations now expose the official PFBC program page alongside its calendar, and the trout guide explains that dates can change and require an internet connection. Stocked-water map geometry stays separate from event dates. In-app event integration remains blocked pending a supported agency feed. [PFBC program](https://www.pa.gov/agencies/fishandboat/fishing/stocking/trout-stocking) · [Live calendar](https://fbweb.pa.gov/TroutStocking)

### Regression audit

The first full browser run found two stale offline layer-count assertions after the feature removal. Updated those assertions to require the 26 retained overlay controls and verify the retired UI is absent after disconnected reload. Added an upgrade check that seeds a retired script in the old service-worker shell and confirms that activation purges it while preserving the separate offline audio cache. All 38 unit and synthetic checks and all 44 official provider contracts passed locally. The first hosted browser run exposed a fixture timing defect: two worker writes in one second caused the loopback server to return HTTP 304. The test now gives the old fixture its own modification time and still requires actual worker activation and a disconnected reload. Remaining known data limitations are tracked in the master backlog.

## Stabilization continued

### Adjacent offline public-land boundaries

Offline Scout now checks the exact union of saved coverage rectangles separately for Game Lands and State Forest. The union accepts touching and overlapping areas and rejects gaps, including narrow gaps or holes inside the overall bounding box. Overlap uses the most recent covering snapshot at the evaluated point; a complete empty result supersedes older parcels. State Forest inholdings remain excluded. Existing boundary downloads retain their original format and remain readable.

Six focused Chromium checks passed across mobile and desktop, covering adjacent downloaded elevation and boundaries, a missing boundary component, and a newer empty overlap response after a disconnected reload. All 29 scouting unit tests passed, including exact seams, overlapping coverage, tiny gaps and diagonal holes.

### Adjacent offline road screening

Road coverage is evaluated by source across all relevant downloads and includes the chosen exclusion buffer. Complete adjacent snapshots contribute their clipped lines. Exact duplicates, including reversed line order, are processed once. If the newest snapshot alone covers the scan it is used by itself. Incomplete sources remain visible in the warning and a scan with no fully covered road source remains unscreened. No existing package was rewritten.

Eight focused browser cases passed. The final seam check also verified line coordinates on both sides of the overlap, a missing DCNR source, rejection of a wider uncovered request, and a disconnected Scout scan applying the 50 m exclusion.

### Existing data and preferences after update

Rehearsed an actual upgrade from the previous published bundle to the new implementation in the same Chromium profile and storage origin. Phone portrait, phone landscape and desktop each downloaded two overlapping official packages before the update, imported the actual publisher's KML or KMZ, saved preferences, changed the service worker and reloaded disconnected. The complete saved preference object matched the re-saved settings after reopening, including GPS mode and breadcrumbs, WMU, basemap and overlay choices, Scout options, download options and volume. Bigfoot activation and all 1,254 local records survived. Both packages retained their metadata, exact topo image hashes and elevation sample hashes.

On each viewport, disconnected Scout used two elevation areas, applied the combined public-land mask and the 50 m downloaded-road screen without an incomplete-coverage message. Publisher assets and downloaded geographic records remained outside git and the preview bundle.

### Verified preview release

Released `stabilization-v1.3` source `b740f3ca9a1f979ecc57f6415dc0718596d773e9` to isolated preview commit `0c314eedcadbee82765ddc09ad6a4f4c07143d96`. Local Chromium regression finished with 80 passes and two expected skips. Hosted run `49149039279` passed browser, provider-health and terrain-reference jobs. Public HTML and the service worker matched the tested bundle byte for byte. [Preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/) · [Hosted regression](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49149039279) · [Pages deployment](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/actions/runs/49149395455)

The live preview passed disconnected reload and adjacent Scout across phone portrait, phone landscape and desktop Chromium, with both package hashes, saved settings and all 1,254 locally imported publisher records preserved. The first public smoke script used the root storage namespace and stopped on a missing test object store. The path-aware retry passed all three viewports without application changes. Published verification used disposable profiles. The production branch remained at `96206d2a06ef06f22b481bb8e1236234120f7077`.

Coverage verification applies to downloaded query extents. Official boundaries and road feeds may omit restrictions or centerlines. Physical handset verification remains open.

## Comprehensive stabilization

### Bigfoot activation and import

The publisher-linked KML and original KMZ each imported 1,254 point reports in mobile portrait, landscape and desktop. The prior build could enable the layer without visible feedback when every imported report was outside the map view. The layer now indicates that condition. Its existing import section can fit the map to imported points and activate the layer. Browsers without raw-deflate support receive the KML fallback instruction. The two automated profiles passed importer, clustering, overlap, shell upgrade and disconnected reload coverage. The source exports were tested from private temporary files and excluded from git and the bundle.

### Save All Settings

Fixed persistence for the GPS follow choice, breadcrumb toggle, last identified WMU, regulation WMU picker and explicitly saved Bigfoot layer visibility. A restored WMU is labeled as a last saved result. Restart and update restore preferences without starting a continuous GPS watch or saving breadcrumb coordinates. Restore Defaults clears preferences and leaves local Bigfoot imports and offline packages intact. An automatic map pan can suspend the current GPS follow session without changing the saved choice.

Reviewed the existing settings by category. Persistent controls cover basemap, overlays, zoom, startup location, GPS compass and follow, breadcrumbs, WMU, Scout radius/profile/land/terrain/access/road choices, all offline component selections and audio volume. Search text, drawn boundaries, temporary markers, active routes/GPS sessions, guide filters, wind and thermal scenarios, and audio repeat remain task or session state. Saved records and synthetic account data are separate from preferences. Eight focused browser checks passed, including a changed service worker version and disconnected restart in both profiles.

### Application audit repairs and open verification

The legislative link in Wildlife Calls returned HTTP 403. The guide now links directly to page 17 of the official PGC digest, where the electronic-device exceptions were verified. Both browser profiles exercised the link and audio controls. A previous public cold-install timeout prompted a server-side reproduction: a single 503 on one shell asset left the original worker uninstalled. The updated preview worker retries bounded asset groups, removes an incomplete candidate cache if recovery fails and leaves the active worker in place until the complete shell is ready. Both Chromium profiles recovered from the injected 503, disconnected, reloaded and opened the offline water-treatment guide. Ten focused cases passed across this and neighboring offline, settings, regulation and audio workflows.

The source audit passed 44 live layer contracts and verified both official regulation editions. Existing tests exercise mobile and desktop navigation, rendering and outage recovery, live terrain and Scout, map/offline packages, guides, opt-in audio, temporary and saved navigation, data isolation, local imports, and synthetic backup and sync. Physical GPS, other browser engines and coverage beyond the test sites remain open. Live-provider checks are point-in-time. The known release and field-data limitations are in the defect register. No existing unavailable recordings or held features were substituted.

### Verified stabilization preview

Four independent repair checkpoints were committed on `stabilization-v1.3`. Bigfoot activation is `e0b4167`, settings restoration is `8934d16`, the citation fix is `32d7ebc` and the tested shell recovery/release source is `c08b6cffafec86d69bff9d8387f1a26f4e341e6b`. The full local live Chromium run passed 78 tests with two expected profile skips. All hosted jobs passed in run `49144042983`, including provider health, official regulation editions and terrain references. Public isolated preview `9b41c9974925e4de15bc1d5365971f5e796e43c5` matched the tested HTML and worker. Public portrait, landscape and desktop imported and activated both actual Bigfoot formats. All three reloaded their official roads package disconnected, completed a 50 m Scout screen and deleted it. The staged build also loaded actual topo, satellite, street and terrain-shading tiles in all three viewports. Live Photon found a Pennsylvania point and NWS returned an hourly wind direction for public test coordinates. No actual user records were accessed. Production main stayed at `96206d2a06ef06f22b481bb8e1236234120f7077`. [Hosted gate](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49144042983) · [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map)

Remaining verification includes physical Android touch, Back and GPS sessions and alternate browser engines, including their native KMZ behavior. Known data and functionality gaps include fourteen unverified wildlife recordings, incomplete road and public-land source coverage, absent stitching for adjacent road and boundary snapshots, terrain benchmark misses and missing supported live stocking integration. The staged and public results describe specific checked workflows and regions. They do not establish comprehensive field validation. See the defect register and frozen backlog for outstanding work.

### V21 release closeout

Hosted gate `49124156874` passed and public preview commit `e73c75fb6d46e3cae4c5a5a2c4cdab161eca7959` matched the tested HTML and worker. The full local browser run passed 74 cases with two expected skips. Public Chromium verified three rendered road layers, disconnected 50 m screening and deletion in all three viewports. [V21 hosted gate](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49124156874)

## Operation FUNGUS V21

### V20 verification

Public HTML and service worker matched isolated release `e47c29c` byte for byte. Hosted CI `49122482324` was successful. A fresh public Chromium run downloaded, rendered, restored after disconnected reload, and removed official parking, gates and trails in phone portrait, phone landscape and desktop. No V20 defect reproduced in this audit. Production main remained at `96206d2a`. [V20 hosted gate](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49122482324)

### Offline road downloads

The existing Offline maps workflow downloads bounded centerlines from the five official sources already used by Scout. Each source is capped at 256 KiB, clipped to the selected extent and saved locally with its download date. The package renders roads separately from trails and removes them on deletion. A failed source can be retried while preserving other components. Official metadata and bounded GeoJSON queries verified both PennDOT layers, PGC roads, DCNR seasonal roads and USFS MVUM roads. The DCNR query completed with zero seasonal roads in the sample extent. The focused browser run passed on mobile and desktop, including a simulated source outage, upgrade of an existing package, rendering after disconnected reload, deletion and unchanged online Scout behavior. The downloaded geometry is excluded from the public app bundle.

### Offline Scout road exclusion

Scout applies the same distance-to-centerline test and ranking adjustment online and offline. The 25, 50 and 100 m thresholds previously existed in validation; the deployed app used a fixed 25 m. Settings now save all three distances with 25 m as the unchanged default. Offline Scout requires a covering snapshot for each source used, including the selected buffer around the scan. It excludes artifacts near covered downloaded roads and lists missing sources. Without covering centerlines it labels results unscreened. Adjacent elevation packages do not imply complete road coverage, and an empty source does not establish that no road exists.

All 28 scouting unit tests and eight focused Chromium cases passed. The disconnected terrain fixture first displayed candidates, then excluded the road-adjacent artifacts at 50 m while disclosing a missing DCNR source. It also verified the uncovered seam warning, 100 m preference persistence and restored 25 m default. A focused failure exposed an offline road popup intercepting selection. Road rendering now allows Scout taps to reach the map. A staged live-data smoke check rendered official roads and ran disconnected 50 m Scout in three viewports, then removed the package.

## Operation FUNGUS V20

### V19 provider recovery

The original USFS MVUM road query reproduced the hosted HTTP 500. USFS publishes MVUM_02 with the same road and trail geometry types and matching field schemas. The original reference queries returned 29 road and 30 trail records on MVUM_02. The preview prefers that service, retries transient failures within a bounded request window and falls back to the original MVUM_01. Vector layers retain their last geometry during an outage and reload automatically on reconnect. The provider health gate verifies the same schema, nonempty geometry and complete response against either official endpoint. Both live browser profiles passed the motorized route checks, and the focused fallback and recovery matrix passed 8/8. All 44 local live provider contracts passed. Hosted run 49121998050 passed all three jobs for source `c371fd3`. V19 was published only to isolated preview `573a1cfcf27498b0162f7abfd20ef266d01f182f`. Public HTML and worker matched the tested bundle, and public Chromium rendered both USFS road and ATV trail geometry plus the three other recreation layers. A public V19 offline check initially timed out preparing the worker. All 88 public shell URLs subsequently matched the staged asset sizes, and the unchanged three-viewport retry downloaded real boundary data and ran disconnected Scout at Weiser and SGL 229. [V19 hosted gate](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49121998050) [USFS MVUM_02](https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_MVUM_02/MapServer)

### Offline parking and gates

Existing map packages can add PGC parking and gate point snapshots from PASDA layers 9 and 12. Raw and stored data are bounded to 256 KiB per source. An unsuccessful component can be retried without replacing the topo image, waterways or successful point data. The offline map draws distinct dated markers and deletes them with the selected package. The bounded official reference query returned three parking and five gate points near SGL 229. Four focused browser cases passed, including point rendering, package upgrade, incomplete gate retry, disconnected reload, deletion and preservation of the offline elevation and boundary workflow. The browser fixture also verified that out-of-area points are excluded. [Parking source](https://mapservices.pasda.psu.edu/server/rest/services/pasda/PennsylvaniaGameCommission/MapServer/9) · [Gate source](https://mapservices.pasda.psu.edu/server/rest/services/pasda/PennsylvaniaGameCommission/MapServer/12)

### Offline trails

Existing packages can add PGC Game Lands trails and DCNR State Forest hiking trails from verified layers 13 and 2. Each request is capped at 256 KiB. Lines are clipped to the selected area while preserving disconnected segments. The map renders agency-distinct dated trails and removes them when the package is deleted. Previously stored imagery, elevation, waterways, boundaries, and parking and gates retain the original storage schema and additive update path. The source checks returned six PGC and two DCNR trail records in public reference extents. Six focused browser checks passed, including existing-download upgrade, off-area clipping, preserved data, disconnected rendering and deletion. [PGC trails](https://mapservices.pasda.psu.edu/server/rest/services/pasda/PennsylvaniaGameCommission/MapServer/13) · [DCNR trails](https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/State_Forests/MapServer/2)

### V20 combined verification

The pinned V20 source is `5611325472320122025bb7f0d8742a0d16a38aaa`. Local and hosted Chromium each passed 74 cases with two expected profile skips. The staged exact bundle used official data in three Chromium viewports and verified download, rendering, disconnected reload and deletion. The SGL 229 package rendered two parking markers, three gates and a PGC trail overlay in both phone profiles. The desktop State Forest sample rendered the DCNR trail overlay. The first hosted Provider Health attempt passed 35 of 44 contracts. PGC and DCNR connections timed out after three attempts. The USFS road and trail checks passed. The unchanged rerun passed all 44 provider contracts and the official regulations edition check, so all three hosted jobs passed. [V20 hosted gate](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49122482324)

The public isolated preview was published at `e47c29cf8e1722e6830e260d5a4b9b7ec09c5bc9`. Public HTML and the preview worker matched the tested build. Chromium verified the same official geometry counts in phone portrait, phone landscape and desktop, then confirmed disconnected restoration and removal upon deletion. No downloaded source geometry is bundled. Production main remains `96206d2a06ef06f22b481bb8e1236234120f7077`. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map) · [Preview commit](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/commit/e47c29cf8e1722e6830e260d5a4b9b7ec09c5bc9)

## Operation FUNGUS V19

### V18 audit and prior release closeout

The local history, reflog, all remote branches and preview history did not contain a V18 checkpoint or assignment record. The last recoverable work was V17 source `a65a254`. Its regulations, 100 terrain windows and sixth wildlife recording were committed. Its isolated Pages commit `9c3590b5d66a670f3812257c48d9f9abeaeb6f6c` was live. Public HTML and worker matched the V17 bundle, and the saved public smoke logs showed rendered tiles, regulations and audio in three viewports with a disconnected portrait reload. All three hosted jobs passed. One local desktop USFS ATV geometry timeout remained reproducible in a focused run while the hosted browser suite passed. The 14 unavailable calls remain itemized in the research file. No separate V18 work could be established. Production was still at `96206d2a06ef06f22b481bb8e1236234120f7077`. [V17 hosted gate](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49047915776)

### Whitetail knowledge base

Recovered four V14 findings and added 24 independently sourced entries. Verified 22 indexed peer-reviewed abstracts through NCBI PubMed and two journal abstracts through Crossref. The catalog contains 50 total records, including the existing methodological and assumption records. Each new record separates its study result from Pennsylvania transfer and future validation. Existing evidence tests passed, and all 24 new sources are distinct. No Scout ranking or runtime behavior changed. [Knowledge base](WHITETAIL_KNOWLEDGE_BASE.md) · [Structured sources](research/whitetail-knowledge.json)

### Offline public-land Scout filtering

Offline Maps can add Pennsylvania Game Commission State Game Lands via PASDA and DCNR State Forest boundaries to a new or existing device-local download. The official envelope query selects intersecting parcels, capped at 2 MiB per agency, and retains complete rings and inholdings. A package records the queried extent and download date. An incomplete source can be retried without re-downloading the other source. Offline Scout checks a complete saved extent for each selected agency before filtering recommendations. Forest and combined modes exclude mapped private inholdings. Coverage is required for the full scan window, including elevation context. Adjacent elevation merges still work; partial boundary tiles are not stitched. The selected geographic extent is sent to the official query endpoints. Downloaded geometry stays on the device and is excluded from the repository and preview bundle. The data do not establish legal hunting eligibility. Live road screening still requires a connection.

The offline browser tests exercise partial transfer rejection, successful retry, existing-download upgrade, persisted settings, inholding exclusion, and refusal of filtered results where only elevation coverage is complete. A staged Chromium smoke test used real official imagery, elevation and both boundary services near Weiser State Forest. All three viewports rendered the download, reloaded with the network disconnected and ran the boundary-filtered Scout pipeline. The exact staged bundle also verified stored mask inclusion at Weiser State Forest and State Game Lands 229. The SGL 229 run returned three candidates within the mask; the two Weiser viewport runs returned zero, with the selected center inside the mask. [PGC State Game Lands metadata](https://mapservices.pasda.psu.edu/server/rest/services/pasda/PennsylvaniaGameCommission/MapServer/4) · [DCNR State Forest metadata](https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/State_Forests/MapServer/4)

### V19 verification and release status

The independent stabilization checkpoints are audit `da2fceb`, knowledge base `63cdfe6`, and offline packages `9e809bd31d6b0be5a3a777fbd67d660e4a760b7b`. All three focused knowledge-base tests and all eight focused browser checks passed. The full local live run passed 71 browser cases with two expected skips and one live desktop USFS ATV geometry timeout. The local standalone provider command could not reach remote providers via its direct transport, while Chromium and curl reached the two boundary endpoints and the isolated browser exercised their downloaded polygons.

Hosted terrain references passed. The first hosted browser gate passed 70 cases with two skips and two USFS road or ATV failures. Provider Health passed 43 of 44 contracts. The unchanged second hosted attempt passed 70 browser cases with two skips and two ATV failures. Provider Health passed 34 of 44, with USFS roads again returning HTTP 500 after three requests and Pennsylvania DCNR and PGC endpoints reporting connection timeouts. The offline assertions passed in both attempts. No live test was weakened or bypassed.

At the V19 closeout, V19 was committed and staged. Pages initially stayed at the verified V17 preview `9c3590b5d66a670f3812257c48d9f9abeaeb6f6c` pending provider recovery. V20 subsequently completed the V19 release as recorded above. Production main remains `96206d2a06ef06f22b481bb8e1236234120f7077`. [Hosted V19 gate and rerun](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49112235374) · [Current public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map)

## Operation FUNGUS V17

### Hunting and fishing regulations

The guide displays the bundled hunting and fishing edition dates and warns when the selected season or annual edition has expired. Dates use Pennsylvania time and include the last listed day. The classifications work offline, and opening the guide rechecks them. The release check compares the PGC edition heading and PFBC PDF cover to the bundled editions. A changed or unreadable edition requires review before any dates or limits are updated. The current official editions matched 2026–27 hunting and 2026 fishing. Both focused Chromium profiles passed the existing regulations test and the new rollover test (4 passed). Branch-only CI can run this source check on push or manual dispatch. The offline guide does not receive live amendments. [PGC seasons](https://www.pa.gov/agencies/pgc/huntingandtrapping/regulations/seasons-and-bag-limits) · [PFBC summary](https://www.pa.gov/content/dam/copapwp-pagov/en/fishandboat/documents/fishing/regulations/summarybook.pdf)

### Terrain validation

Expanded from 87 to 100 windows with 13 single-reviewer interpretations of official USGS contours and mapped features at Ohiopyle, Trough Creek and McConnells Mill. The integrity check verified total count, exact preservation of previous entries, the reserve partition, image hashes, geographic separation and pixel bounds. No detector evaluation used the new or existing reserves during V17. Independent second review and field validation remain open. [Terrain validation](TERRAIN_VALIDATION.md)

### Wildlife Calls

Recovered the V14 archive notes and added an authentic CC0 wild turkey purr excerpt with accompanying clucks. Both focused Chromium profiles passed attribution, no autoplay, offline download, playback after disconnected reload and individual deletion. The catalog now has six licensed recordings across 20 entries. Fourteen entries remain unavailable. The research file documents each missing recording's specific identification or rights gap, including the taxon-only HAMBIO results and the NPS chatter and warning-trill recordings. No synthetic calls were added. [Recording sources and blockers](WILDLIFE_AUDIO_RESEARCH.md)

## Operation FUNGUS V16 · USFS release gate

The official USFS MVUM road query had returned ArcGIS operation error 400 with extended code −2147467261. The existing road layer now retries that specific operation error and transient transport failures with bounded timeouts and cancellation. It retains previously rendered geometry on failure. Provider health applies the same narrowly scoped retry before checking the original metadata and feature assertions. The original sources, legal-use field filters and live assertions remain in place. Local live recreation tests passed on both browser profiles and all 44 provider contracts passed. All three hosted jobs passed for source `4f97d90e1932ac63b59c77581ed7a503c2a5eaec`. V15 was published to the isolated preview at `5b10e76cf1407ce23c9577fd3245b685cfef83b9`. Public HTML and service worker matched the tested bundle. Public Chromium rendered map tiles and verified synthetic Bigfoot import, GPS marking, saved settings and guide images in portrait, landscape and desktop. Portrait also passed a disconnected reload. [Hosted V15 gate](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49044870133)

### Bushcraft and Wild Edibles audit · `9d260b2`

Corrected the offline water-treatment instructions against CDC guidance and distinguished two separate half hitches. Replaced the inaccessible generic REI reference with accessible, knot-specific illustrations. Wild Edibles now has directly callable Poison Control and 911 links. The disconnected browser test passed in both projects, including the corrected text, links, Bushcraft diagrams and all 30 plant photographs. Every existing plant source and lookalike URL returned HTTP 200 during the audit; no photograph required replacement. External references still require connectivity.

### Tools and Back navigation

Grouped Tools under Map and GPS, Field guides, Personal records, and Downloads and settings. Tool screens now use same-document history. In-app Back, Escape and Android-style browser Back return to the previous screen without reconstructing the map. Map actions such as saving a mark, showing an offline area or starting navigation intentionally return to the map. The focused matrix passed 14 cases covering guides, GPS marking, address navigation, audio, downloads, data isolation and Back with map state unchanged. A six-case follow-up passed in both profiles, including landscape resizing and the nested Find location → Mark → Find location path. The first hosted V16 browser run passed 68 tests with two expected skips and two failures. The saved-waypoints test still expected Back to skip Tools, and a desktop live recreation geometry assertion timed out. The saved-waypoints test now checks both Back steps while retaining its storage assertion. The unchanged desktop geometry was reproduced on a separate live probe. Physical Android handset Back remains untested. [First hosted V16 run](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49045423095)

### V16 regression and release

The final source checkpoint on `stabilization-v1.3` is `e87ea868f645883acb60eba927bd77371ca58dae`. The complete local live suite passed 70 Chromium cases with two expected profile-specific skips and no failures. All 37 unit and synthetic synchronization checks passed. The unchanged live recreation assertions passed in both browser profiles in that final run. The first hosted attempt for the final checkpoint passed 69 cases with two expected skips and one failure when the official USFS designated ATV trails did not render before the desktop geometry deadline. Provider-health and terrain-references passed. The unchanged rerun passed all three hosted jobs, with 70 browser cases, two expected skips and 37 unit and synthetic synchronization checks. [Final V16 hosted gate](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49045893511)

V16 went live only in the isolated preview at `8cfcdb2d29ebce88bfd5fcaaec782c5216da0f59`. Public HTML and service worker matched the tested bundle. Public Chromium verified rendered tiles, Tools Back with preserved map center, corrected Bushcraft water guidance, guide photos, GPS marking, saved preferences and synthetic Bigfoot import at 390×844, 915×412 and 1280×900. Portrait also passed a disconnected reload within the preview service worker scope. The production branch head remains `96206d2a06ef06f22b481bb8e1236234120f7077`. Physical Android Back is the remaining handset check. [Verified public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map) · [Preview commit](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/commit/8cfcdb2d29ebce88bfd5fcaaec782c5216da0f59)

## Operation FUNGUS V15 · Bigfoot verification

Recovered the V14 local-only Bigfoot importer. It retains sanitized approximate point records in preview-scoped storage. V15 validates records read back from local storage and prevents a sighting popup from becoming a Scout starting point or boundary corner. Both focused Chromium profiles passed the 1,254-point synthetic fixture, clustering, overlap navigation, invalid input, shell upgrade, offline replacement, deletion and Scout isolation. The V14 30-profile guide and importer preview was published at `fb47609` after hosted run `49023961902`. [Bigfoot source and import notes](BIGFOOT_DATA_REVIEW.md) · [Master backlog](MASTER_BACKLOG.md)

### Mark Location

Mark uses a selected map point without a GPS request. With no selected point, it reuses a recent accurate GPS watch fix or requests one current position. Denied, weak, missing and stale fixes leave the save action disabled. Desktop Tools also exposes Mark Location. Existing session-mark storage is unchanged. Focused browser tests cover GPS rejection, explicit valid GPS and selected marks, existing navigation, and synthetic production-data isolation.

### Save All Settings

The Settings dialog uses one Save All Settings action and retains Restore Defaults. The existing version-one storage key now also covers land mode, terrain filter, start-point distance cap, offline download options and audio volume. Previous saves remain readable. Live weather, tracking, repeat playback and personal imports are session or data state and do not become settings. Focused mobile and desktop tests verified reopening, retired layer handling, muted volume, download selections and restoration of app defaults without touching the synthetic production sentinel.

### V15 verification and release status

Source checkpoints on `stabilization-v1.3` are Bigfoot `82000ba`, Mark Location `016698d`, and Save All Settings `1187ff82b8d3ccd071d0c058ec9377d4e2005e0c`. Eight combined focused Chromium cases, 37 unit and synchronization tests, and four KML probe tests passed. The exact isolated bundle also passed a three-viewport smoke check with rendered map tiles, synthetic Bigfoot import, GPS mark, settings reopening and actual mushroom photos. Portrait additionally passed a disconnected reload. The build contains no KML/KMZ files. Tests used synthetic records and simulated GPS, with physical handset checks remaining open.

Full local regression passed 64 browser cases with two profile skips and two live recreation timeouts. The standalone check isolated a missing USFS full-size vehicle road overlay. A separate direct request returned 29 geometry records at the provider-health test extent, but the actual browser fixture still failed on mobile during repeat checks. The first hosted gate failed the mobile recreation assertion and the provider job reported the existing USFS roads service returning ArcGIS error 400, “Unable to complete operation,” with 43/44 contracts passing. The unchanged second hosted attempt failed provider-health again. No live test was removed, softened or bypassed. [Hosted gate](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49043784748)

Before the V16 provider repair, the verified public preview was V14 commit `fb476094ffdd86ed7ffc7bde280761d778979e14`. Its 30-species guide and personal importer loaded with actual rendered tiles in three public browser viewports, with offline smoke verification in portrait. V15 was later released through the passing V16 provider-recovery gate described above. Production stayed at `96206d2a06ef06f22b481bb8e1236234120f7077`. Pre-existing uncommitted V14 wildlife and whitetail research drafts remain in the workspace, outside the V15 commits. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map)

## Operation FUNGUS V13 · Wildlife audio, field guide and Pennsylvania KML

The isolated preview now includes three new authentic field recordings and two illustrated mushroom profiles. The Wildlife Calls catalog still has 20 entries. Five have packaged audio, including the new white-tailed fawn contact cry, two bucks sparring and wild turkey clucks. The remaining 15 entries have recording-specific rights or identification gaps. Giant Puffball and Shaggy Mane bring the guide to 15 profiles and 18 individually licensed photos. Their profiles include toxic lookalikes and preserve expert-confirmation guidance. Fifteen profiles remain. [Audio provenance and per-entry status](WILDLIFE_AUDIO_RESEARCH.md) · [Mushroom research](MUSHROOM_RESEARCH.md)

The Pennsylvania Bigfoot Investigations page led to the **PA Bigfoot Encounters** Google My Maps project and downloadable KML. The export contains 1,254 point placemarks at 1,137 distinct coordinate pairs, plus non-point geometry. The site claims copyright and the export provides no verified redistribution grant or per-record coordinate accuracy. The raw file was not committed or bundled. Four synthetic KML/KMZ probe tests passed. The probe emits counts only and the app still has no KML import or Bigfoot overlay. [Exact download and permissions](BIGFOOT_DATA_REVIEW.md)

The structured whitetail catalog is at 22 records, up from 13. Nine existing narrative findings were promoted into sourced structured records with verified DOI metadata. They document Appalachian range and browse, risk and harvest bias, rut behavior, cross-scale habitat selection and terrain classification. No biological or ranking coefficients changed. The centerline terrain experiment on 20 frozen windows reduced 38 components to 33 runs and extra positive-window candidates from five to two. Validation localization declined from 6/7 to 5/7 and mean matched validation error rose from 18.6 to 27.4 m. The variant remains in the lab. The 77-window corpus and unseen reserve stayed unchanged. [Knowledge base](WHITETAIL_KNOWLEDGE_BASE.md) · [Terrain metrics](TERRAIN_VALIDATION.md)

The audio checkpoint `99164e6` passed 62 local browser tests with two expected skips. Hosted run `49018955184` had a failed MRLC raster assertion and Pennsylvania DCNR/PGC provider connection timeouts. The combined guide revision's first local run passed 60 cases with two expected skips and two failed MRLC tile checks. Both new guide photos loaded offline in both browser profiles. The unchanged failed MRLC case passed the focused live retry in both profiles. The combined hosted release passed all three jobs. Local final unit and synthetic synchronization tests passed 37/37 and the KML prototype tests passed 4/4. [Earlier hosted failure](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49018955184) · [Successful hosted release](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49019273704)

Released source `be7ce9620e1785c2a911bbcb659b665e266f219a` and preview commit `e4b51c52dea8a91e24a4529a910771d2e3a1173d`. Public HTML and service worker matched the isolated bundle. Public Chromium checks rendered map tiles, played and stopped the audio, and decoded the new guide photos at 390×844, 915×412 and 1280×900. The 390×844 run verified the preview worker scope and played the downloaded fawn clip after a disconnected reload. A separate physical handset check is still pending. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map) · [Preview commit](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/commit/e4b51c52dea8a91e24a4529a910771d2e3a1173d) · [Field checklist](FIELD_VALIDATION.md)

Decoded two small USGS 3DEP point-cloud nodes near Tremont and Game Lands 229, totaling 472,842 bytes. Tremont supplied classified ground and unclassified first returns for a relative-height pilot. Game Lands 229 had no ground-class samples in its tested node. Weiser had only coarse indexed support in the tested projects. No habitat or terrain app rule uses these samples. [Methods and measurements](GEOSPATIAL_PROVIDER_REVIEW.md)

State Forest and Game Lands offline packaging remains blocked by unverified offline redistribution rights and coverage checks. Temporal restrictions, offline road screening, additional road controls, public-land access, higher-resolution analytical inputs and the 100-window terrain target remain open. The three held V13 features were not implemented. Production main remained `96206d2a06ef06f22b481bb8e1236234120f7077`. No purchase or contact was made and no Supabase or user records changed.

## Operation FUNGUS V12 · Navigation and research

Development branch `stabilization-v1.3`. Checkpoint `c3df8ec` adds straight-line guidance from a temporary map selection or address result, with explicit Stop and no automatic save. Checkpoint `659c54d` enables explicit starting-point and mark workflows alongside guidance and supplies the Pennsylvania Bigfoot archive link in Layers. The link opens an external archive of alleged reports. No redistributable report dataset was verified, so it currently has no sighting markers, offline report data or scouting inputs. [Source review](BIGFOOT_DATA_REVIEW.md)

The first full navigation run passed 61 cases with two expected profile skips and one phone case failure. The newly marked waypoint and a starting-point pin at identical coordinates overlapped and blocked a tap. The follow-up opens the new mark's navigation popup directly and restores that popup when selecting a mark from Saved. The corrected revision passed 62 browser cases with two profile-specific skips in the full local suite with live providers. [Field checklist](FIELD_VALIDATION.md)

Released source `05a7929d7cc78d463ce42e081d6515cf69cc388e` passed all three hosted jobs. Isolated Pages commit `bf86d8c8b14b63135163d3a9e2f6be8259ea0998` serves byte-identical HTML and service worker. Automated smoke tests on the public URL rendered actual tiles, selected points, displayed live simulated GPS bearing and distance, stopped guidance and verified the Layers link at 390×844, 915×412 and 1280×900. The 390×844 case confirmed preview-directory service worker scope, disconnected reload and guidance. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map) · [Preview commit](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/commit/bf86d8c8b14b63135163d3a9e2f6be8259ea0998) · [Hosted CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49014185079)

Research checkpoint `05a7929` records 13 findings across nine whitetail research domains, with applicability, limitations and versioned lab-only rules. The observation experiment uses explicit synthetic visits and effort. Its output is disconnected from live ranking. Thirty-two unit and synthetic synchronization checks passed in the local environment, including the new evidence tests. [Knowledge base](WHITETAIL_KNOWLEDGE_BASE.md) · [Research](SCOUTING_RESEARCH.md)

The provider evaluation compares public Pennsylvania data, premium visual layers, commercial imagery and parcels. The native Tremont probe measured 0.00571 m RMS agreement with the same source's export over 32,400 cells. This checks source consistency and provides no evidence of improved detector accuracy. No measured benefit justified a purchase. Audio research verified the 2026–27 rules in the current Pennsylvania digest and inventoried all 20 entries. Two packaged recordings remain. The 18 open slots require exact, individually licensed recordings. [Provider review](GEOSPATIAL_PROVIDER_REVIEW.md) · [Audio inventory](WILDLIFE_AUDIO_RESEARCH.md)

The terrain lab replayed 12 mapped-channel and eight planar-control windows after retrying official provider timeouts. Shared-corner grouping reduced 821 supported cells to 38 components and localized 10 of 12 reference channels, with zero of eight planar controls matched. The released detector displayed three matching channel references. The experimental output still contains duplicate candidates, and the comparison does not establish a shortlist gain. Scout retains the released detector. No reserve windows were evaluated. Thirty-five local unit and synthetic synchronization checks passed, including three connectivity cases. [Terrain validation](TERRAIN_VALIDATION.md) · [Per-window results](research/terrain-channel-connectivity-v12.csv)

The mushroom guide checkpoint `1ef7b2c` adds Common Earthball and Green-spored Parasol with three individually licensed photos. The guide now contains 13 profiles and 16 photos, with 17 profiles open. The first full run on this checkpoint had two disconnected guide test selector failures and a live mobile MRLC check failure. Revision `8212b47` scoped the reused Wild Edibles checks to their visible section. Its full local suite passed 62 cases with two project-specific skips. Both browser profiles selected the new species by alias after a disconnected reload, confirmed their poisonous classification and decoded each photo. [Mushroom research](MUSHROOM_RESEARCH.md)

Guide release source `8212b472ad4759fd816c9f5549d0165b13cd7dfe` passed all three hosted jobs. Public preview commit `5223c280dc92e1a54375a946207851ff05d4826c` served HTML and worker bytes matching the isolated bundle. Public smoke checks rendered tiles and the guide photographs at 390×844, 915×412 and 1280×900. The 390×844 check also loaded Common Earthball and its photograph after a disconnected reload under the preview-scoped service worker. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map) · [Preview commit](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/commit/5223c280dc92e1a54375a946207851ff05d4826c) · [Hosted CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/49014890099)

Still open are a publishable Bigfoot report dataset, 18 exact wildlife recordings, the 100-reference terrain target, and promoted changes for terrain recognition and shortlist accuracy. Offline filtering for roads and public-land boundaries still requires licensed map coverage, and State Forest parcel-specific eligibility remains provisional. The official stocking calendar works as an external link. There is no supported date feed, no reliable replacement food-plot coverage and no approved public geocoder replacement in these checkpoints. Production main verified at `96206d2a06ef06f22b481bb8e1236234120f7077`. No billing, Supabase or user records were touched.

## Operation FUNGUS V11 · Terrain and illustrated field guide

The V10 road-coverage release `07e38cf` was verified from the public HTML and worker before resuming. The terrain laboratory compared a superlevel merge tree with the released candidates, and measured mapped landform classes from the actual upstream WhiteboxTools geomorphon classifier. Topological prominence did not recover either mapped saddle. The 80 m geomorphon classified a valley within tolerance at all 12 mapped channel anchors and produced useful crest coverage. The lab findings have no measured shortlist gain. No terrain classifier was promoted. [Terrain measurements](TERRAIN_VALIDATION.md) · [V10 preview baseline](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/commit/07e38cfa6583a3a7e736efd2b932f560926b3eb4)

Tools → Mushroom Guide adds a starter collection of 11 illustrated profiles and 13 verified and licensed photos. Search uses common, regional and scientific names. Seasonal filtering, emergency guidance, links and the cached photo shell work with the existing offline workflow. The collection includes the requested Ram’s Head, representative morel, chanterelle, oyster, chicken-of-the-woods and lion’s mane, plus dangerous lookalikes. Nineteen profiles remain for the 30-species target. [Sources and photo licenses](MUSHROOM_RESEARCH.md) · [Field checklist](FIELD_VALIDATION.md)

Scout now offers **State Forests (boundaries only)** and a combined **Game Lands and State Forests (boundaries only)** option. The online screen unions official polygons, excludes mapped private inholdings and preserves the selected hunt-area constraints and road screen. Checks explicitly cover closures, restrictions and legal access. A failed or incomplete required provider response stops the filter. An offline scan with either public filter stops before terrain analysis because the required boundaries are not stored. The DCNR polygon source does not give complete parcel-specific rules, so this remains a provisional boundary screen. [DCNR hunting policy](https://www.pa.gov/agencies/dcnr/recreation/what-to-do/hunting) · [Boundary metadata](https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/State_Forests/MapServer/4)

The Mushroom Guide was published from `33aeb20` as isolated Pages commit `53e5fb5a7260fabcbf57300b2ee5769d42fa5e25`. The public HTML and worker matched the bundle. Public portrait, landscape and desktop rendered actual map tiles and guide imagery. The portrait case reloaded offline and displayed Funeral Bell, its photograph and the poisoning guidance using the preview-scoped worker. Both browser profiles passed offline mushroom tests. Hosted CI passed the full guide matrix. One local MRLC land-cover timeout recovered in a focused live retry on both profiles. [Guide release CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48980406702)

Complementary OpenStreetMap tracks remain a research option. The dated Pennsylvania Geofabrik extract was 336 MB statewide. Serving it whole to a handset would exceed a useful area package. An offline pipeline would need bounded extracts, ODbL attribution and share-alike for distributed derived databases as applicable. OSM track geometry cannot establish legal access or replace verified gate and closure sources. The existing live road feeds and offline map downloads are preserved. [Geofabrik extract](https://download.geofabrik.de/north-america/us/pennsylvania.html) · [OSM licensing](https://www.openstreetmap.org/copyright)

Offline map packages now optionally include a clipped USGS 3DHP waterway layer under the existing Offline maps workflow. The dataset’s official item metadata states no use constraints and describes the data as open and non-proprietary. The optional request and stored geometry are each capped at 512 KiB. The same map package can be upgraded by retrying water only. An outage or incomplete response preserves the topo map and labels the missing layer for retry. The package shows the USGS attribution and download date, and deletion removes the associated layer with the map. A live Weiser probe returned two flowlines in 6,465 bytes with browser CORS permitted. Disconnected browser cases passed for existing-pack augmentation, provider outage and retry, and rendering after reload. Offline roads, public-land boundary filtering and crossing decisions are outside this package. [3DHP license and limitations](https://hydro.nationalmap.gov/arcgis/rest/services/3DHP_all/MapServer/info/iteminfo?f=pjson)

The hybrid terrain audit found a supported valley cell within tolerance of 12/12 channel references and none of eight control windows. It still yielded 821 supported cells in the channel search windows. This is supporting evidence for eventual corridor grouping and bank analysis. No new terrain class or ranking was promoted. Two geographically separated unseen reserve maps raised the total to 77 windows. [Hybrid results and holdouts](TERRAIN_VALIDATION.md)

The complete local run on `2da8e52` passed 60 browser cases with two profile-specific skips. Both viewport profiles exercised live Weiser polygons and elevation, inholding and provider-failure fixtures, and the disconnected water package. The unit and synthetic sync suite passed 29. The preceding forest-only hosted run hit ten live rendering timeouts across DCNR, PASDA, PGC and recreation cases in both profiles, with 50 cases passing. The same forest workflow and existing layers passed on the combined local run. [Hosted forest run](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48980977675) · [Combined hosted checks](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48981454716)

Address lookup retains the released Photon integration for occasional preview searches. Photon states that its public endpoint has no availability guarantee and asks higher-traffic projects to self-host. The U.S. Census Geocoder’s public address-range query returned two Harrisburg candidates for a synthetic public-address probe, including one near the Capitol and another in a different ZIP. The response lacked a browser CORS header and the application needs named places as well as addresses. The Census endpoint was not wired into this preview. [Photon terms](https://github.com/komoot/photon#demo-server) · [Census Geocoder API](https://geocoding.geo.census.gov/geocoder/Geocoding_Services_API.html)

The combined revision `2da8e52584f6d065b74bbfc8c394af82b61d505e` passed hosted CI and shipped to the isolated preview as `34c503c3bf0416befe66d860af501b8e03a86812`. Public HTML and the scope-local worker matched the tested bundle. A public portrait browser loaded official Weiser polygons and rejected a nearby point outside the mapped forest. It then downloaded a real 2 km USGS topo and 3DHP package, confirmed the waterways were clipped to the area, disconnected and reloaded, and rendered both layers from the saved package. No private records or production systems were used. Production main remained `96206d2a06ef06f22b481bb8e1236234120f7077`. [Verified preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map) · [Isolated release commit](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/commit/34c503c3bf0416befe66d860af501b8e03a86812)

The remaining priority work includes independent acceptance of terrain candidates and shortlist behavior, controlled road-artifact references, comprehensive public-land restrictions, more licensed mushroom profiles, and offline road and boundary sources with defensible coverage. Authoritative geocoding replacement, calls, recreation coverage, trout feed, and hosted integration remain open.

## Operation FUNGUS V10 · Candidate generation and validation

Development branch `stabilization-v1.3`. The released algorithm was traced on 41 scored windows. It displayed 6 of 31 positives. Of the 25 misses, 18 lacked a same-class candidate within the frozen tolerance and seven were eliminated by type caps or spacing. The audit includes the official topo image, a coordinate and tolerance frame, elevation and derivative maps, cross sections, candidate and shortlist locations, and per-cell rejection counts. The ten archived map exports used in the comparison matched their stored hashes. [Per-reference results and reproduction](TERRAIN_VALIDATION.md)

The experimental connected-contour classifier passed asymmetric synthetic terrain and still missed both independently mapped saddles. It did not improve either comparison partition and took more compute time. It remains in the lab. New Weiser-vicinity annotations raised corpus coverage to 68 windows across 18 maps. Two added road controls had no corresponding centerline in the five loaded sources. The default road buffer remains 25 m. No new claims about road grading or hunting permission are supported. [Terrain and road evidence](TERRAIN_VALIDATION.md)

The local live suite passed 56 browser cases with two profile-specific skips. The unit and synthetic synchronization suite passed 27 tests. All 44 provider health contracts passed. The first laboratory checkpoint had a byte-identical V9 runtime and did not need a new deployment. [Current preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map) · [Published commit](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/commit/6302a9223edbd506bd3712c6745ba623bf412cc3)

A second experiment tested drainage candidates from a flow network. It preserved but did not improve the 1/5 development and 2/7 validation displayed channel matches, with more unscored picks. It remains in the lab. The legacy NHD and current 3DHP feeds both returned mapped centerlines within tolerance of all 12 channel references. These data complement terrain indicators. They do not establish safe crossings. Scout now distinguishes provider response from actual road coverage and explicitly reports when returned geometry is too sparse to screen roads at all. [Terrain and provider evidence](TERRAIN_VALIDATION.md)

Open work includes a broader terrain architecture with new held-out sites, independent review and at least 100 defensible reference windows, road-artifact validation and authoritative road coverage, parcel-scale State Forest eligibility, and the illustrated mushroom guide. No production files or records were changed.

## Operation FUNGUS V9 · December 12, 2026

Development branch `stabilization-v1.3`.

- `5c0d22b` adds **Tools → Find location** with explicit Photon submission, Pennsylvania ranking preference, temporary results, and local decimal coordinates. Choosing a result keeps the basemap and overlays. Scout, starting point and Mark are separate explicit actions. Public provider probes returned the Pennsylvania State Capitol address, a partial address, ambiguous Harrisburg matches, ZIP 17101, SGL 229 and Weiser State Forest. The preview sends submitted text and a fixed Pennsylvania bias to Photon, uses bounded in-memory caching with throttling, and displays OpenStreetMap attribution. The public Photon demo is for occasional project use and has no service guarantee. [Provider usage](https://github.com/komoot/photon#demo-server)
- `28362c7` and `5ae3a86` add one-shot startup GPS, last-view fallbacks, and the Opening Map Location setting in the isolated preview. A fix must be at most 30 seconds old and within 50 m reported accuracy. Manual movement or opening search cancels the pending recenter. Saved zoom is retained.
- `ff2f029` adds **Avoid Roads**, on by default, using five official road layers. The 25 m exclusion is provisional. Road and terrain controls yielded 3/3 and 0/12 excluded, respectively. At 100 m the screen excluded 2/12 terrain positives. Additional independent graded-surface controls and coverage for logging and gated roads are outstanding. Offline scouting explicitly reports that road screening is unavailable. [Road validation](TERRAIN_VALIDATION.md)
- `5c771db` adds the official **PA State Forests** boundary overlay and centered labels. The DCNR layer explicitly separates State Forest, State Park, State Gameland and Private Inholding. The overlay uses the State Forest subtype only. DCNR says all 20 forests are open to hunting during established seasons. Its boundary feed does not encode current parcel-specific closures or restrictions. State Forest and combined verified public hunting Scout masks remain outstanding. [DCNR boundary metadata](https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/State_Forests/MapServer/4) · [DCNR hunting information](https://www.pa.gov/agencies/dcnr/recreation/what-to-do/hunting)

`f23c8a9` adds official DCNR hiking trails and access points, off by default in Layers. Michaux trail lines and access points rendered on phone and desktop. The source record date appears when published. Access points are labeled for hiking and do not establish legal parking. The live provider suite passed 44/44 contracts after the change. [DCNR trail metadata](https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/State_Forests/MapServer/2)

The disconnected startup regression verifies both paths with existing offline downloads. A returning view persists when geolocation is denied. A reliable offline fix can center the map at a different point without starting continuous GPS. The initial assertion failed because the fixture still supplied a good fix at the previous download center. After separating the scenarios, the focused suite passed four browser cases on mobile and desktop, including denial, weak and stale fixes and the Last Viewed preference.

Local checks passed 25/25 unit and synthetic synchronization tests after the terrain experiment, 43/43 live provider contracts, 38 deterministic browser cases with 18 live or profile-specific cases skipped, and both focused live Weiser rendering cases. The subsequent full live run passed 54 browser cases, with two profile-specific skips. The final local live run on `0731267` passed 56 with two profile-specific skips, including the expanded startup cases and rendered Michaux trails. Four focused cases passed for missing search results, provider throttling, disconnected coordinate lookup, road filtering and partial road-provider failure. The six official GNIS terrain windows were evaluated by the existing regression runner. Its completion does not establish detector accuracy. A focused browser run also passed both road-screening and partial-outage cases, with the results checked at the map workflow. Initial browser failures identified a road metadata fixture collision and a GPS assertion that needed map pixel tolerance, both corrected. [Initial release CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48971414960) · [V9 release CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48972189490)

The initial hosted release was blocked by the USGS contour export timing out on both browser profiles. The same tile timed out in an initial local browser retry and in direct export and WMS probes. A subsequent run through the configured browser proxy rendered contour and hydrography tiles on both profiles after retrying. Hosted CI passed for source `e25c1a6`. Isolated preview commit `52824202317672df0f563fe3f7ba06282f034f5a` was published, and the public HTML and service worker matched the tested bundle byte for byte. A Chromium smoke test of the public URL rendered live tiles, a selected search marker and the DCNR Weiser boundary in 390 × 844 portrait, 915 × 412 landscape and 1280 × 900 desktop. The portrait run submitted Weiser State Forest to Photon. The other runs used local coordinates. Continuous GPS remained off throughout. The public worker was activated on the preview path and served the shell during a disconnected portrait reload. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map)

The combined trail and offline GPS update passed hosted CI on source `07312671cbb6e05b14b1a6988190631262bc1f4a` and was pushed to the isolated Pages repository as `6302a9223edbd506bd3712c6745ba623bf412cc3`. The intermediate trail-only hosted run had eight failures, including live render timeouts. The combined revision passed the full hosted matrix and the local 56-case live run. The public HTML and worker matched the final bundle. Public Chromium verified live map tiles, a search marker, Weiser boundaries and Michaux trail and access geometry in portrait, landscape and desktop. The portrait run also reloaded the preview offline using its scoped worker. Production main stayed at `96206d2a06ef06f22b481bb8e1236234120f7077`. [Combined release CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48973394903) · [Intermediate run](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48973022924) · [Isolated release commit](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/commit/6302a9223edbd506bd3712c6745ba623bf412cc3)

The terrain detector, inference weights and existing 64-window benchmark were retained. An experimental curvature-based saddle detector found the rotated synthetic saddle. It recovered neither of the two independently interpreted saddle references. Both misses occurred before ranking. [Terrain experiment](TERRAIN_VALIDATION.md) Further detector validation, defensible references toward 100, the illustrated Mushroom Field Guide, and the remaining V9 research and offline work remain open. Mushroom source and photo intake began. [Mushroom research](MUSHROOM_RESEARCH.md) · [Handset checklist](FIELD_VALIDATION.md)

## Operation FUNGUS V5 · Project Whitetail

December 12, 2026 · `stabilization-v1.3`

The original 0-of-6 pilot was reproduced and traced to candidate generation. Every USGS GeoTIFF matched the requested dimensions, registration and bounds. No class candidate occurred within the positive windows. Broad and asymmetric terrain failed the fixed 40 m profile at these references. This release adds a guard for any future misplaced grid. A shifted-raster browser fixture verified that Scout refuses the data, leaves the results empty and recovers on retry. Source `106518a` was published to isolated preview `880beee`. Actual point-first scouting, topo and saved zoom were verified on portrait, landscape and desktop. Actual USGS offline elevation and the NWS lookup also passed on the published build. [Release CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48917217351)

The validation lab now records 64 independently interpreted windows across 17 USGS map exports. The original scored lab had 19 positives. V4 detected 11 before ranking and displayed four. An experimental closed-crest pass displayed eight with one duplicate, using identical padded rasters. It did not improve the total on the validation split. Valley-axis and crest-col trials did not recover displayed matches on their development checks. The confidence-first ranking recovered one more validation match and has no new independent test result. Experimental classifiers and rank weights remain in the lab. More multi-reviewer, geographically separated references are needed toward the 100-reference target. [Benchmark, diagnostics, failed experiments and source costs](TERRAIN_VALIDATION.md)

A bounded read of the actual 1 m Pennsylvania USGS product used under 1.51 MB of requested ranges. A mosaic export locked to the same tile matched that small native crop within roughly 0.01 m maximum difference. Ordinary 1 m and 3 m output grids increased runtime, memory and transfer and did not change the final matches in the three reference windows compared. The app retains its 10 m sample spacing. Adult movement and hunting-observation evidence was expanded without changing season weights. Independent route comparisons found that the preferred cost depends on whether the reference is a ridge or a valley. [Research](SCOUTING_RESEARCH.md) · [Handset checklist](FIELD_VALIDATION.md)

Scout also gained dated DCNR hiking-access clues and regional wind context relative to measured drainage direction. These cues do not establish route legality, actual pressure or local airflow. An official provider returned a dated Rocky Knob Trail access record and the regression verified date handling. Source `29e7111` and isolated preview `f273d00` passed the full suite. [Access release CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48918094815)

Adjacent offline elevation downloads can now combine where their grids share registration and spacing. The app rejects gaps and preserves a usable legacy download by itself. Browser tests on phone and desktop disconnected after storing two downloads, then analyzed across the seam and refused outside coverage. Broader and finer offline elevation downloads, recreation downloads and offline public-land boundary checks remain open. [Offline release CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48918391909)

A loopback-only authenticated rehearsal uses ephemeral synthetic credentials. Tests verify ownership, missing revision preconditions, simultaneous edits, a failed request that preserves the prior snapshot, and rollback that preserves legacy fields. No hosted identity or synchronization service was created. The full rehearsal CI passed. [Rehearsal](tests/sync-rehearsal.test.cjs) · [CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48918481593)

Audio research found suitable external references for clucks and purring with noncommercial licensing. The Pennsylvania purr recording also carries a no-derivatives license. General agitated or juvenile clips were not treated as specific calls. The preview retains the two packaged recordings and all 20 entries. [XC428566 clucking](https://xeno-canto.org/428566) · [XC70534 purring](https://xeno-canto.org/70534) DCNR public campsite metadata includes a generic Camping Area type that supplies no verified dispersed-camping boundaries. All five existing recreation layers remain. The PFBC calendar still omits cross-origin access and the official link remains available. The current PGC dedicated food-plot count is zero. [Official stocking calendar](https://fbweb.pa.gov/TroutStocking) · [PGC food-plot query](https://pgcmaps.pa.gov/arcgis/rest/services/PGC/PGC_PUBLIC/MapServer/15/query?where=1%3D1&returnCountOnly=true&f=json)

## Operation FUNGUS V4 · Wildlife Calls and offline scouting release

December 12, 2026 · `stabilization-v1.3` · audio and storage `e4a8b8e` · offline terrain `646f784` · preview `e1b28d2`

Tools → Wildlife Calls has all 20 requested entries and two verified recordings. The Wild Turkey gobble is Jonathon Jongsma’s XC136045, licensed CC BY-SA 3.0. The coyote group howl is credited to Neal Herbert and the National Park Service, with NPS public-domain terms. Both sources were re-encoded to mono MP3 with credit intact. The app labels the other 18 recordings unavailable. It offers explicit playback, stop, volume, individual downloads and deletion. Repeat is available for indoor practice on the coyote recording. Turkey has no repeat. Playback stops on leaving the screen or hiding the page. The digest distinguishes authorized target-specific uses from the educational library. No field caller mode is implemented. [PGC 2026–27 Digest](https://www.pa.gov/content/dam/copapwp-pagov/en/pgc/documents/hunttrap/law/pa%20game%20hunttrap%20digest%2026-27.pdf) · [Turkey recording](https://commons.wikimedia.org/wiki/File:Meleagris_gallopavo_-_Wild_Turkey_XC136045.ogg) · [Coyote recording](https://www.nps.gov/yell/learn/photosmultimedia/sounds-coyote.htm)

The existing 1,440- and 2,560-pixel topo choices remain. Duplicate area and detail downloads skip the network and keep the existing record. An optional 2 km download saves a bounded USGS 3DEP sample at 10 m spacing, typically about 171 KiB before browser storage overhead. Adding elevation to an existing matching map reuses the topo image. Offline Scout crops stored samples without adding interpolated detail, checks the actual requested hunt geometry, and reports when complete elevation coverage is unavailable. Public-land-only analysis and live overlays still require a connection. The official National Map product record describes 3DEP products as public domain. A native 1 m tile checked near Tremont covers 10 × 10 km and is about 345 MB. [National Map product API](https://tnmaccess.nationalmap.gov/api/v1/products?datasets=Digital%20Elevation%20Model%20%28DEM%29%201%20meter&bbox=-76.4,40.62,-76.38,40.64&max=1)

The full Ubuntu release run passed 48 browser tests with two project-specific skips, 15 scouting unit tests, 41 of 41 live provider contracts and the six GNIS references. Public Chromium used real NWS and USGS requests, downloaded elevation, switched the network off, reloaded under the isolated worker, analyzed stored terrain, and played the credited audio from local storage. A separate returning-user rehearsal upgraded from `67d1a1c` and retained the prior 1,440-pixel download, zoom and all 24 overlays with the server files removed. Served HTML and worker matched `e1b28d22562e57ecc119897acc40ef13a41fd4d6`. [CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48914650137) · [Preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map)

## Operation FUNGUS V4 · Integration readiness and outstanding data

December 12, 2026 · fixture settings source `91888b0` · current public preview `9b8bccd`

Synthetic settings presets now participate in the two-copy synchronization and account-scoped backup format. They are separate from actual preview defaults and production keys. Older backups without settings remain accepted for their original fixture account. Focused desktop and mobile tests passed. The full Ubuntu run passed 48 Playwright cases with two project-specific skips, 15 scouting unit tests, 41 official provider contracts and the GNIS reference checks. Public Chromium verified local/replica settings, account switching, and the synthetic production-key sentinel. Public HTML and worker matched `9b8bccd51c036481f3e7f16deae4fe3a111f67aa`. [CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48914842163) · [Current preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map)

The next integration rehearsal would use an isolated authenticated service with server-side account ownership, revision preconditions and an audited migration dry run before any live rollout. The existing migration and rollback plan below still applies. [Species architecture and validation boundaries](SCOUTING_RESEARCH.md)

On December 12, the official PFBC calendar responded, but its browser routes expose no supported cross-origin data feed. The official live link remains. The direct PGC food-plot count returned zero, and the DCNR openings field still has one combined habitat category. No dedicated plots were inferred. Current land-cover service remains available and has intermittent upstream tile errors. Live tests retain those provider checks. [PFBC stocking calendar](https://fbweb.pa.gov/TroutStocking) · [PGC food-plot count](https://pgcmaps.pa.gov/arcgis/rest/services/PGC/PGC_PUBLIC/MapServer/15/query?where=1%3D1&returnCountOnly=true&f=json) · [DCNR openings](https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/HuntStateForest/MapServer/4)

Independent terrain recognition and actual deer use remain separate. The highest unresolved issue is the 0-of-6 positive topo pilot. The next independent set should annotate saddles, continuous benches, ridge junctions, drainage heads and actual creek crossings across the four landscapes. Measure missed features, unsupported candidates and localization at predeclared tolerances before changing seasonal ranking. Earlier releases below are historical milestones.

Production main was verified at `96206d2a06ef06f22b481bb8e1236234120f7077`. Production entry files, the production worker, saved records, Supabase and billing were outside the changes. All releases went to Keystone-Fieldcraft-Preview.

## Operation FUNGUS V4 · Point-first Scout and saved defaults

December 12, 2026 · `stabilization-v1.3` · application `ffaaca1`

On mobile, tap a point on the map and then Scout to analyze it with current preferences. The Scout screen still provides advanced hunt areas, an optional starting point and results. Distances identify the reference point. Without a start, results omit the approach grade. Adding or removing a start after analysis reevaluates access from the loaded elevation grid. Analysis shows progress, can be cancelled, and checks for cancellation after provider and rendering waits before using results. Custom boundaries and State Game Lands filtering are preserved. The public preview keeps private records isolated.

Tools → Settings saves a versioned, preview-scoped snapshot of the current basemap, active overlays, compass mode, zoom, radius, season, landscape, access filter and ranking. Unavailable layer names are ignored. Legacy North Up is inherited before the first explicit save. Later temporary changes stay in the current session. Restore Defaults writes only the settings snapshot. Downloaded maps and synthetic records use separate storage.

Focused Chromium passed three workflow and layout cases with one project skip. Two mobile and desktop point-scouting cases canceled a held terrain request, analyzed on retry, then added and removed an optional start without a third terrain request. Two settings cases verified legacy orientation migration, all saved fields, retired layer handling and production sentinel preservation. The first full attempt found outdated mobile GPS Settings selectors and a live MRLC tile timeout. After the selector correction in `3684ba1`, all Ubuntu jobs passed. The public HTML and service worker matched preview `67d1a1c702df0703cb9aed85fa3ce7b59e276d85`. Public Chromium loaded actual topo, performed a live 3DEP scan without a starting point, and restored saved zoom at 390 × 844, 915 × 412 and 1280 × 900. Cached offline tests reopened existing map imagery without local server files and recovered saved radius and zoom. [Initial CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48912229367) · [Passing CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48912766895) · [Preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map)

## Operation FUNGUS V4 · Pennsylvania research and terrain diagnostics

December 12, 2026 · research `80abafb` · terrain `a3b6335`

An accessible Penn State Extension interview documents adult capture and GPS collar methods in four Pennsylvania state forests. Added PGC ecology, an Oklahoma fine-scale movement study, and the abstract of a recent West Virginia deer GPS dissertation. The three original Deer-Forest blog posts remain unavailable from this environment. Seasonal behavior remains explanatory until Pennsylvania adult-use evidence supports model weights.

Bench continuity now checks the entire low cross-slope alignment on both sides of a recommendation, up to 80 m per side. Candidate details compare 40 m and 80 m directional sight angles. This simplified comparison does not assign official geomorphon classes. Fourteen scouting tests passed. The independent eight-window benchmark matched 0 of 6 positive sites in both versions, with no unsupported scored marks and about 40 ms median compute time for each. There is no measured gain in field accuracy. Full geomorphon detection, ridge intersections, drainage heads, pinch points and independently verified creek crossings remain open. [Research and methods](SCOUTING_RESEARCH.md)

## Operation FUNGUS V4 · Access, wind, terrain links and isolated accounts

December 12, 2026 · `stabilization-v1.3` · `10e4eca`, `21c8ed5`, `658876c`, `33342c9`

Scout compares up to three distinct mapped PGC parking points. A separate DCNR feed supplies published deer-season road dates and the available source-edit timestamp. The direct profile reports gain and grade only inside loaded elevation. Stale or incomplete sources, actual gates, legal approaches and seasonal pressure remain separate from terrain quality. No adjacent-land route is inferred.

An explicit NWS lookup uses the selected scouting center and the valid hourly forecast period. The app displays direction, wind speed and validity. Manual wind takes precedence. Simulated browser tests verified a forecast, manual override and an outage. The NWS point and hourly endpoints independently returned HTTP 200 with preview-origin CORS. Thermals and scent guidance remain conditional and do not model precise airflow.

Terrain links use the existing grade and boundary constraints. A second link needs measurable separation and a limited detour. Fifteen scouting tests include two routes across an open synthetic grid and a single route where the boundary is narrow. All nine synthetic observation types are kept in separate local and replica snapshots for two fixture accounts. Tests on mobile and desktop verified account switching, cross-account import rejection and restoration of older account-A backups. This is a local data-isolation rehearsal.

The only application failure in the first access run was a synthetic map tap during result panning. The focused regression now waits for the rendered map to settle and verifies the starting point is actually accepted. Earlier CI attempts also saw intermittent MRLC tile outages. Full combined recreation CI passed. [Final combined CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48913935069)

## Operation FUNGUS V4 · Motorized recreation and designated camping

December 12, 2026 · source `5fc9e29` · public preview `cafe544`

Layers has a Motorized Recreation and Camping group with five opt-in overlays. USFS full-size roads require a published vehicle designation. USFS ATV trails require the ATV flag and show any separately listed vehicle types. The DCNR deer-season roads require published opening/closing records. Designated DCNR campsite points distinguish motorized sites from primitive sites, including water-trail and trail-shelter subtypes where present. Popups list provider dates or restrictions when supplied and link to official sources. A surface type alone confers no legal access. No verified statewide dispersed-camping polygons or complete full-size, UTV, backpacking or state forest road coverage were found. These overlays currently require a connection.

Live focused Chromium passed three checks with one desktop-only project skip for the phone layout. Both browser projects rendered all five official layers and opened visible designation popups. Full Ubuntu CI passed. Public Chromium displayed three basemaps and 24 overlays and rendered all five recreation datasets with real designation details. Served HTML and worker matched `cafe544c2f8788d441fe386d0b25e6e7b23d7cf3`. [CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48913935069) · [USFS motor-vehicle data](https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_MVUM_01/MapServer) · [DCNR camping data](https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/Camping/MapServer/0) · [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map)

## Operation FUNGUS V3 · Wind, terrain links, ranking and observations

December 11, 2026 · `stabilization-v1.3` · sources `30731bb`, `0920c69`, `19b8419`, `e835b2c` · preview `b49c766`

Scout interprets an entered wind direction against DEM slope aspect, displays conditional warming or cooling guidance, and can describe potential conflicts along a direct approach when a start is set. The NWS link supplies an official forecast source. The app does not fetch current wind or simulate site-specific mountain airflow. Two experimental terrain cost models compare lower grade and contour-biased links between nearby shortlisted features within the selected boundary. These lines represent DEM connections. Land access, actual trails and deer use require independent verification.

Optional overall-potential ranking uses experimental terrain-only weights. Easier-access and farther-away rankings remain separate. The synthetic workspace stores all nine observation types with fixture locations, times and confidence, includes them in backup, and rehearses synchronization against a local replica. Production records and services were outside the test.

Focused live scouting and local synthetic observation cases passed. Separate integration runs after terrain links and ranking failed on live USGS contour tiles. Combined Ubuntu CI passed before publishing the isolated bundle. Public HTML and worker matched `b49c766915b057033b7b5c5ad241ab9a21fb329f`. [Combined CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48871310742) · [Isolated preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map)

## Operation FUNGUS V3 · Independent terrain benchmark

December 11, 2026 · `stabilization-v1.3` · benchmark `79055b8`

Four official USGS topo exports were independently read and annotated ahead of evaluation, covering Tremont, the Appalachian Plateau, Oley farm country and the Hokendauqua foothills. Neither the baseline nor the multiscale detector matched any of the six positive references within 55 m. Both had zero unsupported marks within scored windows. Precision and localization error were undefined. Median local compute time was 41 ms at baseline and 40 ms on the multiscale detector. Named ridge checks still pass, but the pilot exposed misses that the GNIS checks did not capture. A single reviewer created the annotations. The benchmark measures map-scale topography, with no animal observations collected. [Methods and limitations](SCOUTING_RESEARCH.md)

## Operation FUNGUS phase 6 · Mapped access context

December 11, 2026 · `stabilization-v1.3` · source `e1fc6d0` · preview `4a38d50`

Scout can load bounded, verified PGC parking (2020), gate (2021), road (2020), and trail (2021) layers on request. Candidate details measure straight-line proximity and, when the DEM covers it, a direct grade and gain profile from the nearest mapped parking point. Provider gaps are reported per layer. A narrow context rule flags easy direct terrain near mapped parking and roads as possible concentration. It does not treat remoteness as low pressure or combine pressure and terrain ranking. The app cannot verify legal routes, current gates, adjacent-land alternatives or the full inventory of parking and access.

Mobile and desktop live SGL 229 checks and full Ubuntu CI passed. Public Chromium selected a hunt area, ran actual terrain analysis, and displayed the live mapped access details and pressure uncertainty. Served release was `4a38d504a46ed1bfccab6dfcb00b16421213c833`. [CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48869369407) · [PGC/PASDA provider](https://mapservices.pasda.psu.edu/server/rest/services/pasda/PennsylvaniaGameCommission/MapServer)

## Operation FUNGUS phase 5 · Seasonal whitetail profiles

December 11, 2026 · `stabilization-v1.3` · source `b009a63` · preview `5fa700c`

Scout results now offer six user-selected seasonal hypotheses and four landscape contexts inside the existing results options. Terrain evidence still determines candidate eligibility, and profile text describes what to verify. The cards show feature name, potential use, terrain reasoning, straight-line distance and access. No profile draws feeding, bedding or deer-presence conclusions from mapped land cover.

Six live mobile and desktop scans passed. The SGL 229 cases used every season and verified the plateau context and measured terrain details without changing the shortlisted locations. Full Ubuntu CI passed, and a public touch scan displayed the peak-rut hypothesis and Ridge and Valley context after real 3DEP analysis. Served release was `5fa700cd0a7fba0cbdcc1c1b93616fbf18bec86b`. [CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48869102126)

## Operation FUNGUS phase 4 · First multiscale detector increment

December 11, 2026 · `stabilization-v1.3` · source `59a117f` · preview `65aed94`

The detector uses a fixed 40 m directional profile, checks lateral shelf continuity, and measures 20, 40 and 80 m relative elevation where supported. It records downslope aspect and local curvature, distinguishes supported broad saddles, ridge points and isolated knolls, and suppresses nearby aligned ridge or drainage repeats. Details show measured grade and relative elevation separately from possible whitetail use. Grid spacing is a sampling interval, and the native source resolution may differ.

Eleven terrain and geometry tests passed. Six live 3DEP scans across SGLs 229, 176 and 203 passed on phone and desktop with boundary enforcement. Six independent GNIS references were evaluated before and after, with no change to the three ridge offsets or named-gap outcomes. A synthetic 101 × 101 mixed surface returned 1,118 candidates and eight shortlist points in both versions, at local median runtimes of 35 and 53 ms. That sample is a runtime comparison and does not establish accuracy. Full Ubuntu CI and a public touch scan with actual measured results passed. Public tracker commit was `65aed9405ef12e00fdabebd019c9d7d38a8172c9`. [CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48868853643)

Full geomorphon comparison, ridge intersections, military crests, drainage heads and independently annotated crossing and funnel benchmarks remain open. No deer-use accuracy claim is supported.

## Operation FUNGUS phase 3 · Pennsylvania whitetail research

December 11, 2026 · `stabilization-v1.3` · research `b8875ae`

Created SCOUTING_RESEARCH.md with Pennsylvania Deer-Forest Study outreach, examination of independent collar and hunter GPS studies, limitations on transferring results between regions and ages, field hypotheses by season, and terrain, weather and connectivity methods. The three owner-supplied Deer-Forest Study blog posts and study homepage returned HTTP 403. The independent Pennsylvania natal-dispersal paper and public Extension transcript were available through other sources. The research does not treat juvenile dispersal as adult daily behavior.

The unchanged detector baseline evaluated six public GNIS references. Warrior, Amberson and Aces ridge offsets were 135, 130 and 50 m. GNIS names do not supply precision, recall or deer-use verification. [Research and baseline](SCOUTING_RESEARCH.md)

## Operation FUNGUS phase 2 · GPS orientation

December 11, 2026 · `stabilization-v1.3` · source `39a086b` · preview `fa58e85`

The compass switches between Heading Up and North Up. Heading Up is the default during active follow. Navigation rejects unreliable course input, holds the last reliable heading when stationary or inaccurate, and briefly smooths direction changes. North Up preference is local to this preview. Rotation uses a pinned MIT Leaflet plugin with a copy of its license. Controls, markers, labels and popups remain upright.

Focused Playwright returned seven passes and one project skip. Tests covered opposing course directions, stationary and weak fixes, position of a rotated map tap, pinch zoom, overlays, preference persistence and disconnected Heading Up. Full Ubuntu CI passed. Public Chromium on portrait, landscape and desktop verified both directions, actual tiles and upright SGL labels, and North Up after reload. A public disconnected reload with a USGS download successfully rotated with synthetic GPS and retained guidance and Campcraft. Physical travel testing on the owner's handset remains pending. [CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48867668033)

## Operation FUNGUS phase 1 · State Game Lands labels

December 11, 2026 · `stabilization-v1.3` · source `d637270` · preview `e0a67e6`

SGL lettering is bold forest green with a light text outline and backing. The existing polygon label placement remains in use. WMU styling, basemaps, overlays, and the Scout and Tools workflows are unchanged. Focused Playwright passed three mobile and desktop cases with one project skip. Full Ubuntu CI passed. Public Chromium rendered SGL 229 on real topo and satellite tiles at 390 × 844, 915 × 412 and 1280 × 900. The live label anchor fell inside its provider polygon. [CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48867038844)

The preview also carried the pending offline and integration milestones below. Public HTML and worker matched release `e0a67e63f5a4a4eca6d9b7f8e881c95aa2dfa67d`. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map)

## Follow-up priority 6 · Offline coverage and returning users

Source `9b979fd` and `01f35e1` · preview `e0a67e6`

Added a 2,560-pixel export beside the existing 1,440-pixel option, per-area raster detail and actual storage totals. The app remembers the last shown download and can switch between saved areas as the offline map center moves. A release-version check prevents a worker from activating on mismatched HTML. Tests covered two different downloads, coverage changes, deletion and disconnected GPS. An upgrade rehearsal from the previous unversioned worker preserved the existing USGS area and loaded all 22 layer controls with server files unavailable. A public high-detail download was 882 KiB and reopened offline with guidance and Campcraft. The previous CI attempt failed on live contour and boundary availability. Combined CI at phase 1 passed. USGS 3DEP offers downloadable terrain, but one verified 1 m source was about 345 MB. Bounded offline terrain and legally cacheable overlays remain future work. [USGS product API](https://tnmaccess.nationalmap.gov/api/v1/products?datasets=Digital%20Elevation%20Model%20%28DEM%29%201%20meter&bbox=-76.4,40.62,-76.38,40.64&max=1)

## Follow-up priority 7 · Synthetic integration readiness

December 11, 2026 · `stabilization-v1.3` · prototype `0888d86`

Tools contains Test records, an isolated fixture-only workspace for persistent properties, waypoints, journal entries, JSON backup and restore, and a two-copy synchronization rehearsal. It rejects unknown fixtures, duplicates, oversized imports, and missing property references. Local edits and replica edits use separate transactional IndexedDB snapshots. A conflict preserves both copies. An explicit local-copy resolution keeps a replica rollback snapshot. The preview reads no production waypoint key and uses no synchronization endpoint.

### Source compatibility and migration plan

- Audit used the checked-in production code and synthetic fixture records. The legacy local snapshot and JSON backups contain `properties` as strings, `points` as objects keyed to a property by `site`, and `logs` linked by `site`. Waypoints include `name`, `category`, `lat` and `lon`. Journal records include `tab`, `kind`, local date/time and optional coordinates, with some values represented as strings. The test prototype intentionally shares the legacy field shape and accepts only its own tagged format.
- Before any authorized integration, export the original snapshot and retain an independent read-only copy. In a separate test store, dry-run a versioned adapter against synthetic cases for empty fields, numeric and string coordinates, repeated names, exact duplicate records, and children referencing a missing property. Preserve unknown fields and local timestamp strings in the legacy snapshot. Quarantine ambiguous rows and show counts and a field-level diff before committing. Preserve source order and assign deterministic IDs with an occurrence component so retries stay idempotent without silently merging legitimate duplicate records.
- Commit an approved import as one staged transaction into a new namespace. Keep legacy storage readable through verification. Require explicit authorization before exercising any production schema or remote sync. Test ownership and authorization with separate synthetic accounts and revision checks in an isolated service before planning a production rollout.
- Roll back by disabling the new read/write path and restoring the prior version against the preserved legacy snapshot. Preserve any new-format edits as a separate export for reconciliation. Verify waypoint, property and journal totals and representative fields before declaring rollback complete. Never overwrite the legacy backup during an import rehearsal.

Focused browser tests verified persistence, JSON export and restore, rejection of foreign fixtures, conflict retention and rollback. Public offline Chromium verified a synthetic property, waypoint and journal round trip and left the seeded production key unread and unchanged. Integrated preview `e0a67e6` contains no production connection.

## Follow-up priority 5 · Pennsylvania regulations

December 11, 2026 · `stabilization-v1.3` · source `fc08b9a` · preview `542b858`

Tools opens an in-app browser with 11 published season and limit summaries. Covers regular deer archery and firearms, fall and spring turkey, four small-game seasons, and inland trout, bass, and walleye/saugeye. WMU selection shows verified deer archery exceptions and fall-turkey windows and closures. Entries show the source date and period and link to the governing publication and water-specific rules. Added a black bear field guide with terrain and public access layers. [PGC 2026–27 seasons](https://www.pa.gov/agencies/pgc/huntingandtrapping/regulations/seasons-and-bag-limits) · [PFBC 2026 inland waters](https://www.pa.gov/content/dam/copapwp-pagov/en/fishandboat/documents/fishing/regulations/summarybook.pdf#page=10)

The official stocking website's public frontend calls its date service and posts a search to an HTML response. The date request returned HTTP 200 when called directly with no cross-origin access header. A request from the preview origin was unavailable to browser JavaScript. The app links to the official live calendar. Embedded calendar data remains pending an official supported feed. [PFBC stocking calendar](https://fbweb.pa.gov/TroutStocking)

Focused mobile and desktop tests, full Ubuntu CI and public touch verification passed. The live app showed contrasting WMU 5D and 4C fall turkey rules, published trout limits, and the official calendar link. Served HTML and worker matched `542b8587a790f0e0b294fb907f9345ae7489fb63`. [CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48818944880)

## Follow-up priority 4 · Illustrated Bushcraft

December 11, 2026 · `stabilization-v1.3` · source `d421c7f` · preview `69f3840`

Expanded offline Bushcraft with A-frame and lean-to tarp setup, permission-aware tinder and fire lays, cordage and hitches, and emergency equipment repair. Original, labelled line diagrams illustrate shelter layouts and the log-cabin fire lay. Existing water, emergency, navigation and Pennsylvania campsite topics remain accessible.

Phone and desktop disconnected tests rendered all three diagrams and verified repair instructions. Full Ubuntu CI passed. Public Chromium verified the diagrams and equipment repair after an actual download and disconnected reload. Served HTML and worker matched preview commit `69f38405a3dcaecc943c0c10b03777bd0a5c2930`. [CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48818391647)

## Follow-up priority 3 · Thirty offline plant profiles

December 11, 2026 · `stabilization-v1.3` · source `bf26310` · preview `8ba4e3e`

Added 27 verified Pennsylvania and Appalachian species to the existing three, including berries, nuts, trees and greens. Each profile names edible parts and preparation, identification features, seasons, habitat and lookalikes. NC State Extension publishes the source profiles and individual photo credits. The app displays each attribution and license and notes when an image was resized or re-encoded. The 30 bundled photos occupy about 5 MiB. Identification requires multiple traits and qualified local confirmation.

Mobile and desktop disconnected tests opened all 30 profiles and loaded their photos while server files were withdrawn. Full Ubuntu CI passed. Public HTML and worker matched deployment commit `8ba4e3e23e289e57a1462cfee682122eef2eb5da`. Public Chromium downloaded a USGS area, reopened offline, and rendered all 30 credited photos. [CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48818125888) · [NC State Extension Plant Toolbox](https://plants.ces.ncsu.edu/)

## Follow-up priority 2 · Scout order and direct field guides

December 11, 2026 · `stabilization-v1.3` · source `d541d18` · preview `85fb8ba`

Scout opens at Starting point, then Hunt area, then Analysis and results as required selections are made. Existing point and polygon tools remain. Tools opens Bushcraft and Wild Edibles directly. No FUNGUS-labeled interface was found in the checked-out development branch or published preview files. No replacement was introduced.

Focused phone and desktop tests passed, and the full Ubuntu workflow passed. Public touch verification selected a start and separate hunt point, ran live USGS terrain analysis, and opened both guides through Tools. Public HTML and worker matched deployment commit `85fb8baedd71cb2cac54a4ce4fd2913668700137`. [CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48817290109)

## Follow-up priority 1 · Mobile Layers recovery

December 11, 2026 · `stabilization-v1.3` · source `dfe141a` · preview `ba99a6c`

Reproduced on the previous public build: a map click called the desktop handler that hid the shared layer list while the phone dialog stayed open. Visible basemap and overlay controls dropped from 22 to zero. The close handler now applies only to the desktop menu. The mobile list also overrides Leaflet's desktop height and overflow. Packaged HTML and offline worker now use the same versioned script and stylesheet URLs. Old cached shells can continue using their corresponding assets until the new worker installs. No handset console or cache trace was available to identify the original trigger on the owner's device.

Focused tests passed across four phone viewports and offline mobile and desktop reloads with server files withdrawn. The full Ubuntu regression passed. Live public Chromium showed three basemaps and 19 overlays after a map click, rendered Satellite tiles and WMU labels after selection, then a separate public offline smoke passed with a real USGS download and existing guide content. [CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48816982080) · [Preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map)

## Mission 10 · Wild edibles field guide

December 11, 2026 · `stabilization-v1.3` · implementation `6e14f54` · final regression `9a6515b` · preview `fcc3143`

Field guide now includes Allegheny blackberry, highbush blueberry, and wild strawberry. Each entry covers observable traits, habitat and approximate season, edible parts and preparation, lookalikes or toxic hazards, conservation, and a university extension profile. The guide requires multi-trait confirmation with a qualified local expert before eating and includes the US Poison Control number. It gives no collection locations. [NC State Extension blackberry](https://plants.ces.ncsu.edu/plants/rubus-allegheniensis/) · [Blueberry](https://plants.ces.ncsu.edu/plants/vaccinium-corymbosum/) · [Wild strawberry](https://plants.ces.ncsu.edu/plants/fragaria-virginiana/)

NC State Extension's photo metadata identifies Joshua Mayer as the author of the blackberry and strawberry images, both CC BY-SA 2.0, and Rob Thurman as the author of the blueberry image, CC BY 2.0. The bundle includes the unmodified verified photos with linked credits and licenses. Offline setup caches all three.

The focused phone and desktop tests passed with the network disconnected and server files unavailable. The final Ubuntu regression passed 32 browser tests with two project-specific skips, nine scouting unit tests, all 37 provider contracts, and six independent terrain references. [Final CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48814245944)

GitHub Pages served the matching HTML, field guide, worker, and all three JPEGs from preview commit `fcc3143271bad535c96487abf2309d6380bdf536`. Public Chromium verified the downloaded map, GPS and straight-line navigation, Campcraft, the three offline plant entries and photo credits, and service-worker isolation using a synthetic production storage key. Additional public smoke checks passed at 360 × 800, 915 × 412, and 1280 × 900. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map)

Production `main` remains at `96206d2a06ef06f22b481bb8e1236234120f7077`. Production files, actual saved waypoints, Supabase, and billing were untouched. The next verification is a physical handset field test, including aircraft mode, GPS accuracy and browser storage retention. The empty standalone food-plot feed and the absence of an in-app stocking calendar remain documented above. Mission 11 has not started.

## Mission 9 · Offline Campcraft field guide

December 11, 2026 · `stabilization-v1.3` · source `604c3fa` · preview `e59c9f1`

Field guide now includes a Campcraft mode with shelter, fire, water treatment, knots, navigation, campcraft, emergency procedures, and Pennsylvania camping rules. The Pennsylvania summary covers state park permits, state forest camping and group permits, designated water-trail stays, and seasonal and fire-danger restrictions. Text is bundled and available after offline setup. Reference links open the authoritative pages when online. [Pennsylvania state park rules](https://www.pacodeandbulletin.gov/Display/pacode?file=/secure/pacode/data/017/chapter11/s11.218.html) · [Pennsylvania state forest rules](https://www.pacodeandbulletin.gov/Display/pacode?file=/secure/pacode/data/017/chapter21/chap21toc.html) · [CDC water treatment](https://www.cdc.gov/drinking-water/prevention/water-treatment-hiking-camping-traveling.html)

Focused tests passed on mobile and desktop, including disconnected guide access. Full Ubuntu CI passed all three jobs, with 32 browser tests, two project-specific skips and nine unit tests. Public files matched preview commit `e59c9f134f9f0f954c75a7afd67753d5101525f1`. The public mobile browser smoke successfully reopened offline and verified the water-treatment and Pennsylvania camping sections. Posted restrictions and district rules still need an online or on-site check before travel. [CI results](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48813306266)

## Mission 8 · Hunting and fishing

December 11, 2026 · `stabilization-v1.3` · source `c67b1cd` · preview `a5012a1`

Added the official PFBC stocked-sections and Best Fishing Waters overlays in Layers. Stocked sections expose published section numbers, limits and county where supplied, alongside the current official stocking schedule. Best Fishing Waters interprets positive flags from the PFBC species fields and shows the map release checked. Wild turkey has a guide entry with terrain and access layers and official PGC rules. Mapped classifications stay distinct from stocking dates and current rules. [PFBC published layers](https://mapservices.pasda.psu.edu/server/rest/services/pasda/PAFishBoat/MapServer) · [PFBC schedule](https://fbweb.pa.gov/TroutStocking)

The focused mobile and desktop browser regressions passed. All three full Ubuntu CI jobs passed. A separate local provider run passed 33 of 37 contracts during intermittent HTTP 500s on the PASDA mirror. The public preview matched deployment commit `a5012a13861fff9fca48cd4c55b29617661fef55`. Public Chromium rendered the actual PFBC Pine Creek stocked section and verified the official schedule link. The guide links to current agency pages for dates and rules. A structured in-app stocking calendar remains unimplemented. [CI results](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48812966996)

## Mission 7 · Offline maps and navigation

December 11, 2026 · `stabilization-v1.3` · source `f95f2a8` · preview `0e8493f`

Offline maps under Tools saves USGS Topo image exports for 2, 4 or 8 km square areas centered on the map. The dialog reports estimated storage, download progress and actual stored size, and supports cancellation and deletion. The cap is six images, up to 4 MiB each plus the app shell. Images are stored in preview-scoped IndexedDB. A preview-scoped service worker installs only when a user requests a download and caches only bundled app files. Download outlines and status identify offline coverage. Existing GPS and straight-line guidance work from a saved area. Live overlays and terrain analysis still require a connection.

USGS tile export metadata allows exports, but tile-package job status returned HTTP 500 during verification. The official Export Map operation returned a georeferenced 1,440 × 1,440 JPEG and CORS headers. The preview uses that endpoint and does not prefetch any online tile layers. [USGS operation](https://basemap.nationalmap.gov/arcgis/rest/services/USGSTopo/MapServer/export)

Focused Chromium tests passed on phone and desktop with cancellation, mocked download, deleted server assets, disconnected reload, GPS, navigation, outside-coverage status and deletion. Full Ubuntu CI passed all three jobs on retry after the first attempt hit dependency installation and provider availability errors. Public HTTPS assets matched preview commit `0e8493fbf21806c208bb67f2628510cf835c5b82`. An actual public browser smoke downloaded 371 KiB from USGS, reloaded through the scoped preview worker, navigated with synthetic GPS, and left the synthetic production payload unread and unchanged. [CI results](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48812255175) · [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map)

Remaining limits are fixed raster detail, browser storage eviction, no offline live overlays or road routing, and a pending physical handset field check. Production, actual saved data, Supabase and billing were untouched.

## Mission 6C · Layers and Tools

December 11, 2026 · `stabilization-v1.3`

Basemaps, terrain, hunting, fishing, habitat, and provider status are in Layers on phone and desktop. Tools now groups map and GPS actions and mobile field resources. Removed the Tremont shortcut and coordinate jump. The five-control mobile map layout remains intact.

MRLC's product-specific NLCD WMS returned valid PNG coverage at the Pennsylvania test reference. The previous workspace endpoint failed in both local browser tests. The official PGC food-plot endpoint returned zero features in a statewide count. DCNR's State Forest openings endpoint returned 10,156 records statewide, grouping meadows, food plots and other openings. Layers explains the coverage gap and keeps the broader DCNR layer available. [PGC metadata](https://pgcmaps.pa.gov/arcgis/rest/services/PGC/PGC_PUBLIC/MapServer/15) · [DCNR metadata](https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/HuntStateForest/MapServer/4)

Source commits `ffe86d7` and `09fc8ff`. Focused live MRLC, DCNR and pheasant browser tests passed on both projects after the endpoint repair. Full Ubuntu 24.04 CI passed all three jobs, with 30 browser passes, two project-specific skips, and nine unit tests passing. [CI results](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48811706490)

Preview commit `392abad5a31dfffe1663da7a490c2fc5e33d7354` served matching HTML and CSS. Public Chromium smoke tests passed at 360 × 800, 915 × 412 and 1280 × 900, including GPS and synthetic waypoint isolation. Production was untouched. The remaining standalone food-plot coverage blocker is an authoritative populated data source. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map)

## Mission 6B · Full-screen phone field interface

December 11, 2026 · `stabilization-v1.3`

This replaces the previous mobile scrolling panel and four-tab navigation. The default phone screen shows the map, Scout / Mark / Tools in one bottom row, and Layers / GPS as floating controls. Zoom is by pinch, and GPS status is compact and noninteractive. Desktop retains its side-by-side map and panel.

Scout has separate Area, Start, and Results steps and returns to the map for picking points and drawing. A temporary drawing strip provides Finish, Undo, and Clear while drawing. Tools exposes field actions, saved locations, journal, field guide, and settings without placing them on the map. Layers has a separate selection screen. The same map, overlay selections, and GPS watch stay mounted as screens open or close. Mark places a named waypoint at the displayed map center. Preview marks are session-only and do not access production storage.

Source commits `28310ad`, `33b107c`, `ceaaa5c`, `d3d8297`, `72b460c`, and `0288b0e` implement and test the replacement. The checks use 360 × 800 and 412 × 915 portrait viewports, and 915 × 412 and 800 × 360 landscape viewports. They verify a map taller than 83% of the screen, exactly five visible controls, 48 px minimum targets, no overlap or page overflow, two-finger pinch, task navigation, overlay retention, and GPS follow. The pinned CI browser exposed a landscape layout difference. The final breakpoint uses viewport dimensions. Live USGS basemap screenshots at 360 × 800 and 915 × 412 revealed a GPS badge overlapping the action row. The badge moved into the map status area, and the corrected map and Scout screens were captured and inspected at both sizes. Physical phone and field GPS validation remain open.

Ubuntu 24.04 CI passed at `0288b0ed5cce5b1d7ab1759df2399e5c9430b6c5`. Scouting unit tests passed 9 of 9. Playwright passed 30 tests with two project-specific skips, including live overlays, outage recovery and terrain scans. Official provider health and independent terrain reference jobs also passed. A final focused local run passed three cases with one desktop-project skip. [GitHub Actions results](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48807835906)

GitHub Pages served the isolated bundle from preview commit `f9017e2fc5441084a12f2850724bad150713893f`. Public HTTPS HTML, CSS, layout JavaScript and GPS JavaScript matched the published files byte for byte. Public Chromium smoke checks returned HTTP 200 at 360 × 800, 915 × 412, and 1280 × 900. Mobile covered Scout, Layers, temporary Mark, Saved locations, and GPS following across screens with simulated coordinates. Desktop covered navigation and GPS. In fresh test profiles with the production worker installed on its own scope, the worker neither controlled the preview nor cached preview files, and the synthetic production waypoint payload remained unread and unchanged. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map) · [Preview commit](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/commit/f9017e2fc5441084a12f2850724bad150713893f)

Production `main` remained at `96206d2a06ef06f22b481bb8e1236234120f7077`. Production files, real waypoints, Supabase, and billing were untouched. Owner review of the public preview and a physical handset field check remain pending. Mission 7 has not started.

## Scouting workflow follow-up

Boundary drawing now shows how many corners remain and lets users undo the last corner without restarting. Result cards separate the terrain feature from straight-line distance and access difficulty. Source commits `11caad4` and `b793ce4` are on `stabilization-v1.3`. All three Ubuntu CI jobs passed, including mobile and desktop regressions, official provider checks, and independent terrain checks. Local live browser results were 31 passed with one mobile-only case skipped in the desktop project. [CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48687026999)

Preview commit `b2267ba` served matching HTML and CSS over HTTPS. The public mobile smoke test verified Undo corner and an uncontrolled service-worker state. Production and offline mapping were untouched. Physical handset testing remains deferred. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map)


## Mission 6 · Map-first mobile interface

December 11, 2026 · `stabilization-v1.3`

The forest-green and charcoal layout keeps the Leaflet map and active GPS session mounted while navigating Map, Saved, Journal, and More. The phone sheet cycles through collapsed, partial, and expanded states. Scout area and Field tools stay at the top of the sheet, while zoom, Layers, GPS, recenter, a north-up indicator, and compact WMU/GPS status stay with the map. Layers are grouped into Terrain, Hunting, Fishing, and Habitat. The desktop layout retains a side panel. Saved remains compatible with the existing read-only property view, and the isolated bundle disables saved data and journal access.

Source commits `4a2d9bb917d43e6d37ffd4fec5c95305566ad02b` and `657219c8c4a3daa0575d41a1210865ce4f5de8c7` passed on Ubuntu 24.04. The layout suite checked 360 × 800 and 412 × 915 portrait viewports and 915 × 412 and 800 × 360 landscape viewports. It verified the three sheet sizes, scrollability, 48 × 48 CSS-pixel minimums and non-overlap for primary controls, no horizontal overflow, visibility of the north indicator, accessible tab states and keyboard dialog dismissal, and GPS follow and recenter. Physical Samsung devices and field GPS remain untested. [Final Ubuntu CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48685127217)

| Command | Result |
| --- | --- |
| `node tests/scouting.test.cjs` | 9 passed |
| `KEYSTONE_LIVE_MAP=1 npx playwright test --workers=1` | 31 passed, 1 skipped because the Samsung touch matrix runs only in the mobile project |
| `node tests/provider-health.cjs` | 31 of 31 official provider contracts passed |
| `node tests/terrain-references.cjs` | 6 of 6 independent terrain references evaluated |

Preview deployment commit `fc5f334b427f0028503e2bd995cb3232b9674b1f` changes only the HTML and two layout assets in the separate Pages repository. Production, actual saved waypoints, Supabase, and billing were untouched. Offline mapping was outside this milestone. [Preview deployment commit](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/commit/fc5f334b427f0028503e2bd995cb3232b9674b1f)

The public HTML, CSS, and layout script matched the committed bundle byte for byte. At the HTTPS preview URL, both browser profiles returned HTTP 200, switched navigation views, followed simulated moving GPS, and stopped tracking. The mobile browser also scrolled the expanded sheet with a synthesized touch swipe. The GPS camera check allowed Leaflet's pixel rounding at zoom 15. With the existing production worker installed in the same test origin, neither preview profile was worker-controlled or added to the production shell cache. Synthetic waypoint storage was preserved with zero reads. [Verified public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map)


## Mission 5 · Field tools and live GPS

The production audit found one-shot positioning, tracking, coordinate jump and copy, distance measurement and clearing, and waypoint creation. The stabilization preview now provides continuous positioning, coordinate copy, and measurement clearing alongside its existing coordinate jump, scouting controls, and straight-line guidance. Waypoint creation remains outside the isolated preview.

A single browser watch powers the live marker and accuracy circle. Users can pause follow, and map movement or entering measurement or boundary drawing also pauses it. Recenter resumes follow in one tap. Fixes weaker than 50 m are shown with a warning and excluded from follow, guidance, and breadcrumbs. A fix older than 30 seconds is marked stale. Permission denial and explicit stop clear the watch, and leaving the page clears the session. Breadcrumbs are optional, bounded to 500 samples, and kept in memory. Exact GPS WMU lookup requires a separate tap.

Source commit `a6752696fd66fb9ec8fd58f0902ee3747294c6c1` passed Ubuntu CI with 9 unit checks, 28 mobile and desktop browser tests, 31 provider checks, and six terrain comparisons. Browser tests used simulated GPS and covered moving fixes, follow, recenter, denied permission, weak fixes, signal loss, recovery, the shared guidance watch, and cleanup. [Mission 5 CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48612813178)

The isolated bundle was deployed to the preview repository in `5c86aaebb4ad20284a9e58f39ec3858b97a96e10`. The public HTTPS page returned 200 and passed simulated GPS movement and stop on mobile and desktop. Both test profiles loaded the production service worker under its sibling path and verified that it neither controlled nor cached the preview. Synthetic waypoint storage was preserved with zero reads by the preview. Physical field GPS remains untested. Production, Supabase, and billing were untouched. [Public preview](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/?mode=Map)


## Mission 4B · Publication follow-up

December 10, 2026 · `stabilization-v1.3`

After the public preview repository was manually created, the isolated bundle was rebuilt from the application files at tested revision `b4e4194e15b280c9e6a010b78d90d701eed248af`. The 15 static preview files were published in commit `45bc8b8b721f2c17e92c0206b2b4a41bed7163d9`. The existing README and its history were preserved. The published entry-point Git blob matched the local build and contains the isolation marker. [Preview repository commit](https://github.com/wgkimmel-coder/Keystone-Fieldcraft-Preview/commit/45bc8b8b721f2c17e92c0206b2b4a41bed7163d9)

GitHub rejected the request to enable free branch-based Pages from `main` at `/`. The API returned HTTP 403, `Resource not accessible by integration`. GitHub reports Pages disabled and the candidate URL returned HTTP 404. The public preview and its public browser checks remain pending. The earlier local sibling-path isolation checks apply to the same application files. No production changes or costs were incurred. [Candidate Pages path checked](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/)

## Mission 4B · Separate GitHub Pages repository

December 10, 2026 · `stabilization-v1.3`

**Publication blocked by GitHub permissions.** GitHub authenticated the CLI as `wgkimmel-coder` through the connected integration. GraphQL rejected `createRepository` as `Resource not accessible by integration`, and REST `POST /user/repos` returned HTTP 403 with the same message. GitHub's web creation page required sign-in in the available browser. The repository was not created and Pages enablement was not reached. The proposed public URL returned HTTP 404. [Proposed Pages path checked](https://wgkimmel-coder.github.io/Keystone-Fieldcraft-Preview/)

The static bundle was rebuilt from `f398b3cc24c35e4f41e8bcd447e9ec1be6ee904b`. Its application files match tested revision `b4e4194e15b280c9e6a010b78d90d701eed248af`. The bundle contains only the isolated preview, scripts, libraries, images, and licenses. It contains no service worker, production page, saved data, or credentials.

A local Pages-path simulation installed the deployed production worker under `/PA-HuntScout/` and loaded the bundle under the sibling path `/Keystone-Fieldcraft-Preview/`. Both mobile and desktop Chromium loaded the map and field guide over HTTP 200. Neither preview page was controlled by a service worker, and the production shell cache contained no preview entries. The two paths share a browser storage origin under default project Pages. Both profiles recorded zero waypoint reads and preserved the seeded synthetic value. These checks are local evidence. Public deployment and public smoke tests remain pending.

Only this report was changed in the original repository. No deployment or billing action was performed.


## Mission 4 · GitHub Pages field-test review

December 10, 2026 · `stabilization-v1.3`

**Publication was blocked by the production service worker scope.** No field-test files were published to `main`. The reviewed app revision was `b4e4194e15b280c9e6a010b78d90d701eed248af`, with the same app files at the Mission 3 report revision `5673a758e02c3d4024e03dd6442a96d4c318aa5d`. The reviewed production `main` revision was `96206d2a06ef06f22b481bb8e1236234120f7077`. [Application CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48604767996)

### Verified Pages and isolation findings

- The public production page and worker returned HTTP 200. The production page registers `./sw.js`. The served worker matched the `main` Git blob `4bf24ba8a3fd9d8c170d94857e50f5e746d60075`. Its default scope is `/PA-HuntScout/`, which includes the proposed field-test directory. [Production page](https://wgkimmel-coder.github.io/PA-HuntScout/) · [Deployed worker](https://wgkimmel-coder.github.io/PA-HuntScout/sw.js)
- The proposed URL returned HTTP 404. There is no verified public field-test URL. [Proposed path checked](https://wgkimmel-coder.github.io/PA-HuntScout/field-test/)
- Built the static bundle with `node scripts/build-preview.cjs` and served it from a local replica of the proposed URL structure. In fresh mobile and desktop Chromium profiles with the exact deployed worker installed, the field guide opened and its trout selection worked. The production worker controlled both pages, wrote `/PA-HuntScout/field-test/index.html` into its `huntscout-shell-123` cache, and served the cached field-test document with HTTP 200 when the network navigation was interrupted. The fixture used synthetic waypoint storage, which remained intact.
- The bundle does not register its own worker and skips saved-waypoint reads. An existing parent-scope registration takes control of navigation before the preview scripts run. Hosting under an independently scoped origin would address the blocker and requires separate publication authorization.

### Regression results

| Verification | Result |
| --- | --- |
| `node tests/scouting.test.cjs` | 9 unit tests passed |
| `KEYSTONE_LIVE_MAP=1 npx playwright test --workers=1` | 24 passed using local Chromium and the Cloud proxy, 12 each on mobile and desktop |
| `node --use-env-proxy tests/provider-health.cjs` | 31 of 31 official provider checks passed |
| `node --use-env-proxy tests/terrain-references.cjs` | 6 of 6 independent references evaluated |
| Local check using the deployed worker | Scope overlap and offline caching reproduced in both profiles |

Only this report was changed on the development branch. No changes were made to `main`, production files, the service worker, actual saved waypoint storage, cloud data, or billing.


## Mission 3 · Pennsylvania field guide and official data

December 10, 2026 · `stabilization-v1.3` · Starting revision `719954c85b41561988b986ad9f40eb83aac0934b`.

The code commits are `412ebdd0018e46b797c316a2d73ae763d1fa1aeb` for the field guide and official data, and `b4e4194e15b280c9e6a010b78d90d701eed248af` for provider recovery.

### Map sources and field guide

- Restored the USGS/MRLC 2021 NLCD land-cover overlay using the workspace WMS. Verified the published layer name in GetCapabilities and a rendered 256 × 256 PNG with 14 pixel colors at a Pennsylvania reference extent. The year is visible in the layer label. [USGS/MRLC capabilities](https://www.mrlc.gov/geoserver/mrlc_display/wms?service=WMS&request=GetCapabilities)
- Added the Pennsylvania DCNR State Forest openings layer. Its published habitat field groups meadows, food plots, and other herbaceous openings. Neither of the two PGC Food Plots endpoints checked returned features, and the DCNR layer has no separately identifiable food-plot category. [DCNR layer metadata](https://www.gis.dcnr.pa.gov/agsprod/rest/services/BOF/HuntStateForest/MapServer/4)
- Added PGC pheasant allocation points from the ArcGIS item linked through PGC's mapping center. The experience configuration had an invalid service URL, so the preview uses the verified service URL published by the item. A point is a mapped allocation reference. Confirm current plans and access through PGC. [PGC pheasant hunting](https://www.pa.gov/agencies/pgc/huntingandtrapping/get-started-hunting/pheasant-hunting) · [Published feature metadata](https://services1.arcgis.com/k8yxvICm95iIFicb/arcgis/rest/services/Pheasant_Hunting_Pennsylvania/FeatureServer/100)
- Added a compact field guide with choices for pheasant, squirrel, cottontail rabbit, ruffed grouse, deer, trout, bass, and walleye. The guide opens relevant map layers and links to official rules. Small-game entries distinguish general scouting clues from published allocation points and unverified animal presence. The PGC links open the applicable species section where the official page provides one. [PGC seasons and bag limits](https://www.pa.gov/agencies/pgc/huntingandtrapping/regulations/seasons-and-bag-limits) · [PFBC seasons, sizes, and creel limits](https://www.pa.gov/agencies/fishandboat/fishing/regulations/seasons-sizes-and-creel-limits)
- Retained stocked, Class A, natural reproduction, wilderness, and special-regulation waters and gave the categories distinct map styles. Explore-mode popups show published names and regulation labels when present, link to official PFBC rules, and let users select the same point for scouting. The guide links directly to the live adult trout stocking schedule. The browser preview has no cross-origin schedule API integration and stores no dates or legal limits. [Live PFBC stocking schedule](https://fbweb.pa.gov/TroutStocking) · [PFBC trout regulations](https://www.pa.gov/agencies/fishandboat/fishing/regulations/trout-fishing-regulations)

- Switched hydrography to the official cached USGS NHD overlay after the dynamic export repeatedly stalled on mobile. Verified the published service metadata and a transparent 256 × 256 tile. The contour source remains the official contour export. [USGS cached hydrography](https://basemap.nationalmap.gov/arcgis/rest/services/USGSHydroCached/MapServer)

### Independent terrain comparison

The comparison requested named points from USGS GNIS and evaluated the production detector on 3DEP rasters within 457.2 m of each point. Each of the three mapped ridge references had a ridge detection inside the 200 m regression tolerance. The three mapped gaps had no saddle detection within the scan radius. GNIS names and anchor points do not establish a surveyed terrain cross-section or a saddle label. This is a reference comparison, with field validation still open. [USGS GNIS Landforms](https://carto.nationalmap.gov/arcgis/rest/services/geonames/MapServer/5)

| GNIS reference | ID | Closest ridge | Closest saddle |
| --- | --- | --- | --- |
| Smith Gap, Centre County | 1187869 | 248 m | None |
| Wind Gap | 1191563 | 219 m | None |
| Delaware Water Gap | 1173129 | 287 m | None |
| Warrior Ridge | 588057 | 135 m | None |
| Amberson Ridge | 1168250 | 130 m | None |
| Aces Ridge | 1168037 | 50 m | None |

The nearest other detections were a drainage 51 m and a bench 320 m from Wind Gap, a drainage 381 m and a bench 226 m from Delaware Water Gap, and a drainage 240 m from Aces Ridge. These are detector outputs. The GNIS references do not verify those additional classifications. The automated comparison can retry a failed 3DEP export with one additional aligned raster cell on each side while holding the original comparison radius fixed.

### Verification

The final Ubuntu 24.04 application run passed all three jobs, with 9 unit tests, 24 browser tests, 31 provider contracts, and 6 independent terrain references. [Final application CI](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48604767996)

| Command | Local result |
| --- | --- |
| `node --test tests/scouting.test.cjs` | 9 passed |
| `KEYSTONE_LIVE_MAP=1 npx playwright test --workers=1` | 24 passed across mobile and desktop |
| `node tests/provider-health.cjs` | 31 of 31 passed |
| `node tests/terrain-references.cjs` | 6 of 6 independent references evaluated |

Local browser checks used system Chromium and the Cloud network proxy. Local provider and terrain scripts used Node's `--use-env-proxy` option. The live browser suite exercised the new official layers, verified real raster tiles, and retained the three public Game Lands terrain fixtures. Mocked cases covered all five trout classifications, the current stocking link, safe popup text, map point selection from a popup, and normal and isolated waypoint behavior. A smoke test against the running static bundle loaded the field guide without external scripts.

The first Ubuntu run passed the provider job. Its browser job timed out on mobile hydrography, and its reference job received HTTP 502 from 3DEP. The recovery commit uses the official cached hydrography overlay and a bounded, aligned 3DEP export recovery path. [First Ubuntu run](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48604187426)

### Isolated preview and open work

`node scripts/build-preview.cjs` generates a static root containing the app, field guide, geometry code, bundled browser libraries, assets, and dependency licenses. It needs network access for live public map data and official reference pages. The isolated bundle skips the saved-waypoint store. Automated cases seed browser storage and verify both normal read-only behavior and zero reads in the isolated build. Production files, cloud data, and billing were untouched.

Remaining work includes independent field-reviewed saddle, bench, and drainage fixtures, a separately classified official food-plot source if one becomes available, and an authorized, documented schedule integration if PFBC exposes one. Refresh the species section links when agency pages change. Keep the preview on the development branch pending deployment review.


## Map and terrain follow-up

The starting revision was `7fa10fd4f504a8902fe9bf965be7877de672f292`. The application and tests for this pass are in `f0dd1a63b714e1cff924a954c4cb5e2d6360d0f1` on `stabilization-v1.3`.

### Map repairs and data safety

- USGS contours now use the official ArcGIS export and its scale-dependent contour groups. The old overlay requested only group 0, which ends at approximately 1:600,000. Hydrography exports use verified NHD flowline, area, and waterbody layers 4, 6, 7, 9, 10, and 12. The old overlay requested layer 0, which contains points. The default topographic basemap uses the USGS National Map cached tiles.
- Game Lands roads and trails now use PASDA query layers 8 and 13, verified by geometry, field names, and live features. PGC wetland and impoundment layers 12 and 13 now render as queried polygons. The duplicate boundary fallback and food plot controls were retired after the PGC queries returned zero features. The verified PASDA Game Lands overlay still supplies boundaries.
- Vector layers retain their last successful result through network failures, incomplete responses, and a zoom below the display threshold. Fresh results replace that snapshot on recovery. Raster status resets for a new tile load so prior outages do not leave a recovered layer marked as failed.
- The audit verified that `index.html`, `sw.js`, and `manifest.webmanifest` have no changes from the starting revision. Tests seeded synthetic waypoints, verified their normal read-only rendering, and checked that the saved payload stayed byte-for-byte intact. The bundled preview made zero reads of the seeded waypoint entry. No cloud data, permissions, or billing changes were made.

### Terrain analysis and public-area checks

Equal-distance, interpolated terrain profiles reduce bearing-dependent sampling differences. Saddles require opposing high and low axes, ridges and drainages require consistent relief across inner and outer samples, and benches require a sustained low-grade shelf with steepening shoulders. Synthetic tests cover rotated features, flat ground, a plane, and a one-cell spike. The coordinate guard now allows western Pennsylvania locations.

Each public-area browser test loaded a live 101 × 101 USGS 3DEP grid and official PASDA boundaries. It checked every returned candidate against both the scan radius and the matching State Game Lands polygon.

| Public reference area | Candidates per mobile and desktop run |
| --- | --- |
| State Game Lands 229 | 3 ridges |
| State Game Lands 176 | 2 ridges |
| State Game Lands 203 | 3 ridges, 2 drainages |

These live runs verify raster ingestion, eligibility, and the observed classifications at the test areas. Saddle and bench classifications were exercised by synthetic fixtures. Independent terrain labels, field observations, and actual walking routes remain unverified.

### Verified test results

Ubuntu 24.04 CI passed the unit and browser suites on the first attempt. The provider job passed 28 of 29 checks after repeated HTTP 500 responses and a timeout from the PASDA fishing-access mirror. A rerun of that job passed all 29 checks without code or test changes. Local live checks also passed all 29. [Application CI run and attempts](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48590913641)

| Command | Result |
| --- | --- |
| `node --test tests/scouting.test.cjs` | 9 passed |
| `KEYSTONE_LIVE_MAP=1 npx playwright test --workers=1` | 20 passed, split evenly between mobile touch and desktop mouse |
| `node tests/provider-health.cjs` | 29 of 29 passed |

Local live runs used system Chromium and the Cloud network proxy. Browser checks covered rendered basemaps, contours, hydrography, roads, trails, wetlands, trout, access, WMU and Game Lands layers. Mocked cases verified transport failure, truncated vector data, retention and recovery, raster outage and recovery, and waypoint isolation.

### Reproduce the isolated preview

Install the same pinned dependencies as the CI workflow, then run `node scripts/build-preview.cjs`. The command prints the directory to serve as a static web root. It bundles the preview HTML, scouting geometry, Leaflet styles and images, Proj4, GeoTIFF, and their license files. The bundle boots without CDN scripts, skips the saved-waypoint store, and contains no production page or service worker. Live maps and elevation still require the public providers.

### Remaining work and blockers

- The MRLC land-cover service timed out during capability checks. Its preview control was removed pending verification of an official replacement. The empty PGC food plot feed has no verified replacement.
- Live CI and the preview depend on public provider availability. Vector results remain session-local, and raster and elevation sources still need network access.
- Expand independent terrain validation with mapped or field-reviewed saddles and benches, more reference areas, and real-device checks. Confirm access and routing separately before making claims about field conditions.
- Keep the isolated preview on the development branch pending release review. No merge to `main` or production deployment was performed.


## Previous stabilization pass

December 10, 2026 · `wgkimmel-coder/PA-HuntScout` · `stabilization-v1.3`

This development pass stabilized the map preview, improved terrain scans near search boundaries, and expanded automated verification on Ubuntu 24.04. The tested application revision is `ce8d59b2fa98088b46445e3a46ae919fcf0aa24e`. Production was untouched. Work used existing public providers, synthetic waypoint data, and isolated browser storage.

### Development commits

| Commit | Change |
| --- | --- |
| `3629c3b2c35dce25a74d055a845b4ba3209b9ea7` | Starting revision with the development handoff and `AGENTS.md` instructions |
| `fd9fd2dbd13b8870d4d3b0c644abdfc74bbf1f99` | Restored map overlays and expanded geometry, browser, and provider tests |
| `37bcd6873312c157de46a5c3bafe5a0b453a0498` | Added bounded retries for transient provider errors and a live query check for the fallback WMU layer |
| `ce8d59b2fa98088b46445e3a46ae919fcf0aa24e` | Added elevation sampling beyond the scan edge and verified that candidate eligibility stays within the original search area |

### Changes made

- **Map layers.** Verified official ArcGIS layer names, IDs, geometry types, and relevant fields. PGC public queries returned empty Game Lands and parking results at reference locations where PASDA returned features. The preview now uses verified PASDA layers for State Game Lands, parking, and gates, and retains PGC as the primary Wildlife Management Unit (WMU) provider with a verified PASDA fallback.
- **Rendering and interaction.** Restored WMU and State Game Lands boundaries with labels positioned inside their visible geometry, plus stocked trout waters and fishing access. The selected point or GPS fix can resolve its WMU. An unsuccessful or incomplete refresh preserves the last successful overlay, and stale requests cannot replace newer results. A touch-friendly Layers control prevents rapid menu taps from triggering Leaflet zoom.
- **Scouting geometry.** Added validation for drawn boundaries, including rejection of self-intersections. Added four cells of USGS elevation context around the scan so the detector can evaluate features close to the edge. The original circle or polygon still limits candidate eligibility. Access estimates handle coincident start and candidate positions and display straight-line distances.
- **Test infrastructure.** Kept the Ubuntu 24.04 pin after confirming that an older run failed because Playwright 1.51.1 could not install Chromium on Ubuntu 26.04. A Playwright-managed local server and pinned client libraries make browser checks independent of CDN availability. The suite includes synthetic geometry and terrain, mocked provider refresh failures, and live integrations. A byte-for-byte comparison verified that preview interactions preserved the synthetic saved waypoint payload. [Historical browser failure](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48566322589)

### Verification

Both jobs passed on Ubuntu 24.04 for the tested application revision. [Final application CI run](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48573788620)

| Command | Result | Coverage |
| --- | --- | --- |
| `node --test tests/scouting.test.cjs` | 7 passed | Boundary validation, point containment, label positioning, synthetic terrain, candidate spacing, access estimates, and edge sampling |
| `KEYSTONE_LIVE_MAP=1 npx playwright test --workers=1` | 5 passed | Mobile parking and scouting selection, drawing and changing the area, mode persistence, GPS, measurement, saved waypoint display and preservation, overlay rendering and refresh failure, and live USGS 3DEP processing |
| `node tests/provider-health.cjs` | 25 of 25 passed | Official provider metadata and representative live feature queries, including WMU, Game Lands, parking, gates, trout, and fishing access |

The live browser checks verified official overlay rendering at a public reference area and decoded a 101 × 101 elevation grid to produce terrain candidates and straight-line access estimates. The reported verification also covered the isolated development preview. A prior CI run passed the browser job but recorded a PGC connection failure in the provider job. Retries were added for transient failures, and subsequent runs passed. [Earlier provider failure](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48573273984)

### Unresolved issues and blockers

- Field validation remains open. The live checks cover a public reference area, and synthetic fixtures cover known shapes. Broader validation across Pennsylvania terrain and real devices is still needed.
- The access estimate uses sampled elevation along a straight line. Actual walking routes, trail conditions, legal access, and deer activity remain outside the verified results.
- Live integration depends on third-party services. PGC connectivity failed in an earlier CI run. Retries, WMU fallback, and retention of the last successful layer reduce the effect of transient failures. Provider coverage and availability can still vary.
- The tested work is on the stabilization branch. A reviewed update to the isolated preview on `main` and any production release remain separate decisions. Later roadmap work includes small game, trout stocking and current official regulations, offline maps, bushcraft, and wild edibles.

### Recommended next steps

1. Expand public reference fixtures across Pennsylvania, including western and central terrain, sparse overlay coverage, and boundary edges. Compare the terrain interpretation with independently reviewed maps and field observations.
2. Expand browser coverage to desktop and real mobile devices, and exercise prolonged outages, reconnects, and dense overlay queries.
3. Review the tested changes for the isolated preview and keep production release approval separate. Continue later roadmap work after terrain and access validation.
