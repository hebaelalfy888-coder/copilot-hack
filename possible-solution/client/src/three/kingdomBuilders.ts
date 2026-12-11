import * as THREE from 'three';
import { createPortalEnergyMaterial, createRuneRingMaterial } from './shaders';

export interface StudioMaterials {
  graphite: THREE.MeshStandardMaterial;
  brushedSilver: THREE.MeshStandardMaterial;
  obsidianGlass: THREE.MeshPhysicalMaterial;
  iceAccent: THREE.MeshStandardMaterial;
  wireSilver: THREE.LineBasicMaterial;
}

export interface AbstractCenterpiece {
  group: THREE.Group;
  coreMesh: THREE.Mesh;
  wireShell: THREE.LineSegments;
  rings: THREE.Mesh[];
}

export function buildAbstractCenterpiece(mats: StudioMaterials): AbstractCenterpiece {
  const group = new THREE.Group();

  // Inner sculpted obsidian-glass kinetic form (Toroidal Knot + faceted core)
  const coreGeo = new THREE.TorusKnotGeometry(3.4, 0.92, 160, 28, 2, 3);
  const coreMesh = new THREE.Mesh(coreGeo, mats.obsidianGlass);
  coreMesh.castShadow = true;
  group.add(coreMesh);

  // Subtle glacier-cyan core prism inside the knot
  const innerCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(2.15, 0),
    mats.iceAccent,
  );
  group.add(innerCore);

  // Precision geodesic silver wireframe lattice surrounding the core
  const wireGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(6.8, 1));
  const wireShell = new THREE.LineSegments(wireGeo, mats.wireSilver);
  group.add(wireShell);

  // 3 Brushed-silver machined gyroscopic rings with chamfered architectural nodes
  const ringConfigs: Array<{
    radius: number;
    tube: number;
    rotX: number;
    rotY: number;
    rotZ: number;
  }> = [
    { radius: 8.6, tube: 0.075, rotX: 1.15, rotY: 0.25, rotZ: -0.35 },
    { radius: 10.2, tube: 0.055, rotX: -0.78, rotY: 0.62, rotZ: 0.42 },
    { radius: 11.8, tube: 0.04, rotX: 0.45, rotY: -0.52, rotZ: 0.85 },
  ];

  const rings: THREE.Mesh[] = [];
  ringConfigs.forEach((cfg) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(cfg.radius, cfg.tube, 16, 120),
      mats.brushedSilver,
    );
    ring.rotation.set(cfg.rotX, cfg.rotY, cfg.rotZ);

    // Minimalist geometric caliper markers on opposite ends of each ring
    [-cfg.radius, cfg.radius].forEach((offset) => {
      const node = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.32, 0.32),
        mats.brushedSilver,
      );
      node.position.set(offset, 0, 0);
      ring.add(node);
    });

    group.add(ring);
    rings.push(ring);
  });

  return { group, coreMesh, wireShell, rings };
}

export interface BuiltPortal {
  group: THREE.Group;
  energyMaterial: THREE.ShaderMaterial;
  runeMaterial: THREE.ShaderMaterial;
  light: THREE.PointLight;
  hitMesh: THREE.Mesh;
}

export function buildProjectMonolith(
  mats: StudioMaterials,
  coreColorHex = 0x29c9e8,
  rimColorHex = 0xc8d6e2,
  scale = 1,
): BuiltPortal {
  const group = new THREE.Group();

  // Precision matte graphite plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.45, 3.2), mats.graphite);
  plinth.position.y = 0.22;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Left & Right minimalist architectural steel uprights
  [-3.25, 3.25].forEach((x) => {
    const upright = new THREE.Mesh(new THREE.BoxGeometry(0.28, 9.6, 0.45), mats.graphite);
    upright.position.set(x, 5.2, 0);
    upright.castShadow = true;
    group.add(upright);

    const silverEdge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 9.6, 0.48), mats.brushedSilver);
    silverEdge.position.set(x - Math.sign(x) * 0.14, 5.2, 0.02);
    group.add(silverEdge);
  });

  // Top & Bottom crossbeams
  [0.55, 9.95].forEach((y) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(6.78, 0.26, 0.45), mats.graphite);
    beam.position.set(0, y, 0);
    group.add(beam);
  });

  // Frosted icy-obsidian architectural light-field display slab
  const energyMaterial = createPortalEnergyMaterial(coreColorHex, rimColorHex);
  const slabMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.15, 9.1), energyMaterial);
  slabMesh.position.set(0, 5.25, 0);
  group.add(slabMesh);

  // Subtle geometric reticle behind/around frame
  const runeMaterial = createRuneRingMaterial(rimColorHex);
  const reticlePlane = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 6.8), runeMaterial);
  reticlePlane.position.set(0, 5.25, -0.35);
  group.add(reticlePlane);

  const light = new THREE.PointLight(coreColorHex, 10 * scale, 22 * scale, 1.6);
  light.position.set(0, 5.25, 2.2);
  group.add(light);

  // Invisible raycast proxy box
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(7.0, 10.0, 2.2),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.set(0, 5.25, 0);
  group.add(hitMesh);

  group.scale.setScalar(scale);

  return { group, energyMaterial, runeMaterial, light, hitMesh };
}
