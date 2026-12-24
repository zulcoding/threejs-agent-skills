# Animation state, journeys, counting, spawn

- One deterministic state machine drives geometry, HUD, counters, and
  screen/lamp states: pose(t) pure function of (seed, t); scrub-safe.
- Journey execution follows domain station lists exactly; counters
  increment once per completed station transition, asserted in thin QA.
- Hero cargo cycle is piecewise (lower/lock/dwell/hoist/traverse-at-safe-
  height/align/lower/creep/land/release/clear/depart), never sine.
  Reference: lock t=3, land bottom==deck 1.54 at t=17.5, release t=18,
  truck departs only after t=20.5 in the 24 s generic cycle.
- Parent-switch container only at lock/release, world position preserved.
- Spawn/background traffic: reserved lanes/slots, overlap sampled across
  the full spawn window must be zero; background never enters hero slot.
- Screen/lamp/barrier states change on station beats from the same state
  machine (OCR capturing -> ready, barrier arm ~77 deg, warning light
  while moving) — effect motion and object state stay in sync by
  construction, not by parallel timers.
