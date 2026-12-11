import * as THREE from 'three';

export type RobotPoseId =
  | 'hero_greet'
  | 'about_present'
  | 'skills_inspect'
  | 'work_observe'
  | 'contact_farewell';

export type RobotReactionKind = 'wave' | 'nod' | 'acknowledge';

export interface RobotUpdateInput {
  elapsed: number;
  delta: number;
  scrollProgress: number;
  pointerX: number;
  pointerY: number;
  pose: RobotPoseId;
  lookOffsetX: number;
  reducedMotion: boolean;
  isHovered: boolean;
}

interface JointTargets {
  torsoPitch: number;
  torsoYaw: number;
  torsoRoll: number;
  headPitch: number;
  headYaw: number;
  headRoll: number;
  leftShoulderX: number;
  leftShoulderZ: number;
  leftElbowX: number;
  rightShoulderX: number;
  rightShoulderZ: number;
  rightElbowX: number;
  pelvisTilt: number;
  leftHipX: number;
  rightHipX: number;
  leftKneeX: number;
  rightKneeX: number;
}

const POSE_TARGETS: Record<RobotPoseId, JointTargets> = {
  hero_greet: {
    torsoPitch: 0.04,
    torsoYaw: -0.14,
    torsoRoll: 0.03,
    headPitch: -0.04,
    headYaw: -0.08,
    headRoll: 0.05,
    leftShoulderX: 0.14,
    leftShoulderZ: 0.2,
    leftElbowX: -0.38,
    rightShoulderX: -1.15,
    rightShoulderZ: -0.52,
    rightElbowX: -1.05,
    pelvisTilt: 0.03,
    leftHipX: -0.12,
    rightHipX: 0.14,
    leftKneeX: 0.24,
    rightKneeX: 0.18,
  },
  about_present: {
    torsoPitch: 0.05,
    torsoYaw: -0.22,
    torsoRoll: -0.02,
    headPitch: -0.02,
    headYaw: -0.18,
    headRoll: 0.04,
    leftShoulderX: -0.45,
    leftShoulderZ: 0.34,
    leftElbowX: -0.75,
    rightShoulderX: 0.12,
    rightShoulderZ: -0.18,
    rightElbowX: -0.35,
    pelvisTilt: 0.02,
    leftHipX: -0.08,
    rightHipX: 0.1,
    leftKneeX: 0.18,
    rightKneeX: 0.22,
  },
  skills_inspect: {
    torsoPitch: 0.08,
    torsoYaw: 0.16,
    torsoRoll: 0.02,
    headPitch: 0.04,
    headYaw: 0.12,
    headRoll: -0.05,
    leftShoulderX: -0.22,
    leftShoulderZ: 0.24,
    leftElbowX: -0.62,
    rightShoulderX: -0.58,
    rightShoulderZ: -0.28,
    rightElbowX: -0.82,
    pelvisTilt: 0.04,
    leftHipX: -0.1,
    rightHipX: 0.08,
    leftKneeX: 0.2,
    rightKneeX: 0.2,
  },
  work_observe: {
    torsoPitch: 0.04,
    torsoYaw: -0.26,
    torsoRoll: 0.02,
    headPitch: -0.03,
    headYaw: -0.22,
    headRoll: 0.04,
    leftShoulderX: -0.36,
    leftShoulderZ: 0.28,
    leftElbowX: -0.85,
    rightShoulderX: 0.15,
    rightShoulderZ: -0.2,
    rightElbowX: -0.42,
    pelvisTilt: 0.02,
    leftHipX: -0.14,
    rightHipX: 0.12,
    leftKneeX: 0.22,
    rightKneeX: 0.16,
  },
  contact_farewell: {
    torsoPitch: 0.02,
    torsoYaw: -0.1,
    torsoRoll: 0.0,
    headPitch: -0.02,
    headYaw: -0.05,
    headRoll: 0.03,
    leftShoulderX: 0.08,
    leftShoulderZ: 0.18,
    leftElbowX: -0.32,
    rightShoulderX: -0.78,
    rightShoulderZ: -0.38,
    rightElbowX: -0.9,
    pelvisTilt: 0.02,
    leftHipX: -0.06,
    rightHipX: 0.08,
    leftKneeX: 0.14,
    rightKneeX: 0.16,
  },
};

export interface AiRobotRig {
  root: THREE.Group;
  hitMeshes: THREE.Mesh[];
  update: (input: RobotUpdateInput) => void;
  triggerReaction: (kind: RobotReactionKind) => void;
  getHeadWorldPosition: (out: THREE.Vector3) => THREE.Vector3;
}

export function buildAiRobot(isSoftwareGl: boolean): AiRobotRig {
  const root = new THREE.Group();
  root.name = 'SignatureAiRobot';

  // Calibrated luxury PBR materials: matte obsidian armor, liquid silver, arctic ice energy
  const obsidianArmor = new THREE.MeshPhysicalMaterial({
    color: 0x0b131d,
    roughness: 0.34,
    metalness: 0.65,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });

  const matteChassis = new THREE.MeshStandardMaterial({
    color: 0x13202e,
    roughness: 0.68,
    metalness: 0.42,
  });

  const brushedSilver = new THREE.MeshPhysicalMaterial({
    color: 0xc8d6e2,
    roughness: 0.18,
    metalness: 0.94,
    anisotropy: 0.85,
    clearcoat: 0.3,
  });

  const smokedVisor = new THREE.MeshPhysicalMaterial({
    color: 0x080f18,
    roughness: 0.06,
    metalness: 0.1,
    ior: 1.75,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    transmission: isSoftwareGl ? 0 : 0.45,
    thickness: 0.4,
    transparent: true,
    opacity: isSoftwareGl ? 0.86 : 0.94,
  });

  const iceGlowMat = new THREE.MeshStandardMaterial({
    color: 0x80dfff,
    emissive: 0x29c9e8,
    emissiveIntensity: 1.95,
    roughness: 0.18,
    metalness: 0.1,
  });

  const eyeGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf1f8fc,
    emissive: 0x80dfff,
    emissiveIntensity: 2.5,
    roughness: 0.1,
    metalness: 0.05,
  });

  const subtleSilverWire = new THREE.LineBasicMaterial({
    color: 0xc8d6e2,
    transparent: true,
    opacity: 0.32,
  });

  const hitMeshes: THREE.Mesh[] = [];
  const registerHit = (mesh: THREE.Mesh) => {
    mesh.layers.enable(3);
    mesh.userData.isRobot = true;
    hitMeshes.push(mesh);
  };

  // Hovering gravitational containment ring underneath robot
  const hoverRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.15, 0.032, 12, 64),
    brushedSilver,
  );
  hoverRing.rotation.x = Math.PI / 2;
  hoverRing.position.y = 0.12;
  root.add(hoverRing);

  const hoverInnerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.018, 10, 56),
    iceGlowMat,
  );
  hoverInnerRing.rotation.x = Math.PI / 2;
  hoverInnerRing.position.y = 0.12;
  root.add(hoverInnerRing);

  // Main hovering body rig (moves subtly with breathing & entrance reveal)
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 2.65;
  root.add(bodyPivot);

  // Pelvis / Waist Sculpture
  const pelvisGroup = new THREE.Group();
  bodyPivot.add(pelvisGroup);

  const pelvisCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.3, 0.44, 12),
    matteChassis,
  );
  pelvisCore.castShadow = true;
  pelvisGroup.add(pelvisCore);

  const waistBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.38, 0.036, 10, 32),
    brushedSilver,
  );
  waistBand.rotation.x = Math.PI / 2;
  waistBand.position.y = 0.2;
  pelvisGroup.add(waistBand);

  // Articulated Spine & Torso
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 0.24;
  pelvisGroup.add(torsoPivot);

  const spineColumn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.3, 0.48, 12),
    matteChassis,
  );
  spineColumn.position.y = 0.24;
  torsoPivot.add(spineColumn);

  // Sculpted tapered Chest Hull (Lathe + armor plates)
  const chestProfile = [
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.56, 0.35),
    new THREE.Vector2(0.66, 0.82),
    new THREE.Vector2(0.54, 1.15),
    new THREE.Vector2(0.26, 1.28),
  ];
  const chestHullGeo = new THREE.LatheGeometry(chestProfile, 14);
  chestHullGeo.scale(1.18, 1.0, 0.78);
  const chestHull = new THREE.Mesh(chestHullGeo, obsidianArmor);
  chestHull.position.y = 0.38;
  chestHull.castShadow = true;
  registerHit(chestHull);
  torsoPivot.add(chestHull);

  // Brushed silver collar & sternum trim
  const chestCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.035, 12, 36),
    brushedSilver,
  );
  chestCollar.rotation.x = Math.PI / 2 + 0.18;
  chestCollar.position.set(0, 1.56, 0.04);
  torsoPivot.add(chestCollar);

  // Chest Core Aperture & luminous glacier-cyan harmonic core
  const coreHousing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.25, 0.14, 16),
    brushedSilver,
  );
  coreHousing.rotation.x = Math.PI / 2;
  coreHousing.position.set(0, 1.12, 0.44);
  torsoPivot.add(coreHousing);

  const chestCoreOrb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.14, 1),
    iceGlowMat,
  );
  chestCoreOrb.position.set(0, 1.12, 0.49);
  torsoPivot.add(chestCoreOrb);

  // Back dorsal wing fins / stabilizer blades (unique silhouette)
  [-1, 1].forEach((side) => {
    const finShape = new THREE.Shape();
    finShape.moveTo(0, 0);
    finShape.lineTo(side * 0.48, 0.65);
    finShape.lineTo(side * 0.24, 1.12);
    finShape.lineTo(0, 0.52);
    finShape.closePath();

    const finGeo = new THREE.ExtrudeGeometry(finShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.018,
      bevelSegments: 2,
    });
    const fin = new THREE.Mesh(finGeo, brushedSilver);
    fin.position.set(side * 0.2, 0.82, -0.45);
    fin.rotation.y = side * -0.28;
    fin.rotation.x = -0.12;
    torsoPivot.add(fin);
  });

  // Neck & Head Assembly
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 1.66, 0.02);
  torsoPivot.add(neckPivot);

  const neckColumn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.18, 0.28, 12),
    matteChassis,
  );
  neckColumn.position.y = 0.12;
  neckPivot.add(neckColumn);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.34, 0.02);
  neckPivot.add(headPivot);

  // Sculpted Helm Cranium (sleek elongated geometric form, NOT a blocky cube or cute ball)
  const craniumGeo = new THREE.SphereGeometry(0.44, 24, 20);
  craniumGeo.scale(0.92, 1.08, 1.06);
  const cranium = new THREE.Mesh(craniumGeo, obsidianArmor);
  cranium.position.y = 0.22;
  cranium.castShadow = true;
  registerHit(cranium);
  headPivot.add(cranium);

  // Sleek silver side temple crests / antennae fins
  [-1, 1].forEach((side) => {
    const earNode = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, 0.08, 16),
      brushedSilver,
    );
    earNode.rotation.z = Math.PI / 2;
    earNode.position.set(side * 0.42, 0.22, -0.02);
    headPivot.add(earNode);

    const crest = new THREE.Mesh(
      new THREE.BoxGeometry(0.035, 0.34, 0.14),
      brushedSilver,
    );
    crest.position.set(side * 0.43, 0.38, -0.14);
    crest.rotation.x = -0.42;
    crest.rotation.z = side * -0.12;
    headPivot.add(crest);
  });

  // Curved Optical Visor Faceplate
  const visorGeo = new THREE.SphereGeometry(0.43, 24, 16, -Math.PI * 0.38, Math.PI * 0.76, Math.PI * 0.26, Math.PI * 0.42);
  visorGeo.scale(0.95, 1.02, 1.08);
  const visor = new THREE.Mesh(visorGeo, smokedVisor);
  visor.position.set(0, 0.21, 0.03);
  visor.rotation.y = Math.PI / 2;
  headPivot.add(visor);

  // Visor Silver Brow Rim
  const browRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.41, 0.018, 8, 32, Math.PI * 0.75),
    brushedSilver,
  );
  browRim.position.set(0, 0.35, 0.06);
  browRim.rotation.x = Math.PI / 2 + 0.12;
  browRim.rotation.z = Math.PI * 0.125;
  headPivot.add(browRim);

  // Expressive Optical Eyes (positioned neatly inside the smoked visor)
  const eyeGroup = new THREE.Group();
  eyeGroup.position.set(0, 0.23, 0.41);
  headPivot.add(eyeGroup);

  const eyeGeo = new THREE.CapsuleGeometry(0.036, 0.075, 6, 12);
  const leftEye = new THREE.Mesh(eyeGeo, eyeGlowMat);
  leftEye.position.set(-0.14, 0, 0);
  leftEye.rotation.z = Math.PI / 2 - 0.12; // Sleek subtle upward cant
  eyeGroup.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeo, eyeGlowMat);
  rightEye.position.set(0.14, 0, 0);
  rightEye.rotation.z = Math.PI / 2 + 0.12;
  eyeGroup.add(rightEye);

  // Crown Halo Orbit (ultra-thin silver ring hovering gracefully behind helm)
  const helmHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.012, 8, 48),
    brushedSilver,
  );
  helmHalo.position.set(0, 0.56, -0.14);
  helmHalo.rotation.x = 0.78;
  headPivot.add(helmHalo);

  // Subtle PointLight attached to robot core so reflections glisten cleanly on nearby silver
  const robotCoreLight = new THREE.PointLight(0x29c9e8, 4.2, 9.5, 1.6);
  robotCoreLight.position.set(0, 1.15, 0.9);
  torsoPivot.add(robotCoreLight);

  // Articulated Arms Builder
  const buildArm = (side: -1 | 1) => {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * 0.78, 1.38, 0.0);
    torsoPivot.add(shoulderPivot);

    // Floating layered shoulder pauldron
    const pauldron = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
      obsidianArmor,
    );
    pauldron.scale.set(1.05, 0.9, 1.15);
    pauldron.rotation.z = side * -0.35;
    pauldron.position.set(side * 0.06, 0.08, 0);
    shoulderPivot.add(pauldron);

    const shoulderJoint = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 14, 12),
      brushedSilver,
    );
    shoulderPivot.add(shoulderJoint);

    const upperArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.085, 0.72, 12),
      matteChassis,
    );
    upperArm.position.y = -0.38;
    upperArm.castShadow = true;
    shoulderPivot.add(upperArm);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.y = -0.76;
    shoulderPivot.add(elbowPivot);

    const elbowJoint = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 12, 10),
      brushedSilver,
    );
    elbowPivot.add(elbowJoint);

    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.072, 0.68, 12),
      obsidianArmor,
    );
    forearm.position.y = -0.36;
    forearm.castShadow = true;
    registerHit(forearm);
    elbowPivot.add(forearm);

    // Wrist energy accent ring
    const wristRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.082, 0.012, 8, 24),
      iceGlowMat,
    );
    wristRing.rotation.x = Math.PI / 2;
    wristRing.position.y = -0.66;
    elbowPivot.add(wristRing);

    // Sculpted minimal hand & articulated fingers silhouette
    const handGroup = new THREE.Group();
    handGroup.position.y = -0.75;
    elbowPivot.add(handGroup);

    const palm = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.16, 0.07),
      brushedSilver,
    );
    handGroup.add(palm);

    const fingers = new THREE.Mesh(
      new THREE.BoxGeometry(0.095, 0.14, 0.045),
      obsidianArmor,
    );
    fingers.position.set(0, -0.13, 0.01);
    fingers.rotation.x = 0.18;
    handGroup.add(fingers);

    return { shoulderPivot, elbowPivot, handGroup };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Articulated Slender Legs Builder (hovering gracefully above ring)
  const buildLeg = (side: -1 | 1) => {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(side * 0.25, -0.18, 0);
    pelvisGroup.add(hipPivot);

    const hipJoint = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 12, 10),
      brushedSilver,
    );
    hipPivot.add(hipJoint);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.095, 0.92, 12),
      obsidianArmor,
    );
    thigh.position.y = -0.48;
    thigh.castShadow = true;
    hipPivot.add(thigh);

    const kneePivot = new THREE.Group();
    kneePivot.position.y = -0.96;
    hipPivot.add(kneePivot);

    const kneeJoint = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 12, 10),
      brushedSilver,
    );
    kneePivot.add(kneeJoint);

    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.062, 0.96, 12),
      obsidianArmor,
    );
    shin.position.y = -0.5;
    shin.castShadow = true;
    kneePivot.add(shin);

    const foot = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 0.1, 0.34),
      brushedSilver,
    );
    foot.position.set(0, -1.0, 0.08);
    foot.rotation.x = 0.15;
    kneePivot.add(foot);

    return { hipPivot, kneePivot };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // Subtle floating geodesic aura lattice orbiting behind shoulders
  const backOrbitGeo = new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.28, 0));
  const floatingNode = new THREE.LineSegments(backOrbitGeo, subtleSilverWire);
  floatingNode.position.set(-0.95, 1.95, -0.35);
  torsoPivot.add(floatingNode);

  // State machine & smooth damped kinematics
  const currentJoints: JointTargets = { ...POSE_TARGETS.hero_greet };
  let reactionTimer = 0;
  let activeReaction: RobotReactionKind | null = null;
  let blinkTimer = 3.2;
  let blinkAmount = 0; // 0 = open, 1 = closed
  let entranceProgress = 0;

  const triggerReaction = (kind: RobotReactionKind) => {
    activeReaction = kind;
    reactionTimer = kind === 'wave' ? 1.85 : 1.05;
  };

  // Start with a refined entrance greeting once mounted
  triggerReaction('wave');

  const update = (input: RobotUpdateInput) => {
    const {
      elapsed,
      delta,
      scrollProgress,
      pointerX,
      pointerY,
      pose,
      lookOffsetX,
      reducedMotion,
      isHovered,
    } = input;

    const dt = Math.min(delta, 0.08);
    const animT = reducedMotion ? 0 : elapsed;

    // Smooth cinematic entrance reveal (0 -> 1 over ~1.4s)
    if (entranceProgress < 1) {
      entranceProgress = Math.min(1, entranceProgress + dt * 0.72);
    }
    const easeOut = 1 - Math.pow(1 - entranceProgress, 3);
    const revealScale = 0.72 + easeOut * 0.28;
    root.scale.setScalar(revealScale);

    // Gentle hover levitation & containment ring spin
    const hoverBob = reducedMotion ? 0 : Math.sin(animT * 1.45) * 0.13;
    bodyPivot.position.y = 2.65 + hoverBob - (1 - easeOut) * 1.1;
    hoverRing.rotation.z = animT * 0.35;
    hoverInnerRing.rotation.z = -animT * 0.55;
    hoverInnerRing.scale.setScalar(0.95 + Math.sin(animT * 2.2) * 0.04);

    // Subtle chest core & eye luminescence breath
    const hoverBoost = isHovered ? 0.65 : 0;
    iceGlowMat.emissiveIntensity = 1.75 + Math.sin(animT * 2.4) * 0.28 + hoverBoost;
    chestCoreOrb.rotation.y = animT * 0.9;
    chestCoreOrb.rotation.x = animT * 0.45;
    helmHalo.rotation.z = animT * 0.4;
    floatingNode.rotation.y = animT * 0.8;
    floatingNode.position.y = 1.95 + Math.sin(animT * 1.8) * 0.12;

    // Natural eye blink cycle
    if (!reducedMotion) {
      blinkTimer -= dt;
      if (blinkTimer <= 0) {
        blinkTimer = 2.8 + Math.random() * 3.4;
      }
      const isBlinking = blinkTimer > 2.68 && blinkTimer < 2.84;
      blinkAmount = THREE.MathUtils.damp(blinkAmount, isBlinking ? 1 : 0, 26, dt);
    } else {
      blinkAmount = 0;
    }

    const eyeScaleY = Math.max(0.08, 1 - blinkAmount * 0.92);
    leftEye.scale.set(1, eyeScaleY, 1);
    rightEye.scale.set(1, eyeScaleY, 1);

    // Eye gaze shift subtly inside visor toward cursor
    const gazeX = THREE.MathUtils.clamp(pointerX * 0.032, -0.035, 0.035);
    const gazeY = THREE.MathUtils.clamp(pointerY * 0.022, -0.025, 0.025);
    eyeGroup.position.x = THREE.MathUtils.damp(eyeGroup.position.x, gazeX, 10, dt);
    eyeGroup.position.y = THREE.MathUtils.damp(eyeGroup.position.y, 0.23 + gazeY, 10, dt);
    eyeGlowMat.emissiveIntensity = isHovered ? 3.2 : 2.55;

    // Reaction decay
    if (reactionTimer > 0) {
      reactionTimer = Math.max(0, reactionTimer - dt);
      if (reactionTimer === 0) activeReaction = null;
    }

    const basePose = POSE_TARGETS[pose];

    // Breathing & cursor-tracking overlays
    const breath = Math.sin(animT * 1.45);
    const lookYaw = THREE.MathUtils.clamp(pointerX * 0.42 + lookOffsetX, -0.58, 0.58);
    const lookPitch = THREE.MathUtils.clamp(-pointerY * 0.24, -0.28, 0.28);

    // Reaction offsets
    let reactHeadPitch = 0;
    let reactHeadRoll = 0;
    let reactRightArmZ = 0;
    let reactRightElbow = 0;
    let reactTorsoPitch = 0;

    if (activeReaction === 'wave' && !reducedMotion) {
      const wavePhase = Math.sin(animT * 5.2);
      reactRightArmZ = -0.24 + wavePhase * 0.14;
      reactRightElbow = -0.35 + wavePhase * 0.22;
      reactHeadRoll = 0.07;
    } else if (activeReaction === 'nod' && !reducedMotion) {
      const nodPulse = Math.sin(reactionTimer * Math.PI * 2.5);
      reactHeadPitch = nodPulse * 0.18;
      reactTorsoPitch = nodPulse * 0.04;
    } else if (activeReaction === 'acknowledge' && !reducedMotion) {
      reactHeadRoll = -0.09;
      reactHeadPitch = -0.06;
      reactRightArmZ = -0.18;
      reactRightElbow = -0.25;
    }

    // Scroll responsiveness (subtle kinetic lean when scrolling transitions)
    const scrollPulse = Math.sin(scrollProgress * Math.PI * 4) * 0.05;

    const dampK = reducedMotion ? 18 : 5.2;
    const dampFast = reducedMotion ? 18 : 7.8;

    currentJoints.torsoPitch = THREE.MathUtils.damp(
      currentJoints.torsoPitch,
      basePose.torsoPitch + breath * 0.025 + reactTorsoPitch,
      dampK,
      dt,
    );
    currentJoints.torsoYaw = THREE.MathUtils.damp(
      currentJoints.torsoYaw,
      basePose.torsoYaw + lookYaw * 0.28 + scrollPulse,
      dampK,
      dt,
    );
    currentJoints.torsoRoll = THREE.MathUtils.damp(
      currentJoints.torsoRoll,
      basePose.torsoRoll + Math.sin(animT * 0.7) * 0.02,
      dampK,
      dt,
    );

    currentJoints.headPitch = THREE.MathUtils.damp(
      currentJoints.headPitch,
      basePose.headPitch + lookPitch + reactHeadPitch + breath * 0.02,
      dampFast,
      dt,
    );
    currentJoints.headYaw = THREE.MathUtils.damp(
      currentJoints.headYaw,
      basePose.headYaw + lookYaw * 0.72,
      dampFast,
      dt,
    );
    currentJoints.headRoll = THREE.MathUtils.damp(
      currentJoints.headRoll,
      basePose.headRoll + reactHeadRoll + (isHovered ? 0.08 : 0),
      dampFast,
      dt,
    );

    currentJoints.leftShoulderX = THREE.MathUtils.damp(
      currentJoints.leftShoulderX,
      basePose.leftShoulderX + breath * 0.03,
      dampK,
      dt,
    );
    currentJoints.leftShoulderZ = THREE.MathUtils.damp(
      currentJoints.leftShoulderZ,
      basePose.leftShoulderZ + breath * 0.025,
      dampK,
      dt,
    );
    currentJoints.leftElbowX = THREE.MathUtils.damp(
      currentJoints.leftElbowX,
      basePose.leftElbowX - breath * 0.03,
      dampK,
      dt,
    );

    currentJoints.rightShoulderX = THREE.MathUtils.damp(
      currentJoints.rightShoulderX,
      basePose.rightShoulderX - breath * 0.03,
      dampK,
      dt,
    );
    currentJoints.rightShoulderZ = THREE.MathUtils.damp(
      currentJoints.rightShoulderZ,
      basePose.rightShoulderZ + reactRightArmZ - breath * 0.02,
      dampFast,
      dt,
    );
    currentJoints.rightElbowX = THREE.MathUtils.damp(
      currentJoints.rightElbowX,
      basePose.rightElbowX + reactRightElbow,
      dampFast,
      dt,
    );

    currentJoints.pelvisTilt = THREE.MathUtils.damp(
      currentJoints.pelvisTilt,
      basePose.pelvisTilt,
      dampK,
      dt,
    );
    currentJoints.leftHipX = THREE.MathUtils.damp(
      currentJoints.leftHipX,
      basePose.leftHipX + Math.sin(animT * 1.1) * 0.03,
      dampK,
      dt,
    );
    currentJoints.rightHipX = THREE.MathUtils.damp(
      currentJoints.rightHipX,
      basePose.rightHipX - Math.sin(animT * 1.1) * 0.03,
      dampK,
      dt,
    );
    currentJoints.leftKneeX = THREE.MathUtils.damp(
      currentJoints.leftKneeX,
      basePose.leftKneeX,
      dampK,
      dt,
    );
    currentJoints.rightKneeX = THREE.MathUtils.damp(
      currentJoints.rightKneeX,
      basePose.rightKneeX,
      dampK,
      dt,
    );

    // Apply rotations cleanly
    pelvisGroup.rotation.x = currentJoints.pelvisTilt;
    torsoPivot.rotation.set(
      currentJoints.torsoPitch,
      currentJoints.torsoYaw,
      currentJoints.torsoRoll,
    );
    headPivot.rotation.set(
      currentJoints.headPitch,
      currentJoints.headYaw,
      currentJoints.headRoll,
    );

    leftArm.shoulderPivot.rotation.set(
      currentJoints.leftShoulderX,
      0,
      currentJoints.leftShoulderZ,
    );
    leftArm.elbowPivot.rotation.x = currentJoints.leftElbowX;

    rightArm.shoulderPivot.rotation.set(
      currentJoints.rightShoulderX,
      0,
      currentJoints.rightShoulderZ,
    );
    rightArm.elbowPivot.rotation.x = currentJoints.rightElbowX;

    leftLeg.hipPivot.rotation.x = currentJoints.leftHipX;
    leftLeg.kneePivot.rotation.x = currentJoints.leftKneeX;
    rightLeg.hipPivot.rotation.x = currentJoints.rightHipX;
    rightLeg.kneePivot.rotation.x = currentJoints.rightKneeX;
  };

  const getHeadWorldPosition = (out: THREE.Vector3) => {
    headPivot.getWorldPosition(out);
    return out;
  };

  return {
    root,
    hitMeshes,
    update,
    triggerReaction,
    getHeadWorldPosition,
  };
}
