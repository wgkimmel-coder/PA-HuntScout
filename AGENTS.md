# Keystone Fieldcraft engineering instructions

Work on stabilization-v1.3, not main. Preserve existing installed app, localStorage and Supabase data. No billing changes, secrets, private scouting locations, or production deployments without explicit approval. Routine development decisions are delegated. No slogan.

## Priorities
1. Inspect GitHub Actions failures and fix test infrastructure. Run real mobile and desktop browser tests, not just syntax checks. Verify official ArcGIS layer metadata, field names, geometry and actual responses before changing endpoints. Preserve last successful overlay on transient failures.
2. Restore readable SGL and WMU boundaries and centered labels; current WMU from selected point or GPS, clearly distinguish unavailable and ambiguous results. Verify all fishing and PGC overlays. Contours off by default.
3. Verify map state retention, starting point selection, boundary drawing, scouting selection, progress indicator, GPS straight-line navigation and saved waypoint access. Keep interface simple.
4. Terrain-first scouting: meaningful saddles, benches, ridges, drainage, bedding/movement/feeding potential; no habitat-driven scoring. Respect user-drawn boundaries and parking distance. Distinguish estimated access and actual routes. Use synthetic tests and public terrain benchmarks near Tremont, PA; never publish private waypoints.
5. Preserve cloud backup and sync; test with isolated synthetic accounts only. No production database changes. Future roadmap: small game, trout stocking, official regulations, offline maps, bushcraft and wild edibles with safety and land-use caveats.

## Workflow
Read existing code and test logs first. Make bounded changes, add regression tests, run tests, iterate. Do not weaken tests merely to obtain green results. Report actual pass/fail counts, external blockers and unverified behavior. Keep commits reviewable. The main branch development-map.html is an isolated preview; do not update it or production during this assignment. No routine user testing or approvals. Stop at meaningful safety, cost or access blockers. Never claim continuous work beyond actual task execution.
