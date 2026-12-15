# Keystone Fieldcraft master backlog

## Owner decision to retire automated scouting

- **Automated Scout** — Retired from the isolated preview by owner direction. Archive the detector, experiments, and regression tests. The historical Scout and terrain investigation entries below are reference material, with no outstanding implementation work for automated scouting.
- **Data and tools** — Keep map selection, GPS, navigation, waypoints, properties, journal, maps, layers, offline downloads, and field guides at their existing scope. Preserve saved settings and downloaded data through the shell update.
- **Release verified** — Preview `1d5571a` from source `f0ed268`. Hosted run `49453474669` passed all jobs. Local checks passed 41 unit and synthetic cases and 82 browser cases, with two expected skips. Public portrait, landscape and desktop checks confirmed map selection and guidance with Scout retired.

## Scout detection and field checks

- **Bench and funnel samples** — Five supplemental windows added from USGS Topo. Two shelf interpretations are provisional and one developed slope is a control. Two funnel references describe terrain constrictions only.
- **Detection** — Alternate shelf-axis experiment tied the unchanged detector at zero of four raw and displayed matches, with zero unsupported displayed markers in the scored windows. No promotion. Saddles, benches, ridges and funnels remain open.
- **Whitetail evidence** — Field checks now separate repeated observations from habitat indicators and one-off sign. Behavior ranking remains unchanged and actual deer-use calibration remains open.
- **Release** — Isolated preview `54f613e` from `e61278b`. Local checks passed 40 unit and synthetic cases and 82 browser cases with two expected skips. Hosted run `49408688571` passed all jobs, and public mobile and desktop Scout rendered two live results each. Physical handset testing remains open.

## Scout ranking and evidence

| Area | State |
| --- | --- |
| Shortlist | Class-normalized terrain support improved known validation from 3/12 to 4/12 displayed and new reserves from 3/8 to 4/8. One reserve unsupported pick removed. |
| Terrain detection | Raw counts unchanged. Broad and asymmetric saddles, ridge misses, independent bench evidence and funnels remain open. |
| Whitetail evidence | Feature-specific interpretation and seasonal hypothesis separated. Independent deer-use validation remains open. |
| Scope | Existing functionality preserved. Records, sync and other non-Scout development stayed frozen. |
| Release | Scout preview `de752ab` from `5a5b4e2`. Hosted run `49406345765` and public mobile and desktop live Scout checks passed. |

## Scout-only stabilization

| Area | State |
| --- | --- |
| Scope | Records and sync work paused. The preceding completed backup repair was already published in `5d5017e`. |
| Bench continuity | Published the synthetic ramp correction in `5d5017e`. Frozen validation recall stayed 3/12 displayed and 7/12 raw. Independent bench positives remain open. |
| Modeled movement | Corrected the steep diagonal false link. Tuscarora metrics matched. The Ellicott primary route stayed within the frozen buffer and grew 6 m. The alternate moved slightly farther from the reference. |
| Whitetail intelligence | Existing bedding, feeding and pressure evidence informs field checks. Independent animal-use and pressure calibration remain open. |
| Release | Scout-only preview `eb45c04` from `4021b64`. Hosted run `49403226643` passed on unchanged retry. Public live Scout verified in mobile and desktop Chromium. |

## Stabilization resumed

| Item | Status |
| --- | --- |
| GPS follow | Retained the verified explicit recenter and resume fix from `eeceb90`. |
| Offline map preferences | Fixed the mismatch between the layer menu, saved defaults and return to online map. Permanent regression verifies selection, offline reload and restoration. |
| Drawn Scout boundary | Removed implicit starting-point mode after drawing. Permanent regression checks the optional start stays empty. Existing detector limitations remain documented. |
| Synthetic backup restore | A delayed file read can no longer overwrite a newer edit. Permanent regression verifies the exported records. |
| USGS contours | Replaced the repeatedly timed-out REST image endpoint with the provider’s documented WMS. Scale mapping, actual 256-pixel tiles and outage recovery are covered by the permanent regression. |
| Android coverage | Chromium mobile profiles and disposable upgrade storage exercised. Native handset behavior remains unverified. |
| Release | Preview `5573d59` from `f13f923`. Hosted run `49303550686` and all three published browser profiles passed. |

## Final development audit

| Item | Status |
| --- | --- |
| GPS follow default | Public defect reproduced. Candidate `eeceb90` persists explicit mobile recenter and desktop resume. Temporary map suspension and reload tested. |
| Settings and storage upgrade | All 26 overlay toggles and three basemaps checked individually. Saved settings, legacy sentinels and exact map and elevation hashes survived the staged worker upgrade. Disconnected Scout passed in three profiles. |
| Physical Android acceptance | Open. No Android device, Android runtime or device-test service was available. Chromium emulation does not exercise native Android lifecycle, Back, sensors or storage. |
| Release | Held. Public preview remains `855740b` and no production deployment was performed. |

## Habitat and terrain stabilization

| Area | State |
| --- | --- |
| State Forest openings | Verified as a shared classification and clarified in the layer popup, Layers note and guide. Live geometry retained. |
| Dedicated food plots | PGC statewide count returned zero. No dedicated control or inferred plot locations shipped. |
| Scout screening results | Result distinguishes an empty eligible shortlist after road exclusions from an absence of terrain candidates. Complete empty road coverage remains distinct from unavailable coverage. |
| Detector accuracy | Alternate saddle pairing provided no gain across 44 scored windows and was withheld. Scored bench positives and road-grading evidence remain outstanding. |
| Release | Preview `855740b` from source `5be2c7a`. Hosted run `49184224641` passed after unchanged ATV timeout retry. Public portrait, landscape and desktop checks passed. |

## Search and recreation continuation

| Area | State |
| --- | --- |
| Previous repairs | Rechecked GPS, guidance, synthetic records, offline guides and live recreation in both Chromium profiles. Physical handset validation remains open. |
| Find location | Repaired malformed result handling, ZIP labels, empty and stale cache behavior, and provider backoff. Live Photon access verified. Service availability remains external. |
| Motorized routes and camping | Five existing overlays rendered in both profiles. DCNR calls now retry once for transient failures. Official designation, permit and closure limitations remain in the popups. |
| PFBC stocking | Official calendar and stocked-water geometry retained. Supported in-app event feed remains unverified. |
| Release | Preview `0f7fb6e` from `2be1712`. Hosted run `49181225448` passed after unchanged MRLC retry. Public online and offline checks passed in three viewports. |


## Updated stabilization orders

| Area | State |
| --- | --- |
| Bigfoot and Wildlife Calls | Retired in preview source. Existing personal import records are preserved. Public assets returned HTTP 404 in the verified preview. |
| Bushcraft and Food | Five topics released. Existing plant and mushroom guides now live under Food and passed disconnected image and safety checks. |
| GPS, breadcrumbs and navigation | Repaired watch timestamp validation and preservation of manual map movement while a route waits for GPS. Physical GPS remains open. |
| Waypoint, property, journal and backup | Synthetic preview audit covers save, reload, conflict, rollback and restore. Fixed valid reordered JSON and overlapping restore reads. Production remains outside preview scope. |
| Release | Preview `6b225d1` from source `e679647`. Hosted run `49178604230` passed on unchanged browser retry. Public checks passed in three viewport sizes after one cold-install timeout. |

## Comprehensive stabilization defect register

| Area | Defect or verification gap | State |
| --- | --- | --- |
| GPS and map settings | Follow, breadcrumbs, WMU and imported-layer visibility were omitted from saved defaults. | Repaired. Eight targeted browser checks passed, including shell upgrade, offline restart and data-safe defaults. |
| Wildlife Calls | Retired by the updated orders. | Catalog, playback, downloads and recordings removed. |
| Retired preview asset | An incremental publication could leave the old script at its public URL. | Upgrade regression verifies removal of retired shell assets and the preview-specific audio cache. Public HTTP 404 checks passed in all three viewports. |
| Preview cold install | A temporary asset failure could prevent the offline worker from activating. | Repaired. Both Chromium profiles recovered from an injected 503 and used the guide after disconnected reload. |
| Physical device and browser coverage | Touch, actual GPS and Android Back can differ from Chromium automation. | Open. Physical handset and alternate browser engines require verification. |
| Adjacent boundary coverage | Single-package checks rejected eligible scans spanning saved areas. | Repaired with an exact per-source coverage union and disconnected tests. Official boundary and restriction data remain incomplete. |
| Adjacent road coverage | Single-package checks excluded otherwise covered adjacent road downloads. | Repaired and tested with buffer gaps, overlapping downloads and disconnected Scout. Source completeness warnings remain active. |
| Terrain accuracy | Remaining benchmark misses, artifact classes and second-review requirements. | Open. Preserve unseen reserves and keep experimental detector changes out of release. |
| Adjacent-coverage update compatibility | Verify the real previous preview can upgrade with existing data and settings. | Verified in portrait, landscape and desktop using official overlapping packages, publisher Bigfoot data and exact saved preference comparison. |
| Guide provenance | External photo-provenance hosts returned rate limits during the reachability audit. | Bundled guide images verified offline. External link availability remains provider-dependent. |
| External data | Stocking links to the official calendar and program updates. Embedded calendar and cross-origin date requests failed during verification. A supported event feed remains unverified. Live weather, search and map services remain dependent on their providers. | Open. Current links and tested modes are recorded in CODEX_REPORT.md. |
| Legacy and production data | Preview verification uses synthetic records. | Production integration remains held. No actual user records were accessed. |
| Release | Exact-source regression and public verification of adjacent coverage, Bigfoot and saved settings. | Passed and published at `0c314ee` from `b740f3c`. Hosted run `49149039279` passed all three jobs. Public disconnected checks passed in three viewports. Provider completeness and physical handset verification remain open. |


## V21 V20 audit

Complete. Public preview artifacts matched, all three viewport smoke checks passed, and no defect reproduced.

## V21 offline road packages

Implemented and verified bounded device-local downloads, per-source retry, rendered coverage, disconnected reload and deletion using the five existing official road sources. Offline Scout integration is tracked separately.

## V21 offline Scout road screening

Implemented and tested shared online/offline road exclusion, with saved 25, 50 and 100 m choices and explicit incomplete or uncovered data messages. Adjacent road snapshot coverage was repaired in stabilization. Completeness of mapped centerlines remains open. V21 released at `e73c75f` after hosted verification and public disconnected checks.

## V20 provider recovery

Verified the alternate USFS MVUM_02 service and retained MVUM_01 as fallback. Offline layers keep the last successful geometry and refresh on reconnect. Eight focused browser cases and all 44 provider contracts passed locally. V19 released at `573a1cf` after hosted gate `49121998050`. Public Chromium verified actual road and ATV geometry.

## V20 parking and gates

Implemented and tested optional device-local PGC parking and gate snapshots. Focused browser tests covered partial retry, rendering, disconnected reload and package deletion. Released to the isolated preview in `e47c29c` with public disconnected verification.

## V20 trails

Implemented and tested optional device-local PGC trails and DCNR hiking trails. Verified bounded clipping, rendering, disconnected reload, package deletion and preservation of existing downloads. Released in `e47c29c`. Hosted gate `49122482324` passed after the unchanged state-provider retry, and public checks passed in three viewports.

## V19 prior-work audit

V17 source `a65a254` was committed and its verified isolated preview `9c3590b` was published. No V18 checkpoint or assignment record was present in the available repository and release history. Fourteen unavailable recordings remain individually documented. New V19 work prioritizes personal use, official inputs and device-local storage.

## V19 release

Offline screening passed focused and staged live-data tests. The unchanged hosted gate `49112235374` failed twice due to live USFS road and ATV responses and, on rerun, DCNR and PGC connection timeouts. V20 recovered the V19 release at `573a1cf`. The later verified publication at `e47c29c` includes all three V20 assignments.

## V17 regulations

Implemented edition verification in the stabilization release check and dated in-app warnings for expired entries and editions. Official 2026–27 PGC and 2026 PFBC editions matched, and four focused browser checks passed. Review and transcribe each new official edition when the check detects it. Continue water-specific checks and stocking research separately.

Production integration remains outside the preview work. Research and synthetic outputs are tracked separately from released features.

## V15 sequence

| Assignment | Status |
| --- | --- |
| Bigfoot | Retired by owner directive. UI, import code and preview assets removed. Existing browser-local records are left dormant for data preservation. |
| Mark Location | Complete. Selected point first, then fresh accurate GPS. No map-center fallback. |
| Save All Settings | Complete. Saves and restores persistent map, location, Scout and download preferences in one action. |

## V15 release via V16 provider recovery

Complete. Isolated preview `5b10e76` passed hosted CI `49044870133` and a public three-viewport smoke check. The USFS provider may still experience outages. The bounded retry retains the last successful geometry during a failed refresh.

## V16 guide audit

Complete. Corrected Bushcraft water and knot guidance and Wild Edibles emergency links. Both browser projects verified the offline guides and all 30 plant images. Released in V16 preview `8cfcdb2`.

## V16 Tools

Complete and released in isolated preview `8cfcdb2`. Browser and in-app Back return to the prior tool screen. The full hosted gate passed at `49045893511` after an unchanged rerun of the live ATV geometry check. Public portrait, landscape and desktop smoke checks passed. Physical Android Back remains open.

## Unfinished and held work

- **Mushrooms and Wild Edibles:** V14 completed 30 mushroom profiles and 33 photos. Maintain taxonomy, current collection rules, emergency information and image rights for both guides. Camera-based identification remains held. Specimen edibility cannot be certified from photos.
- **Whitetail:** V19 completed 50 structured research records across nine domains. Further local studies can refine regional transfer and field validation. Keep terrain, habitat, feeding, bedding, movement, season, pressure, access and wind separate. Evaluate synthetic observation effort and uncertainty before any ranking integration.
- **Terrain:** The V17 corpus reached 100 frozen windows. Preserve the unseen reserve during detector development. Seek independent review. Address broad saddles, connected ridges and divides, benches versus grading, drainage heads, crossings, funnels, military crests and shortlist caps. Compare candidate and displayed accuracy, localization, duplicates, memory, transfer and runtime before promotion.
- **LiDAR and providers:** Validate classification, ground and surface registration, dates and coverage at Weiser and other sites. Compare public options before proposing paid data. Do not infer understory or current mast.
- **Offline:** V19 adds device-local State Game Lands and State Forest boundary downloads and offline Scout screening. Adjacent boundary and road coverage now combines compatible package extents. Additional recreation remains open. V21 adds offline road downloads and Scout exclusion. V20 implements optional PGC parking and gates and agency trails. Keep coverage dates, sizes, interruption recovery, deletion and offline navigation. Validate old downloads and shell upgrades.
- **Roads and public land:** Expand authoritative centerlines and bounded OSM extracts under its license. Verify 25/50/100 m screening, road artifacts, coverage warnings, legal parking, inholdings and restrictions separately from ownership and pressure.
- **Corridors, access and wind:** Continue connected ridge and bench evidence, alternative approaches, access trade-offs and conditional wind analysis. Keep legal travel distinct from straight-line guidance.
- **Other approved work:** Improve verified recreation and camping coverage, supported stocking calendars, dedicated habitat data, geocoding terms and yearly regulations. Continue synthetic account isolation, sync, conflicts, backup, migration and rollback. Future turkey and small-game engines remain held.
- **Release:** Validate actual rendering, provider failures, navigation, offline operation, cache upgrades and data isolation. Physical handset validation remains separate from browser simulation.
