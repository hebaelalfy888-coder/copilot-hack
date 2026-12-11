import * as THREE from 'three';

export function createCosmicSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vWorldDir;

      void main() {
        vec3 d = normalize(vWorldDir);
        float vertical = smoothstep(-0.35, 0.75, d.y);

        // Deep obsidian-black gradient with restrained off-axis glacier-cyan diffusion
        vec3 nearBlack = vec3(0.031, 0.051, 0.078);
        vec3 charcoal = vec3(0.048, 0.095, 0.145);
        vec3 glacierCyan = vec3(0.06, 0.30, 0.42);

        float studioGlow = exp(-pow(length(d.xy - vec2(0.28, 0.14)) * 2.1, 2.0));
        float horizonBand = exp(-abs(d.y + 0.05) * 6.5);

        vec3 col = mix(charcoal, nearBlack, vertical);
        col += glacierCyan * studioGlow * 0.45;
        col += vec3(0.05, 0.16, 0.24) * horizonBand * 0.62;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  });
}

export function createPortalEnergyMaterial(
  coreColorHex = 0x29c9e8,
  rimColorHex = 0xc8d6e2,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uCoreColor: { value: new THREE.Color(coreColorHex) },
      uRimColor: { value: new THREE.Color(rimColorHex) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uHover;
      uniform vec3 uCoreColor;
      uniform vec3 uRimColor;
      varying vec2 vUv;

      void main() {
        vec2 uv = vUv;
        float distCenter = length(uv - vec2(0.5, 0.5));

        // Subtle architectural light-field wave across smoked icy glass slab
        float sweep = 0.5 + 0.5 * sin(uv.y * 5.0 - uTime * (0.65 + uHover * 0.6) + uv.x * 2.2);
        float fineGrid = smoothstep(0.96, 1.0, abs(sin(uv.x * 38.0))) * 0.14 +
                         smoothstep(0.96, 1.0, abs(sin(uv.y * 52.0))) * 0.14;

        float edgeMask = smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x) *
                         smoothstep(0.0, 0.06, uv.y) * smoothstep(1.0, 0.94, uv.y);

        float borderGlow = (1.0 - edgeMask) * (0.45 + uHover * 0.85);
        float innerSheen = exp(-distCenter * 2.3) * (0.45 + uHover * 0.55) * (0.65 + 0.35 * sweep);

        vec3 base = vec3(0.031, 0.051, 0.082);
        vec3 col = base + uCoreColor * (innerSheen * 1.05 + sweep * 0.16);
        col += uRimColor * (borderGlow * 0.55 + fineGrid * (0.35 + uHover * 0.5));

        float alpha = clamp(0.68 + innerSheen * 0.25 + uHover * 0.18, 0.0, 0.95);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

export function createRuneRingMaterial(colorHex = 0xa8c2d6): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uHover;
      uniform vec3 uColor;
      varying vec2 vUv;

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);

        // Minimal concentric coordinate rings + crosshairs (architectural, no runes)
        float ring1 = smoothstep(0.014, 0.0, abs(r - 0.92));
        float ring2 = smoothstep(0.010, 0.0, abs(r - 0.68));
        float ring3 = smoothstep(0.008, 0.0, abs(r - 0.42));

        float axisX = smoothstep(0.006, 0.0, abs(p.y)) * step(0.18, r) * step(r, 0.96);
        float axisY = smoothstep(0.006, 0.0, abs(p.x)) * step(0.18, r) * step(r, 0.96);

        float alpha = (ring1 * 0.38 + ring2 * 0.24 + ring3 * 0.16 + (axisX + axisY) * 0.18) * (0.55 + uHover * 0.45);
        gl_FragColor = vec4(uColor, clamp(alpha, 0.0, 0.65));
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}
