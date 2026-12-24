# Motion effects (animated look, deterministic)

Effect motion is look that moves without moving equipment: it consumes
scene pose(t) and the same seeded clock, never wall-clock or frame count.

- Water: normal/scroll animation phase-locked to t; sun glint stays
  aligned with the single sun. Vessel bob is scene motion, not effect.
- Atmosphere: heat shimmer over asphalt (subtle, off in evidence stills
  unless declared), dust at truck pass with seeded emission tied to
  vehicle speed, exhaust puffs on acceleration beats only.
- Light motion: gate screen/OCR lamp state changes on station beats,
  barrier warning light while arm moves, yard floodlight flicker is
  banned (reads as a bug) — night pools are static, screens animate.
- Weather: rain streaks + wet-ground roughness drop + spray at tyres as
  one parameter set; fog density animates only between declared states.
- Camera-adjacent: no motion blur, shake, or vignette pulse in evidence
  frames; cinematic variants are separate, labelled renders.
- Determinism check: effect state at t is a pure function of (seed, t,
  scene state); scrubbing reproduces it. QC samples effect state at the
  pose-table times and asserts screen/lamp states match station beats.
- Budget: particle counts and shader cost declared in the effect spec;
  instanced sprites only, no per-particle meshes.
