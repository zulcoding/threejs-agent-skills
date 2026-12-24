# Scene look (folded from freeze5 effect)

- Desaturated weathered procedural materials before detail geometry;
  fictional markings only, canvas textures, seeded variants.
- One sun across sky/shadows/IBL/materials; gradient sky matched to sun;
  tight per-scene shadow frustums + contact shadows grounding equipment.
- Night/mobile are parameter sets over the same scene state, evidenced
  as their own frames; station beats stay legible.
- Performance: measure triangles/draw calls/meshes/instanced counts;
  instancing first, caching second, detail tiers third. SwiftShader
  elapsed is never GPU performance; say which renderer made each frame.
- Animated look (water, dust, screens, weather) is motion skill territory
  and must stay pose(t)-deterministic.
