# Instancing and repetition

- Containers decompose into part templates (body/roof/doors/posts/
  castings/rails/rods), each one InstancedMesh with count×parts matrices:
  draw calls stay ~7–8 regardless of N (a naive group is ~35 meshes/box).
  Per-instance pivot = container bottom-centre; body tint via instanceColor.
- `createContainerInstances({count})` → `userData.setMatrix(i,{position,
  rotationY})`, `setColor(i, hex)`. Generic `createInstanced` for other
  repeated parts (posts, lamps, fence panels, reefer plugs).
- Limits, stated plainly: instanced containers share one weathering
  variant + tint; no per-instance reefer/door detail; rods square-section.
- Reserve hero slots (pick/destination) out of instanced background stacks
  so background geometry can never occupy the animated slot.
- Measure before claiming: report meshes, instanced meshes, instances,
  triangles, draw calls from `measure()` / renderer info — never estimate.
