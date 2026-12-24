# Camera and evidence frames

- Every scene ships a pose table: scene, t, stage, camera position/target,
  expected visible state. QC renders exactly those frames; reviewers score
  matched frames, not cherry-picked stills.
- Main frame per scene plus a close sequence on hero contact points
  (lock, land, release) and station beats (OCR capture, weigh, barrier).
- Mobile and night variants are separate evidence rows with their own
  pose entries, not crops of desktop frames.
- Camera scale checks: container cross-section and truck length must read
  correctly against gate/RTG at the chosen focal length; no wide-angle
  heroics that shrink equipment.
- Record renderer string, resolution, t, triangles, draw calls, elapsed —
  with software-renderer honesty (see port-scene thin QA). SwiftShader elapsed is
  never GPU performance.
