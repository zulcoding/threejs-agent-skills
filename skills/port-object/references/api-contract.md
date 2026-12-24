# Frozen API contract (object library)

Reference implementation being built in parallel as the port-objects JS
gallery/API (cab/trailer/truck/20ft/40ft/car/gate/spreader/RTG). At freeze
start its source and README were on disk and gallery stills were still
rendering (all/cab/trailer/truck present; no checks file yet) — so this
skill freezes the **contract from what exists** and records the library as
a dependency to re-verify, not as finished evidence. Source hash at
freeze: objects.js `61824dff…`, README `524d0653…` (full hashes in the
freeze manifest). Do not duplicate the library build inside this skill.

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
