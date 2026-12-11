import * as THREE from 'three';

function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, octaves = 5): number {
  let value = 0;
  let amplitude = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amplitude * smoothNoise(x * freq, y * freq);
    freq *= 2.03;
    amplitude *= 0.5;
  }
  return value;
}

export interface PlanetTextureSet {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  emissive: THREE.CanvasTexture;
  dispose: () => void;
}

export function createPlanetTextures(
  maxAnisotropy: number,
  isLowRes: boolean,
): PlanetTextureSet {
  const width = isLowRes ? 512 : 1024;
  const height = isLowRes ? 256 : 512;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const albedoCtx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d')!;

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const emissiveCtx = emissiveCanvas.getContext('2d')!;

  const albedoImg = albedoCtx.createImageData(width, height);
  const bumpImg = bumpCtx.createImageData(width, height);
  const emissiveImg = emissiveCtx.createImageData(width, height);

  const craters: Array<{ u: number; v: number; r: number; depth: number }> = [];
  for (let i = 0; i < 58; i++) {
    craters.push({
      u: hash2D(i * 3.1, 7.2),
      v: 0.1 + hash2D(i * 5.7, 2.9) * 0.8,
      r: 0.012 + hash2D(i * 9.3, 1.4) * 0.06,
      depth: 0.35 + hash2D(i * 2.1, 8.8) * 0.65,
    });
  }

  for (let py = 0; py < height; py++) {
    const v = py / height;
    const lat = Math.sin(v * Math.PI);
    for (let px = 0; px < width; px++) {
      const u = px / width;
      const idx = (py * width + px) * 4;

      const angle = u * Math.PI * 2;
      const nx = Math.cos(angle) * 2.6 + 4.0;
      const nz = Math.sin(angle) * 2.6 + 4.0;
      const ny = v * 5.2;

      const baseNoise = fbm(nx + ny * 0.25, nz + ny * 0.65, 5);
      const swirl = fbm(nx * 2.4 + baseNoise * 1.6, ny * 2.8 - baseNoise, 4);
      const ridge = 1.0 - Math.abs(fbm(nx * 3.8, ny * 3.8, 4) * 2.0 - 1.0);

      let craterDelta = 0;
      for (let c = 0; c < craters.length; c++) {
        const cr = craters[c];
        let du = Math.abs(u - cr.u);
        if (du > 0.5) du = 1.0 - du;
        du *= lat;
        const dv = v - cr.v;
        const d = Math.sqrt(du * du + dv * dv);
        if (d < cr.r * 1.35) {
          const t = d / cr.r;
          if (t < 0.85) {
            craterDelta -= (1.0 - t / 0.85) * cr.depth * 0.48;
          } else {
            const rim = Math.sin(((t - 0.85) / 0.5) * Math.PI);
            craterDelta += rim * cr.depth * 0.28;
          }
        }
      }

      const elevation = Math.max(
        0,
        Math.min(1, baseNoise * 0.52 + ridge * 0.36 + swirl * 0.22 + craterDelta),
      );

      // Deep obsidian-violet basins -> royal amethyst ridges -> radiant silver-lavender peaks
      const r = Math.round(11 + elevation * 145 + swirl * 46);
      const g = Math.round(5 + elevation * 88 + ridge * 42);
      const b = Math.round(24 + elevation * 185 + swirl * 50);

      albedoImg.data[idx] = Math.min(255, r);
      albedoImg.data[idx + 1] = Math.min(255, g);
      albedoImg.data[idx + 2] = Math.min(255, b);
      albedoImg.data[idx + 3] = 255;

      const bumpVal = Math.round(elevation * 255);
      bumpImg.data[idx] = bumpVal;
      bumpImg.data[idx + 1] = bumpVal;
      bumpImg.data[idx + 2] = bumpVal;
      bumpImg.data[idx + 3] = 255;

      // Glowing arcane tectonic fissures and luminous atmospheric storm veins
      const fissure = Math.pow(Math.max(0, ridge - 0.54) / 0.46, 2.0);
      const highlight = Math.pow(Math.max(0, elevation - 0.65) / 0.35, 1.8);
      emissiveImg.data[idx] = Math.min(255, Math.round(fissure * 175 + highlight * 95 + swirl * 18));
      emissiveImg.data[idx + 1] = Math.min(255, Math.round(fissure * 95 + highlight * 65));
      emissiveImg.data[idx + 2] = Math.min(255, Math.round(fissure * 245 + highlight * 130 + swirl * 28));
      emissiveImg.data[idx + 3] = 255;
    }
  }

  albedoCtx.putImageData(albedoImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  emissiveCtx.putImageData(emissiveImg, 0, 0);

  const albedo = new THREE.CanvasTexture(albedoCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.anisotropy = maxAnisotropy;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.colorSpace = THREE.NoColorSpace;
  bump.wrapS = THREE.RepeatWrapping;
  bump.anisotropy = maxAnisotropy;

  const emissive = new THREE.CanvasTexture(emissiveCanvas);
  emissive.colorSpace = THREE.SRGBColorSpace;
  emissive.wrapS = THREE.RepeatWrapping;
  emissive.anisotropy = maxAnisotropy;

  return {
    albedo,
    bump,
    emissive,
    dispose: () => {
      albedo.dispose();
      bump.dispose();
      emissive.dispose();
    },
  };
}

export interface StoneTextureSet {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
  dispose: () => void;
}

export function createStoneTextures(maxAnisotropy: number): StoneTextureSet {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  // Dark carved mortar grooves
  ctx.fillStyle = '#090611';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#252525';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e8e8e8';
  rCtx.fillRect(0, 0, size, size);

  const rows = 16;
  const rowH = size / rows;

  for (let r = 0; r < rows; r++) {
    const cols = 6 + (r % 2);
    const colW = size / cols;
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const bx = c * colW + offset;
      const by = r * rowH;
      const shade = hash2D(c + r * 17, r * 11.3);
      const cr = Math.round(24 + shade * 24);
      const cg = Math.round(18 + shade * 18);
      const cb = Math.round(38 + shade * 32);

      // Chiseled stone face with subtle top highlight bevel
      ctx.fillStyle = `rgb(${cr}, ${cg}, ${cb})`;
      ctx.fillRect(bx + 2, by + 2, colW - 4, rowH - 4);
      ctx.fillStyle = `rgba(195, 172, 240, ${0.06 + shade * 0.06})`;
      ctx.fillRect(bx + 2, by + 2, colW - 4, 2);

      const bv = Math.round(135 + shade * 105);
      bCtx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
      bCtx.fillRect(bx + 2, by + 2, colW - 4, rowH - 4);

      const rv = Math.round(170 + (1 - shade) * 65);
      rCtx.fillStyle = `rgb(${rv}, ${rv}, ${rv})`;
      rCtx.fillRect(bx + 2, by + 2, colW - 4, rowH - 4);
    }
  }

  // Ancient weathered pits & moss-like dark lichen streaks
  for (let i = 0; i < 7000; i++) {
    const gx = hash2D(i, 1.3) * size;
    const gy = hash2D(i, 9.7) * size;
    const w = 1 + hash2D(i, 3.3) * 2.5;
    const h = 1 + hash2D(i, 5.1) * 4;
    const alpha = 0.04 + hash2D(i, 4.1) * 0.09;
    ctx.fillStyle = hash2D(i, 2.2) > 0.52 ? `rgba(184,154,232,${alpha})` : `rgba(4,2,8,${alpha * 2.4})`;
    ctx.fillRect(gx, gy, w, h);
    bCtx.fillStyle = hash2D(i, 7.7) > 0.5 ? `rgba(220,220,220,${alpha})` : `rgba(30,30,30,${alpha * 2})`;
    bCtx.fillRect(gx, gy, w, h);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.anisotropy = maxAnisotropy;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.colorSpace = THREE.NoColorSpace;
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(3, 3);
  bump.anisotropy = maxAnisotropy;

  const roughness = new THREE.CanvasTexture(roughCanvas);
  roughness.colorSpace = THREE.NoColorSpace;
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.repeat.set(3, 3);
  roughness.anisotropy = maxAnisotropy;

  return {
    map,
    bump,
    roughness,
    dispose: () => {
      map.dispose();
      bump.dispose();
      roughness.dispose();
    },
  };
}

export function createMistTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);

  for (let i = 0; i < 18; i++) {
    const ox = size * (0.26 + hash2D(i, 1.7) * 0.48);
    const oy = size * (0.28 + hash2D(i, 5.3) * 0.44);
    const rad = size * (0.16 + hash2D(i, 8.1) * 0.25);
    const grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, rad);
    grad.addColorStop(0, 'rgba(128, 223, 255, 0.16)');
    grad.addColorStop(0.5, 'rgba(41, 201, 232, 0.07)');
    grad.addColorStop(1, 'rgba(8, 13, 20, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(ox, oy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStarSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
  grad.addColorStop(0, 'rgba(241, 248, 252, 1)');
  grad.addColorStop(0.16, 'rgba(128, 223, 255, 0.85)');
  grad.addColorStop(0.42, 'rgba(41, 201, 232, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = 'rgba(241, 248, 252, 0.72)';
  ctx.beginPath();
  ctx.ellipse(cx, cx, cx * 0.78, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, cx, 1.5, cx * 0.78, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
  grad.addColorStop(0, 'rgba(4, 8, 14, 0.90)');
  grad.addColorStop(0.55, 'rgba(6, 11, 18, 0.45)');
  grad.addColorStop(1, 'rgba(6, 11, 18, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
