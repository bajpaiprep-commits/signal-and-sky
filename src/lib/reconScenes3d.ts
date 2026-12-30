import * as THREE from 'three';

export interface Hotspot3D {
  pos: THREE.Vector3;
  label: string;
  cls: '' | 'thermal' | 'cyan';
}

export interface BuiltScene3D {
  group: THREE.Group;
  hotspots: Hotspot3D[];
  update: (timeline: number, elapsed: number, showThermal: boolean, showVectors: boolean) => void;
}

const AMBER_HEX = 0xffb347;
const GOLD_HEX = 0xffd580;
const CYAN_HEX = 0x56e4ff;
const HOT_HEX = 0xff6230;
const WATER_HEX = 0x1ca3c4;

function holoMat(color: number, opacity = 0.22): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.28,
    transparent: true,
    opacity,
    roughness: 0.35,
    metalness: 0.2,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

function edgeMat(color: number, opacity = 0.78): THREE.LineBasicMaterial {
  return new THREE.LineBasicMaterial({ color, transparent: true, opacity });
}

function addHoloMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  color = AMBER_HEX,
  opacity = 0.2,
  edgeColor = GOLD_HEX,
  edgeOpacity = 0.72,
): THREE.Group {
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(geo, holoMat(color, opacity));
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 18), edgeMat(edgeColor, edgeOpacity));
  g.add(mesh, edges);
  parent.add(g);
  return g;
}

function makeTower(
  w: number,
  h: number,
  d: number,
  x: number,
  z: number,
  opts?: { spire?: boolean; stepped?: boolean; bands?: number; color?: number; edgeColor?: number },
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const col = opts?.color ?? AMBER_HEX;
  const eCol = opts?.edgeColor ?? GOLD_HEX;

  const base = addHoloMesh(group, new THREE.BoxGeometry(w, h, d), col, 0.16, eCol, 0.68);
  base.position.y = h / 2;

  // Lit floor bands for architectural depth
  const bandCount = opts?.bands ?? Math.max(2, Math.floor(h / 1.4));
  for (let i = 1; i < bandCount; i++) {
    const y = (h * i) / bandCount;
    const bandGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(w * 1.01, 0.04, d * 1.01));
    const band = new THREE.LineSegments(bandGeo, edgeMat(eCol, 0.32));
    band.position.y = y;
    group.add(band);
  }

  let topY = h;
  if (opts?.stepped) {
    const crownH = h * 0.22;
    const crown = addHoloMesh(group, new THREE.BoxGeometry(w * 0.62, crownH, d * 0.62), col, 0.22, eCol, 0.8);
    crown.position.y = h + crownH / 2;
    topY = h + crownH;
  }

  if (opts?.spire) {
    const spireH = Math.max(1.2, h * 0.24);
    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.08, spireH, 6),
      new THREE.MeshBasicMaterial({ color: CYAN_HEX, transparent: true, opacity: 0.9 }),
    );
    spire.position.y = topY + spireH / 2;
    group.add(spire);
    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
    );
    tip.position.y = topY + spireH;
    group.add(tip);
  }

  return group;
}

function makeArcTube(
  start: THREE.Vector3,
  end: THREE.Vector3,
  height: number,
  color: number,
): THREE.Mesh {
  const mid = start.clone().lerp(end, 0.5);
  mid.y += height;
  const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
  const geo = new THREE.TubeGeometry(curve, 36, 0.075, 6, false);
  return new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.82 }),
  );
}

function makeShockRings(center: THREE.Vector3, color: number, count = 3): { group: THREE.Group; update: (t: number) => void } {
  const group = new THREE.Group();
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < count; i++) {
    const geo = new THREE.TorusGeometry(1, 0.055, 8, 56);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(center.x, Math.max(0.15, center.y * 0.15) + i * 0.25, center.z);
    group.add(mesh);
    rings.push(mesh);
  }
  const update = (t: number) => {
    rings.forEach((r, idx) => {
      const p = (t * 0.85 + idx / count) % 1;
      const scale = 0.8 + p * 8.5;
      r.scale.set(scale, 1, scale);
      (r.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85;
    });
  };
  return { group, update };
}

function makeThermalDome(center: THREE.Vector3, baseRadius: number, color = HOT_HEX): { group: THREE.Group; update: (t: number, elapsed: number) => void } {
  const group = new THREE.Group();
  group.position.copy(center);

  const domeGeo = new THREE.SphereGeometry(baseRadius, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2);
  const domeMesh = new THREE.Mesh(
    domeGeo,
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }),
  );
  const domeWire = new THREE.LineSegments(
    new THREE.WireframeGeometry(domeGeo),
    edgeMat(color, 0.28),
  );

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffe4b3, transparent: true, opacity: 0.82 }),
  );
  core.position.y = 0.7;

  const glowLight = new THREE.PointLight(color, 18, 22, 1.5);
  glowLight.position.y = 1.6;

  group.add(domeMesh, domeWire, core, glowLight);

  const update = (t: number, elapsed: number) => {
    const s = 0.82 + 0.34 * Math.sin(t * Math.PI) + 0.04 * Math.sin(elapsed * 2.5);
    domeMesh.scale.set(s, s * 0.85, s);
    domeWire.scale.set(s, s * 0.85, s);
    const cs = 0.8 + 0.35 * Math.sin(elapsed * 3.8);
    core.scale.setScalar(cs);
  };
  return { group, update };
}

function makeParticlePlume(count: number, radius: number, maxH: number, color: number): { points: THREE.Points; update: (elapsed: number) => void } {
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * radius;
    positions[i * 3] = Math.cos(ang) * r;
    positions[i * 3 + 1] = Math.random() * maxH;
    positions[i * 3 + 2] = Math.sin(ang) * r;
    speeds[i] = 0.3 + Math.random() * 0.9;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({ color, size: 0.16, transparent: true, opacity: 0.72, depthWrite: false });
  const points = new THREE.Points(geo, mat);

  const update = (elapsed: number) => {
    const arr = geo.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] = (arr[i * 3 + 1] + 0.018 * speeds[i]) % maxH;
      const sway = Math.sin(elapsed * 0.7 + i) * 0.004;
      arr[i * 3] += sway;
    }
    geo.attributes.position.needsUpdate = true;
  };
  return { points, update };
}

export function buildReconScene(
  caseId: string,
  meta: { lkoTemp: number; lkoAqi: number; maxKp: number },
): BuiltScene3D {
  const group = new THREE.Group();
  const vectorGroup = new THREE.Group();
  const thermalGroup = new THREE.Group();
  group.add(vectorGroup, thermalGroup);

  // Shared holographic base platform ring
  const basePlate = new THREE.Mesh(
    new THREE.RingGeometry(11.8, 12.15, 72),
    new THREE.MeshBasicMaterial({ color: AMBER_HEX, transparent: true, opacity: 0.45, side: THREE.DoubleSide }),
  );
  basePlate.rotation.x = -Math.PI / 2;
  basePlate.position.y = 0.02;
  group.add(basePlate);

  const innerRing = new THREE.Mesh(
    new THREE.RingGeometry(6.8, 6.95, 64),
    new THREE.MeshBasicMaterial({ color: CYAN_HEX, transparent: true, opacity: 0.28, side: THREE.DoubleSide }),
  );
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.02;
  group.add(innerRing);

  const grid = new THREE.GridHelper(28, 28, 0x4ad8f5, 0x7c541f);
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.34;
  group.add(grid);

  const updaters: Array<(t: number, elapsed: number) => void> = [];
  let hotspots: Hotspot3D[] = [];

  if (caseId === 'lucknow') {
    // 1. Winding Gomti River translucent ribbon
    const riverPts = [
      new THREE.Vector3(-12, 0.06, -7),
      new THREE.Vector3(-5, 0.06, -2.5),
      new THREE.Vector3(0, 0.06, 0.8),
      new THREE.Vector3(6, 0.06, 2.2),
      new THREE.Vector3(12, 0.06, 6.8),
    ];
    const riverCurve = new THREE.CatmullRomCurve3(riverPts);
    const riverTube = new THREE.Mesh(
      new THREE.TubeGeometry(riverCurve, 48, 0.85, 6, false),
      new THREE.MeshBasicMaterial({ color: WATER_HEX, transparent: true, opacity: 0.38 }),
    );
    riverTube.scale.y = 0.08;
    group.add(riverTube);

    // 2 cable-stayed bridges across Gomti
    for (const u of [0.35, 0.65]) {
      const p = riverCurve.getPoint(u);
      const deck = addHoloMesh(group, new THREE.BoxGeometry(0.9, 0.2, 3.2), CYAN_HEX, 0.25, CYAN_HEX, 0.85);
      deck.position.set(p.x, 0.55, p.z);
      deck.rotation.y = 0.45;
      const pylon = addHoloMesh(group, new THREE.BoxGeometry(0.25, 2.2, 0.25), GOLD_HEX, 0.3, GOLD_HEX, 0.9);
      pylon.position.set(p.x, 1.1, p.z);
    }

    // 2. Monumental Domed Heritage Complex (Bara Imambara / Vidhan Sabha inspired)
    const monument = new THREE.Group();
    monument.position.set(-2.4, 0, -2.6);
    addHoloMesh(monument, new THREE.BoxGeometry(4.8, 1.1, 3.1), AMBER_HEX, 0.22, GOLD_HEX, 0.82).position.y = 0.55;
    addHoloMesh(monument, new THREE.BoxGeometry(3.4, 1.2, 2.2), AMBER_HEX, 0.2, GOLD_HEX, 0.85).position.y = 1.7;
    const dome = addHoloMesh(monument, new THREE.SphereGeometry(1.05, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), GOLD_HEX, 0.28, 0xfff0c4, 0.9);
    dome.position.y = 2.3;
    for (const [mx, mz] of [[-2.1, -1.2], [2.1, -1.2], [-2.1, 1.2], [2.1, 1.2]]) {
      const minaret = addHoloMesh(monument, new THREE.CylinderGeometry(0.18, 0.26, 3.2, 8), GOLD_HEX, 0.24, GOLD_HEX, 0.85);
      minaret.position.set(mx, 1.6, mz);
    }
    group.add(monument);

    // 3. Hazratganj & Gomti Nagar skyline towers
    group.add(
      makeTower(1.9, 6.2, 1.9, 3.2, -3.2, { stepped: true, spire: true }),
      makeTower(2.2, 5.1, 1.8, 5.6, -1.4, { stepped: true }),
      makeTower(1.5, 4.4, 1.5, 2.0, -5.8, { spire: true }),
      makeTower(1.8, 3.8, 1.8, 6.2, -4.4),
      makeTower(2.0, 5.6, 1.6, 4.2, 4.4, { stepped: true, spire: true, color: CYAN_HEX, edgeColor: CYAN_HEX }),
      makeTower(1.6, 4.0, 1.6, 7.0, 3.8, { color: CYAN_HEX, edgeColor: CYAN_HEX }),
      makeTower(1.4, 3.2, 1.4, -0.4, -6.2),
      makeTower(1.7, 3.6, 1.7, -5.6, -4.8),
      makeTower(1.5, 2.8, 1.5, -7.2, 1.2),
    );

    // 4. Amausi Airport (LKO) runway & ATC tower
    const runway = addHoloMesh(group, new THREE.BoxGeometry(6.8, 0.08, 1.1), CYAN_HEX, 0.24, CYAN_HEX, 0.85);
    runway.position.set(-5.8, 0.04, 5.4);
    runway.rotation.y = 0.35;
    const atcBase = addHoloMesh(group, new THREE.CylinderGeometry(0.32, 0.45, 2.9, 8), AMBER_HEX, 0.26, GOLD_HEX, 0.9);
    atcBase.position.set(-4.2, 1.45, 6.9);
    const atcCab = addHoloMesh(group, new THREE.CylinderGeometry(0.68, 0.42, 0.72, 10), CYAN_HEX, 0.35, 0xa8f4ff, 0.95);
    atcCab.position.set(-4.2, 3.2, 6.9);

    // Thermal inversion dome + shock rings + particulate plume
    const domeObj = makeThermalDome(new THREE.Vector3(-0.5, 0, 0.2), 7.6, HOT_HEX);
    const rings = makeShockRings(new THREE.Vector3(-0.5, 0, 0.2), HOT_HEX, 3);
    const plume = makeParticlePlume(180, 9.0, 6.8, GOLD_HEX);
    thermalGroup.add(domeObj.group, rings.group, plume.points);
    updaters.push((t, e) => { domeObj.update(t, e); rings.update(t); plume.update(e); });

    // Vector flow arcs
    vectorGroup.add(
      makeArcTube(new THREE.Vector3(-5.8, 0.8, 5.4), new THREE.Vector3(3.2, 7.6, -3.2), 3.6, CYAN_HEX),
      makeArcTube(new THREE.Vector3(-2.4, 3.5, -2.6), new THREE.Vector3(4.2, 6.8, 4.4), 2.8, GOLD_HEX),
    );

    hotspots = [
      { pos: new THREE.Vector3(3.2, 8.2, -3.2), label: `HAZRATGANJ · ${meta.lkoTemp}°C`, cls: '' },
      { pos: new THREE.Vector3(-4.6, 4.6, 6.9), label: 'AMAUSI (LKO) FOG WATCH', cls: 'thermal' },
      { pos: new THREE.Vector3(5.6, 6.2, 4.4), label: `GOMTI NAGAR · AQI ${meta.lkoAqi}`, cls: 'cyan' },
      { pos: new THREE.Vector3(-2.4, 4.4, -2.6), label: 'BARA IMAMBARA / VIDHAN', cls: '' },
    ];
  } else if (caseId === 'cuba') {
    // Havana Harbor water + piers
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 10),
      new THREE.MeshBasicMaterial({ color: WATER_HEX, transparent: true, opacity: 0.24, side: THREE.DoubleSide }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0.03, 5.2);
    group.add(water);

    // Concrete seawall & 3 piers
    addHoloMesh(group, new THREE.BoxGeometry(20, 0.5, 1.2), CYAN_HEX, 0.2, CYAN_HEX, 0.72).position.set(0, 0.25, 0.2);
    for (const px of [-5.2, 0, 5.2]) {
      addHoloMesh(group, new THREE.BoxGeometry(1.6, 0.45, 5.2), AMBER_HEX, 0.2, GOLD_HEX, 0.75).position.set(px, 0.22, 3.0);
    }

    // Moored naval vessels
    for (const [sx, sz] of [[-3.6, 4.6], [3.6, 6.0]]) {
      const ship = new THREE.Group();
      ship.position.set(sx, 0.15, sz);
      addHoloMesh(ship, new THREE.BoxGeometry(4.2, 0.65, 1.1), CYAN_HEX, 0.24, CYAN_HEX, 0.85).position.y = 0.32;
      addHoloMesh(ship, new THREE.BoxGeometry(1.4, 0.9, 0.8), CYAN_HEX, 0.28, 0xc7f9ff, 0.9).position.set(-0.6, 1.1, 0);
      addHoloMesh(ship, new THREE.CylinderGeometry(0.05, 0.08, 1.6, 6), GOLD_HEX, 0.4, GOLD_HEX, 0.9).position.set(-0.5, 2.2, 0);
      group.add(ship);
    }

    // Shipyard hangars & fuel storage tanks
    group.add(
      makeTower(4.2, 2.1, 2.4, -4.8, -3.0, { bands: 2 }),
      makeTower(3.6, 2.8, 2.4, 0.2, -3.2, { stepped: true, bands: 3 }),
      makeTower(3.8, 2.0, 2.2, 5.2, -3.0, { bands: 2 }),
    );
    for (const [tx, tz] of [[-7.6, -5.8], [-5.2, -6.2], [7.6, -5.4]]) {
      const tank = addHoloMesh(group, new THREE.CylinderGeometry(1.0, 1.0, 2.2, 18), AMBER_HEX, 0.2, GOLD_HEX, 0.78);
      tank.position.set(tx, 1.1, tz);
    }

    // 3 Gantry harbor cranes
    for (const cx of [-4.2, 0.8, 5.8]) {
      const crane = new THREE.Group();
      crane.position.set(cx, 0, -0.4);
      addHoloMesh(crane, new THREE.BoxGeometry(0.45, 4.8, 0.45), GOLD_HEX, 0.26, GOLD_HEX, 0.9).position.y = 2.4;
      addHoloMesh(crane, new THREE.BoxGeometry(0.35, 0.35, 4.6), GOLD_HEX, 0.26, GOLD_HEX, 0.9).position.set(0, 4.8, 1.4);
      group.add(crane);
    }

    // Precision strike blast dome & shock rings
    const blast = makeThermalDome(new THREE.Vector3(0.2, 0, -3.2), 5.2, HOT_HEX);
    const rings = makeShockRings(new THREE.Vector3(0.2, 0, -3.2), HOT_HEX, 4);
    const plume = makeParticlePlume(200, 4.2, 9.2, HOT_HEX);
    thermalGroup.add(blast.group, rings.group, plume.points);
    updaters.push((t, e) => { blast.update(t, e); rings.update(t); plume.update(e); });

    // Incoming trajectory + flight reroute arcs
    vectorGroup.add(
      makeArcTube(new THREE.Vector3(10.5, 8.8, -8.5), new THREE.Vector3(0.2, 2.6, -3.2), 3.2, HOT_HEX),
      makeArcTube(new THREE.Vector3(8.5, 7.6, -10.2), new THREE.Vector3(-4.2, 2.1, -3.0), 3.8, HOT_HEX),
      makeArcTube(new THREE.Vector3(-11.0, 5.8, 6.2), new THREE.Vector3(11.0, 5.8, 5.6), 4.2, CYAN_HEX),
    );

    hotspots = [
      { pos: new THREE.Vector3(0.2, 6.2, -3.2), label: 'IMPACT · HAVANA PORT', cls: 'thermal' },
      { pos: new THREE.Vector3(7.6, 5.4, -5.4), label: 'UNSC LEGALITY DISPUTE', cls: '' },
      { pos: new THREE.Vector3(-5.8, 6.4, 5.6), label: 'FAA AIRSPACE REROUTE', cls: 'cyan' },
    ];
  } else if (caseId === 'gemini') {
    // 8 Datacenter server rack blades in two rows
    for (let i = 0; i < 4; i++) {
      const x = -5.4 + i * 3.6;
      group.add(
        makeTower(1.8, 5.8, 1.3, x, -4.0, { bands: 7, color: CYAN_HEX, edgeColor: CYAN_HEX }),
        makeTower(1.8, 5.0, 1.3, x, 4.0, { bands: 6, color: AMBER_HEX, edgeColor: GOLD_HEX }),
      );
    }

    // 2 Hyperboloid-like cooling towers
    for (const [cx, cz] of [[-9.2, 0], [9.2, 0]]) {
      const ct = addHoloMesh(group, new THREE.CylinderGeometry(1.1, 1.7, 4.6, 18, 1, true), CYAN_HEX, 0.14, CYAN_HEX, 0.7);
      ct.position.set(cx, 2.3, cz);
    }

    // Central floating rotating neural core gimbal
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 3.6, 0);
    const torusA = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.1, 10, 48),
      new THREE.MeshBasicMaterial({ color: GOLD_HEX, transparent: true, opacity: 0.88 }),
    );
    const torusB = new THREE.Mesh(
      new THREE.TorusGeometry(1.65, 0.08, 10, 48),
      new THREE.MeshBasicMaterial({ color: CYAN_HEX, transparent: true, opacity: 0.88 }),
    );
    const kernel = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.95, 1),
      new THREE.MeshBasicMaterial({ color: HOT_HEX, wireframe: true, transparent: true, opacity: 0.9 }),
    );
    coreGroup.add(torusA, torusB, kernel);
    group.add(coreGroup);

    const breach = makeThermalDome(new THREE.Vector3(0, 2.2, 0), 3.6, HOT_HEX);
    const rings = makeShockRings(new THREE.Vector3(0, 0, 0), HOT_HEX, 3);
    const plume = makeParticlePlume(160, 5.5, 8.2, CYAN_HEX);
    thermalGroup.add(breach.group, rings.group, plume.points);

    vectorGroup.add(
      makeArcTube(new THREE.Vector3(-10.5, 6.2, -6.5), new THREE.Vector3(0, 3.8, 0), 2.8, HOT_HEX),
      makeArcTube(new THREE.Vector3(0, 3.8, 0), new THREE.Vector3(10.5, 5.2, 6.2), 2.6, CYAN_HEX),
    );

    updaters.push((t, e) => {
      torusA.rotation.x = e * 0.65;
      torusA.rotation.y = e * 0.42;
      torusB.rotation.y = -e * 0.8;
      torusB.rotation.z = e * 0.35;
      kernel.rotation.y = e * 1.2;
      breach.update(t, e);
      rings.update(t);
      plume.update(e);
    });

    hotspots = [
      { pos: new THREE.Vector3(0, 6.8, 0), label: 'EXFIL CORE · 2 GEMINI MODELS', cls: 'thermal' },
      { pos: new THREE.Vector3(-5.4, 6.4, -4.0), label: 'MODEL WEIGHT RACKS', cls: 'cyan' },
      { pos: new THREE.Vector3(9.2, 5.4, 0), label: 'CHIP EXPORT BILL SHOCK', cls: '' },
    ];
  } else {
    // India Jan 1 Digital Cutover — Central Sovereign Dome + 6 radial telecom/bank towers
    const hub = new THREE.Group();
    const hubBase = addHoloMesh(hub, new THREE.CylinderGeometry(2.6, 3.2, 1.4, 24), AMBER_HEX, 0.24, GOLD_HEX, 0.85);
    hubBase.position.y = 0.7;
    const hubDome = addHoloMesh(hub, new THREE.SphereGeometry(2.2, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2), GOLD_HEX, 0.26, 0xfff0c4, 0.92);
    hubDome.position.y = 1.4;
    const fw1 = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.08, 8, 56), new THREE.MeshBasicMaterial({ color: CYAN_HEX, transparent: true, opacity: 0.78 }));
    fw1.position.y = 2.6;
    const fw2 = new THREE.Mesh(new THREE.TorusGeometry(4.1, 0.06, 8, 56), new THREE.MeshBasicMaterial({ color: GOLD_HEX, transparent: true, opacity: 0.65 }));
    fw2.position.y = 2.6;
    hub.add(fw1, fw2);
    group.add(hub);

    const nodes = Array.from({ length: 6 }, (_, i) => {
      const ang = (i / 6) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(ang) * 7.8, 0, Math.sin(ang) * 7.8);
    });
    nodes.forEach((pos, i) => {
      const col = i % 2 === 0 ? CYAN_HEX : AMBER_HEX;
      const eCol = i % 2 === 0 ? 0xa5f3fc : GOLD_HEX;
      group.add(makeTower(1.4, i % 2 === 0 ? 5.2 : 4.2, 1.4, pos.x, pos.z, { spire: true, color: col, edgeColor: eCol }));
      vectorGroup.add(makeArcTube(new THREE.Vector3(pos.x, 4.6, pos.z), new THREE.Vector3(0, 3.6, 0), 2.4, col));
    });

    const rings = makeShockRings(new THREE.Vector3(0, 0, 0), CYAN_HEX, 3);
    const plume = makeParticlePlume(140, 8.2, 6.2, GOLD_HEX);
    thermalGroup.add(rings.group, plume.points);

    updaters.push((t, e) => {
      fw1.rotation.x = Math.PI / 2 + Math.sin(e * 0.6) * 0.35;
      fw1.rotation.z = e * 0.5;
      fw2.rotation.y = -e * 0.6;
      fw2.rotation.x = Math.PI / 3;
      rings.update(t);
      plume.update(e);
    });

    hotspots = [
      { pos: new THREE.Vector3(0, 5.8, 0), label: 'DOT SIM-BINDING CORE', cls: '' },
      { pos: new THREE.Vector3(-7.8, 5.8, 0), label: 'UPI ≤₹500 ALERT GAP', cls: 'thermal' },
      { pos: new THREE.Vector3(7.8, 6.0, 0), label: 'TRAI 24H REBATE NODE', cls: 'cyan' },
    ];
  }

  return {
    group,
    hotspots,
    update: (timeline, elapsed, showThermal, showVectors) => {
      thermalGroup.visible = showThermal;
      vectorGroup.visible = showVectors;
      for (const u of updaters) u(timeline, elapsed);
    },
  };
}
