# threejs-agent-skills

Procedural Three.js skills for AI agents: build port/terminal 3D objects,
compose scenes, animate motion/effects, and prove it with checks.

## Layout (one repo, four core skills)

| Skill | Path | Depends on |
|---|---|---|
| port-object | `skills/port-object` | — (builders, envelopes, pivots, anchors) |
| port-motion | `skills/port-motion` | port-object |
| port-scene | `skills/port-scene` | port-object, port-motion (domain facts/provenance = data packs inside scene, not a core) |
| port-qa | `skills/port-qa` | port-object, port-motion, port-scene (thin QA core) |

`packages/port-objects` is the executable object library the object skill
wraps: `createPortObjects(THREE)` builders (cab/trailer/truck/container
20/40/car/gate/spreader/RTG), instancing, `measure()` Box3 checks,
userData dimensions/pivot/anchors. Gallery: `packages/port-objects/gallery.html`.

## Verify

```bash
for d in skills/port-*; do (cd $d && node scripts/test.mjs && python3 scripts/validate_package.py .); done
```

## Status (honest)

Freeze4 v1.2.0 bundle sha256 `904b617f…`; objects.js `f0ba47c5…`,
checks 32/32, instanced 19 calls vs naive 2405. Review status: Gemini v1.1 87/100 HOLD, v1.2 code 88/100 HOLD, PR #1
82/100 HOLD, head 86e85603 Gemini HOLD not-scored (diff resubmitted),
restructure exactly 4-core object/motion/scene/thin-QA per Rizky 2026-12-25,
Dot gate-95 pending, visual NOT REVIEWED yet. Validator
check counts are derived live from validator output (not hardcoded).
Not yet a passed/installable release.
Quay-west orientation is observed (satellite, metres schematic);
terminal/CMS gate hypothesis labeled unproven in scene domain data. Fictional/generic scenes only; no private site data.

## Workflow

Branch → PR → full-context review (Dot + Sol, final Gemini) gate 95 →
auto-merge on pass with green exact-head CI. Visual changes need
contact-sheet evidence + metrics in the PR.
