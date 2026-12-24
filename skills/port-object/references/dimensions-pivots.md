# Dimensions, pivots, anchors

Envelope L×W×H in metres; pivot stated per builder and in `userData.pivot`.

| Builder | Envelope | Pivot | Key anchors |
|---|---|---|---|
| Container20 | 6.06 × 2.44 × 2.59 (ISO) | bottom-centre, door +X | castings, doorCentre |
| Container40 | 12.2 × 2.44 × 2.59 (ISO) | bottom-centre, door +X | castings, doorCentre |
| Cab | 5.40 × 3.08 (mirrors) × 3.65 | ground-centre, +X fwd | fifthWheel [-1.35,1.39,0] |
| Trailer | 12.99 × 2.76 × 1.54 (4.13 loaded) | ground-centre, slot x=0 | kingpin, slotCentre [0,1.54,0] |
| Truck | 16.40 × 3.08 × 4.13 | ground-centre footprint | slotCentre [-1.75,1.54,0], deckY 1.54 |
| Car | 4.58 × 1.94 × 1.55 | ground-centre, +X fwd | axles |
| Gate | 23.2 (z) × (lanes·6.5+2.7) × 9.95 | lane-centre at weighbridge | deck 18.0, ocrPortalZ 13.5, barrierZ -7.8 |
| Spreader | (len+0.74) × 3.02 × 1.43 | spreader centre | twistlockPlaneY -0.57, contactPlaneY -0.35, hangOffsetY -2.92 |
| RTG | (span+2.6) (z) × 9.9 × 24.38 | ground-centre between legs | trolleyCentreY 20.6, legCentres |

Gate weighbridge deck is 18.0 m whole-vehicle (16.4 m truck, all axles
inside). Cab/trailer/car envelopes include mirrors/mudguards — say so;
body widths are narrower. Stacking: y += 2.59 per tier. Trailer loading:
container at trailer-local (0, 1.54, 0), rotated π so doors face rear.
