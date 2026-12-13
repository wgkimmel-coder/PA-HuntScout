# Pennsylvania whitetail knowledge base

The versioned [machine-readable findings](research/whitetail-knowledge.json) cover nine research domains. Each records source, population when reported, method, finding, quantitative evidence, limitations, Pennsylvania transfer, and the validation required for any implementation. A null means the review did not establish a value. Study findings retain their own response variable and units.

## Research domains

| Domain | What the evidence supports today | What needs independent evidence |
| --- | --- | --- |
| Adult buck movement | The Pennsylvania Deer-Forest Study provides a relevant GPS and forest-plot sampling frame. Southwest Wisconsin adult male data show age-dependent movement and variability. | Pennsylvania adult and mature buck home-range size, revisitation, core use, daylight activity and security behavior by season and physiographic region. |
| Bedding | Cover, visibility, escape direction and freshly observed sign are meaningful variables to record. | Independent repeated rests classified separately from feeding and movement. Ridges, benches, points, crests and drainage heads alone cannot establish beds. |
| Feeding | Map composition, cuts and openings as context. Record oak species and white/red oak group separately from this year’s mast, recent browse or crop condition. | Longitudinal mast plots, weather and mast-year metadata, documented food-to-cover use and seasonal ground truth in different forest regimes. |
| Pressure | In Georgia’s Appalachian study, hunter selection depended on the scale of analysis. Road proximity and stand choice gave different answers. | Stratified Pennsylvania effort observations covering roads, parking, trails and less obvious entrances, repeat disturbance, and legal and physical access. |
| Breeding | Maryland data documented breeding-period excursions in some adults. The Wisconsin age results support individual variability. | Distinguish local movement, search excursions and natal dispersal. Confirm local breeding timing and regular doe use without relying on a fixed calendar. |
| Weather | Oklahoma GPS data found no moon-phase effect and inconsistent short-term weather effects. Slope exposure and thermal conditions support on-site verification. | Pennsylvania conditions including snow, terrain-specific winds, changing fronts, and separating photoperiod and actual illumination from lunar phase. |
| Habitat structure | The Pennsylvania fenced experiment showed browse, density, management and time affect vegetation outcomes. Canopy and disturbance products can help describe landscape structure. | Paired measurements of stems, understory, stand age, disturbance and repeated use before promoting cover intelligence. |
| Terrain and movement | Existing geometry detects candidate terrain and mapped flowlines with measurable errors. Pennsylvania natal dispersal studies inform juvenile movement. | Evaluation of adult travel across features and alternatives using tracks or field surveys that were not used to construct the terrain candidates. |
| Access and wind | Route effort, closures, scent exposure, and escape constraints are distinct. Local process and winds can disagree with a station. | Actual permitted entry, observed access and weather at comparable times and heights. Never infer safe crossings, undetected access or lawful travel from a topographic line. |

## Evidence classes

- **Established** records describe the finding within its study design. Transfer is reviewed separately.
- **Regional** records are geographically relevant or comparative analogs with explicit limits.
- **Preliminary** covers descriptive interviews or incomplete findings.
- **Hunter observation** covers field practice and hypotheses to check.
- **Heuristic** covers experimental rules and validation artifacts.
- **Unsupported** records explicitly preserve an assumption to reject or test. They never supply weights.

## Evidence engine and feedback

The [lab adapter](research/whitetail-evidence.cjs) supplies independent channels for terrain measurement, classification, habitat, bedding, feeding, corridors, season, pressure, access, wind and per-channel completeness. Available, partial, stale and unavailable coverage remain distinct. Present measurements require a source and date. Behavioral channels remain hypotheses even when inputs are available. Rules reference these findings and produce no ranking coefficient, merged deer probability or confirmation of deer use. There is no runtime import or new FUNGUS control.

A synthetic visit separates effort, detection type and confidence. An empty record without effort remains unknown. Even when effort is known, a visit without detections does not prove absence. The prototype rejects nonsynthetic and duplicate-visit records. There is no account, saved-record reader, personalization, tracking, or weight update.

For evaluation, freeze evidence and the terrain shortlist independently. Keep repeated sites, individuals and observer-days together when forming held-out groups. Check detectability and effort, forecast validity, road/access completeness and source age. Compare against the existing terrain-only shortlist before any experiment changes order. Calibrate any future estimates against independent local observations, and allow unknowns to remain unknown.

## V13 structured expansion

The catalog now has 22 records. Nine primary sources already reviewed in the narrative were converted into individually sourced structured records, with their publication metadata checked against DOI records for this pass. This improves research coverage in the machine-readable catalog without representing the records as nine new literature discoveries. West Virginia datasets may include overlapping animals. Their sample sizes should not be pooled. Pennsylvania collar-harvest effects are about hunter behavior and detection, Mississippi habitat selection is conditional on time of day and measured exposure, and geomorphons classify terrain rather than wildlife use. No rule or coefficient changed. [Structured evidence](research/whitetail-knowledge.json)

## V14 new source records

The catalog has 26 entries, including four new sources reviewed for this milestone rather than reorganized from earlier notes. They cover observed mast responses, disturbance legacies in a Pennsylvania windthrow, USDA field vegetation data from Kinzua and harvest-based weather associations. None supplies a new live scoring coefficient. Female telemetry, understory inventories and juvenile harvest weights keep distinct population and outcome labels. [Structured findings](research/whitetail-knowledge.json)

## V19 completion

Recovered four dated V14 records and added 24 independently sourced research records, reaching 50 catalog entries. The additions draw on 22 indexed primary studies with abstracts verified through NCBI PubMed and two journal abstracts verified through Crossref. Each new record links to both the publication and the abstract record. The total includes the existing prototype evaluation, methods and assumption records alongside empirical findings. It describes the catalog size rather than a count of Pennsylvania field experiments. Extra regional studies support validation designs, and published sample estimates stay confined to their original contexts. No live ranking rule or coefficient uses these new records. [Structured catalog](research/whitetail-knowledge.json)
