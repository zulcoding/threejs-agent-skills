#!/usr/bin/env python3
"""Build self-contained gallery.html: Three.js 0.186.1 (MIT) + src/objects.js
+ src/gallery.js embedded. No network, no external assets."""
import pathlib, hashlib
root = pathlib.Path(__file__).parent
three = pathlib.Path('/opt/hatch-image/three/three.min.js').read_bytes()
objects = (root / 'src/objects.js').read_text()
gallery = (root / 'src/gallery.js').read_text()
for name, src in [('objects', objects), ('gallery', gallery)]:
    assert '</script' not in src.lower(), name
html = f"""<!doctype html>
<!-- PortObjects gallery v1 - fictional/generic procedural objects.
     Three.js 0.186.1 (MIT, Copyright three.js authors) embedded below;
     library source in src/objects.js, gallery in src/gallery.js -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>PortObjects Gallery / Three.js</title>
<style>
html,body{{margin:0;background:#0e2233;color:#eef4f6;font:16px system-ui,sans-serif}}
main{{max-width:1280px;margin:auto;padding:14px}}
h1{{font-size:22px;margin:4px 0}} small{{color:#a9c2cd}}
#stage canvas{{width:100%;height:auto;display:block;border-radius:10px;background:#9fc7dd}}
.bar{{display:flex;gap:8px;align-items:center;margin:12px 0;flex-wrap:wrap}}
a.btn{{padding:8px 13px;border-radius:8px;font-size:14px;background:#274b63;color:#eef4f6;text-decoration:none}}
body.still main{{max-width:none;padding:0}} body.still h1,body.still small,body.still .bar{{display:none}}
body.still #stage canvas{{width:1920px;height:1080px;border-radius:0}}
</style></head><body><main>
<h1>PortObjects Gallery <small id="label"></small></h1>
<small>Procedural Three.js object library · exact dimensions/pivots · instancing demo · offline</small>
<div id="stage"></div>
<div class="bar">
<a class="btn" href="?object=all">All</a><a class="btn" href="?object=cab">Cab</a>
<a class="btn" href="?object=trailer">Trailer</a><a class="btn" href="?object=truck">Truck</a>
<a class="btn" href="?object=container20">20ft</a><a class="btn" href="?object=container40">40ft</a>
<a class="btn" href="?object=car">Car</a><a class="btn" href="?object=gate">Gate</a>
<a class="btn" href="?object=rtg">RTG</a><a class="btn" href="?object=instancing">Instanced ×48</a>
<a class="btn" href="?object=instancing&amp;mode=naive">Naive ×48</a>
</div>
<small>Params: ?object=&amp;t=&amp;still=1 · gate current = no canopy · skill only after Dot gate 95</small>
</main>
<script>if(new URLSearchParams(location.search).get('still')==='1')document.body.classList.add('still');</script>
<script>{three.decode()}</script>
<script>
{objects}
</script>
<script>
{gallery}
</script>
</body></html>
"""
out = root / 'gallery.html'
out.write_text(html)
print(out, len(html), hashlib.sha256(html.encode()).hexdigest())
print('three', len(three), hashlib.sha256(three).hexdigest())
print('objects', len(objects), hashlib.sha256(objects.encode()).hexdigest())
print('gallery', len(gallery), hashlib.sha256(gallery.encode()).hexdigest())
