# Keystone Fieldcraft
Pennsylvania-focused mobile-first and desktop outdoor scouting app. Formerly PA HuntScout. No slogan.

## Development rules
Work on stabilization-v1.3 or a separate branch based on it. Do not merge to main, change production index or service worker, alter Supabase, user data, permissions or billing without explicit approval. Never publish private waypoints. No paid services. Make routine engineering decisions independently. Do not require user testing for routine changes.

## First milestone
Inspect GitHub Actions logs and repair test infrastructure before claiming tests pass. Run Playwright on Ubuntu 24.04. Verify provider metadata and actual layer names/fields against official ArcGIS services; do not guess layer IDs. Preserve last successful map data on transient failures. Restore WMU and SGL boundaries and centered readable labels, current WMU for GPS or selected point, trout and access overlays. Verify actual rendering, not just syntax. Test mobile selection, parking, polygon drawing, changing scouting point, tab persistence, GPS and measurement. Use synthetic locations and isolated browser storage. Avoid real user data.

## Roadmap
Terrain-first deer scouting, not habitat scoring. Return a small set of useful candidates within chosen polygon, with terrain feature, potential deer behavior, reason, distance and access difficulty. Clearly distinguish straight-line estimates and actual routes; no false certainty. Validate against public terrain and synthetic fixtures. Keep UI simple, four bottom tabs, map expand, green parking/orange selection/blue saved points. Later add small game, trout stocking and current official regulations, offline maps, bushcraft and wild edibles. No unsafe foraging identification claims.

## Testing and release
Existing tests are tests/map.spec.cjs and tests/provider-health.cjs; workflow .github/workflows/stabilization-tests.yml. Fix brittle tests rather than suppress failures. Add terrain and polygon unit tests and mocked provider tests, then live integration tests. Report exact commands, pass/fail, blockers, commits. Do not claim deployment or field verification without evidence. Existing isolated preview on main development-map.html must not be confused with production. Prepare a reviewed preview update only after relevant tests pass. No automatic production release.
