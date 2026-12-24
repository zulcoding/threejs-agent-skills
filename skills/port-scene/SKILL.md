---
name: port-scene
version: "1.2.0"
description: Scene layout/environment/UI consuming domain data packs + object + motion; thin QA from first object, integration harness, Dot gate 95.
depends_on: [port-object, port-motion, port-domain]
freeze: port-skills-freeze4 core v1.2.0 (2026-12-25), position 4 of 4, supersedes earlier five-package draft
---

# Port Scene (thin QA)

Scene consumes domain data packs, object builders, and motion state; thin QA proves actual composed bundles with wrong-input negatives and honest frame-time fields.

Dependency graph (versioned, registry.json): port-object and port-domain
are roots (generic builders have no domain dependency; domain is data
packs). port-motion depends on port-object anchors + shared contracts,
not a scene parent. port-scene consumes port-object + port-motion +
port-domain packs. Position 4; depends on: port-object, port-motion, port-domain.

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
- [references/composition-layout.md](references/composition-layout.md)
- [references/camera-evidence-frames.md](references/camera-evidence-frames.md)
- [references/scene-look.md](references/scene-look.md)
- [references/thin-qa.md](references/thin-qa.md)
- [templates/spec.json](templates/spec.json)

