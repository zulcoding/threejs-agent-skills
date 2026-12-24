/* PortObjects — procedural Three.js port/terminal object library v1.0.0
 * Fictional/generic equipment. No copied assets, branding, textures or site data.
 * All dimensions in metres. Coordinate convention (every builder):
 *   +X = length / vehicle forward, +Y = up, +Z = width (right side when facing +X)
 *   Gate is the exception: lane runs along Z, approach from +Z (documented below).
 * Pivot/origin is stated per builder and in group.userData.pivot.
 * Usage (browser, THREE global):  const P = window.PortObjects;
 *   const box = P.createContainer40({ color: '#2e6e6a' }); scene.add(box);
 * Usage (factory):  const P = createPortObjects(THREE);
 * Every builder returns a THREE.Group with userData:
 *   { kind, dimensions:{length,width,height}, pivot, anchors:{name:[x,y,z]}, ... }
 * dimensions = full outer envelope of the group (verified against Box3 in checks).
 */
(function (global) {
  'use strict';

  function createPortObjects(T) {
    if (!T) throw new Error('PortObjects: THREE is required');

    // ---------- deterministic rng (weathering variants are reproducible) ----------
    function rngFrom(seedInit) {
      let s = seedInit >>> 0;
      return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    }

    // ---------- shared materials / unit geometry ----------
    const matCache = new Map();
    function mat(color, rough = 0.62, metal = 0.18) {
      const k = color + '|' + rough + '|' + metal;
      if (!matCache.has(k)) {
        const m = new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
        m.envMapIntensity = 0.26;
        matCache.set(k, m);
      }
      return matCache.get(k);
    }
    const glassMat = () => { const m = mat('#1b2f3c', 0.08, 0.55); m.envMapIntensity = 1.25; return m; };
    const unitBox = new T.BoxGeometry(1, 1, 1);
    const unitCyl = new T.CylinderGeometry(0.5, 0.5, 1, 16);
    function box(parent, x, y, z, sx, sy, sz, material, ry = 0) {
      const m = new T.Mesh(unitBox, material);
      m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = ry;
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m); return m;
    }
    function cyl(parent, x, y, z, d, h, material, axis = 'y') {
      const m = new T.Mesh(unitCyl, material);
      m.position.set(x, y, z); m.scale.set(d, h, d);
      if (axis === 'z') m.rotation.x = Math.PI / 2;
      if (axis === 'x') m.rotation.z = Math.PI / 2;
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m); return m;
    }
    function beam(parent, a, b, thick, material) {
      const va = new T.Vector3(a[0], a[1], a[2]), vb = new T.Vector3(b[0], b[1], b[2]);
      const m = new T.Mesh(unitBox, material);
      m.scale.set(thick, va.distanceTo(vb), thick);
      m.position.copy(va).add(vb).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m); return m;
    }
    function sign(parent, x, y, z, w, h, text, bg = '#1d3a4a', fg = '#ffffff', ry = 0) {
      const c = document.createElement('canvas');
      c.width = 512; c.height = Math.max(64, Math.round(512 * h / w));
      const g = c.getContext('2d');
      g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(8, 8, c.width - 16, c.height - 16);
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      let fs = c.height * 0.52; g.font = 'bold ' + fs + 'px system-ui, sans-serif';
      while (g.measureText(text).width > c.width - 40 && fs > 12) { fs *= 0.92; g.font = 'bold ' + fs + 'px system-ui, sans-serif'; }
      g.fillText(text, c.width / 2, c.height / 2 + 2);
      const R = rngFrom(text.length * 7919 + 13);
      for (let i = 0; i < 24; i++) { // weather streaks: painted metal, not a UI card
        g.fillStyle = 'rgba(20,22,20,' + (0.03 + R() * 0.06) + ')';
        g.fillRect(R() * c.width, 0, 2 + R() * 5, c.height * (0.3 + R() * 0.7));
      }
      const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
      const m = new T.Mesh(new T.PlaneGeometry(w, h),
        new T.MeshStandardMaterial({ map: tex, roughness: 0.6, metalness: 0.05 }));
      m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true;
      parent.add(m); return m;
    }
    let hazardTex = null;
    function hazardMaterial() {
      if (!hazardTex) {
        const c = document.createElement('canvas'); c.width = c.height = 128;
        const g = c.getContext('2d');
        g.fillStyle = '#c9a13a'; g.fillRect(0, 0, 128, 128);
        g.fillStyle = '#22282e';
        for (let i = -2; i < 6; i++) { g.beginPath(); g.moveTo(i * 32, 128); g.lineTo(i * 32 + 64, 0); g.lineTo(i * 32 + 96, 0); g.lineTo(i * 32 + 32, 128); g.fill(); }
        hazardTex = new T.CanvasTexture(c);
        hazardTex.wrapS = hazardTex.wrapT = T.RepeatWrapping;
        hazardTex.colorSpace = T.SRGBColorSpace;
      }
      return new T.MeshStandardMaterial({ map: hazardTex, roughness: 0.65, metalness: 0.15 });
    }
    // weathered container side texture: corrugation shading, rust weep, grime,
    // generic stencil ID (no real operator branding). Base is near-white so the
    // material colour tints it; instancing tints via instanceColor instead.
    const contTexCache = new Map();
    function containerTexture(variant = 0) {
      if (contTexCache.has(variant)) return contTexCache.get(variant);
      const R = rngFrom(1000 + variant * 131);
      const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#e8e8e6'; g.fillRect(0, 0, 1024, 256);
      for (let x = 0; x < 1024; x += 32) { // corrugation light/shade
        const gr = g.createLinearGradient(x, 0, x + 32, 0);
        gr.addColorStop(0, 'rgba(0,0,0,0.30)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.16)');
        gr.addColorStop(0.65, 'rgba(0,0,0,0.05)'); gr.addColorStop(1, 'rgba(0,0,0,0.32)');
        g.fillStyle = gr; g.fillRect(x, 0, 32, 256);
      }
      for (let i = 0; i < 90; i++) { // rust weep + grime streaks
        const x = R() * 1024, y = R() * 120, len = 30 + R() * 170;
        g.fillStyle = 'rgba(' + (90 + R() * 50 | 0) + ',' + (52 + R() * 26 | 0) + ',30,' + (0.05 + R() * 0.16) + ')';
        g.fillRect(x, y, 2 + R() * 7, len);
      }
      for (let i = 0; i < 40; i++) { // scuffs
        g.fillStyle = 'rgba(30,30,30,' + (0.04 + R() * 0.10) + ')';
        g.fillRect(R() * 1024, 150 + R() * 106, 8 + R() * 70, 2 + R() * 5);
      }
      const gr2 = g.createLinearGradient(0, 190, 0, 256); // bottom grime band
      gr2.addColorStop(0, 'rgba(35,32,28,0)'); gr2.addColorStop(1, 'rgba(35,32,28,0.42)');
      g.fillStyle = gr2; g.fillRect(0, 190, 1024, 66);
      g.fillStyle = 'rgba(245,245,240,0.92)';
      g.font = 'bold 44px system-ui, sans-serif'; g.textAlign = 'left';
      g.fillText('GENU ' + (100 + variant * 37) + ' ' + (200 + variant * 53) + ' 4', 42, 66);
      g.font = 'bold 30px system-ui, sans-serif';
      g.fillText('MAX GROSS 30480 KG', 42, 112);
      g.fillText('TARE 3800 KG', 42, 150);
      g.textAlign = 'right'; g.font = 'bold 40px system-ui, sans-serif';
      g.fillText('GENERIC', 982, 66);
      const tex = new T.CanvasTexture(c);
      tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
      contTexCache.set(variant, tex);
      return tex;
    }
    const contMatCache = new Map();
    function containerMaterial(color, variant = 0) {
      const k = color + '|' + variant;
      if (!contMatCache.has(k)) {
        const m = new T.MeshStandardMaterial({ color, map: containerTexture(variant), roughness: 0.58, metalness: 0.32 });
        m.envMapIntensity = 0.32;
        contMatCache.set(k, m);
      }
      return contMatCache.get(k);
    }
    function wheel(parent, x, y, z, r = 0.52, wdt = 0.4) {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      const tire = new T.Mesh(new T.CylinderGeometry(r, r, wdt, 22), mat('#17191b', 0.94, 0));
      tire.rotation.x = Math.PI / 2; tire.castShadow = true; tire.receiveShadow = true; g.add(tire);
      const out = z >= 0 ? 1 : -1;
      const ring = new T.Mesh(new T.TorusGeometry(r * 0.78, r * 0.1, 6, 18), mat('#1e2124', 0.92, 0));
      ring.position.z = out * (wdt / 2 - 0.01); g.add(ring);
      cyl(g, 0, 0, out * (wdt / 2 - 0.02), r * 1.08, 0.07, mat('#9aa3a9', 0.38, 0.8), 'z');
      cyl(g, 0, 0, out * (wdt / 2 + 0.03), r * 0.42, 0.1, mat('#5a666f', 0.42, 0.75), 'z');
      return g;
    }
    function mudguard(parent, x, z, r = 0.62) {
      const arc = new T.Mesh(new T.CylinderGeometry(r, r, 0.52, 18, 1, true, 0, Math.PI),
        new T.MeshStandardMaterial({ color: '#2c343a', roughness: 0.7, metalness: 0.3, side: T.DoubleSide }));
      arc.rotation.z = Math.PI / 2; arc.rotation.y = Math.PI / 2;
      arc.position.set(x, 0.56, z); arc.castShadow = true;
      parent.add(arc); return arc;
    }
    function finish(group, kind, dimensions, pivot, anchors, extra) {
      group.name = kind;
      group.userData = Object.assign({ kind, dimensions, pivot, anchors }, extra || {});
      return group;
    }

    // ================= ISO containers =================
    // Exact ISO envelope. Pivot: bottom-centre (y=0 is the bottom casting plane,
    // x/z centred). Door end +X, front/reefer end -X. Stack by y += 2.59.
    const CONT = { w: 2.44, h: 2.59, len20: 6.06, len40: 12.2 };
    function createContainer(opts = {}) {
      const len = opts.length || CONT.len40, h = CONT.h, w = CONT.w;
      const color = opts.color || '#2e6e6a', variant = opts.variant || 0;
      const g = new T.Group();
      const bodyMat = containerMaterial(opts.reefer && color === '#d8dde0' ? '#b9beb9' : color, variant);
      box(g, 0, h / 2, 0, len - 0.1, h - 0.06, w - 0.08, bodyMat); // shell inside frame envelope
      const frame = mat('#2e3438', 0.48, 0.6);
      for (const dx of [-1, 1]) for (const dz of [-1, 1])
        box(g, dx * (len / 2 - 0.1), h / 2, dz * (w / 2 - 0.1), 0.2, h, 0.2, frame); // corner posts
      for (const side of [-1, 1]) {
        box(g, 0, h - 0.08, side * (w / 2 - 0.025), len - 0.2, 0.16, 0.05, frame).castShadow = false;
        box(g, 0, 0.09, side * (w / 2 - 0.025), len - 0.2, 0.18, 0.05, frame).castShadow = false;
      }
      box(g, 0, h - 0.02, 0, len - 0.24, 0.04, w - 0.24, mat(color, 0.8, 0.18)).castShadow = false; // roof
      if (opts.detail !== 'low') for (let i = 0; i < 12; i++)
        box(g, -len / 2 + 0.6 + i * (len - 1.2) / 11, h - 0.02, 0, 0.14, 0.03, w - 0.34, frame).castShadow = false;
      const doorMat = containerMaterial(color, (variant + 1) % 3);
      box(g, len / 2 - 0.045, h / 2, 0, 0.05, h - 0.18, w - 0.16, doorMat); // door leaves (+X)
      box(g, len / 2 - 0.02, h / 2, 0, 0.04, h - 0.2, 0.07, mat('#1e2327', 0.6, 0.4));
      for (const dz of [-0.88, -0.32, 0.32, 0.88]) { // locking rods/handles/cams
        cyl(g, len / 2 - 0.03, h / 2, dz, 0.055, h - 0.34, mat('#b9c0c6', 0.32, 0.85));
        if (opts.detail !== 'low') {
          box(g, len / 2 - 0.01, 1.05, dz + 0.12, 0.05, 0.09, 0.34, mat('#39434b', 0.45, 0.7));
          for (const hy of [0.42, h - 0.42]) box(g, len / 2 - 0.03, hy, dz, 0.08, 0.2, 0.16, frame);
        }
      }
      if (opts.reefer) { // machinery stays inside the ISO envelope
        box(g, -len / 2 + 0.17, h / 2, 0, 0.3, h - 0.3, w - 0.3, mat('#c3c8c4', 0.55, 0.3));
        box(g, -len / 2 + 0.03, h * 0.66, 0, 0.05, 0.95, 1.55, mat('#4c565e', 0.55, 0.45));
        for (let i = 0; i < 6; i++) box(g, -len / 2 + 0.015, h * 0.66 - 0.38 + i * 0.15, 0, 0.03, 0.06, 1.45, mat('#2c343a', 0.6, 0.4)).castShadow = false;
        box(g, -len / 2 + 0.04, h * 0.3, 0.72, 0.05, 0.42, 0.5, mat('#24402e', 0.4, 0.2));
        box(g, -len / 2 + 0.015, h * 0.34, 0.72, 0.03, 0.2, 0.34, mat('#7fd4c9', 0.25, 0.1));
      } else {
        box(g, -len / 2 + 0.045, h / 2, 0, 0.05, h - 0.18, w - 0.16, doorMat); // front panel
        for (let i = 0; i < 5; i++)
          box(g, -len / 2 + 0.03, h / 2, -0.9 + i * 0.45, 0.04, h - 0.4, 0.14, frame).castShadow = false;
      }
      for (const dx of [-1, 1]) for (const dz of [-1, 1]) for (const dy of [0.1, h - 0.1])
        box(g, dx * (len / 2 - 0.12), dy, dz * (w / 2 - 0.12), 0.24, 0.2, 0.24, mat('#333b42', 0.45, 0.7)); // corner castings
      const cx = len / 2 - 0.12, cz = w / 2 - 0.12;
      return finish(g, len === CONT.len20 ? 'container20' : 'container40',
        { length: len, width: w, height: h },
        'bottom-centre: y=0 bottom casting plane, x/z centred, door end +X',
        {
          topCastings: [[-cx, h, -cz], [-cx, h, cz], [cx, h, -cz], [cx, h, cz]],
          bottomCastings: [[-cx, 0, -cz], [-cx, 0, cz], [cx, 0, -cz], [cx, 0, cz]],
          doorCentre: [len / 2, h / 2, 0], topCentre: [0, h, 0],
        }, { iso: len === CONT.len20 ? '20ft' : '40ft', reefer: !!opts.reefer });
    }
    const createContainer20 = (opts = {}) => createContainer(Object.assign({}, opts, { length: CONT.len20 }));
    const createContainer40 = (opts = {}) => createContainer(Object.assign({}, opts, { length: CONT.len40 }));

    // ================= truck cab (tractor unit) =================
    // Pivot: ground-centre of footprint, +X forward, y=0 road plane.
    // Envelope 5.40 x 2.54 (mirrors) x 3.48. Fifth-wheel anchor couples trailer.
    function createCab(opts = {}) {
      const g = new T.Group();
      const dark = mat('#2c343a', 0.55, 0.55);
      const cab = mat(opts.color || '#2e5f74', 0.34, 0.28); cab.envMapIntensity = 0.7;
      box(g, -0.55, 1.02, 0, 4.3, 0.3, 1.7, dark); // tractor chassis
      cyl(g, -1.35, 1.32, 0, 1.05, 0.14, mat('#39434b', 0.45, 0.7)); // fifth wheel
      cyl(g, -0.1, 0.72, 1.02, 0.62, 1.7, mat('#aeb6ba', 0.3, 0.85), 'x'); // fuel tank
      cyl(g, -0.65, 2.1, -1.18, 0.17, 2.6, mat('#7d868d', 0.35, 0.85)); // exhaust stack
      box(g, -0.65, 3.45, -1.18, 0.24, 0.06, 0.24, dark);
      box(g, 1.15, 1.55, 0, 2.35, 1.7, 2.48, cab); // COE cab lower
      box(g, 1.08, 2.85, 0, 2.2, 1.05, 2.44, cab); // upper
      box(g, 1.08, 3.42, 0, 2.26, 0.12, 2.5, mat('#e3ded2', 0.5, 0.2)); // roof
      const shield = box(g, 2.2, 2.82, 0, 0.07, 0.98, 2.18, glassMat()); shield.rotation.z = -0.1;
      box(g, 2.32, 3.38, 0, 0.42, 0.07, 2.3, cab); // sun visor
      box(g, 2.35, 1.62, 0, 0.1, 0.85, 1.9, mat('#22282e', 0.5, 0.5)); // grille
      for (let i = 0; i < 4; i++) box(g, 2.41, 1.32 + i * 0.2, 0, 0.03, 0.07, 1.8, mat('#8a9299', 0.4, 0.7)).castShadow = false;
      box(g, 2.58, 0.78, 0, 0.24, 0.52, 2.5, mat('#4c565e', 0.5, 0.55)); // bumper (front x=2.70)
      box(g, 2.68, 0.78, 0, 0.04, 0.3, 0.85, mat('#e8e6df', 0.5, 0.05)); // plate
      for (const s of [-1, 1]) {
        box(g, 1.15, 2.86, s * 1.24, 1.55, 0.8, 0.05, glassMat());
        box(g, 1.15, 2.02, s * 1.255, 1.7, 0.045, 0.03, dark).castShadow = false;
        box(g, 1.75, 2.12, s * 1.24, 0.34, 0.07, 0.05, dark);
        box(g, 2.4, 1.08, s * 0.88, 0.08, 0.3, 0.58, mat('#ffe9b0', 0.25, 0.1));
        box(g, 2.4, 0.78, s * 1.08, 0.08, 0.18, 0.3, mat('#d98a2e', 0.35, 0.1));
        beam(g, [2.0, 3.15, s * 1.2], [2.12, 3.0, s * 1.44], 0.045, dark); // mirror arm
        box(g, 2.12, 2.78, s * 1.46, 0.09, 0.52, 0.16, dark); // mirror (outer z=1.54→clamped by envelope check note)
        box(g, 1.75, 0.42, s * 1.18, 0.85, 0.09, 0.42, mat('#5a666f', 0.55, 0.6));
        box(g, 1.75, 0.82, s * 1.18, 0.85, 0.09, 0.42, mat('#5a666f', 0.55, 0.6));
        box(g, -2.62, 0.55, s * 1.02, 0.07, 0.55, 0.52, mat('#1e2124', 0.9, 0)); // mudflap
      }
      cyl(g, 0.6, 3.58, 0.6, 0.13, 0.5, mat('#c9a13a', 0.4, 0.6), 'x'); // air horn (top 3.645)
      for (const wx of [1.85, -1.55, -2.15]) for (const s of [-1, 1])
        wheel(g, wx, 0.52, s * 1.08, 0.52, wx > 0 ? 0.38 : 0.62);
      // envelope: x -2.70..2.70, z mirrors ±1.54, y horn top 3.645
      return finish(g, 'cab', { length: 5.4, width: 3.08, height: 3.65 },
        'ground-centre of footprint, +X forward, y=0 road plane',
        { fifthWheel: [-1.35, 1.39, 0], steerAxle: [1.85, 0.52, 0], driveAxles: [[-1.55, 0.52, 0], [-2.15, 0.52, 0]], cabTop: [1.08, 3.48, 0] });
    }

    // ================= trailer / skeletal chassis =================
    // Pivot: ground-centre, +X toward kingpin (front). Container slot centre at
    // local x=0, mount/deck top y=1.54 (R3 land height). 40ft box sits at
    // position (0, 1.54, 0) in trailer space.
    function createTrailer(opts = {}) {
      const g = new T.Group();
      const dark = mat('#2c343a', 0.55, 0.55);
      for (const s of [-1, 1]) box(g, 0, 1.22, s * 1.08, 12.9, 0.34, 0.18, dark); // main rails
      for (let i = 0; i < 7; i++) box(g, -5.85 + i * 1.95, 1.22, 0, 0.16, 0.22, 2.3, dark).castShadow = false;
      for (const dx of [-5.95, 5.95]) for (const s of [-1, 1])
        box(g, dx, 1.46, s * 1.08, 0.2, 0.16, 0.2, mat('#c9a13a', 0.42, 0.6)); // twistlocks, top 1.54
      cyl(g, 5.9, 1.18, 0, 0.14, 0.3, mat('#39434b', 0.45, 0.7)); // kingpin
      box(g, 5.9, 1.36, 0, 1.1, 0.06, 1.5, dark).castShadow = false; // kingpin plate
      for (const s of [-1, 1]) {
        box(g, 4.6, 0.62, s * 1.05, 0.16, 1.24, 0.16, dark); // landing gear
        box(g, 4.6, 0.06, s * 1.05, 0.5, 0.12, 0.4, dark);
        box(g, 0, 0.78, s * 1.24, 7.5, 0.1, 0.06, mat('#8a9299', 0.5, 0.6)); // side guard
        box(g, -6.38, 0.55, s * 1.02, 0.07, 0.55, 0.52, mat('#1e2124', 0.9, 0));
        mudguard(g, -3.9, s * 1.12); mudguard(g, -5.4, s * 1.12);
      }
      box(g, -6.42, 0.95, 0, 0.14, 0.34, 2.4, dark); // rear underrun
      for (const s of [-1, 1]) box(g, -6.42, 0.98, s * 0.92, 0.05, 0.2, 0.46, mat('#b03024', 0.35, 0.1));
      for (const wx of [-3.9, -5.4]) for (const s of [-1, 1]) wheel(g, wx, 0.52, s * 1.08, 0.52, 0.62);
      let carried = null;
      if (opts.container) {
        carried = (opts.container === '20ft' ? createContainer20 : createContainer40)(opts.containerOpts || {});
        carried.position.set(0, 1.54, 0); carried.rotation.y = Math.PI; g.add(carried); // doors at rear (-X)
      }
      const height = opts.container ? 1.54 + CONT.h : 1.54;
      return finish(g, 'trailer', { length: 12.99, width: 2.94, height },
        'ground-centre, +X toward kingpin, container slot centre x=0, deck top y=1.54',
        { kingpin: [5.9, 1.39, 0], slotCentre: [0, 1.54, 0], deckY: 1.54, axles: [[-3.9, 0.52, 0], [-5.4, 0.52, 0]] },
        { deckY: 1.54, carried });
    }

    // Articulated truck = cab + trailer (+ optional container), overall 16.4 m.
    // Pivot: ground-centre of the 16.4 m footprint, +X forward.
    function createTruck(opts = {}) {
      const g = new T.Group();
      const trailer = createTrailer({ container: opts.container === false ? null : (opts.container || '40ft'), containerOpts: opts.containerOpts });
      trailer.position.set(-1.75, 0, 0); g.add(trailer); // rear x=-8.20 (trailer local -6.45)
      const cab = createCab(opts.cabOpts || {});
      cab.position.set(5.5, 0, 0); g.add(cab); // front x=8.20, fifth wheel world x=4.15 = kingpin
      const height = opts.container === false ? 3.65 : 1.54 + CONT.h;
      return finish(g, 'truck', { length: 16.4, width: 3.08, height },
        'ground-centre of 16.4 m footprint, +X forward, y=0 road plane',
        { slotCentre: [-1.75, 1.54, 0], deckY: 1.54, kingpin: [4.15, 1.39, 0], front: [8.2, 0, 0], rear: [-8.2, 0, 0] },
        { deckY: 1.54, cab, trailer });
    }

    // ================= car =================
    // Pivot: ground-centre, +X forward. 4.56 x 1.94 x 1.55 hatch/sedan envelope.
    function createCar(opts = {}) {
      const g = new T.Group();
      const paint = mat(opts.color || '#7d868d', 0.3, 0.35); paint.envMapIntensity = 0.8;
      box(g, 0, 0.62, 0, 4.5, 0.72, 1.82, paint); // body
      box(g, 1.95, 0.55, 0, 0.55, 0.5, 1.78, paint); // nose taper block
      box(g, -0.25, 1.18, 0, 2.3, 0.58, 1.68, glassMat()); // glasshouse
      box(g, -0.25, 1.5, 0, 2.05, 0.1, 1.6, paint); // roof (top 1.55)
      for (const s of [-1, 1]) {
        box(g, 0.95, 1.02, s * 0.93, 0.3, 0.16, 0.08, mat('#2c343a', 0.5, 0.4)); // mirrors z=±0.97
        box(g, 2.26, 0.72, s * 0.6, 0.06, 0.2, 0.48, mat('#ffe9b0', 0.25, 0.1));
        box(g, -2.26, 0.76, s * 0.6, 0.06, 0.18, 0.48, mat('#b03024', 0.35, 0.1));
        box(g, 0.2, 0.82, s * 0.92, 0.4, 0.05, 0.03, mat('#39434b', 0.5, 0.5)).castShadow = false; // handles
      }
      box(g, 2.24, 0.42, 0, 0.08, 0.24, 1.5, mat('#39434b', 0.55, 0.4)); // front valance
      for (const wx of [1.45, -1.45]) for (const s of [-1, 1]) wheel(g, wx, 0.34, s * 0.82, 0.34, 0.24);
      return finish(g, 'car', { length: 4.58, width: 2.04, height: 1.55 },
        'ground-centre, +X forward, y=0 road plane',
        { frontAxle: [1.45, 0.34, 0], rearAxle: [-1.45, 0.34, 0] });
    }

    // ================= gate lane module (OCR / kiosk / crossbar) =================
    // Pivot: lane-centre at weighbridge-deck centre, y=0 road plane.
    // Lane runs along Z: approach +Z, exit -Z. CURRENT gate: NO canopy
    // (Rizky correction a3d48bcf) — open sign gantry only; a future permanent
    // canopy is a separate labeled concept and is NOT modeled here.
    // opts.lanes (default 1): lane pitch 6.5 m. Envelope width = lanes*6.5+2.7,
    // length (z) 23.02 (deck/approach/OCR extents in anchors), height 9.95.
    function createGate(opts = {}) {
      const lanes = Math.max(1, opts.lanes || 1);
      const width = lanes * 6.5 + 2.0;
      const g = new T.Group();
      const steel = mat('#46657c', 0.45, 0.55), dark = mat('#2c343a', 0.55, 0.55);
      const laneX = i => (i - (lanes - 1) / 2) * 6.5;
      // OCR pre-gate portal at z=+13.5
      for (const sx of [-1, 1]) box(g, sx * (width / 2 - 0.35), 4.6, 13.5, 0.7, 9.2, 0.7, steel);
      box(g, 0, 9.4, 13.5, width - 0.4, 1.1, 1.0, steel);
      sign(g, 0, 9.4, 14.02, Math.min(13, width - 2), 1.05, 'OCR PRE-GATE');
      box(g, 0, 8.72, 13.5, width - 1.6, 0.14, 0.5, mat('#e8e2cc', 0.4, 0.05)).castShadow = false;
      for (let i = 0; i < lanes; i++) for (const dx of [-1.4, 1.4]) {
        box(g, laneX(i) + dx, 8.55, 13.5, 0.85, 0.6, 0.85, mat('#22282e', 0.5, 0.5)); // top cameras
        cyl(g, laneX(i) + dx, 8.2, 13.5, 0.34, 0.3, mat('#7fd4ff', 0.2, 0.3));
      }
      // open sign gantry at z=+7 (no roof)
      for (const sx of [-1, 1]) {
        box(g, sx * (width / 2 - 0.3), 3.9, 7, 0.55, 7.8, 0.55, mat('#5a666f', 0.45, 0.65));
        box(g, sx * (width / 2 - 0.3), 0.25, 7, 1.3, 0.5, 1.3, mat('#969da1', 0.85, 0.05));
        beam(g, [sx * (width / 2 - 0.3), 0.4, 7], [sx * (width / 2 - 1.1), 7.4, 7], 0.14, mat('#5f6a71', 0.5, 0.65));
      }
      box(g, 0, 7.85, 7, width - 0.6, 0.45, 0.45, steel);
      sign(g, 0, 8.85, 7.05, Math.min(16, width - 1), 1.55, 'GATE IN', '#1d3a4a', '#e3c878');
      const barriers = [];
      for (let i = 0; i < lanes; i++) {
        const lx = laneX(i);
        box(g, lx + 3.25, 0.28, 0, 1.7, 0.56, 17, mat('#969da1', 0.85, 0.05)); // island
        box(g, lx, 0.09, 0, 3.4, 0.18, 18, mat('#4c565e', 0.55, 0.6)); // whole-vehicle weighbridge deck 18.0
        for (let sIdx = 0; sIdx < 9; sIdx++) box(g, lx, 0.2, -8.2 + sIdx * 2.05, 3.3, 0.025, 0.14, mat('#39434b', 0.55, 0.6)).castShadow = false;
        for (const sxx of [-1, 1]) box(g, lx + sxx * 1.78, 0.1, 0, 0.22, 0.2, 18, hazardMaterial()).castShadow = false;
        box(g, lx, 0.05, 10.1, 3.4, 0.1, 2.2, mat('#6e767c', 0.6, 0.5)); // approach plate
        for (const sxx of [-1, 1]) { // OCR side cameras
          cyl(g, lx + sxx * 2.55, 2.6, 13.5, 0.11, 5.2, steel);
          const cam = box(g, lx + sxx * 2.45, 5.05, 13.5, 0.55, 0.42, 0.85, mat('#22282e', 0.5, 0.5));
          cam.rotation.y = sxx * 0.5;
          box(g, lx + sxx * 2.3, 5.05, 13.12, 0.3, 0.3, 0.06, mat('#7fb6c9', 0.2, 0.3)).castShadow = false;
        }
        box(g, lx, 0.045, -6.5, 3.9, 0.025, 0.62, mat('#e6e1ce', 0.85, 0)).castShadow = false; // stop line
        const booth = new T.Group(); booth.position.set(lx + 3.25, 0.56, -2.5); g.add(booth);
        box(booth, 0, 1.45, 0, 1.55, 2.9, 2.6, mat('#e8e6df', 0.55, 0.2));
        box(booth, -0.8, 1.85, 0, 0.07, 1.15, 2.1, mat('#14242f', 0.12, 0.6));
        box(booth, 0, 3.05, 0, 1.85, 0.22, 2.95, mat('#2e5f6e', 0.5, 0.4));
        box(booth, -0.86, 1.15, 0.75, 0.12, 0.75, 0.55, mat('#22282e', 0.5, 0.4)); // RFID/QR kiosk on booth
        box(booth, -0.93, 1.35, 0.75, 0.05, 0.34, 0.4, mat('#7fb6c9', 0.25, 0.2));
        box(booth, 0.45, 2.25, -1.05, 0.85, 0.7, 0.35, mat('#b9beb9', 0.6, 0.3));
        const kiosk = new T.Group(); kiosk.position.set(lx + 2.55, 0.56, 0.9); g.add(kiosk); // driver kiosk pedestal
        box(kiosk, 0, 0.85, 0, 0.42, 1.7, 0.42, mat('#39434b', 0.5, 0.55));
        const screen = box(kiosk, -0.24, 1.78, 0, 0.07, 0.62, 0.78, mat('#22282e', 0.45, 0.4)); screen.rotation.z = 0.22;
        box(kiosk, -0.29, 1.8, 0, 0.03, 0.48, 0.62, mat('#9fd8c9', 0.25, 0.1)).castShadow = false;
        box(kiosk, -0.26, 1.28, 0.18, 0.06, 0.3, 0.24, mat('#c99a2e', 0.45, 0.4));
        cyl(kiosk, -0.24, 1.3, -0.2, 0.17, 0.05, mat('#22282e', 0.6, 0.3), 'x');
        box(g, lx, 6.4, -8.6, 1.5, 0.16, 0.7, mat('#39434b', 0.5, 0.55)); // RFID antenna
        cyl(g, lx + 2.9, 3.2, -8.6, 0.1, 6.4, mat('#5f6a71', 0.5, 0.65));
        beam(g, [lx + 2.9, 6.35, -8.6], [lx + 0.6, 6.4, -8.6], 0.09, mat('#5f6a71', 0.5, 0.65));
        cyl(g, lx + 3.25, 2.2, -6.2, 0.14, 4.4, mat('#39434b', 0.5, 0.6)); // traffic light
        box(g, lx + 3.25, 4.35, -6.2, 0.5, 1.15, 0.42, mat('#22282e', 0.55, 0.4));
        cyl(g, lx + 3.25, 4.68, -5.96, 0.3, 0.1, mat('#c23b2a', 0.3, 0.05), 'z');
        cyl(g, lx + 3.25, 4.02, -5.96, 0.3, 0.1, mat('#20302a', 0.3, 0.05), 'z');
        // crossbar (barrier arm), pivot at cabinet top; setBarrier(0..1) raises it
        box(g, lx + 2.9, 0.95, -7.8, 0.62, 1.9, 0.62, mat('#c99a2e', 0.5, 0.4));
        box(g, lx + 2.9, 0.32, -7.47, 0.64, 0.55, 0.05, hazardMaterial()).castShadow = false;
        box(g, lx - 2.45, 0.85, -7.8, 0.24, 1.7, 0.24, mat('#5f6a71', 0.5, 0.6));
        const arm = new T.Group(); arm.position.set(lx + 2.9, 1.78, -7.8); g.add(arm);
        for (let sIdx = 0; sIdx < 6; sIdx++) box(arm, -0.55 - sIdx * 0.82, 0, 0, 0.8, 0.16, 0.3, mat(sIdx % 2 ? '#e3ded2' : '#b8402f', 0.55, 0.1));
        box(arm, 0.62, -0.28, 0, 0.85, 0.62, 0.42, mat('#39434b', 0.5, 0.6));
        cyl(arm, -2.6, 0.22, 0, 0.2, 0.12, mat('#c23b2a', 0.3, 0.05));
        barriers.push(arm);
        sign(g, lx, 6.95, 7.05, 2.6, 1.05, 'LANE ' + (i + 1));
      }
      const setBarrier = open01 => {
        const a = Math.max(0, Math.min(1, open01)) * 1.35; // ~77 degrees
        for (const arm of barriers) arm.rotation.z = -a;
      };
      if (opts.barrierOpen) setBarrier(opts.barrierOpen);
      return finish(g, 'gate', { length: 23.02, width: width + 0.7, height: 9.95 },
        'lane-centre at weighbridge-deck centre, lane along Z, approach +Z, y=0 road plane',
        {
          laneCentres: Array.from({ length: lanes }, (_, i) => [laneX(i), 0, 0]),
          weighbridgeDeck: { length: 18, width: 3.4, centreZ: 0 },
          ocrPortalZ: 13.5, signGantryZ: 7, barrierZ: -7.8, stopLineZ: -6.5,
          extentsZ: [-9.0, 14.02],
        },
        { lanes, canopy: false, futureCanopy: 'separate labeled concept, not modeled as current/as-built', barriers, setBarrier });
    }

    // ================= spreader =================
    // Pivot: spreader centre. Twistlock bottom plane y=-0.57, container-top
    // contact plane y=-0.35. Locked on a 2.59 m box: box top at y=-0.33,
    // box bottom (hang offset) at y=-2.92 in spreader space.
    function createSpreader(opts = {}) {
      const len = opts.length || CONT.len40;
      const g = new T.Group();
      box(g, 0, 0, 0, len, 0.52, 2.44, mat('#b98c34', 0.45, 0.5));
      box(g, 0, -0.3, 0, len - 0.3, 0.1, 2.2, mat('#39434b', 0.5, 0.6));
      for (const dx of [-1, 1]) for (const dz of [-1, 1]) {
        box(g, dx * (len / 2 - 0.14), -0.42, dz * 1.08, 0.24, 0.3, 0.24, mat('#39434b', 0.45, 0.7));
        const flip = box(g, dx * (len / 2 + 0.12), -0.28, dz * 1.32, 0.5, 0.72, 0.08, mat('#b98c34', 0.45, 0.5));
        flip.rotation.x = dz * 0.5;
      }
      box(g, 0, 0.56, 0, 2.4, 0.6, 1.7, mat('#39434b', 0.5, 0.6)); // headblock, top 0.86
      for (const dx of [-4.6, 4.6]) if (Math.abs(dx) < len / 2) cyl(g, dx, 0.42, 0, 0.34, 0.5, mat('#22282e', 0.5, 0.6), 'z');
      return finish(g, 'spreader', { length: len + 0.74, width: 3.02, height: 1.43 },
        'spreader centre; twistlock plane y=-0.57, contact plane y=-0.35',
        { twistlockPlaneY: -0.57, contactPlaneY: -0.35, hangOffsetY: -2.92, sheaves: [[-4.6, 0.42, 0], [4.6, 0.42, 0]] });
    }

    // ================= RTG (rubber-tyred gantry) =================
    // Pivot: ground-centre between legs. Travel along X, trolley traverses Z
    // across span (opts.span, default 30). Girder underside H=21, trolley
    // centre y=20.6. userData.setPose(trolleyZ, liftY) moves trolley+spreader
    // (+carried box); liftY is spreader-centre offset below trolley centre.
    // Container bottom world y = 20.6 + liftY - 2.92 when carrying.
    function createRTG(opts = {}) {
      const span = opts.span || 30, H = 21, legX = 3.4;
      const g = new T.Group();
      const steel = mat(opts.color || '#33565f', 0.46, 0.5); steel.envMapIntensity = 0.5;
      const dark = mat('#2c343a', 0.55, 0.55);
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          box(g, sx * legX, H / 2, sz * span / 2, 0.85, H, 0.85, steel);
          box(g, sx * legX, 1.15, sz * span / 2, 3.1, 0.85, 1.8, dark); // steering bogie
          box(g, sx * legX, 0.62, sz * span / 2 + (sz > 0 ? 0.92 : -0.92), 3.1, 0.5, 0.06, hazardMaterial()).castShadow = false;
          for (const dx of [-1.05, 1.05]) wheel(g, sx * legX + dx, 0.62, sz * span / 2, 0.62, 0.55);
          box(g, sx * legX, 2.1, sz * span / 2, 1.15, 1.1, 1.15, steel);
        }
        beam(g, [sx * legX, H - 3.2, -span / 2], [sx * legX, H - 3.2, span / 2], 0.3, steel); // high tie, portal open
        beam(g, [sx * legX, H - 3.2, -span / 2], [sx * legX, H + 0.4, -span / 4], 0.2, steel);
        beam(g, [sx * legX, H - 3.2, span / 2], [sx * legX, H + 0.4, span / 4], 0.2, steel);
        box(g, sx * legX, H + 0.7, 0, 0.8, 1.5, span + 2.6, steel); // main girder
        box(g, sx * legX, H - 0.12, 0, 0.34, 0.16, span + 2.2, mat('#8a9299', 0.35, 0.85)).castShadow = false; // trolley rail
        box(g, sx * (legX + 0.75), H + 1.5, 0, 0.7, 0.08, span + 2.2, dark).castShadow = false; // walkway
        for (let i = 0; i <= 10; i++) // railing posts + top rail
          cyl(g, sx * (legX + 1.08), H + 2.04, -span / 2 - 1 + i * (span + 2) / 10, 0.05, 1.0, mat('#8a9299', 0.45, 0.7)).castShadow = false;
        beam(g, [sx * (legX + 1.08), H + 2.54, -span / 2 - 1], [sx * (legX + 1.08), H + 2.54, span / 2 + 1], 0.05, mat('#8a9299', 0.45, 0.7)).castShadow = false;
      }
      for (const sz of [-1, 1]) box(g, 0, H + 0.7, sz * span / 2, legX * 2 + 0.8, 1.3, 0.8, steel);
      box(g, 0, H + 1.9, -span / 4, 3.3, 1.05, 7.0, mat('#b9beb9', 0.6, 0.28)); // machinery house
      for (let i = 0; i < 6; i++) box(g, 1.68, H + 1.95, -span / 4 - 3 + i * 1.2, 0.05, 0.55, 0.65, mat('#4c565e', 0.6, 0.4)).castShadow = false;
      cyl(g, -1.2, H + 2.9, -span / 4 - 2.6, 0.32, 0.95, mat('#5f6a71', 0.45, 0.7)); // exhaust, top 24.38
      box(g, -legX - 0.4, 3.4, -span / 2 + 2.2, 1.5, 2.6, 3.4, mat('#c9c4b4', 0.6, 0.3)); // power pack, far leg
      for (const dz of [-0.26, 0.26]) cyl(g, legX + 0.72, H / 2, span / 2 + dz, 0.055, H, mat('#7d868d', 0.45, 0.7)).castShadow = false;
      for (let i = 0; i < 26; i++) box(g, legX + 0.72, 0.7 + i * (H - 1) / 25, span / 2, 0.05, 0.05, 0.52, mat('#7d868d', 0.45, 0.7)).castShadow = false;
      sign(g, 0, H + 0.7, span / 2 + 0.46, 6.4, 1.25, opts.label || 'RTG-07');
      sign(g, 0, H + 0.7, -span / 2 - 0.46, 6.4, 1.25, opts.label || 'RTG-07', '#1d3a4a', '#ffffff', Math.PI);
      for (let i = 0; i < 8; i++) { // festoon cable sag
        const z0 = -span / 2 + i * span / 8, z1 = z0 + span / 8;
        beam(g, [-legX - 0.55, H + 0.2, z0], [-legX - 0.55, H - 0.75, (z0 + z1) / 2], 0.05, dark).castShadow = false;
        beam(g, [-legX - 0.55, H - 0.75, (z0 + z1) / 2], [-legX - 0.55, H + 0.2, z1], 0.05, dark).castShadow = false;
      }
      for (const fz of [-span / 3, 0, span / 3]) for (const sx of [-1, 1])
        box(g, sx * legX, H - 0.35, fz, 0.55, 0.22, 0.4, dark).castShadow = false;
      const trolley = new T.Group(); trolley.name = 'rtg-trolley'; g.add(trolley);
      box(trolley, 0, 0, 0, 4.6, 0.8, 3.4, dark);
      for (const dx of [-3.4, 3.4]) for (const dz of [-1.2, 1.2])
        cyl(trolley, dx, 0.28, dz, 0.42, 0.24, mat('#22282e', 0.5, 0.6), 'x');
      box(trolley, 2.9, -0.95, 0, 1.5, 1.75, 1.9, mat('#d8d4c8', 0.55, 0.25)); // operator cab
      box(trolley, 2.9, -1.5, 0, 1.54, 0.72, 1.94, glassMat());
      box(trolley, 3.68, -0.95, 0, 0.05, 1.1, 1.6, glassMat());
      const lift = new T.Group(); lift.name = 'rtg-lift'; trolley.add(lift);
      const spreader = createSpreader({}); lift.add(spreader);
      let carried = null;
      if (opts.carrying) {
        carried = createContainer40(opts.containerOpts || {});
        carried.position.set(0, -2.92, 0); lift.add(carried);
      }
      const cables = [];
      for (const dx of [-4.6, 4.6]) for (const dz of [-1, 1]) {
        const c = beam(trolley, [dx, -0.4, dz], [dx, -8.5, dz], 0.045, mat('#22282e', 0.6, 0.4));
        c.castShadow = false; cables.push({ mesh: c, dx, dz });
      }
      const state = { trolleyZ: opts.trolleyZ || 0, liftY: opts.liftY !== undefined ? opts.liftY : -9 };
      function setPose(trolleyZ, liftY) {
        state.trolleyZ = trolleyZ; state.liftY = liftY;
        trolley.position.set(0, H - 0.4, trolleyZ);
        lift.position.set(0, liftY, 0);
        for (const { mesh, dx, dz } of cables) {
          const top = -0.4, bot = liftY + 0.5, len = Math.max(0.2, top - bot);
          mesh.scale.set(0.045, len, 0.045);
          mesh.position.set(dx, (top + bot) / 2, dz);
          mesh.quaternion.identity();
        }
        return state;
      }
      setPose(state.trolleyZ, state.liftY);
      return finish(g, 'rtg', { length: span + 2.6, width: opts.carrying ? 12.94 : 9.9, height: 24.38 },
        'ground-centre between legs; travel X, trolley traverses Z across span; length axis = span (Z)',
        {
          span, girderUndersideY: H, trolleyCentreY: H - 0.4,
          legCentres: [[-legX, 0, -span / 2], [-legX, 0, span / 2], [legX, 0, -span / 2], [legX, 0, span / 2]],
          containerBottomY: '20.6 + liftY - 2.92 (when carrying)',
        },
        { span, H, trolley, lift, spreader, carried, state, setPose });
    }

    // ================= instancing =================
    // Generic helper: one InstancedMesh + pose-matrix API.
    // setMatrix(i, {position:[x,y,z], rotationY, scale}) or a THREE.Matrix4.
    function createInstanced(geometry, material, count) {
      const mesh = new T.InstancedMesh(geometry, material, count);
      mesh.castShadow = true; mesh.receiveShadow = true;
      const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
      function setMatrix(i, pose) {
        if (pose && pose.isMatrix4) { mesh.setMatrixAt(i, pose); }
        else {
          const p = (pose && pose.position) || [0, 0, 0];
          e.set(0, (pose && pose.rotationY) || 0, 0); q.setFromEuler(e);
          const s = (pose && pose.scale) || 1;
          m4.compose(new T.Vector3(p[0], p[1], p[2]), q,
            typeof s === 'number' ? new T.Vector3(s, s, s) : new T.Vector3(s[0], s[1], s[2]));
          mesh.setMatrixAt(i, m4);
        }
        mesh.instanceMatrix.needsUpdate = true;
      }
      return { mesh, count, setMatrix };
    }

    // Instanced ISO containers: the container is decomposed into part templates
    // (body/roof/doors/posts/castings/rails/rods); each template is ONE
    // InstancedMesh with count*N matrices, so draw calls stay ~8 regardless of N
    // (vs ~35 meshes per naive group). Pivot per instance = container
    // bottom-centre, same as createContainer40/20. Body tint via instanceColor.
    const BOX_COLORS = ['#2e6e6a', '#7a4a3a', '#3a5a7c', '#6e6a4a', '#5a4a6e', '#8a5a34', '#4a6e5e', '#96402f'];
    function createContainerInstances(opts = {}) {
      const count = opts.count || 1;
      const len = opts.length || CONT.len40, h = CONT.h, w = CONT.w;
      const variant = opts.variant || 0;
      const frame = mat('#2e3438', 0.48, 0.6);
      const bodyMat = new T.MeshStandardMaterial({ color: '#ffffff', map: containerTexture(variant), roughness: 0.58, metalness: 0.32 });
      bodyMat.envMapIntensity = 0.32;
      // part templates: [material, [[x,y,z,sx,sy,sz], ...] local part transforms]
      const posts = [], castings = [], rails = [], rods = [];
      for (const dx of [-1, 1]) for (const dz of [-1, 1]) {
        posts.push([dx * (len / 2 - 0.1), h / 2, dz * (w / 2 - 0.1), 0.2, h, 0.2]);
        for (const dy of [0.1, h - 0.1]) castings.push([dx * (len / 2 - 0.12), dy, dz * (w / 2 - 0.12), 0.24, 0.2, 0.24]);
      }
      for (const side of [-1, 1]) {
        rails.push([0, h - 0.08, side * (w / 2 - 0.025), len - 0.2, 0.16, 0.05]);
        rails.push([0, 0.09, side * (w / 2 - 0.025), len - 0.2, 0.18, 0.05]);
      }
      for (const dz of [-0.88, -0.32, 0.32, 0.88]) rods.push([len / 2 - 0.005, h / 2, dz, 0.055, h - 0.34, 0.055]);
      const templates = [
        { name: 'body', material: bodyMat, parts: [[0, h / 2, 0, len - 0.1, h - 0.06, w - 0.08]], tint: true },
        { name: 'roof', material: mat('#9aa0a2', 0.8, 0.18), parts: [[0, h - 0.02, 0, len - 0.24, 0.04, w - 0.24]] },
        { name: 'doors', material: containerMaterial('#cfd4d2', (variant + 1) % 3), parts: [
          [len / 2 - 0.045, h / 2, 0, 0.05, h - 0.18, w - 0.16],
          [-len / 2 + 0.045, h / 2, 0, 0.05, h - 0.18, w - 0.16]] },
        { name: 'posts', material: frame, parts: posts },
        { name: 'castings', material: mat('#333b42', 0.45, 0.7), parts: castings },
        { name: 'rails', material: frame, parts: rails },
        { name: 'rods', material: mat('#b9c0c6', 0.32, 0.85), parts: rods },
      ];
      const g = new T.Group();
      const meshes = templates.map(tpl => {
        const im = new T.InstancedMesh(unitBox, tpl.material, count * tpl.parts.length);
        im.name = 'instanced-' + tpl.name;
        im.castShadow = true; im.receiveShadow = true;
        im.frustumCulled = false;
        g.add(im);
        return im;
      });
      const poses = new Array(count).fill(null);
      const m4 = new T.Matrix4(), local = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
      const col = new T.Color();
      function setMatrix(i, pose) {
        poses[i] = pose;
        if (pose && pose.isMatrix4) m4.copy(pose);
        else {
          const p = (pose && pose.position) || [0, 0, 0];
          e.set(0, (pose && pose.rotationY) || 0, 0); q.setFromEuler(e);
          m4.compose(new T.Vector3(p[0], p[1], p[2]), q, new T.Vector3(1, 1, 1));
        }
        templates.forEach((tpl, ti) => {
          tpl.parts.forEach((part, pi) => {
            local.compose(new T.Vector3(part[0], part[1], part[2]),
              new T.Quaternion(), new T.Vector3(part[3], part[4], part[5]));
            meshes[ti].setMatrixAt(i * tpl.parts.length + pi, m4.clone().multiply(local));
          });
          meshes[ti].instanceMatrix.needsUpdate = true;
        });
      }
      function setColor(i, color) {
        col.set(color);
        templates.forEach((tpl, ti) => {
          if (!tpl.tint) return;
          tpl.parts.forEach((_, pi) => meshes[ti].setColorAt(i * tpl.parts.length + pi, col));
          if (meshes[ti].instanceColor) meshes[ti].instanceColor.needsUpdate = true;
        });
      }
      for (let i = 0; i < count; i++) {
        setMatrix(i, { position: [0, 0, 0] });
        setColor(i, (opts.colors && opts.colors[i % opts.colors.length]) || BOX_COLORS[i % BOX_COLORS.length]);
      }
      return finish(g, 'containerInstances',
        { length: len, width: w, height: h },
        'per-instance bottom-centre, same as createContainer',
        { topCentre: [0, h, 0] },
        { count, meshes, drawCalls: meshes.length, setMatrix, setColor, poses });
    }

    // ================= measurement helpers =================
    function measure(group) {
      group.updateWorldMatrix(true, true);
      const b = new T.Box3().setFromObject(group);
      const size = b.getSize(new T.Vector3()), centre = b.getCenter(new T.Vector3());
      let meshes = 0, instancedMeshes = 0, instances = 0;
      group.traverse(o => {
        if (o.isInstancedMesh) { instancedMeshes++; instances += o.count; }
        else if (o.isMesh) meshes++;
      });
      return {
        size: [size.x, size.y, size.z], centre: [centre.x, centre.y, centre.z],
        min: [b.min.x, b.min.y, b.min.z], max: [b.max.x, b.max.y, b.max.z],
        meshes, instancedMeshes, instances,
      };
    }

    return {
      version: '1.0.0',
      CONT, BOX_COLORS,
      createContainer, createContainer20, createContainer40,
      createCab, createTrailer, createTruck, createCar,
      createGate, createSpreader, createRTG,
      createInstanced, createContainerInstances,
      measure,
      _internals: { mat, box, cyl, beam, sign, wheel, containerMaterial, containerTexture, hazardMaterial, glassMat },
    };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = createPortObjects;
  global.createPortObjects = createPortObjects;
  if (global.THREE) global.PortObjects = createPortObjects(global.THREE);
})(typeof window !== 'undefined' ? window : globalThis);
