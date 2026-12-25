import * as THREE from 'three';

export interface SceneMaterials {
  crystal: THREE.MeshPhysicalMaterial;
  slateMetal: THREE.MeshStandardMaterial;
  champagneGold: THREE.MeshStandardMaterial;
  frostCeramic: THREE.MeshStandardMaterial;
  violetAccent: THREE.MeshStandardMaterial;
  pearlCore: THREE.MeshStandardMaterial;
  disposables: Array<THREE.BufferGeometry | THREE.Material>;
}

export function createSceneMaterials(isSoftwareGl: boolean): SceneMaterials {
  const crystal = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#dfe4f5'),
    roughness: 0.1,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    ior: 1.58,
    transmission: isSoftwareGl ? 0 : 0.72,
    thickness: 0.9,
    attenuationColor: new THREE.Color('#9ba9c2'),
    attenuationDistance: 1.8,
    transparent: true,
    opacity: isSoftwareGl ? 0.52 : 0.92,
  });

  const slateMetal = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#475577'),
    roughness: 0.32,
    metalness: 0.86,
  });

  const champagneGold = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d2c09a'),
    roughness: 0.24,
    metalness: 0.9,
  });

  const frostCeramic = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#eceaf0'),
    roughness: 0.58,
    metalness: 0.05,
  });

  const violetAccent = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#6f7ea3'),
    roughness: 0.38,
    metalness: 0.45,
  });

  const pearlCore = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f4f2f8'),
    emissive: new THREE.Color('#b6c2e2'),
    emissiveIntensity: 0.35,
    roughness: 0.18,
    metalness: 0.2,
  });

  return {
    crystal,
    slateMetal,
    champagneGold,
    frostCeramic,
    violetAccent,
    pearlCore,
    disposables: [crystal, slateMetal, champagneGold, frostCeramic, violetAccent, pearlCore],
  };
}

function trackGeo<T extends THREE.BufferGeometry>(mat: SceneMaterials, geo: T): T {
  mat.disposables.push(geo);
  return geo;
}

/**
 * Floating Ice-Crystal Astrolabe (Skills phase centerpiece)
 * Composite multi-part assembly: crystal core, collars, 3 gimbal rings, 6 finials.
 */
export function buildAstrolabe(mat: SceneMaterials): THREE.Group {
  const group = new THREE.Group();

  // Primary faceted crystal core
  const coreGeo = trackGeo(mat, new THREE.OctahedronGeometry(0.56, 0));
  coreGeo.scale(0.88, 1.24, 0.88);
  const core = new THREE.Mesh(coreGeo, mat.crystal);
  group.add(core);

  // Inner pearl heart
  const heartGeo = trackGeo(mat, new THREE.IcosahedronGeometry(0.22, 1));
  const heart = new THREE.Mesh(heartGeo, mat.pearlCore);
  group.add(heart);

  // Equatorial gold bezel collar
  const collarGeo = trackGeo(mat, new THREE.TorusGeometry(0.58, 0.025, 16, 48));
  const collar = new THREE.Mesh(collarGeo, mat.champagneGold);
  collar.rotation.x = Math.PI / 2;
  group.add(collar);

  // 3 tilted gimbal rings
  const ringConfigs: Array<[number, number, THREE.Material, number, number, number]> = [
    [0.92, 0.026, mat.slateMetal, 0.45, 0.2, 0],
    [1.16, 0.02, mat.champagneGold, -0.55, 0.4, 0.75],
    [1.38, 0.018, mat.slateMetal, 1.15, -0.35, 0.25],
  ];
  ringConfigs.forEach(([radius, tube, ringMat, rx, ry, rz], idx) => {
    const ringGeo = trackGeo(mat, new THREE.TorusGeometry(radius, tube, 14, 72));
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.set(rx, ry, rz);
    ring.name = `ring_${idx}`;
    group.add(ring);
  });

  // 6 sculpted diamond finial nodes on cardinal axes
  const finialGeo = trackGeo(mat, new THREE.OctahedronGeometry(0.08, 0));
  const axes: Array<[number, number, number]> = [
    [0, 1.16, 0],
    [0, -1.16, 0],
    [0.92, 0, 0],
    [-0.92, 0, 0],
    [0, 0, 0.92],
    [0, 0, -0.92],
  ];
  axes.forEach(([x, y, z]) => {
    const node = new THREE.Mesh(finialGeo, mat.champagneGold);
    node.position.set(x, y, z);
    group.add(node);
  });

  // Polar axis needle rods
  const rodGeo = trackGeo(mat, new THREE.CylinderGeometry(0.012, 0.012, 2.28, 12));
  const rod = new THREE.Mesh(rodGeo, mat.slateMetal);
  group.add(rod);

  return group;
}

/**
 * 01 · Health Drift AI — Double helix bio-architecture sculpture
 */
export function buildHealthDriftArtifact(mat: SceneMaterials): THREE.Group {
  const group = new THREE.Group();

  const strandPtsA: THREE.Vector3[] = [];
  const strandPtsB: THREE.Vector3[] = [];
  const turns = 1.65;
  const height = 1.9;
  const radius = 0.44;
  const steps = 40;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI * 2 * turns;
    const y = (t - 0.5) * height;
    strandPtsA.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
    strandPtsB.push(
      new THREE.Vector3(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius)
    );
  }

  const curveA = new THREE.CatmullRomCurve3(strandPtsA);
  const curveB = new THREE.CatmullRomCurve3(strandPtsB);
  const tubeGeoA = trackGeo(mat, new THREE.TubeGeometry(curveA, 64, 0.045, 12, false));
  const tubeGeoB = trackGeo(mat, new THREE.TubeGeometry(curveB, 64, 0.045, 12, false));

  group.add(new THREE.Mesh(tubeGeoA, mat.slateMetal));
  group.add(new THREE.Mesh(tubeGeoB, mat.champagneGold));

  // Cross rungs + node beads
  const rungGeo = trackGeo(mat, new THREE.CylinderGeometry(0.016, 0.016, radius * 2, 10));
  const beadGeo = trackGeo(mat, new THREE.SphereGeometry(0.068, 14, 14));
  const rungCount = 8;

  for (let i = 0; i < rungCount; i++) {
    const t = (i + 0.5) / rungCount;
    const pA = curveA.getPointAt(t);
    const pB = curveB.getPointAt(t);
    const mid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);

    const rung = new THREE.Mesh(rungGeo, mat.frostCeramic);
    rung.position.copy(mid);
    rung.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3().subVectors(pB, pA).normalize()
    );
    group.add(rung);

    const beadA = new THREE.Mesh(beadGeo, i % 2 === 0 ? mat.crystal : mat.pearlCore);
    beadA.position.copy(pA);
    group.add(beadA);

    const beadB = new THREE.Mesh(beadGeo, i % 2 === 0 ? mat.pearlCore : mat.violetAccent);
    beadB.position.copy(pB);
    group.add(beadB);
  }

  // Framing halo ring
  const haloGeo = trackGeo(mat, new THREE.TorusGeometry(0.82, 0.016, 12, 64));
  const halo = new THREE.Mesh(haloGeo, mat.champagneGold);
  halo.rotation.set(0.35, 0.25, 0);
  group.add(halo);

  return group;
}

/**
 * 02 · CivicQ — Architectural isometric stepped monument & signal beacon
 */
export function buildCivicQArtifact(mat: SceneMaterials): THREE.Group {
  const group = new THREE.Group();

  // Helper to create beveled square slab
  const createBeveledSlab = (size: number, depth: number, bevel: number) => {
    const s = size / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-s, -s);
    shape.lineTo(s, -s);
    shape.lineTo(s, s);
    shape.lineTo(-s, s);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 2,
    });
    geo.rotateX(-Math.PI / 2);
    return trackGeo(mat, geo);
  };

  // Stepped civic plinth base
  const plinth1 = new THREE.Mesh(createBeveledSlab(1.18, 0.14, 0.03), mat.frostCeramic);
  plinth1.position.y = -0.78;
  group.add(plinth1);

  const plinth2 = new THREE.Mesh(createBeveledSlab(0.92, 0.12, 0.025), mat.slateMetal);
  plinth2.position.y = -0.6;
  group.add(plinth2);

  // 3 stepped civic pillars
  const pillars: Array<[number, number, number, number, THREE.Material]> = [
    [-0.24, -0.1, 0.28, 0.92, mat.frostCeramic],
    [0.24, -0.22, 0.26, 0.68, mat.violetAccent],
    [0.02, 0.22, 0.3, 1.18, mat.slateMetal],
  ];
  pillars.forEach(([x, z, w, h, pMat]) => {
    const p = new THREE.Mesh(createBeveledSlab(w, h, 0.022), pMat);
    p.position.set(x, -0.46, z);
    group.add(p);

    const cap = new THREE.Mesh(createBeveledSlab(w + 0.05, 0.04, 0.015), mat.champagneGold);
    cap.position.set(x, -0.46 + h + 0.02, z);
    group.add(cap);
  });

  // Floating civic crystal beacon
  const beaconGeo = trackGeo(mat, new THREE.OctahedronGeometry(0.18, 0));
  const beacon = new THREE.Mesh(beaconGeo, mat.crystal);
  beacon.position.set(0.02, 0.98, 0.22);
  group.add(beacon);

  // Orbiting signal ring
  const signalGeo = trackGeo(mat, new THREE.TorusGeometry(0.42, 0.015, 12, 56));
  const signal = new THREE.Mesh(signalGeo, mat.champagneGold);
  signal.rotation.x = Math.PI / 2;
  signal.position.set(0.02, 0.96, 0.22);
  group.add(signal);

  return group;
}

/**
 * 03 · Temple to Ayurveda — Sculpted botanical lotus mandala on lathed pedestal
 */
export function buildAyurvedaArtifact(mat: SceneMaterials): THREE.Group {
  const group = new THREE.Group();

  // Lathed pedestal base
  const profile = [
    new THREE.Vector2(0.0, -0.78),
    new THREE.Vector2(0.46, -0.78),
    new THREE.Vector2(0.42, -0.66),
    new THREE.Vector2(0.24, -0.58),
    new THREE.Vector2(0.16, -0.4),
    new THREE.Vector2(0.28, -0.26),
    new THREE.Vector2(0.32, -0.2),
    new THREE.Vector2(0.0, -0.2),
  ];
  const baseGeo = trackGeo(mat, new THREE.LatheGeometry(profile, 32));
  group.add(new THREE.Mesh(baseGeo, mat.slateMetal));

  // Beveled lotus petal shape
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.quadraticCurveTo(0.24, 0.28, 0, 0.72);
  petalShape.quadraticCurveTo(-0.24, 0.28, 0, 0);
  const petalGeo = trackGeo(
    mat,
    new THREE.ExtrudeGeometry(petalShape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.016,
      bevelSegments: 2,
    })
  );
  petalGeo.translate(0, 0, -0.0225);

  // Outer petal ring (8 petals)
  for (let i = 0; i < 8; i++) {
    const holder = new THREE.Group();
    holder.position.y = -0.2;
    holder.rotation.y = (i / 8) * Math.PI * 2;
    const petal = new THREE.Mesh(petalGeo, i % 2 === 0 ? mat.frostCeramic : mat.violetAccent);
    petal.rotation.x = 0.85;
    holder.add(petal);
    group.add(holder);
  }

  // Inner petal ring (6 smaller gold-rimmed petals)
  const innerPetalGeo = petalGeo.clone();
  innerPetalGeo.scale(0.68, 0.72, 0.85);
  trackGeo(mat, innerPetalGeo);
  for (let i = 0; i < 6; i++) {
    const holder = new THREE.Group();
    holder.position.y = -0.14;
    holder.rotation.y = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const petal = new THREE.Mesh(innerPetalGeo, mat.champagneGold);
    petal.rotation.x = 0.5;
    holder.add(petal);
    group.add(holder);
  }

  // Central faceted crystal seed
  const seedGeo = trackGeo(mat, new THREE.DodecahedronGeometry(0.22, 0));
  const seed = new THREE.Mesh(seedGeo, mat.crystal);
  seed.position.y = 0.14;
  group.add(seed);

  return group;
}

/**
 * 04 · Nayantara — Guiding celestial compass star with dual orbital rings
 */
export function buildNayantaraArtifact(mat: SceneMaterials): THREE.Group {
  const group = new THREE.Group();

  // Extruded 8-point guiding star
  const starShape = new THREE.Shape();
  const points = 8;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? (i % 4 === 0 ? 0.68 : 0.44) : 0.19;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();

  const starGeo = trackGeo(
    mat,
    new THREE.ExtrudeGeometry(starShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.025,
      bevelSegments: 2,
    })
  );
  starGeo.center();
  group.add(new THREE.Mesh(starGeo, mat.champagneGold));

  // Inner luminous pearl sphere
  const coreGeo = trackGeo(mat, new THREE.SphereGeometry(0.16, 24, 24));
  group.add(new THREE.Mesh(coreGeo, mat.pearlCore));

  // Dual tilted orbital rings
  const ring1Geo = trackGeo(mat, new THREE.TorusGeometry(0.92, 0.02, 14, 72));
  const ring1 = new THREE.Mesh(ring1Geo, mat.slateMetal);
  ring1.rotation.set(0.6, 0.3, 0);
  group.add(ring1);

  const ring2Geo = trackGeo(mat, new THREE.TorusGeometry(1.08, 0.014, 12, 72));
  const ring2 = new THREE.Mesh(ring2Geo, mat.crystal);
  ring2.rotation.set(-0.55, 0.85, 0.2);
  group.add(ring2);

  // 4 miniature satellite diamonds
  const satGeo = trackGeo(mat, new THREE.OctahedronGeometry(0.068, 0));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const sat = new THREE.Mesh(satGeo, i % 2 === 0 ? mat.crystal : mat.frostCeramic);
    sat.position.set(Math.cos(a) * 0.92, Math.sin(a) * 0.92 * 0.45, Math.sin(a) * 0.65);
    group.add(sat);
  }

  return group;
}

export interface SnowMoteField {
  mesh: THREE.InstancedMesh;
  seeds: Float32Array;
  count: number;
}

export function buildSnowMotes(count: number, mat: SceneMaterials): SnowMoteField {
  const geo = trackGeo(mat, new THREE.OctahedronGeometry(0.036, 0));
  const moteMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    roughness: 0.25,
    metalness: 0.15,
    transparent: true,
    opacity: 0.72,
  });
  mat.disposables.push(moteMat);

  const mesh = new THREE.InstancedMesh(geo, moteMat, count);
  mesh.frustumCulled = false;

  const seeds = new Float32Array(count * 5); // x, y, z, scale, phase
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const palette = ['#f4f2f8', '#e1dedf', '#c9d2e8', '#ffffff'];

  for (let i = 0; i < count; i++) {
    const x = (Math.random() - 0.5) * 16;
    const y = (Math.random() - 0.5) * 10;
    const z = (Math.random() - 0.5) * 10 - 1;
    const scale = 0.65 + Math.random() * 0.85;
    const phase = Math.random() * Math.PI * 2;

    seeds[i * 5 + 0] = x;
    seeds[i * 5 + 1] = y;
    seeds[i * 5 + 2] = z;
    seeds[i * 5 + 3] = scale;
    seeds[i * 5 + 4] = phase;

    dummy.position.set(x, y, z);
    dummy.scale.setScalar(scale);
    dummy.rotation.set(phase, phase * 0.7, 0);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);

    color.set(palette[i % palette.length]);
    mesh.setColorAt(i, color);
  }

  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();

  return { mesh, seeds, count };
}
