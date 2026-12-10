# Keystone Fieldcraft development report

December 10, 2026 · `wgkimmel-coder/PA-HuntScout` · `stabilization-v1.3`

This development pass stabilized the map preview, improved terrain scans near search boundaries, and expanded automated verification on Ubuntu 24.04. The tested application revision is `ce8d59b2fa98088b46445e3a46ae919fcf0aa24e`. Production was untouched. Work used existing public providers, synthetic waypoint data, and isolated browser storage.

## Development commits

| Commit | Change |
| --- | --- |
| `3629c3b2c35dce25a74d055a845b4ba3209b9ea7` | Starting revision with the development handoff and `AGENTS.md` instructions |
| `fd9fd2dbd13b8870d4d3b0c644abdfc74bbf1f99` | Restored map overlays and expanded geometry, browser, and provider tests |
| `37bcd6873312c157de46a5c3bafe5a0b453a0498` | Added bounded retries for transient provider errors and a live query check for the fallback WMU layer |
| `ce8d59b2fa98088b46445e3a46ae919fcf0aa24e` | Added elevation sampling beyond the scan edge and verified that candidate eligibility stays within the original search area |

## Changes made

- **Map layers.** Verified official ArcGIS layer names, IDs, geometry types, and relevant fields. PGC public queries returned empty Game Lands and parking results at reference locations where PASDA returned features. The preview now uses verified PASDA layers for State Game Lands, parking, and gates, and retains PGC as the primary Wildlife Management Unit (WMU) provider with a verified PASDA fallback.
- **Rendering and interaction.** Restored WMU and State Game Lands boundaries with labels positioned inside their visible geometry, plus stocked trout waters and fishing access. The selected point or GPS fix can resolve its WMU. An unsuccessful or incomplete refresh preserves the last successful overlay, and stale requests cannot replace newer results. A touch-friendly Layers control prevents rapid menu taps from triggering Leaflet zoom.
- **Scouting geometry.** Added validation for drawn boundaries, including rejection of self-intersections. Added four cells of USGS elevation context around the scan so the detector can evaluate features close to the edge. The original circle or polygon still limits candidate eligibility. Access estimates handle coincident start and candidate positions and display straight-line distances.
- **Test infrastructure.** Kept the Ubuntu 24.04 pin after confirming that an older run failed because Playwright 1.51.1 could not install Chromium on Ubuntu 26.04. A Playwright-managed local server and pinned client libraries make browser checks independent of CDN availability. The suite includes synthetic geometry and terrain, mocked provider refresh failures, and live integrations. A byte-for-byte comparison verified that preview interactions preserved the synthetic saved waypoint payload. [Historical browser failure](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48566322589)

## Verification

Both jobs passed on Ubuntu 24.04 for the tested application revision. [Final application CI run](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48573788620)

| Command | Result | Coverage |
| --- | --- | --- |
| `node --test tests/scouting.test.cjs` | 7 passed | Boundary validation, point containment, label positioning, synthetic terrain, candidate spacing, access estimates, and edge sampling |
| `KEYSTONE_LIVE_MAP=1 npx playwright test --workers=1` | 5 passed | Mobile parking and scouting selection, drawing and changing the area, mode persistence, GPS, measurement, saved waypoint display and preservation, overlay rendering and refresh failure, and live USGS 3DEP processing |
| `node tests/provider-health.cjs` | 25 of 25 passed | Official provider metadata and representative live feature queries, including WMU, Game Lands, parking, gates, trout, and fishing access |

The live browser checks verified official overlay rendering at a public reference area and decoded a 101 × 101 elevation grid to produce terrain candidates and straight-line access estimates. The reported verification also covered the isolated development preview. A prior CI run passed the browser job but recorded a PGC connection failure in the provider job. Retries were added for transient failures, and subsequent runs passed. [Earlier provider failure](https://github.com/wgkimmel-coder/PA-HuntScout/actions/runs/48573273984)

## Unresolved issues and blockers

- Field validation remains open. The live checks cover a public reference area, and synthetic fixtures cover known shapes. Broader validation across Pennsylvania terrain and real devices is still needed.
- The access estimate uses sampled elevation along a straight line. Actual walking routes, trail conditions, legal access, and deer activity remain outside the verified results.
- Live integration depends on third-party services. PGC connectivity failed in an earlier CI run. Retries, WMU fallback, and retention of the last successful layer reduce the effect of transient failures. Provider coverage and availability can still vary.
- The tested work is on the stabilization branch. A reviewed update to the isolated preview on `main` and any production release remain separate decisions. Later roadmap work includes small game, trout stocking and current official regulations, offline maps, bushcraft, and wild edibles.

## Recommended next steps

1. Expand public reference fixtures across Pennsylvania, including western and central terrain, sparse overlay coverage, and boundary edges. Compare the terrain interpretation with independently reviewed maps and field observations.
2. Expand browser coverage to desktop and real mobile devices, and exercise prolonged outages, reconnects, and dense overlay queries.
3. Review the tested changes for the isolated preview and keep production release approval separate. Continue later roadmap work after terrain and access validation.
