/* PortObjects gallery — procedural objects, dimension labels, instancing demo.
 * Params: ?object=cab|trailer|truck|container20|container40|car|gate|rtg|
 *         instancing|all &t=<seconds turntable pose> &still=1
 *         &mode=instanced|naive   (instancing comparison)
 * Exposes window.__checks(), window.__metrics, window.ready for evidence runs.
 */
(function () {
  'use strict';
  const T = window.THREE, P = window.PortObjects;
  const params = new URLSearchParams(location.search);
  const objectName = params.get('object') || 'all';
  const still = params.get('still') === '1';
  const mode = params.get('mode') || 'instanced';
  let simT = parseFloat(params.get('t') || '2');

  const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(1920, 1080, false);
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  document.getElementById('stage').appendChild(renderer.domElement);

  const scene = new T.Scene();
  scene.fog = new T.Fog('#b2c4cb', 260, 900);
  const camera = new T.PerspectiveCamera(38, 1920 / 1080, 0.1, 2400);

  // R3.1 lighting basis: gradient sky + sun glow, PMREM env, warm sun, ACES.
  const SUN_DIR = new T.Vector3(-0.62, 0.52, 0.34).normalize();
  const skyMat = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { sunDir: { value: SUN_DIR } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: [
      'varying vec3 vDir; uniform vec3 sunDir;',
      'void main(){',
      '  float h = clamp(vDir.y, -0.08, 1.0);',
      '  vec3 col = mix(vec3(0.77,0.83,0.84), vec3(0.47,0.64,0.75), smoothstep(0.0,0.18,h));',
      '  col = mix(col, vec3(0.22,0.42,0.62), smoothstep(0.15,0.65,h));',
      '  float s = max(dot(normalize(vDir), sunDir), 0.0);',
      '  col += vec3(1.0,0.82,0.58) * (pow(s,350.0)*1.6 + pow(s,24.0)*0.28 + pow(s,4.0)*0.10);',
      '  col = mix(col, vec3(0.80,0.84,0.83), smoothstep(0.10,-0.05,vDir.y)*0.85);',
      '  gl_FragColor = vec4(col, 1.0);',
      '}',
    ].join('\n'),
  });
  const sky = new T.Mesh(new T.SphereGeometry(1100, 32, 16), skyMat);
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  try {
    const pmrem = new T.PMREMGenerator(renderer);
    const env = new T.Scene();
    env.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), skyMat));
    const eg = new T.Mesh(new T.CircleGeometry(48, 24), new T.MeshBasicMaterial({ color: '#6d7268' }));
    eg.rotation.x = -Math.PI / 2; eg.position.y = -4; env.add(eg);
    scene.environment = pmrem.fromScene(env, 0.06).texture;
    pmrem.dispose();
  } catch (e) { /* direct lights still carry the scene */ }
  scene.add(new T.HemisphereLight('#b8cdd9', '#5c6058', 0.42));
  const sun = new T.DirectionalLight('#ffe2b8', 2.75);
  sun.position.copy(SUN_DIR).multiplyScalar(220);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, near: 20, far: 520 });
  sun.shadow.bias = -0.00025; sun.shadow.normalBias = 0.05;
  scene.add(sun); scene.add(sun.target);
  const fill = new T.DirectionalLight('#b9cdd8', 0.32);
  fill.position.set(120, 70, -80); scene.add(fill);

  // concrete apron with expansion joints + wear (procedural canvas)
  function groundTex() {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#83807a'; g.fillRect(0, 0, 512, 512);
    let s = 4242; const R = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < 900; i++) {
      g.fillStyle = 'rgba(' + (60 + R() * 60 | 0) + ',' + (58 + R() * 55 | 0) + ',' + (52 + R() * 48 | 0) + ',' + (0.03 + R() * 0.07) + ')';
      g.fillRect(R() * 512, R() * 512, 2 + R() * 22, 2 + R() * 10);
    }
    for (let i = 0; i < 26; i++) { // tyre scuff arcs
      g.strokeStyle = 'rgba(38,38,38,' + (0.05 + R() * 0.1) + ')'; g.lineWidth = 3 + R() * 7;
      g.beginPath(); g.arc(R() * 512, R() * 512, 40 + R() * 150, R() * 6.3, R() * 6.3 + 0.8); g.stroke();
    }
    g.strokeStyle = 'rgba(45,47,45,0.65)'; g.lineWidth = 3;
    g.strokeRect(0, 0, 512, 512);
    const tex = new T.CanvasTexture(c);
    tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(30, 30);
    tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    return tex;
  }
  const ground = new T.Mesh(new T.PlaneGeometry(340, 340),
    new T.MeshStandardMaterial({ map: groundTex(), roughness: 0.92, metalness: 0.02 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const plain = new T.Mesh(new T.PlaneGeometry(2400, 2400), new T.MeshStandardMaterial({ color: '#77806f', roughness: 1 }));
  plain.rotation.x = -Math.PI / 2; plain.position.y = -0.06; scene.add(plain);

  // ---------- labels + footprint ----------
  function labelSprite(lines, scale = 1) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(16,34,44,0.88)';
    g.beginPath(); g.roundRect(6, 6, 1012, 244, 28); g.fill();
    g.strokeStyle = '#e3c878'; g.lineWidth = 5; g.stroke();
    g.textAlign = 'center';
    g.fillStyle = '#ffffff'; g.font = 'bold 74px system-ui, sans-serif';
    g.fillText(lines[0], 512, 104);
    g.fillStyle = '#e3c878'; g.font = 'bold 56px system-ui, sans-serif';
    g.fillText(lines[1] || '', 512, 190);
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(8.6 * scale, 2.15 * scale, 1); sp.renderOrder = 20;
    return sp;
  }
  function footprint(w, d, color = '#e3c878') {
    const pts = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2], [-w / 2, -d / 2]]
      .map(p => new T.Vector3(p[0], 0.04, p[1]));
    const line = new T.Line(new T.BufferGeometry().setFromPoints(pts),
      new T.LineBasicMaterial({ color, transparent: true, opacity: 0.95 }));
    return line;
  }
  const fmt = d => d.length.toFixed(2) + ' × ' + d.width.toFixed(2) + ' × ' + d.height.toFixed(2) + ' m';

  // ---------- object registry ----------
  const STACK = { bays: 4, rows: 3, tiers: 4 };
  STACK.count = STACK.bays * STACK.rows * STACK.tiers; // 48
  function stackPose(i) {
    const tier = i % STACK.tiers, row = Math.floor(i / STACK.tiers) % STACK.rows,
      bay = Math.floor(i / (STACK.tiers * STACK.rows));
    return { position: [(bay - (STACK.bays - 1) / 2) * 12.55, tier * 2.59, (row - (STACK.rows - 1) / 2) * 2.9] };
  }
  function buildInstancing() {
    const g = new T.Group(); g.name = 'instancing-' + mode;
    if (mode === 'naive') {
      for (let i = 0; i < STACK.count; i++) {
        const c = P.createContainer40({ color: P.BOX_COLORS[i % P.BOX_COLORS.length], detail: 'low', variant: i % 3 });
        const p = stackPose(i).position; c.position.set(p[0], p[1], p[2]); g.add(c);
      }
      g.userData = { kind: 'instancing', mode, count: STACK.count };
    } else {
      const inst = P.createContainerInstances({ count: STACK.count });
      for (let i = 0; i < STACK.count; i++) inst.userData.setMatrix(i, stackPose(i));
      g.add(inst);
      g.userData = { kind: 'instancing', mode, count: STACK.count, drawCalls: inst.userData.drawCalls };
    }
    return g;
  }
  const BUILDERS = {
    cab: () => P.createCab({ color: '#2e5f74' }),
    trailer: () => P.createTrailer({}),
    truck: () => P.createTruck({ containerOpts: { color: '#2e6e6a' } }),
    container20: () => P.createContainer20({ color: '#7a4a3a' }),
    container40: () => P.createContainer40({ color: '#2e6e6a' }),
    car: () => P.createCar({ color: '#5a7a8c' }),
    gate: () => P.createGate({ lanes: 1, barrierOpen: 0.25 }),
    rtg: () => P.createRTG({ span: 30, trolleyZ: 3.5, liftY: -8.5, carrying: true, containerOpts: { color: '#3a5a7c' } }),
    instancing: buildInstancing,
  };
  const TITLES = {
    cab: 'TRUCK CAB', trailer: 'TRAILER / CHASSIS', truck: 'ARTICULATED TRUCK',
    container20: 'CONTAINER 20FT', container40: 'CONTAINER 40FT', car: 'CAR',
    gate: 'GATE (NO CANOPY)', rtg: 'RTG span 30 m', instancing: 'INSTANCED STACK ×48',
  };
  // footprint (x,z) for labels/layout; gate/rtg length runs along Z
  function footOf(name, obj) {
    const d = obj.userData.dimensions;
    if (!d) return [52, 12];
    return (name === 'gate' || name === 'rtg') ? [d.width, d.length] : [d.length, d.width];
  }

  const root = new T.Group(); scene.add(root);
  const placed = [];
  function place(name, x, z, ry = 0, labelScale = 1) {
    const obj = BUILDERS[name]();
    obj.position.set(x, 0, z); obj.rotation.y = ry;
    root.add(obj);
    const [ow, od] = footOf(name, obj);
    let [fw, fd] = [ow, od]; if (Math.abs(Math.abs(ry) - Math.PI / 2) < 0.01) [fw, fd] = [fd, fw];
    const fp = footprint(ow, od); fp.position.set(x, 0, z); fp.rotation.y = ry; root.add(fp);
    const d = obj.userData.dimensions;
    const label = labelSprite([TITLES[name],
      name === 'instancing' ? STACK.count + ' × 40ft · mode=' + mode : fmt(d)], labelScale);
    const topY = name === 'instancing' ? STACK.tiers * 2.59 : d.height;
    label.position.set(x, topY + 1.9 * labelScale, z);
    root.add(label);
    placed.push({ name, obj, x, z, ry, fw, fd });
    return obj;
  }

  if (objectName === 'all') {
    place('rtg', -32, -12, 0, 1.25);
    place('gate', -6, -16, 0, 1.1);
    place('instancing', 30, -14, Math.PI / 2, 1.15);
    place('truck', -24, 16, 0, 1.05);
    place('cab', -38, 24, 0, 0.8);
    place('trailer', -20, 25, 0, 0.9);
    place('container40', -2, 24, 0, 0.9);
    place('container20', 9, 26, 0, 0.75);
    place('car', 17, 26, 0, 0.7);
  } else if (BUILDERS[objectName]) {
    place(objectName, 0, 0, 0, objectName === 'rtg' ? 1.3 : ['cab','car','container20'].includes(objectName) ? 0.78 : 1);
  } else {
    place('truck', 0, 0);
  }

  // ---------- camera fit + turntable pose(t) ----------
  const bbox = new T.Box3();
  for (const p of placed) bbox.union(new T.Box3().setFromObject(p.obj));
  const centre = bbox.getCenter(new T.Vector3()), size = bbox.getSize(new T.Vector3());
  const radius = Math.max(size.x, size.y * 1.6, size.z) * 0.5;
  function pose(t) {
    const ang = 0.72 + t * 0.14; // slow turntable, deterministic in t
    const dist = radius * 2.25 + 6;
    camera.position.set(
      centre.x + Math.sin(ang) * dist,
      centre.y + dist * 0.36,
      centre.z + Math.cos(ang) * dist);
    camera.lookAt(centre.x, Math.max(1.2, centre.y * 0.82), centre.z);
    const rtg = placed.find(p => p.name === 'rtg');
    if (rtg && objectName === 'rtg') rtg.obj.userData.setPose(Math.sin(t * 0.35) * 6, -8.5 + Math.sin(t * 0.5) * 1.6);
    const gate = placed.find(p => p.name === 'gate');
    if (gate && objectName === 'gate') gate.obj.userData.setBarrier(0.25 + 0.2 * Math.sin(t * 0.6));
  }

  let metrics = null;
  function renderOnce() {
    pose(simT);
    const t0 = performance.now();
    renderer.render(scene, camera);
    const elapsed = performance.now() - t0;
    metrics = {
      object: objectName, mode, t: simT, revision: 'port-objects-v1',
      renderer: (() => { const gl = renderer.getContext(); const ext = gl.getExtension('WEBGL_debug_renderer_info');
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); })(),
      triangles: renderer.info.render.triangles,
      calls: renderer.info.render.calls,
      elapsedMs: Math.round(elapsed * 10) / 10,
      count: objectName === 'instancing' ? STACK.count : undefined,
    };
    window.__metrics = metrics;
    return metrics;
  }

  // ---------- checks (assertions evaluated in-page) ----------
  window.__checks = function () {
    const asserts = [];
    const ok = (name, pass, detail) => asserts.push({ name, pass: !!pass, detail });
    const near = (a, b, tol = 0.06) => Math.abs(a - b) <= tol;
    // fresh builders, measured against declared envelope
    const samples = {
      cab: P.createCab({}), trailer: P.createTrailer({}),
      truck: P.createTruck({}), truckEmpty: P.createTruck({ container: false }),
      container20: P.createContainer20({}), container40: P.createContainer40({ reefer: true }),
      car: P.createCar({}), gate: P.createGate({}), gate4: P.createGate({ lanes: 4 }),
      rtg: P.createRTG({ carrying: true }), spreader: P.createSpreader({}),
    };
    for (const [name, obj] of Object.entries(samples)) {
      const m = P.measure(obj), d = obj.userData.dimensions;
      // length axis: X except gate/rtg where length runs along Z
      const alongZ = name.startsWith('gate') || name === 'rtg';
      const measLen = alongZ ? m.size[2] : m.size[0];
      const measWid = alongZ ? m.size[0] : m.size[2];
      ok(name + ' envelope = declared ' + fmt(d),
        near(measLen, d.length) && near(measWid, d.width) && near(m.size[1], d.height),
        { measured: m.size.map(v => Math.round(v * 1000) / 1000), declared: d });
      ok(name + ' pivot ground/bottom y=0', name === 'spreader' ? near(m.min[1], -0.62, 0.03) : near(m.min[1], 0, 0.02), m.min[1]);
    }
    const c20 = samples.container20.userData.dimensions, c40 = samples.container40.userData.dimensions;
    ok('ISO 20ft exact 6.06x2.44x2.59', c20.length === 6.06 && c20.width === 2.44 && c20.height === 2.59, c20);
    ok('ISO 40ft exact 12.2x2.44x2.59', c40.length === 12.2 && c40.width === 2.44 && c40.height === 2.59, c40);
    ok('truck overall 16.4, deck 1.54, slot centre',
      samples.truck.userData.dimensions.length === 16.4 &&
      samples.truck.userData.deckY === 1.54 &&
      samples.trailer.userData.anchors.slotCentre[1] === 1.54 &&
      samples.trailer.userData.anchors.kingpin[0] === 5.9, samples.truck.userData.anchors);
    ok('gate no canopy, deck 18 whole-vehicle',
      samples.gate.userData.canopy === false &&
      samples.gate.userData.anchors.weighbridgeDeck.length === 18, samples.gate.userData.futureCanopy);
    ok('rtg span/height/trolley stated',
      samples.rtg.userData.span === 30 && samples.rtg.userData.dimensions.height === 24.38 &&
      samples.rtg.userData.anchors.trolleyCentreY === 20.6, samples.rtg.userData.dimensions);
    ok('spreader twistlock plane -0.57, hang -2.92',
      samples.spreader.userData.anchors.twistlockPlaneY === -0.57 &&
      samples.spreader.userData.anchors.hangOffsetY === -2.92, samples.spreader.userData.anchors);
    // instancing: count, matrices, draw-call structure
    const inst = P.createContainerInstances({ count: STACK.count });
    for (let i = 0; i < STACK.count; i++) inst.userData.setMatrix(i, stackPose(i));
    const im = P.measure(inst);
    ok('instancing count 48, 7 instanced meshes',
      inst.userData.count === 48 && im.instancedMeshes === 7 && im.meshes === 0, im);
    ok('instancing stack envelope 50.2 x 8.4 x 10.36',
      near(im.size[0], 3 * 12.55 + 12.2, 0.1) && near(im.size[2], 2 * 2.9 + 2.44, 0.1) &&
      near(im.size[1], 4 * 2.59, 0.05), im.size);
    const naive = new T.Group();
    for (let i = 0; i < STACK.count; i++) {
      const c = P.createContainer40({ detail: 'low', variant: i % 3 });
      const p = stackPose(i).position; c.position.set(p[0], p[1], p[2]); naive.add(c);
    }
    const nm = P.measure(naive);
    ok('naive stack mesh count >> instanced (calls proxy)',
      nm.meshes > im.instancedMeshes * 20, { naiveMeshes: nm.meshes, instancedMeshes: im.instancedMeshes, instances: im.instances });
    // gallery layout AABB overlap (footprints, axis-aligned placements)
    let overlap = null;
    for (let i = 0; i < placed.length; i++) for (let j = i + 1; j < placed.length; j++) {
      const a = placed[i], b = placed[j];
      if (Math.abs(a.x - b.x) < (a.fw + b.fw) / 2 && Math.abs(a.z - b.z) < (a.fd + b.fd) / 2)
        overlap = a.name + ' vs ' + b.name;
    }
    ok('gallery layout footprints do not overlap', !overlap, overlap || placed.map(p => p.name).join(','));
    return { allPass: asserts.every(a => a.pass), asserts };
  };

  document.getElementById('label').textContent =
    ' — ' + (TITLES[objectName] || objectName) + (objectName === 'instancing' ? ' (' + mode + ')' : '');
  window.__setT = t => { simT = t; return renderOnce(); };
  renderOnce();
  window.ready = true;
  if (!still) {
    const t0 = performance.now();
    (function loop(now) {
      simT = 2 + (now - t0) / 1000;
      renderOnce();
      requestAnimationFrame(loop);
    })(t0);
  }
})();
