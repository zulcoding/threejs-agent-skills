# Executable fixture (actual library)

This skill wraps the real port-objects-js library, not text templates:
- fixture/objects.js sha256 f0ba47c51ceb6e8acfec2c6634e7276af19b0df0fea378d497cdd4e0c10fcfb0 (createCab/Trailer/Truck/Container20/40/Car/Gate/Spreader/RTG + instancing, userData dimensions/pivot/anchors)
- gallery.html (library bundle) sha256 f9705bb6bfc30fcc9fa1c81b7c48523593cd3f725be95251fe166eaacf2cde5a, self-contained Three.js 0.186.1; library bundle port-objects-js.zip sha256 26628bd26af3bdb488b4a418c93e882ba15273af17557920ae12487bd7139733
- fixture/checks.json: 32/32 PASS (envelopes/pivots/ISO/deck/gate/instancing/overlap)
- Instancing measured: 48-box instanced 19 draw calls vs naive 2405
- Dot evidence 99e0ec75, gate 95 pending; library-first, skill wraps it, no install/publish
Test harness verifies fixture hash, builder surface, and 32/32 checks.
