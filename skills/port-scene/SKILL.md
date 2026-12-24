---
name: port-scene
version: "1.2.0"
description: Scene layout/environment/UI consuming domain data packs (data, not a core) + object + motion; QA lives in port-qa core.
depends_on: [port-object, port-motion]
freeze: port-skills-freeze4 core v1.2.0 (2026-12-25), position 3 of 4, supersedes earlier five-package draft
---

# Port Scene

Scene consumes domain data packs (facts/provenance as data inside this core), object builders, and motion state. Thin QA is the separate port-qa core.

Dependency graph (versioned, registry.json): exactly 4 core -
port-object root; port-motion depends on port-object; port-scene
depends on port-object and port-motion and carries domain data packs
as data (not a core); port-qa (thin QA) depends on port-object,
port-motion, port-scene. Position 3; depends on: port-object, port-motion.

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
- Quay-west orientation: observed (satellite, metres schematic).
  Terminal/CMS gate: unverified hypothesis, labelled.
- No as-built/GLB/GPU claims; GPU frame time reported null until measured
  on named hardware. Queued != delivered != reviewed != passed.

## References
- [references/composition-layout.md](references/composition-layout.md)
- [references/scene-look.md](references/scene-look.md)
- [templates/spec.json](templates/spec.json)

- [references/domain-hypothesis-register.md](references/domain-hypothesis-register.md)
- [references/domain-kalibaru-npct-domain.md](references/domain-kalibaru-npct-domain.md)
- [references/domain-patimban-domain.md](references/domain-patimban-domain.md)
- [references/domain-scene-data.md](references/domain-scene-data.md)
- [references/domain-tracks-and-scores.md](references/domain-tracks-and-scores.md)
