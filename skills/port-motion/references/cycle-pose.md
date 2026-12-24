# Cargo cycle and pose(t)

Proven reference cycle (generic R3/R3.1): one piecewise deterministic 24 s
RTG cargo cycle. Pick lock t=3, hoist clear of stack, traverse/gantry align
only at safe height, land with container bottom exactly at trailer deck
1.54 at t=17.5, release/parent-switch t=18, empty spreader clear, loaded
truck departs only after t=20.5. Numerical checks sampled every 0.1 s
(11/11 in R3) assert: no traverse below safe height, bottom==deck at land
(within stated tolerance), no truck motion before spreader clear, no
interpenetration with reserved slots.

Rules:
- `pose(t)` is pure: no accumulated state, no wall-clock, no render-order
  dependence. Scrubbing backwards reproduces earlier frames exactly.
- State machine phases have explicit t boundaries in the scene spec;
  easing lives inside a phase, never across a lock/release boundary.
- STS remains suspended transit unless a landing cycle is explicitly
  built and checked — do not imply a landing that was not modeled.
- Spawn/background traffic uses reserved lanes/slots with overlap checks;
  a background truck may never enter the hero slot.
