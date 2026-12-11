import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { VignetteShader } from 'three/addons/shaders/VignetteShader.js';
import {
  AbstractCenterpiece,
  BuiltPortal,
  StudioMaterials,
  buildAbstractCenterpiece,
  buildProjectMonolith,
} from './kingdomBuilders';
import {
  createContactShadowTexture,
  createMistTexture,
  createStarSpriteTexture,
} from './proceduralTextures';
import { createCosmicSkyMaterial, createRuneRingMaterial } from './shaders';
import {
  AiRobotRig,
  RobotPoseId,
  RobotReactionKind,
  buildAiRobot,
} from './robotBuilder';

export type KingdomSectionId = 'hero' | 'about' | 'skills' | 'work' | 'contact';
export type { RobotReactionKind };

export interface ProjectedAnchor {
  x: number;
  y: number;
  visible: boolean;
}

export interface KingdomWorldCallbacks {
  onSelectProject?: (index: number) => void;
  onHoverProject?: (index: number | null) => void;
  onSelectSkillGroup?: (index: number) => void;
  onProjectAnchorsUpdate?: (
    skillAnchors: ProjectedAnchor[],
    projectAnchors: ProjectedAnchor[],
  ) => void;
  onContextLost?: () => void;
}

// Pre-allocated math helpers outside animation loop (zero GC)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _curLook = new THREE.Vector3(7.5, 10.0, 2.0);
const _projVec = new THREE.Vector3();
const _robotTargetPos = new THREE.Vector3();
const _robotFaceTarget = new THREE.Vector3();
const _pointerNdc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _dummy = new THREE.Object3D();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class KingdomWorld {
  private container: HTMLElement;
  private callbacks: KingdomWorldCallbacks;
  private isSoftwareGl: boolean;
  private isMobile: boolean;
  private reducedMotion: boolean;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private controls: OrbitControls;

  private camCurveDesktop: THREE.CatmullRomCurve3;
  private lookCurveDesktop: THREE.CatmullRomCurve3;
  private camCurveMobile: THREE.CatmullRomCurve3;
  private lookCurveMobile: THREE.CatmullRomCurve3;
  private robotCurveDesktop: THREE.CatmullRomCurve3;
  private robotCurveMobile: THREE.CatmullRomCurve3;

  private scrollProgress = 0;
  private activeSkillHighlight = 0;
  private hoveredProjectIdx: number | null = null;
  private focusedProjectIdx = 0;
  private cinemaMode = false;
  private isRobotHovered = false;

  private pointerX = 0;
  private pointerY = 0;
  private lastRaycastTime = 0;

  private frameId = 0;
  private disposed = false;
  private clock = new THREE.Clock();

  // Animated scene handles
  private skyMat!: THREE.ShaderMaterial;
  private centerpiece!: AbstractCenterpiece;
  private robot!: AiRobotRig;
  private portals: BuiltPortal[] = [];
  private projectPortals: BuiltPortal[] = [];
  private projectAnchorWorld: THREE.Vector3[] = [];
  private skillArtifacts: THREE.Group[] = [];
  private skillAnchorWorld: THREE.Vector3[] = [];
  private chamberFloorRuneMat!: THREE.ShaderMaterial;
  private floatingSlates: Array<{ mesh: THREE.Mesh; baseY: number; phase: number }> = [];
  private mistSprites: Array<{ sprite: THREE.Sprite; baseX: number; speed: number; range: number }> = [];
  private cosmicDust!: THREE.Points;
  private starField!: THREE.InstancedMesh;

  private skillAnchorResults: ProjectedAnchor[] = Array.from({ length: 4 }, () => ({
    x: 0,
    y: 0,
    visible: false,
  }));
  private projectAnchorResults: ProjectedAnchor[] = Array.from({ length: 4 }, () => ({
    x: 0,
    y: 0,
    visible: false,
  }));

  private disposables: Array<{ dispose: () => void }> = [];

  constructor(container: HTMLElement, callbacks: KingdomWorldCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();
    this.isMobile = window.innerWidth < 768;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // Preserved smooth curved 5-station spline path
    this.camCurveDesktop = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.0, 9.8, 36.0), // 0.00 Hero Centerpiece framing (open left for typography)
      new THREE.Vector3(2.2, 11.2, 4.0), // 0.14 Transition past centerpiece
      new THREE.Vector3(-3.8, 11.8, -26.0), // 0.25 About studio composition
      new THREE.Vector3(0.0, 12.8, -69.5), // 0.50 Skills geometric nodes
      new THREE.Vector3(0.0, 12.5, -114.0), // 0.75 Projects architectural monoliths
      new THREE.Vector3(0.0, 11.4, -166.0), // 1.00 Contact minimal horizon
    ]);

    this.lookCurveDesktop = new THREE.CatmullRomCurve3([
      new THREE.Vector3(7.5, 10.2, 2.0),
      new THREE.Vector3(3.5, 11.4, -14.0),
      new THREE.Vector3(3.2, 11.8, -56.0),
      new THREE.Vector3(0.0, 11.2, -98.0),
      new THREE.Vector3(0.0, 12.2, -148.0),
      new THREE.Vector3(0.0, 14.5, -214.0),
    ]);

    this.camCurveMobile = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.5, 10.2, 44.0),
      new THREE.Vector3(1.8, 11.4, 6.0),
      new THREE.Vector3(0.0, 12.2, -26.0),
      new THREE.Vector3(0.0, 13.2, -66.0),
      new THREE.Vector3(0.0, 13.0, -110.0),
      new THREE.Vector3(0.0, 12.2, -161.0),
    ]);

    this.lookCurveMobile = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.2, 10.6, 2.0),
      new THREE.Vector3(1.5, 11.5, -14.0),
      new THREE.Vector3(0.0, 11.8, -56.0),
      new THREE.Vector3(0.0, 11.2, -98.0),
      new THREE.Vector3(0.0, 12.2, -148.0),
      new THREE.Vector3(0.0, 14.5, -214.0),
    ]);

    // Companion spline keeping the signature AI robot framed clearly without occluding text
    this.robotCurveDesktop = new THREE.CatmullRomCurve3([
      new THREE.Vector3(6.6, 6.8, 18.4), // 0.00 Hero foreground-right
      new THREE.Vector3(5.8, 7.6, -12.0), // 0.14 Transition
      new THREE.Vector3(5.4, 8.2, -45.5), // 0.25 About right flank beside glass slates
      new THREE.Vector3(6.4, 8.4, -85.5), // 0.50 Skills right flank
      new THREE.Vector3(0.0, 9.1, -135.0), // 0.75 Projects center-aisle elevated above card deck
      new THREE.Vector3(5.4, 10.4, -184.0), // 1.00 Contact serene right horizon
    ]);

    this.robotCurveMobile = new THREE.CatmullRomCurve3([
      new THREE.Vector3(3.4, 7.6, 22.0),
      new THREE.Vector3(3.2, 8.2, -10.0),
      new THREE.Vector3(3.6, 8.8, -45.0),
      new THREE.Vector3(4.2, 9.0, -84.0),
      new THREE.Vector3(0.0, 9.8, -132.0),
      new THREE.Vector3(3.2, 11.0, -182.0),
    ]);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x080d14);
    this.scene.fog = new THREE.FogExp2(0x080e16, 0.0085);

    this.camera = new THREE.PerspectiveCamera(
      this.isMobile ? 54 : 44,
      width / height,
      0.2,
      640,
    );
    const initialPos = (this.isMobile ? this.camCurveMobile : this.camCurveDesktop).getPoint(0);
    const initialLook = (this.isMobile ? this.lookCurveMobile : this.lookCurveDesktop).getPoint(0);
    this.camera.position.copy(initialPos);
    _curLook.copy(initialLook);
    this.camera.lookAt(_curLook);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, this.isMobile ? 1.5 : 2),
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    this.disposables.push(envTex);
    pmremGenerator.dispose();

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enabled = false;
    this.renderer.domElement.style.touchAction = 'auto';
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.05;
    this.controls.maxDistance = 120;
    this.controls.minDistance = 8;

    if (!this.isSoftwareGl) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.34,
        0.45,
        0.84,
      );
      this.composer.addPass(this.bloomPass);

      const vignettePass = new ShaderPass(VignetteShader);
      vignettePass.uniforms['offset'].value = 1.04;
      vignettePass.uniforms['darkness'].value = 1.05;
      this.composer.addPass(vignettePass);
    }

    this.buildLighting();
    this.buildWorld();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.startLoop();
  }

  private buildLighting(): void {
    // Liquid silver sky to deep obsidian ground fill
    const hemi = new THREE.HemisphereLight(0xc8d6e2, 0x080d14, 1.08);
    this.scene.add(hemi);

    // Crisp frost-white studio key directional light
    const keyLight = new THREE.DirectionalLight(0xf1f8fc, 2.2);
    keyLight.position.set(28, 46, 36);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 5;
    keyLight.shadow.camera.far = 175;
    const d = 48;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    // Controlled glacier-cyan studio rim backlight
    const rimLight = new THREE.DirectionalLight(0x29c9e8, 1.95);
    rimLight.position.set(-28, 18, -42);
    this.scene.add(rimLight);
  }

  private buildWorld(): void {
    const mistTex = createMistTexture();
    const starTex = createStarSpriteTexture();
    const contactShadowTex = createContactShadowTexture();
    this.disposables.push(mistTex, starTex, contactShadowTex);

    const mats: StudioMaterials = {
      graphite: new THREE.MeshStandardMaterial({
        color: 0x111a26,
        roughness: 0.62,
        metalness: 0.42,
      }),
      brushedSilver: new THREE.MeshPhysicalMaterial({
        color: 0xc8d6e2,
        roughness: 0.2,
        metalness: 0.94,
        anisotropy: 0.8,
        clearcoat: 0.35,
      }),
      obsidianGlass: new THREE.MeshPhysicalMaterial({
        color: 0x122a3c,
        emissive: 0x165f7d,
        emissiveIntensity: 0.42,
        roughness: 0.1,
        metalness: 0.15,
        ior: 1.85,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        transmission: this.isSoftwareGl ? 0 : 0.72,
        thickness: 2.2,
        transparent: true,
        opacity: this.isSoftwareGl ? 0.78 : 0.98,
      }),
      iceAccent: new THREE.MeshStandardMaterial({
        color: 0x80dfff,
        emissive: 0x29c9e8,
        emissiveIntensity: 1.55,
        roughness: 0.25,
        metalness: 0.4,
      }),
      wireSilver: new THREE.LineBasicMaterial({
        color: 0xc8d6e2,
        transparent: true,
        opacity: 0.42,
      }),
    };

    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });

    // ------------------------------------------------------------------
    // 1. CHARCOAL STUDIO SKY DOME & FINE SILVER PARTICLE FIELD
    // ------------------------------------------------------------------
    this.skyMat = createCosmicSkyMaterial();
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(320, 40, 28), this.skyMat);
    this.scene.add(skyDome);

    const starCount = this.isMobile ? 450 : 900;
    const starGeo = new THREE.OctahedronGeometry(0.11, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xd8ecf5 });
    this.starField = new THREE.InstancedMesh(starGeo, starMat, starCount);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 135 + Math.random() * 145;
      _dummy.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        Math.abs(r * Math.cos(phi)) - 18,
        r * Math.sin(phi) * Math.sin(theta) - 75,
      );
      const s = 0.4 + Math.random() * 1.1;
      _dummy.scale.setScalar(s);
      _dummy.updateMatrix();
      this.starField.setMatrixAt(i, _dummy.matrix);
    }
    this.starField.computeBoundingSphere();
    this.scene.add(this.starField);

    // ------------------------------------------------------------------
    // 2. HERO: ONE STRIKING ABSTRACT 3D CENTERPIECE & SIGNATURE AI ROBOT
    // ------------------------------------------------------------------
    this.centerpiece = buildAbstractCenterpiece(mats);
    this.centerpiece.group.position.set(7.5, 10.2, 2.0);
    this.scene.add(this.centerpiece.group);

    this.robot = buildAiRobot(this.isSoftwareGl);
    const initialRobotPos = (this.isMobile ? this.robotCurveMobile : this.robotCurveDesktop).getPoint(0);
    this.robot.root.position.copy(initialRobotPos);
    this.scene.add(this.robot.root);

    const centerpieceLight = new THREE.PointLight(0x29c9e8, 22, 38, 1.5);
    centerpieceLight.position.set(7.5, 10.2, 8.0);
    this.scene.add(centerpieceLight);

    // Subtle dark architectural datum floor plane far beneath the centerpiece
    const heroGridPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(54, 54),
      createRuneRingMaterial(0x8ca8bf),
    );
    heroGridPlane.rotation.x = -Math.PI / 2;
    heroGridPlane.position.set(7.5, -1.5, 2.0);
    this.scene.add(heroGridPlane);

    // ------------------------------------------------------------------
    // 3. ABOUT ZONE: FLOATING OBSIDIAN-GLASS MONOLITH PLANES
    // ------------------------------------------------------------------
    const aboutGroup = new THREE.Group();
    aboutGroup.position.set(0, 8.2, -52);
    this.scene.add(aboutGroup);

    const slateCoords: Array<[number, number, number, number]> = [
      [3.2, 3.6, -4.5, 0.25],
      [6.4, 4.8, -7.0, -0.18],
      [1.4, 5.2, 2.5, 0.35],
      [5.0, 2.8, 3.2, -0.28],
    ];
    const slateGeo = new THREE.BoxGeometry(2.2, 3.1, 0.08);
    slateCoords.forEach(([x, y, z, rotY], idx) => {
      const slab = new THREE.Mesh(slateGeo, mats.obsidianGlass);
      slab.position.set(x, y, z);
      slab.rotation.y = rotY;

      const edge = new THREE.LineSegments(new THREE.EdgesGeometry(slateGeo), mats.wireSilver);
      slab.add(edge);

      aboutGroup.add(slab);
      this.floatingSlates.push({ mesh: slab, baseY: y, phase: idx * 1.4 });
    });

    const aboutLight = new THREE.PointLight(0x29c9e8, 15, 36, 1.5);
    aboutLight.position.set(3.5, 8.5, -1);
    aboutGroup.add(aboutLight);

    // ------------------------------------------------------------------
    // 4. SKILLS ZONE: 4 GEOMETRIC ARTIFACTS ON MATTE GRAPHITE PEDESTALS
    // ------------------------------------------------------------------
    const skillsGroup = new THREE.Group();
    skillsGroup.position.set(0, 8.2, -98);
    this.scene.add(skillsGroup);

    const chamberFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(18, 18.5, 0.8, 32),
      mats.graphite,
    );
    chamberFloor.position.set(0, -0.4, 0);
    chamberFloor.receiveShadow = true;
    skillsGroup.add(chamberFloor);

    this.chamberFloorRuneMat = createRuneRingMaterial(0x9eb8cc);
    const floorReticle = new THREE.Mesh(
      new THREE.PlaneGeometry(22, 22),
      this.chamberFloorRuneMat,
    );
    floorReticle.rotation.x = -Math.PI / 2;
    floorReticle.position.y = 0.04;
    skillsGroup.add(floorReticle);

    const artifactGeos = [
      new THREE.OctahedronGeometry(1.4, 0),
      new THREE.IcosahedronGeometry(1.35, 0),
      new THREE.TorusKnotGeometry(0.92, 0.26, 72, 14),
      new THREE.CylinderGeometry(0.08, 1.35, 2.75, 4),
    ];

    const artifactPositions: Array<[number, number]> = [
      [-7.6, 2.2],
      [-2.6, -2.8],
      [2.6, -2.8],
      [7.6, 2.2],
    ];

    artifactPositions.forEach(([ax, az], idx) => {
      const pedGroup = new THREE.Group();
      pedGroup.position.set(ax, 0, az);

      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(1.05, 1.25, 1.5, 16),
        mats.graphite,
      );
      pedestal.position.y = 0.75;
      pedGroup.add(pedestal);

      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(1.07, 1.07, 0.06, 24),
        mats.brushedSilver,
      );
      collar.position.y = 1.52;
      pedGroup.add(collar);

      const shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(3.5, 3.5),
        contactShadowMat,
      );
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = 0.03;
      pedGroup.add(shadowPlane);

      const artHolder = new THREE.Group();
      artHolder.position.y = 3.7;

      const coreMesh = new THREE.Mesh(artifactGeos[idx], mats.obsidianGlass);
      coreMesh.userData.skillIndex = idx;
      coreMesh.layers.enable(2);
      artHolder.add(coreMesh);

      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(artifactGeos[idx]),
        mats.wireSilver,
      );
      artHolder.add(wire);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.0, 0.035, 10, 56),
        mats.brushedSilver,
      );
      ring.rotation.x = Math.PI / 3;
      artHolder.add(ring);

      pedGroup.add(artHolder);
      skillsGroup.add(pedGroup);
      this.skillArtifacts.push(artHolder);

      this.skillAnchorWorld.push(new THREE.Vector3(ax, 8.2 + 6.4, -98 + az));
    });

    const skillsLight = new THREE.PointLight(0x80dfff, 16, 40, 1.4);
    skillsLight.position.set(0, 10, 2);
    skillsGroup.add(skillsLight);

    // ------------------------------------------------------------------
    // 5. PROJECTS ZONE: 4 ARCHITECTURAL MONOLITH SHOWCASE FRAMES
    // ------------------------------------------------------------------
    const workFloor = new THREE.Mesh(
      new THREE.BoxGeometry(38, 0.9, 44),
      mats.graphite,
    );
    workFloor.position.set(0, 7.75, -148);
    workFloor.receiveShadow = true;
    this.scene.add(workFloor);

    const projectCoords: Array<[number, number, number, number]> = [
      [-11.2, -141, 0.28, 0x29c9e8],
      [-3.9, -152, 0.09, 0x4fd2ec],
      [3.9, -152, -0.09, 0x1ea7c7],
      [11.2, -141, -0.28, 0x80dfff],
    ];

    projectCoords.forEach(([px, pz, rotY, colorHex], idx) => {
      const m = buildProjectMonolith(mats, colorHex, 0xc8d6e2, 0.72);
      m.group.position.set(px, 8.2, pz);
      m.group.rotation.y = rotY;
      m.hitMesh.userData.projectIndex = idx;
      m.hitMesh.layers.set(1);
      this.scene.add(m.group);
      this.portals.push(m);
      this.projectPortals.push(m);

      this.projectAnchorWorld.push(new THREE.Vector3(px, 8.2 + 8.6, pz));
    });

    // ------------------------------------------------------------------
    // 6. CONTACT ZONE: MINIMAL ARCHITECTURAL TWIN-MONOLITH HORIZON
    // ------------------------------------------------------------------
    const contactTerrace = new THREE.Mesh(
      new THREE.CylinderGeometry(14, 15, 1.4, 32),
      mats.graphite,
    );
    contactTerrace.position.set(0, 7.5, -206);
    this.scene.add(contactTerrace);

    const horizonFrame = buildProjectMonolith(mats, 0x29c9e8, 0xc8d6e2, 1.15);
    horizonFrame.group.position.set(0, 8.2, -210);
    this.scene.add(horizonFrame.group);
    this.portals.push(horizonFrame);

    // ------------------------------------------------------------------
    // 7. SUBTLE STUDIO ATMOSPHERIC HAZE & SPATIAL DUST
    // ------------------------------------------------------------------
    const mistMat = new THREE.SpriteMaterial({
      map: mistTex,
      color: 0x236580,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const mistCount = this.isMobile ? 10 : 18;
    for (let i = 0; i < mistCount; i++) {
      const sprite = new THREE.Sprite(mistMat);
      const bx = (Math.random() - 0.5) * 90;
      const by = 2 + Math.random() * 18;
      const bz = 20 - Math.random() * 235;
      sprite.position.set(bx, by, bz);
      const scale = 22 + Math.random() * 26;
      sprite.scale.set(scale * 1.9, scale * 0.85, 1);
      this.scene.add(sprite);
      this.mistSprites.push({
        sprite,
        baseX: bx,
        speed: 0.06 + Math.random() * 0.1,
        range: 3 + Math.random() * 5,
      });
    }

    const dustCount = this.isMobile ? 180 : 380;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 86;
      dustPositions[i * 3 + 1] = Math.random() * 44;
      dustPositions[i * 3 + 2] = 32 - Math.random() * 255;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      map: starTex,
      color: 0xc8e7f5,
      size: this.isMobile ? 0.45 : 0.36,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.cosmicDust = new THREE.Points(dustGeo, dustMat);
    this.scene.add(this.cosmicDust);
  }

  public setScrollProgress(progress: number): void {
    this.scrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  public setActiveSkillHighlight(index: number): void {
    if (this.activeSkillHighlight !== index) {
      this.activeSkillHighlight = index;
      this.robot?.triggerReaction('nod');
    }
  }

  public setHoveredProject(index: number | null): void {
    this.hoveredProjectIdx = index;
  }

  public setFocusedProject(index: number): void {
    if (this.focusedProjectIdx !== index) {
      this.focusedProjectIdx = index;
      this.robot?.triggerReaction('acknowledge');
    }
  }

  public triggerRobotReaction(kind: RobotReactionKind): void {
    this.robot?.triggerReaction(kind);
  }

  public setCinemaMode(enabled: boolean): void {
    this.cinemaMode = enabled;
    this.controls.enabled = enabled;
    this.renderer.domElement.style.touchAction = enabled ? 'none' : 'auto';
    if (enabled) {
      this.controls.target.copy(_curLook);
      this.controls.update();
    }
  }

  private handleResize = (): void => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.isMobile = width < 768;
    this.camera.fov = this.isMobile ? 54 : 44;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    if (this.composer) {
      this.composer.setSize(width, height);
    }
    if (this.bloomPass) {
      this.bloomPass.resolution.set(width, height);
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

    const now = performance.now();
    if (now - this.lastRaycastTime < 55) return;
    this.lastRaycastTime = now;

    _pointerNdc.set(this.pointerX, this.pointerY);
    _raycaster.layers.set(1);
    _raycaster.setFromCamera(_pointerNdc, this.camera);
    const hits = _raycaster.intersectObjects(
      this.projectPortals.map((p) => p.hitMesh),
      false,
    );

    const nextHover =
      hits.length > 0 && typeof hits[0].object.userData.projectIndex === 'number'
        ? (hits[0].object.userData.projectIndex as number)
        : null;

    if (nextHover !== this.hoveredProjectIdx) {
      this.hoveredProjectIdx = nextHover;
      this.callbacks.onHoverProject?.(nextHover);
    }

    // Raycast signature AI robot (layer 3) for subtle hover attentiveness
    _raycaster.layers.set(3);
    _raycaster.setFromCamera(_pointerNdc, this.camera);
    const robotHits = this.robot
      ? _raycaster.intersectObjects(this.robot.hitMeshes, false)
      : [];
    const nextRobotHover = robotHits.length > 0;
    if (nextRobotHover !== this.isRobotHovered) {
      this.isRobotHovered = nextRobotHover;
    }

    this.renderer.domElement.style.cursor =
      nextHover !== null || nextRobotHover ? 'pointer' : 'default';
  };

  private handleClick = (e: MouseEvent): void => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _pointerNdc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -(((e.clientY - rect.top) / rect.height) * 2 - 1),
    );

    _raycaster.layers.set(1);
    _raycaster.setFromCamera(_pointerNdc, this.camera);
    const portalHits = _raycaster.intersectObjects(
      this.projectPortals.map((p) => p.hitMesh),
      false,
    );
    if (portalHits.length > 0 && typeof portalHits[0].object.userData.projectIndex === 'number') {
      this.robot?.triggerReaction('acknowledge');
      this.callbacks.onSelectProject?.(portalHits[0].object.userData.projectIndex as number);
      return;
    }

    _raycaster.layers.set(2);
    _raycaster.setFromCamera(_pointerNdc, this.camera);
    const skillHits = _raycaster.intersectObjects(this.skillArtifacts, true);
    if (skillHits.length > 0 && typeof skillHits[0].object.userData.skillIndex === 'number') {
      this.robot?.triggerReaction('nod');
      this.callbacks.onSelectSkillGroup?.(skillHits[0].object.userData.skillIndex as number);
      return;
    }

    _raycaster.layers.set(3);
    _raycaster.setFromCamera(_pointerNdc, this.camera);
    const robotHits = this.robot
      ? _raycaster.intersectObjects(this.robot.hitMeshes, false)
      : [];
    if (robotHits.length > 0) {
      this.robot?.triggerReaction('wave');
    }
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.callbacks.onContextLost?.();
  };

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    this.renderer.domElement.addEventListener('click', this.handleClick);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private updateCameraFromScroll(delta: number): void {
    if (this.cinemaMode) {
      this.controls.update();
      return;
    }

    const camCurve = this.isMobile ? this.camCurveMobile : this.camCurveDesktop;
    const lookCurve = this.isMobile ? this.lookCurveMobile : this.lookCurveDesktop;

    camCurve.getPointAt(this.scrollProgress, _targetPos);
    lookCurve.getPointAt(this.scrollProgress, _targetLook);

    if (this.hoveredProjectIdx !== null && this.scrollProgress > 0.62 && this.scrollProgress < 0.88) {
      const anchor = this.projectAnchorWorld[this.hoveredProjectIdx];
      if (anchor) {
        _targetLook.x = THREE.MathUtils.lerp(_targetLook.x, anchor.x * 0.45, 0.55);
      }
    }

    if (!this.reducedMotion && !this.isMobile) {
      _targetPos.x += this.pointerX * 1.45;
      _targetPos.y += this.pointerY * 0.85;
    }

    const dampFactor = this.reducedMotion ? 16 : 4.4;
    this.camera.position.x = THREE.MathUtils.damp(
      this.camera.position.x,
      _targetPos.x,
      dampFactor,
      delta,
    );
    this.camera.position.y = THREE.MathUtils.damp(
      this.camera.position.y,
      _targetPos.y,
      dampFactor,
      delta,
    );
    this.camera.position.z = THREE.MathUtils.damp(
      this.camera.position.z,
      _targetPos.z,
      dampFactor,
      delta,
    );

    _curLook.x = THREE.MathUtils.damp(_curLook.x, _targetLook.x, dampFactor, delta);
    _curLook.y = THREE.MathUtils.damp(_curLook.y, _targetLook.y, dampFactor, delta);
    _curLook.z = THREE.MathUtils.damp(_curLook.z, _targetLook.z, dampFactor, delta);

    this.camera.lookAt(_curLook);
  }

  private updateProjectedAnchors(): void {
    if (!this.callbacks.onProjectAnchorsUpdate) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    for (let i = 0; i < this.skillAnchorWorld.length; i++) {
      _projVec.copy(this.skillAnchorWorld[i]).project(this.camera);
      const visible = _projVec.z < 1 && _projVec.z > -1;
      this.skillAnchorResults[i].x = ((_projVec.x + 1) * 0.5) * width;
      this.skillAnchorResults[i].y = ((-_projVec.y + 1) * 0.5) * height;
      this.skillAnchorResults[i].visible = visible;
    }

    for (let i = 0; i < this.projectAnchorWorld.length; i++) {
      _projVec.copy(this.projectAnchorWorld[i]).project(this.camera);
      const visible = _projVec.z < 1 && _projVec.z > -1;
      this.projectAnchorResults[i].x = ((_projVec.x + 1) * 0.5) * width;
      this.projectAnchorResults[i].y = ((-_projVec.y + 1) * 0.5) * height;
      this.projectAnchorResults[i].visible = visible;
    }

    this.callbacks.onProjectAnchorsUpdate(
      this.skillAnchorResults,
      this.projectAnchorResults,
    );
  }

  private tick = (): void => {
    if (this.disposed) return;

    const delta = Math.min(this.clock.getDelta(), 0.1);
    const elapsed = this.clock.getElapsedTime();
    const animTime = this.reducedMotion ? 0 : elapsed;

    this.updateCameraFromScroll(delta);

    if (this.skyMat) {
      this.skyMat.uniforms.uTime.value = animTime;
    }

    // Abstract 3D kinetic centerpiece continuous motion
    if (this.centerpiece) {
      this.centerpiece.coreMesh.rotation.y = animTime * 0.14;
      this.centerpiece.coreMesh.rotation.x = Math.sin(animTime * 0.22) * 0.18;
      this.centerpiece.wireShell.rotation.y = -animTime * 0.08;
      this.centerpiece.wireShell.rotation.z = animTime * 0.05;
      this.centerpiece.rings[0].rotation.z = -0.35 + animTime * 0.16;
      this.centerpiece.rings[1].rotation.y = 0.62 - animTime * 0.12;
      this.centerpiece.rings[2].rotation.x = 0.45 + animTime * 0.09;
      this.centerpiece.group.position.y = 10.2 + Math.sin(animTime * 0.7) * 0.35;
    }

    // Signature AI Robot companion choreography & pose state
    if (this.robot) {
      const robotCurve = this.isMobile ? this.robotCurveMobile : this.robotCurveDesktop;
      robotCurve.getPointAt(this.scrollProgress, _robotTargetPos);

      const dampPos = this.reducedMotion ? 16 : 4.2;
      this.robot.root.position.x = THREE.MathUtils.damp(
        this.robot.root.position.x,
        _robotTargetPos.x,
        dampPos,
        delta,
      );
      this.robot.root.position.y = THREE.MathUtils.damp(
        this.robot.root.position.y,
        _robotTargetPos.y,
        dampPos,
        delta,
      );
      this.robot.root.position.z = THREE.MathUtils.damp(
        this.robot.root.position.z,
        _robotTargetPos.z,
        dampPos,
        delta,
      );

      // Face toward camera smoothly on the XZ plane
      _robotFaceTarget.set(
        this.camera.position.x,
        this.robot.root.position.y,
        this.camera.position.z,
      );
      const dx = _robotFaceTarget.x - this.robot.root.position.x;
      const dz = _robotFaceTarget.z - this.robot.root.position.z;
      const desiredYaw = Math.atan2(dx, dz);
      this.robot.root.rotation.y = THREE.MathUtils.damp(
        this.robot.root.rotation.y,
        desiredYaw,
        5.0,
        delta,
      );

      let pose: RobotPoseId = 'hero_greet';
      let lookOffsetX = 0;
      if (this.scrollProgress < 0.16) {
        pose = 'hero_greet';
      } else if (this.scrollProgress < 0.38) {
        pose = 'about_present';
      } else if (this.scrollProgress < 0.63) {
        pose = 'skills_inspect';
        const sAnchor = this.skillAnchorWorld[this.activeSkillHighlight];
        if (sAnchor) {
          lookOffsetX = THREE.MathUtils.clamp((sAnchor.x - this.robot.root.position.x) * -0.04, -0.45, 0.45);
        }
      } else if (this.scrollProgress < 0.88) {
        pose = 'work_observe';
        const pIdx = this.hoveredProjectIdx ?? this.focusedProjectIdx;
        const pAnchor = this.projectAnchorWorld[pIdx];
        if (pAnchor) {
          lookOffsetX = THREE.MathUtils.clamp((pAnchor.x - this.robot.root.position.x) * 0.045, -0.5, 0.5);
        }
      } else {
        pose = 'contact_farewell';
      }

      this.robot.update({
        elapsed: animTime,
        delta,
        scrollProgress: this.scrollProgress,
        pointerX: this.pointerX,
        pointerY: this.pointerY,
        pose,
        lookOffsetX,
        reducedMotion: this.reducedMotion,
        isHovered: this.isRobotHovered,
      });
    }

    // Project architectural monoliths
    this.portals.forEach((p) => {
      p.energyMaterial.uniforms.uTime.value = animTime;
      p.runeMaterial.uniforms.uTime.value = animTime;
    });

    this.projectPortals.forEach((p, idx) => {
      const targetHover = this.hoveredProjectIdx === idx ? 1 : 0;
      const curHover = p.energyMaterial.uniforms.uHover.value as number;
      const nextHover = THREE.MathUtils.damp(curHover, targetHover, 6.5, delta);
      p.energyMaterial.uniforms.uHover.value = nextHover;
      p.runeMaterial.uniforms.uHover.value = nextHover;
      p.light.intensity = 9.0 + nextHover * 14;
    });

    if (this.chamberFloorRuneMat) {
      this.chamberFloorRuneMat.uniforms.uTime.value = animTime * 0.4;
    }

    for (let i = 0; i < this.floatingSlates.length; i++) {
      const s = this.floatingSlates[i];
      s.mesh.position.y = s.baseY + Math.sin(animTime * 0.8 + s.phase) * 0.32;
    }

    for (let i = 0; i < this.skillArtifacts.length; i++) {
      const holder = this.skillArtifacts[i];
      const isActive = this.activeSkillHighlight === i;
      const targetScale = isActive ? 1.26 : 0.94;
      const s = THREE.MathUtils.damp(holder.scale.x, targetScale, 5.5, delta);
      holder.scale.setScalar(s);
      holder.position.y = 3.7 + Math.sin(animTime * 1.0 + i * 1.4) * 0.22;
      holder.rotation.y = animTime * (isActive ? 0.65 : 0.22) + i;
    }

    for (let i = 0; i < this.mistSprites.length; i++) {
      const m = this.mistSprites[i];
      m.sprite.position.x = m.baseX + Math.sin(animTime * m.speed + i) * m.range;
    }
    this.cosmicDust.rotation.y = animTime * 0.008;

    this.updateProjectedAnchors();

    if (this.composer && !this.isSoftwareGl) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private startLoop(): void {
    this.clock.start();
    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.removeEventListener('click', this.handleClick);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);

    this.controls.dispose();
    this.composer?.dispose();

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints || (obj as THREE.LineSegments).isLineSegments) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });

    this.disposables.forEach((d) => d.dispose());
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
