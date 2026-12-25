# Frozen API contract (object library)

Reference implementation: `packages/port-objects` in this repo
(objects.js sha256 `f0ba47c5…`, checks 32/32, gallery contact evidence).
Layer boundary (Gemini P2 v1.1): `lib/port-core.mjs` is pure-data
envelopes/pivots/anchors for Node-side contracts and tests — it builds no
Three.js meshes. The Three.js builders below live in the port-objects
library (`fixture/objects.js` in this skill package, same hash). Motion
consumes anchors/contracts; scene composes library objects. Do not
duplicate the library build inside this skill.

Contract:

- Browser: `const P = window.PortObjects;` Factory: `createPortObjects(THREE)`.
- Builders: `createContainer20`, `createContainer40`, `createCab`,
  `createTrailer`, `createTruck`, `createCar`, `createGate({lanes})`,
  `createSpreader({length})`, `createRTG({span})`,
  `createContainerInstances({count})`, `createInstanced(geo, mat, count)`,
  `measure(group)`.
- Options: `color`, `variant` (weathering seed), `reefer`, `detail:'low'`;
  `container:'40ft'|'20ft'|false`; `lanes`, `barrierOpen`; `span`,
  `trolleyZ`, `liftY`, `carrying`, `label`.
- Stateful parts: `gate.userData.setBarrier(open01)` (~77° arm raise);
  `rtg.userData.setPose(trolleyZ, liftY)` keeps trolley/spreader/carried
  box/cables attached. Carrying: container bottom world
  y = 20.6 + liftY − 2.92; land on trailer deck: liftY = 1.54 − 17.68 =
  −16.14.
- No physics, no GLB export/roundtrip claim. Procedural only: no copied
  assets, branding, textures, or production data. Fictional markings only.
