---
name: port-domain
version: "1.2.0"
description: Domain data packs: tracks, station maps, journeys, confidence/hypothesis register; consumed by scene. Freeze4 root package.
depends_on: []
freeze: port-skills-freeze4 core v1.2.0 (2026-12-25), position 2 of 4, supersedes earlier five-package draft
---

# Port Domain (data packs)

Domain is a data-pack root consumed by scene composition. It does not parent builders or motion. Hypotheses stay labelled; Patimban latest verified redo is 76 HOLD.

Dependency graph (versioned, registry.json): port-object and port-domain
are roots (generic builders have no domain dependency; domain is data
packs). port-motion depends on port-object anchors + shared contracts,
not a scene parent. port-scene consumes port-object + port-motion +
port-domain packs. Position 2; depends on: none.

Executable proof: shared library `lib/port-core.mjs` (one versioned
library, identical hash in every package), runnable harness
`node scripts/test.mjs`, strict validator
`python3 scripts/validate_package.py .` (typed declarative predicates,
no eval; minimum invariants; depends_on resolved against registry;
citation URLs allowed only as metadata, runtime fetch/URLs banned).

## Boundaries
- No install/publish/deploy/merge/spend without Rizky's gate. Dot gate 95;
  below = HOLD, no pass claim. Freeze5 was Dot archival 82/100 HOLD.
- Scores per track, never merged: generic R3.1 Dot 90 provisional +
  authenticity hold; Patimban latest verified redo Dot 76/100 HOLD
  (not 80); Kalibaru Gemini 64 / Dot 74 HOLD.
- Quay-west + terminal/CMS gate: unverified hypotheses, labelled.
- No as-built/GLB/GPU claims; GPU frame time reported null until measured
  on named hardware. Queued != delivered != reviewed != passed.

## References
- [references/tracks-and-scores.md](references/tracks-and-scores.md)
- [references/patimban-domain.md](references/patimban-domain.md)
- [references/kalibaru-npct-domain.md](references/kalibaru-npct-domain.md)
- [references/hypothesis-register.md](references/hypothesis-register.md)
- [references/scene-data.md](references/scene-data.md)
- [templates/spec.json](templates/spec.json)

