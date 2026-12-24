---
name: port-motion
version: "1.2.0"
description: Deterministic motion/effect on object anchors + shared contracts (not scene parent): pose(t), cycles, counting, animated look.
depends_on: [port-object]
freeze: port-skills-freeze4 core v1.2.0 (2026-12-25), position 3 of 4, supersedes earlier five-package draft
---

# Port Motion / Effect

Motion/effect consume object anchors and shared contracts directly — never a scene parent. One pose(t) state machine; runnable harness samples the full timeline.

Dependency graph (versioned, registry.json): port-object and port-domain
are roots (generic builders have no domain dependency; domain is data
packs). port-motion depends on port-object anchors + shared contracts,
not a scene parent. port-scene consumes port-object + port-motion +
port-domain packs. Position 3; depends on: port-object.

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
- [references/animation-state.md](references/animation-state.md)
- [references/cycle-pose.md](references/cycle-pose.md)
- [references/motion-effects.md](references/motion-effects.md)
- [templates/spec.json](templates/spec.json)

