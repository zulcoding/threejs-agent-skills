---
name: port-object
version: "1.2.0"
description: Generic procedural port builders with typed anchors + gallery; no domain dependency. Freeze4 root package.
depends_on: []
freeze: port-skills-freeze4 core v1.2.0 (2026-12-25), position 1 of 4, supersedes earlier five-package draft
---

# Port Object (core builder)

Generic builders are a root: they depend on no domain pack. Typed anchors/dimensions/pivots in the shared port-core library; gallery + runnable tests prove them.

Dependency graph (versioned, registry.json): exactly 4 core -
port-object root; port-motion depends on port-object; port-scene
depends on port-object and port-motion and carries domain data packs
as data (not a core); port-qa (thin QA) depends on port-object,
port-motion, port-scene. Position 1; depends on: none.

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
- [references/api-contract.md](references/api-contract.md)
- [references/dimensions-pivots.md](references/dimensions-pivots.md)
- [references/instancing.md](references/instancing.md)
- [templates/spec.json](templates/spec.json)
- [references/executable-fixture.md](references/executable-fixture.md)
