# PortObjects — procedural Three.js object library v1

Fictional/generic port equipment as reusable JS builders. Procedural only:
no copied assets, branding, textures, site topology or production data.
**Library first, NOT a skill yet** — skill only after Dot gate-95 review passes.

## Use

Browser (Three.js global, e.g. embedded 0.186.1 in `gallery.html`):

```js
const P = window.PortObjects;
const box = P.createContainer40({ color: '#2e6e6a' });
box.position.set(0, 1.54, 0);          // on a trailer deck
scene.add(box);
console.log(box.userData.dimensions);  // {length:12.2, width:2.44, height:2.59}
console.log(box.userData.anchors.topCastings);
```

Factory form (any THREE instance): `const P = createPortObjects(THREE);`

Every builder returns a `THREE.Group` with
`userData {kind, dimensions:{length,width,height}, pivot, anchors, ...}`.
`dimensions` is the full outer envelope, verified against `Box3` in checks
(tolerance 0.06 m). Units are metres. Convention: **+X length/forward,
+Y up, +Z width** (gate lane runs along Z, approach +Z).

## API / dimensions / pivots

| Builder | Envelope L×W×H (m) | Pivot / origin | Key anchors |
|---|---|---|---|
| `createContainer20(opts)` | **6.06 × 2.44 × 2.59** (ISO) | bottom-centre, y=0 bottom casting plane, door +X | top/bottomCastings, doorCentre |
| `createContainer40(opts)` | **12.2 × 2.44 × 2.59** (ISO) | same | same |
| `createCab(opts)` | 5.40 × 3.08 (mirrors) × 3.65 | ground-centre, +X forward | fifthWheel [-1.35,1.39,0], axles |
| `createTrailer(opts)` | 12.99 × 2.94 × 1.54 (4.13 loaded) | ground-centre, +X kingpin, slot centre x=0 | kingpin [5.9,1.39,0], slotCentre [0,**1.54**,0] |
| `createTruck(opts)` | **16.40** × 3.08 × 4.13 (3.65 empty) | ground-centre of footprint | slotCentre [-1.75,1.54,0], deckY 1.54 |
| `createCar(opts)` | 4.58 × 2.04 × 1.55 | ground-centre, +X forward | axles |
| `createGate({lanes})` | 23.02 (z) × (lanes·6.5+2.7) × 9.95 | lane-centre at weighbridge centre, approach +Z | laneCentres, deck 18.0, ocrPortalZ 13.5, barrierZ -7.8 |
| `createSpreader({length})` | (len+0.74) × 3.02 × 1.43 | spreader centre | twistlockPlaneY **-0.57**, contactPlaneY -0.35, hangOffsetY -2.92 |
| `createRTG({span:30})` | (span+2.6) (z) × 9.9 (12.94 carrying, spreader) × **24.38** | ground-centre between legs, travel X, trolley Z | span, trolleyCentreY 20.6, legCentres |

Options: `color`, `variant` (weathering seed), `reefer`, `detail:'low'`
(containers); `container:'40ft'|'20ft'|false` (trailer/truck);
`lanes`, `barrierOpen` (gate); `span`, `trolleyZ`, `liftY`, `carrying`,
`label` (RTG).

Stateful parts:
- `gate.userData.setBarrier(open01)` — raises crossbar arm(s) ~77°.
- `rtg.userData.setPose(trolleyZ, liftY)` — trolley/spreader/carried box +
  hoist cables stay attached. Carrying: container bottom world
  y = 20.6 + liftY − 2.92. Land on trailer deck: liftY = 1.54 − 17.68 = −16.14.
- Gate is **current-state: NO canopy** (Rizky correction a3d48bcf), open sign
  gantry only. `userData.canopy === false`; a future permanent canopy is a
  separate labeled concept, not modeled as current/as-built.

Container stacking: `y += 2.59` per tier. Trailer loading: container group at
trailer-local `(0, 1.54, 0)`, rotated π so doors face rear (done for you when
`opts.container` is set).

## Instancing

```js
const inst = P.createContainerInstances({ count: 48 });   // 40ft default
inst.userData.setMatrix(i, { position: [x, y, z], rotationY: 0 });
inst.userData.setColor(i, '#7a4a3a');
scene.add(inst);
```

The container is decomposed into 7 part templates (body/roof/doors/posts/
castings/rails/rods), each one `InstancedMesh` with `count × parts` matrices —
draw calls stay ~7 regardless of N (naive group ≈ 35 meshes/box). Per-instance
pivot = container bottom-centre. Body tint via `instanceColor`.
Generic helper: `P.createInstanced(geometry, material, count)` →
`{mesh, count, setMatrix}`. `P.measure(group)` → Box3 size/min/max + mesh counts.

Gallery demo: 48-box stack (4 bays × 3 rows × 4 tiers),
`?object=instancing&mode=instanced|naive` — see render-details for measured
calls/triangles both ways.

## Gallery / evidence

`gallery.html` is self-contained (Three.js 0.186.1 MIT embedded, see
THREE-LICENSE.txt). Params: `?object=all|cab|trailer|truck|container20|
container40|car|gate|rtg|instancing&t=<s>&still=1&mode=instanced|naive`.
`t` drives a deterministic turntable pose (plus RTG lift / gate barrier on
their pages). Rebuild: `python3 build.py`. Evidence: `node render.mjs`
(1920×1080 WebGL stills, SwiftShader CPU — elapsed is not GPU-comparable),
`python3 make_contact.py` (contact sheet + non-blank frame stats).
In-page `window.__checks()` asserts envelopes/pivots/ISO dims/deck/gate/
instancing/layout overlap; results in `output/checks.json`.

## Limits (honest)

- Stylized-realistic procedural geometry, not photoreal; canvas weathering only.
- Cab/trailer/car envelopes include mirrors/mudguards (stated); body widths narrower.
- Instanced containers share one weathering variant + tint; no per-instance
  reefer/door detail, rods are square-section.
- No physics, no GLB export/roundtrip claim, no skill packaging yet (gate 95 first).
- SwiftShader software rendering for evidence; no discrete-GPU performance claim.

## Files

- `src/objects.js` — the library (single file, no dependencies beyond THREE)
- `src/gallery.js`, `gallery.html` — gallery (built), `build.py`, `render.mjs`, `make_contact.py`
- `output/` — stills, contact sheet/preview, checks, render details, frame stats
- `manifest.json` — sha256 of deliverables; bundle `port-objects-js.zip`
