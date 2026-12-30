import * as THREE from 'three';

export interface Hotspot3D {
  pos: THREE.Vector3;
  label: string;
  cls: '' | 'thermal' | 'cyan';
}

export interface BuiltScene3D {
  group: THREE.Group;
  hotspots: Hotspot3D[];
  recommendedCam?: { pos: [number, number, number]; target: [number, number, number] };
  update: (timeline: number, elapsed: number, showThermal: boolean, showVectors: boolean) => void;
}

const AMBER_HEX = 0xffb347;
const GOLD_HEX = 0xffd580;
const CYAN_HEX = 0x56e4ff;
const HOT_HEX = 0xff5a36;
const WATER_HEX = 0x0f5f7a;
const EMERALD_HEX = 0x34d399;

function holoMat(color: number, opacity = 0.22): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.26,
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

function addExtrudedShape(
  parent: THREE.Object3D,
  pts: Array<[number, number]>,
  height: number,
  fillColor: number,
  edgeColor: number,
  opacity = 0.28,
): THREE.Group {
  const shape = new THREE.Shape();
  pts.forEach(([x, z], i) => {
    // Shape uses (x, y); rotated -PI/2 around X maps y -> -z, so pass -z here
    if (i === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  });
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);

  const g = new THREE.Group();
  const mesh = new THREE.Mesh(geo, holoMat(fillColor, opacity));
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), edgeMat(edgeColor, 0.88));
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
  const col = opts?.color ?? CYAN_HEX;
  const eCol = opts?.edgeColor ?? 0x99f6ff;

  const base = addHoloMesh(group, new THREE.BoxGeometry(w, h, d), col, 0.16, eCol, 0.72);
  base.position.y = h / 2;

  const bandCount = opts?.bands ?? Math.max(2, Math.floor(h / 1.2));
  for (let i = 1; i < bandCount; i++) {
    const y = (h * i) / bandCount;
    const bandGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(w * 1.01, 0.03, d * 1.01));
    const band = new THREE.LineSegments(bandGeo, edgeMat(eCol, 0.28));
    band.position.y = y;
    group.add(band);
  }

  let topY = h;
  if (opts?.stepped) {
    const crownH = h * 0.22;
    const crown = addHoloMesh(group, new THREE.BoxGeometry(w * 0.62, crownH, d * 0.62), col, 0.22, eCol, 0.84);
    crown.position.y = h + crownH / 2;
    topY = h + crownH;
  }

  if (opts?.spire) {
    const spireH = Math.max(1.2, h * 0.24);
    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.07, spireH, 6),
      new THREE.MeshBasicMaterial({ color: CYAN_HEX, transparent: true, opacity: 0.92 }),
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
  radius = 0.075,
): THREE.Mesh {
  const mid = start.clone().lerp(end, 0.5);
  mid.y += height;
  const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
  const geo = new THREE.TubeGeometry(curve, 44, radius, 6, false);
  return new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.86 }),
  );
}

function makeAnimatedArcDot(
  start: THREE.Vector3,
  end: THREE.Vector3,
  height: number,
  color: number,
  phaseOffset = 0,
): { mesh: THREE.Mesh; update: (t: number) => void } {
  const mid = start.clone().lerp(end, 0.5);
  mid.y += height;
  const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 12),
    new THREE.MeshBasicMaterial({ color }),
  );
  const update = (t: number) => {
    const u = (t + phaseOffset) % 1;
    mesh.position.copy(curve.getPoint(u));
  };
  return { mesh, update };
}

function makeShockRings(center: THREE.Vector3, color: number, count = 3, maxScale = 6.5): { group: THREE.Group; update: (t: number) => void } {
  const group = new THREE.Group();
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < count; i++) {
    const geo = new THREE.TorusGeometry(0.7, 0.05, 8, 56);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.72 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(center.x, Math.max(0.18, center.y) + i * 0.12, center.z);
    group.add(mesh);
    rings.push(mesh);
  }
  const update = (t: number) => {
    rings.forEach((r, idx) => {
      const p = (t * 0.75 + idx / count) % 1;
      const scale = 0.6 + p * maxScale;
      r.scale.set(scale, 1, scale);
      (r.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.78;
    });
  };
  return { group, update };
}

function makeThermalDome(center: THREE.Vector3, baseRadius: number, color = HOT_HEX): { group: THREE.Group; update: (t: number, elapsed: number) => void } {
  const group = new THREE.Group();
  group.position.copy(center);

  const domeGeo = new THREE.SphereGeometry(baseRadius, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const domeMesh = new THREE.Mesh(
    domeGeo,
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }),
  );
  const domeWire = new THREE.LineSegments(new THREE.WireframeGeometry(domeGeo), edgeMat(color, 0.24));
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffd8b3, transparent: true, opacity: 0.78 }),
  );
  core.position.y = 0.45;
  group.add(domeMesh, domeWire, core);

  const update = (t: number, elapsed: number) => {
    const s = 0.86 + 0.22 * Math.sin(t * Math.PI) + 0.03 * Math.sin(elapsed * 2.5);
    domeMesh.scale.set(s, s * 0.78, s);
    domeWire.scale.set(s, s * 0.78, s);
    core.scale.setScalar(0.85 + 0.25 * Math.sin(elapsed * 3.4));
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
    speeds[i] = 0.25 + Math.random() * 0.75;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({ color, size: 0.14, transparent: true, opacity: 0.65, depthWrite: false });
  const points = new THREE.Points(geo, mat);

  const update = (elapsed: number) => {
    const arr = geo.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] = (arr[i * 3 + 1] + 0.015 * speeds[i]) % maxH;
      arr[i * 3] += Math.sin(elapsed * 0.6 + i) * 0.003;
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

  const gridSize = caseId === 'cuba' ? 40 : 28;
  const grid = new THREE.GridHelper(gridSize, gridSize, 0x2e88a6, 0x203542);
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.3;
  group.add(grid);

  const updaters: Array<(t: number, elapsed: number) => void> = [];
  let hotspots: Hotspot3D[] = [];
  let recommendedCam: { pos: [number, number, number]; target: [number, number, number] } = {
    pos: [15.5, 11.5, 18.5],
    target: [0, 2.0, 0],
  };

  if (caseId === 'lucknow') {
    // CLEAN architectural 3D Lucknow (NO yellow dome, NO yellow ring, NO floating center ball!)
    const riverPts = [
      new THREE.Vector3(-12.5, 0.06, -7.2),
      new THREE.Vector3(-5.2, 0.06, -2.5),
      new THREE.Vector3(0, 0.06, 0.8),
      new THREE.Vector3(6.2, 0.06, 2.2),
      new THREE.Vector3(12.5, 0.06, 6.8),
    ];
    const riverCurve = new THREE.CatmullRomCurve3(riverPts);
    const riverTube = new THREE.Mesh(
      new THREE.TubeGeometry(riverCurve, 56, 0.9, 6, false),
      new THREE.MeshBasicMaterial({ color: 0x1eaed4, transparent: true, opacity: 0.45 }),
    );
    riverTube.scale.y = 0.08;
    group.add(riverTube);

    // 3 road corridors (Shaheed Path / Lohia Path / Ring Road inspired)
    const roadMat = new THREE.MeshBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.42 });
    const road1 = new THREE.Mesh(new THREE.BoxGeometry(24, 0.03, 0.32), roadMat);
    road1.position.set(0, 0.02, -3.2);
    const road2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 22), roadMat);
    road2.position.set(2.8, 0.02, 0);
    const road3 = new THREE.Mesh(new THREE.BoxGeometry(20, 0.03, 0.24), roadMat);
    road3.rotation.y = -0.35;
    road3.position.set(-1.5, 0.02, 4.4);
    group.add(road1, road2, road3);

    // 2 cable-stayed bridges across Gomti
    for (const u of [0.34, 0.66]) {
      const p = riverCurve.getPoint(u);
      const deck = addHoloMesh(group, new THREE.BoxGeometry(0.95, 0.18, 3.5), CYAN_HEX, 0.26, CYAN_HEX, 0.88);
      deck.position.set(p.x, 0.45, p.z);
      deck.rotation.y = 0.44;
      const pylon = addHoloMesh(group, new THREE.BoxGeometry(0.22, 2.2, 0.22), 0xe2e8f0, 0.32, CYAN_HEX, 0.9);
      pylon.position.set(p.x, 1.1, p.z);
    }

    // Bara Imambara / Vidhan Sabha heritage complex (crisp ivory/cyan holographic marble)
    const monument = new THREE.Group();
    monument.position.set(-2.6, 0, -2.6);
    addHoloMesh(monument, new THREE.BoxGeometry(4.8, 1.1, 3.1), EMERALD_HEX, 0.18, 0x99f6e4, 0.85).position.y = 0.55;
    addHoloMesh(monument, new THREE.BoxGeometry(3.4, 1.2, 2.2), EMERALD_HEX, 0.2, 0xa7f3d0, 0.88).position.y = 1.7;
    const dome = addHoloMesh(monument, new THREE.SphereGeometry(1.05, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), 0x99f6e4, 0.28, 0xe6fffa, 0.94);
    dome.position.y = 2.3;
    for (const [mx, mz] of [[-2.1, -1.2], [2.1, -1.2], [-2.1, 1.2], [2.1, 1.2]]) {
      const minaret = addHoloMesh(monument, new THREE.CylinderGeometry(0.18, 0.26, 3.3, 8), EMERALD_HEX, 0.22, 0xa7f3d0, 0.85);
      minaret.position.set(mx, 1.65, mz);
    }
    group.add(monument);

    // Hazratganj & Gomti Nagar skyline towers (clean cyan/blue architectural glass)
    group.add(
      makeTower(1.9, 6.2, 1.9, 3.2, -3.2, { stepped: true, spire: true, color: 0x38bdf8, edgeColor: 0xbae6fd }),
      makeTower(2.2, 5.1, 1.8, 5.8, -1.4, { stepped: true, color: 0x38bdf8, edgeColor: 0xbae6fd }),
      makeTower(1.5, 4.4, 1.5, 2.0, -5.8, { spire: true, color: 0x38bdf8, edgeColor: 0xbae6fd }),
      makeTower(1.8, 3.8, 1.8, 6.4, -4.4, { color: 0x0ea5e9, edgeColor: 0x7dd3fc }),
      makeTower(2.0, 5.6, 1.6, 4.2, 4.4, { stepped: true, spire: true, color: CYAN_HEX, edgeColor: 0xa5f3fc }),
      makeTower(1.6, 4.0, 1.6, 7.2, 3.8, { color: CYAN_HEX, edgeColor: 0xa5f3fc }),
      makeTower(1.4, 3.2, 1.4, -0.4, -6.2, { color: 0x38bdf8, edgeColor: 0xbae6fd }),
      makeTower(1.7, 3.6, 1.7, -5.6, -4.8, { color: 0x38bdf8, edgeColor: 0xbae6fd }),
      makeTower(1.5, 2.8, 1.5, -7.2, 1.2, { color: 0x0ea5e9, edgeColor: 0x7dd3fc }),
    );

    // Charbagh Rail Node (south-center)
    const rail = addHoloMesh(group, new THREE.BoxGeometry(3.8, 0.9, 1.8), 0xa78bfa, 0.22, 0xddd6fe, 0.88);
    rail.position.set(0.2, 0.45, 6.2);

    // Amausi Airport (LKO) runway & ATC tower
    const runway = addHoloMesh(group, new THREE.BoxGeometry(7.2, 0.08, 1.15), CYAN_HEX, 0.28, 0xe0f2fe, 0.92);
    runway.position.set(-6.0, 0.04, 5.6);
    runway.rotation.y = 0.34;
    const atcBase = addHoloMesh(group, new THREE.CylinderGeometry(0.32, 0.45, 3.0, 8), 0x38bdf8, 0.26, 0xbae6fd, 0.92);
    atcBase.position.set(-4.3, 1.5, 7.1);
    const atcCab = addHoloMesh(group, new THREE.CylinderGeometry(0.7, 0.42, 0.72, 10), CYAN_HEX, 0.36, 0xffffff, 0.95);
    atcCab.position.set(-4.3, 3.3, 7.1);

    // Subtle cool mist particles ONLY when "THERMAL/MIST" toggle is on (no yellow dome!)
    const mist = makeParticlePlume(120, 10.5, 2.4, 0x93c5fd);
    thermalGroup.add(mist.points);
    updaters.push((_t, e) => { mist.update(e); });

    // Clean flight corridor & transit vector arcs
    vectorGroup.add(
      makeArcTube(new THREE.Vector3(-6.0, 0.8, 5.6), new THREE.Vector3(3.2, 7.8, -3.2), 3.4, CYAN_HEX, 0.055),
      makeArcTube(new THREE.Vector3(0.2, 1.1, 6.2), new THREE.Vector3(4.2, 6.8, 4.4), 2.5, EMERALD_HEX, 0.055),
    );
    const flightDot = makeAnimatedArcDot(new THREE.Vector3(-6.0, 0.8, 5.6), new THREE.Vector3(3.2, 7.8, -3.2), 3.4, 0xffffff, 0);
    vectorGroup.add(flightDot.mesh);
    updaters.push((t) => flightDot.update(t));

    hotspots = [
      { pos: new THREE.Vector3(3.2, 8.2, -3.2), label: `HAZRATGANJ · ${meta.lkoTemp}°C`, cls: 'cyan' },
      { pos: new THREE.Vector3(-4.6, 4.8, 7.1), label: 'AMAUSI (LKO) AIRPORT', cls: 'cyan' },
      { pos: new THREE.Vector3(5.6, 6.2, 4.4), label: `GOMTI NAGAR · AQI ${meta.lkoAqi}`, cls: 'cyan' },
      { pos: new THREE.Vector3(-2.6, 4.4, -2.6), label: 'BARA IMAMBARA / VIDHAN', cls: '' },
      { pos: new THREE.Vector3(0.2, 1.8, 6.2), label: 'CHARBAGH RAIL HUB', cls: '' },
    ];
  } else if (caseId === 'cuba') {
    // FULL USA (FLORIDA + GULF COAST + KEYS) ↔ STRAITS OF FLORIDA ↔ ENTIRE CUBA ISLAND THEATER
    recommendedCam = { pos: [0, 17, 24], target: [0, 0.5, 0] };

    // Ocean plane (Straits of Florida & Caribbean)
    const ocean = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 32),
      new THREE.MeshBasicMaterial({ color: WATER_HEX, transparent: true, opacity: 0.22, side: THREE.DoubleSide }),
    );
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = 0.01;
    group.add(ocean);

    // 1. USA: Florida Peninsula + Gulf Coast + SE Georgia/Alabama edge (North/Left: z < -2)
    const usaPts: Array<[number, number]> = [
      [-15.5, -13.5], [0.5, -13.5], [1.4, -10.8], [2.2, -7.8], [2.8, -5.2],
      [2.2, -3.2], [1.2, -2.4], [0.1, -2.7], [-0.9, -4.0], [-1.7, -5.6],
      [-2.8, -7.4], [-4.8, -8.3], [-8.0, -8.1], [-11.5, -8.5], [-15.5, -9.2],
    ];
    addExtrudedShape(group, usaPts, 0.55, 0x3b82f6, 0x93c5fd, 0.34);

    // Florida Keys stepping stones
    const keysCoords: Array<[number, number]> = [[0.3, -2.0], [-0.7, -1.6], [-1.8, -1.3], [-3.0, -1.1]];
    for (const [kx, kz] of keysCoords) {
      addHoloMesh(group, new THREE.CylinderGeometry(0.28, 0.34, 0.22, 8), 0x60a5fa, 0.4, 0xbfdbfe, 0.9).position.set(kx, 0.11, kz);
    }

    // US Base & City markers (Miami, Homestead, NAS Key West)
    const miamiPos = new THREE.Vector3(1.6, 0.65, -4.6);
    const keyWestPos = new THREE.Vector3(-3.0, 0.45, -1.1);
    const carrierPos = new THREE.Vector3(-5.8, 0.25, 0.9);
    const pentagonArcEnd = new THREE.Vector3(-1.5, 5.2, -13.2);

    for (const p of [miamiPos, keyWestPos]) {
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.4, 8), new THREE.MeshBasicMaterial({ color: 0x60a5fa }));
      beacon.position.set(p.x, p.y + 0.5, p.z);
      group.add(beacon);
    }
    // Offshore US Naval Carrier Strike Group marker
    const carrier = new THREE.Group();
    carrier.position.copy(carrierPos);
    addHoloMesh(carrier, new THREE.BoxGeometry(2.4, 0.36, 0.65), 0x60a5fa, 0.4, 0xbfdbfe, 0.95);
    addHoloMesh(carrier, new THREE.BoxGeometry(0.45, 0.65, 0.35), 0x93c5fd, 0.5, 0xffffff, 0.95).position.set(0.35, 0.45, 0.18);
    group.add(carrier);

    // 2. ENTIRE CUBA ISLAND (South: z from +2.0 to +8.2, stretched West-to-East)
    const cubaPts: Array<[number, number]> = [
      [-10.2, 4.4], [-8.4, 3.3], [-6.2, 2.5], [-4.2, 2.1], [-2.0, 2.2],
      [0.4, 2.6], [2.8, 3.3], [5.4, 4.0], [7.8, 4.7], [9.8, 5.2],
      [10.2, 6.2], [8.8, 6.9], [6.4, 7.2], [3.6, 6.8], [1.2, 6.2],
      [-1.0, 5.6], [-3.4, 5.0], [-5.8, 4.8], [-8.2, 5.2], [-10.0, 5.1],
    ];
    addExtrudedShape(group, cubaPts, 0.62, 0xf59e0b, 0xfde68a, 0.3);

    // Havana Harbor landmark cluster & impact zone (NW Cuba coast)
    const havanaPos = new THREE.Vector3(-4.2, 0.62, 2.5);
    const santiagoPos = new THREE.Vector3(7.6, 0.62, 6.4);
    const gtmoPos = new THREE.Vector3(9.2, 0.62, 6.6);

    // Mini Havana harbor cranes/shipyard silhouette
    for (const dx of [-0.55, 0, 0.55]) {
      const b = addHoloMesh(group, new THREE.BoxGeometry(0.35, 0.95 + (dx === 0 ? 0.45 : 0), 0.35), HOT_HEX, 0.38, 0xffd8b3, 0.9);
      b.position.set(havanaPos.x + dx, havanaPos.y + 0.45, havanaPos.z);
    }
    const gtmoPin = addHoloMesh(group, new THREE.CylinderGeometry(0.18, 0.22, 1.0, 8), CYAN_HEX, 0.4, 0xffffff, 0.9);
    gtmoPin.position.set(gtmoPos.x, gtmoPos.y + 0.5, gtmoPos.z);

    // Bahamian bank / Caribbean neighbor context (right side)
    const bahamasPts: Array<[number, number]> = [[5.5, -2.5], [7.8, -3.1], [8.5, -2.0], [6.2, -1.6]];
    addExtrudedShape(group, bahamasPts, 0.2, 0x334155, 0x64748b, 0.25);

    // Precision strike blast dome & shock rings centered on Havana Harbor
    const blast = makeThermalDome(havanaPos, 2.6, HOT_HEX);
    const rings = makeShockRings(havanaPos, HOT_HEX, 4, 5.4);
    const plume = makeParticlePlume(120, 1.8, 5.2, HOT_HEX);
    plume.points.position.set(havanaPos.x, havanaPos.y, havanaPos.z);
    thermalGroup.add(blast.group, rings.group, plume.points);
    updaters.push((t, e) => { blast.update(t, e); rings.update(t); plume.update(e); });

    // Incoming US Strike Trajectory Arcs + animated ordnance dots + FAA Airspace Exclusion + UNSC Diplomatic Arc
    const arc1 = makeArcTube(keyWestPos, havanaPos, 3.2, HOT_HEX, 0.09);
    const arc2 = makeArcTube(carrierPos, havanaPos, 2.6, HOT_HEX, 0.075);
    const arc3 = makeArcTube(miamiPos, havanaPos, 4.4, 0xff9f43, 0.07);
    const unscArc = makeArcTube(havanaPos, pentagonArcEnd, 6.2, CYAN_HEX, 0.06);
    const d1 = makeAnimatedArcDot(keyWestPos, havanaPos, 3.2, 0xffedd5, 0);
    const d2 = makeAnimatedArcDot(carrierPos, havanaPos, 2.6, 0xffedd5, 0.45);
    const d3 = makeAnimatedArcDot(havanaPos, pentagonArcEnd, 6.2, CYAN_HEX, 0.2);

    // FAA exclusion ellipse around Havana
    const faaRingGeo = new THREE.TorusGeometry(3.8, 0.06, 8, 64);
    faaRingGeo.rotateX(Math.PI / 2);
    const faaRing = new THREE.Mesh(faaRingGeo, new THREE.MeshBasicMaterial({ color: CYAN_HEX, transparent: true, opacity: 0.72 }));
    faaRing.position.set(havanaPos.x, 1.2, havanaPos.z);

    vectorGroup.add(arc1, arc2, arc3, unscArc, d1.mesh, d2.mesh, d3.mesh, faaRing);
    updaters.push((t) => { d1.update(t); d2.update(t); d3.update(t); });

    hotspots = [
      { pos: new THREE.Vector3(-4.5, 2.0, -9.8), label: 'USA · FLORIDA COAST', cls: 'cyan' },
      { pos: new THREE.Vector3(1.6, 2.4, -4.6), label: 'MIAMI / HOMESTEAD', cls: 'cyan' },
      { pos: new THREE.Vector3(-3.0, 2.0, -1.1), label: 'NAS KEY WEST (90 MI)', cls: 'cyan' },
      { pos: new THREE.Vector3(-6.4, 1.4, 1.1), label: 'US CARRIER GROUP', cls: 'cyan' },
      { pos: new THREE.Vector3(-4.2, 4.0, 2.5), label: 'STRIKE · HAVANA HARBOR', cls: 'thermal' },
      { pos: new THREE.Vector3(2.8, 1.8, 5.2), label: 'CUBA (FULL ISLAND)', cls: '' },
      { pos: new THREE.Vector3(9.0, 2.1, 6.6), label: 'GUANTÁNAMO BAY', cls: 'cyan' },
      { pos: new THREE.Vector3(santiagoPos.x, 1.6, santiagoPos.z), label: 'SANTIAGO DE CUBA', cls: '' },
      { pos: new THREE.Vector3(-1.5, 5.6, -12.6), label: 'UNSC / WASHINGTON ARC', cls: '' },
    ];
  } else if (caseId === 'gemini') {
    for (let i = 0; i < 4; i++) {
      const x = -5.4 + i * 3.6;
      group.add(
        makeTower(1.8, 5.8, 1.3, x, -4.0, { bands: 7, color: CYAN_HEX, edgeColor: CYAN_HEX }),
        makeTower(1.8, 5.0, 1.3, x, 4.0, { bands: 6, color: 0x38bdf8, edgeColor: 0xbae6fd }),
      );
    }
    for (const [cx, cz] of [[-9.2, 0], [9.2, 0]]) {
      const ct = addHoloMesh(group, new THREE.CylinderGeometry(1.1, 1.7, 4.6, 18, 1, true), CYAN_HEX, 0.14, CYAN_HEX, 0.7);
      ct.position.set(cx, 2.3, cz);
    }

    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 3.6, 0);
    const torusA = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.1, 10, 48), new THREE.MeshBasicMaterial({ color: GOLD_HEX, transparent: true, opacity: 0.88 }));
    const torusB = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.08, 10, 48), new THREE.MeshBasicMaterial({ color: CYAN_HEX, transparent: true, opacity: 0.88 }));
    const kernel = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), new THREE.MeshBasicMaterial({ color: HOT_HEX, wireframe: true, transparent: true, opacity: 0.9 }));
    coreGroup.add(torusA, torusB, kernel);
    group.add(coreGroup);

    const rings = makeShockRings(new THREE.Vector3(0, 0.2, 0), HOT_HEX, 3, 7.2);
    const plume = makeParticlePlume(150, 5.5, 8.2, CYAN_HEX);
    thermalGroup.add(rings.group, plume.points);

    vectorGroup.add(
      makeArcTube(new THREE.Vector3(-10.5, 6.2, -6.5), new THREE.Vector3(0, 3.8, 0), 2.8, HOT_HEX),
      makeArcTube(new THREE.Vector3(0, 3.8, 0), new THREE.Vector3(10.5, 5.2, 6.2), 2.6, CYAN_HEX),
    );
    const exfilDot = makeAnimatedArcDot(new THREE.Vector3(0, 3.8, 0), new THREE.Vector3(10.5, 5.2, 6.2), 2.6, HOT_HEX, 0);
    vectorGroup.add(exfilDot.mesh);

    updaters.push((t, e) => {
      torusA.rotation.x = e * 0.65;
      torusA.rotation.y = e * 0.42;
      torusB.rotation.y = -e * 0.8;
      torusB.rotation.z = e * 0.35;
      kernel.rotation.y = e * 1.2;
      rings.update(t);
      plume.update(e);
      exfilDot.update(t);
    });

    hotspots = [
      { pos: new THREE.Vector3(0, 6.8, 0), label: 'EXFIL CORE · 2 GEMINI MODELS', cls: 'thermal' },
      { pos: new THREE.Vector3(-5.4, 6.4, -4.0), label: 'MODEL WEIGHT RACKS', cls: 'cyan' },
      { pos: new THREE.Vector3(9.2, 5.4, 0), label: 'CHIP EXPORT BILL SHOCK', cls: '' },
    ];
  } else {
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

    const rings = makeShockRings(new THREE.Vector3(0, 0.2, 0), CYAN_HEX, 3, 7.2);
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
    recommendedCam,
    update: (timeline, elapsed, showThermal, showVectors) => {
      thermalGroup.visible = showThermal;
      vectorGroup.visible = showVectors;
      for (const u of updaters) u(timeline, elapsed);
    },
  };
}
