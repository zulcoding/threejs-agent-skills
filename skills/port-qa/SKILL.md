---
name: port-qa
version: "1.2.0"
description: Thin QA core - executable checks, camera evidence frames, honest metrics, Dot gate 95 HOLD until pass.
depends_on: [port-object, port-motion, port-scene]
freeze: "1.2.0"
---

# Port QA (thin QA core)

Fourth core, separated from scene by Rizky decision 2026-12-25
(restructure exactly 4-core object/motion/scene/thin-QA). Thin QA proves
actual composed bundles: wrong-input negatives, exact-hash evidence,
contact sheets, honest frame-time fields (gpu null when unmeasured),
gate 95 HOLD until Dot+Sol+Gemini pass exact head. Patimban latest 76
HOLD is a separate track; scores never merged.

Dependency graph (versioned, registry.json): port-object root;
port-motion depends on port-object; port-scene depends on port-object
and port-motion and carries domain data packs as data (not a core);
port-qa depends on port-object, port-motion, port-scene. Position 4.

## References
- [references/thin-qa.md](references/thin-qa.md)
- [references/camera-evidence-frames.md](references/camera-evidence-frames.md)
