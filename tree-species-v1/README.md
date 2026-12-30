# Tree Species Distribution data

USDA Forest Service, Forest Inventory and Analysis BIGMAP,
Tree Species Aboveground Biomass Layers, circa 2018 (2014–2018 inputs).
https://data.fs.usda.gov/geodata/rastergateway/bigmap/index.php

Keystone Fieldcraft clipped the publicly downloadable BIGMAP rasters to Pennsylvania.
The maps use the official 2× overviews of the 30 m source; Web Mercator tiles
use nearest-neighbor resampling and five positive biomass classes in dry tons per acre.
Nonforest, no-data and zero estimates remain transparent. Published tiles are derived
products. Modeled biomass cannot confirm an individual tree, current abundance or mast.

The supported Hickory aggregate includes FIA codes 400, 402, 403, 405, 407, 408, 409
and 412. Aspen is the combined source estimate for codes 743 and 746. The coverage.json
files identify the source species codes and classified tile pixel counts.

Groups sum the available component estimates cell by cell. Cells without any
positive component are clear. The combined biomass values are still modeled.
American chestnut pixels are excluded because the release-area evidence did
not support treating the small positive model estimates as a dependable reference.
