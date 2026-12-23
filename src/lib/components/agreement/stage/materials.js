// Surfaces of the gate. Gold, pearl and gems are matcaps painted here on a
// small canvas, so the stage needs no lights, no environment map and no
// downloaded textures — it starts fast and looks the same on every device.
import {
  CanvasTexture,
  Color,
  DoubleSide,
  MeshMatcapMaterial,
  ShaderMaterial,
  SRGBColorSpace,
  Vector3
} from 'three';

/** sRGB triplet for our own shaders, which write display colours directly. */
export function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return new Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

function paint(draw) {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const glow = (x, y, r, stops) => {
    const f = g.createRadialGradient(x * S, y * S, 0, x * S, y * S, r * S);
    for (const [at, color] of stops) f.addColorStop(at, color);
    g.fillStyle = f;
    g.fillRect(0, 0, S, S);
  };
  draw(g, S, glow);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function goldMatcap() {
  return paint((g, S, glow) => {
    glow(0.42, 0.34, 0.72, [
      [0, '#fff3c0'],
      [0.2, '#f7d67c'],
      [0.45, '#d29a35'],
      [0.72, '#7d4d10'],
      [1, '#2a1503']
    ]);
    // the room a polished surface would reflect: a dark horizon, a warm floor
    g.fillStyle = 'rgba(70, 34, 4, 0.42)';
    g.beginPath();
    g.ellipse(S * 0.52, S * 0.66, S * 0.44, S * 0.075, -0.16, 0, Math.PI * 2);
    g.fill();
    glow(0.6, 0.86, 0.3, [
      [0, 'rgba(255, 190, 110, 0.85)'],
      [1, 'rgba(255, 170, 80, 0)']
    ]);
    glow(0.33, 0.25, 0.15, [
      [0, 'rgba(255, 255, 246, 1)'],
      [0.5, 'rgba(255, 250, 220, 0.6)'],
      [1, 'rgba(255, 245, 200, 0)']
    ]);
    glow(0.1, 0.55, 0.16, [
      [0, 'rgba(110, 240, 230, 0.4)'],
      [1, 'rgba(110, 240, 230, 0)']
    ]);
  });
}

export function pearlMatcap() {
  return paint((g, S, glow) => {
    glow(0.42, 0.36, 0.7, [
      [0, '#ffffff'],
      [0.35, '#f6f0f6'],
      [0.62, '#cfc3d6'],
      [0.85, '#8f84a6'],
      [1, '#5b5078']
    ]);
    glow(0.62, 0.8, 0.28, [
      [0, 'rgba(255, 196, 214, 0.8)'],
      [1, 'rgba(255, 196, 214, 0)']
    ]);
    glow(0.35, 0.28, 0.1, [
      [0, '#ffffff'],
      [1, 'rgba(255, 255, 255, 0)']
    ]);
  });
}

/** Grey cut stone, multiplied by each gem's own colour. */
export function gemMatcap() {
  return paint((g, S, glow) => {
    glow(0.5, 0.45, 0.62, [
      [0, '#8d8d8d'],
      [0.55, '#5d5d5d'],
      [1, '#1c1c1c']
    ]);
    glow(0.64, 0.74, 0.28, [
      [0, 'rgba(255, 255, 255, 0.85)'],
      [1, 'rgba(255, 255, 255, 0)']
    ]);
    glow(0.34, 0.27, 0.13, [
      [0, '#ffffff'],
      [0.6, 'rgba(255, 255, 255, 0.85)'],
      [1, 'rgba(255, 255, 255, 0)']
    ]);
  });
}

/** Polished pink glass, for the heart on the crown. */
export function heartMatcap() {
  return paint((g, S, glow) => {
    glow(0.44, 0.38, 0.68, [
      [0, '#ff7fb2'],
      [0.3, '#ff2f7f'],
      [0.62, '#d1004f'],
      [0.88, '#6d0030'],
      [1, '#3a0019']
    ]);
    glow(0.66, 0.78, 0.26, [
      [0, 'rgba(255, 150, 190, 0.9)'],
      [1, 'rgba(255, 120, 170, 0)']
    ]);
    glow(0.33, 0.27, 0.15, [
      [0, '#ffffff'],
      [0.45, 'rgba(255, 255, 255, 0.85)'],
      [1, 'rgba(255, 220, 235, 0)']
    ]);
  });
}

export const matcap = (map, color = '#ffffff') =>
  new MeshMatcapMaterial({ matcap: map, color: new Color(color), side: DoubleSide });

// ── velvet, cord and fringe ─────────────────────────────────────────────
// One fragment shader for every cloth: `vBand` runs from the cloth (0) to its
// edge (1), where a twisted cord and then a fringe of strands take over.
const CLOTH = /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uMain;
  uniform vec3 uSheen;
  uniform vec3 uSky;
  uniform vec3 uFringe;
  uniform vec2 uCord;     // where the cord starts and ends, in band units
  uniform float uStrands; // strands per unit of vAlong
  varying vec3 vN;
  varying vec3 vP;
  varying float vBand;
  varying float vAlong;
  varying float vTint;

  float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }

  void main() {
    vec3 n = normalize(vN);
    vec3 v = normalize(-vP);
    if (dot(n, v) < 0.0) n = -n; // cloth is seen from both sides
    float d = dot(n, normalize(vec3(-0.45, 0.5, 0.74))) * 0.5 + 0.5;
    float graze = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.0);
    vec3 c;

    if (vBand < uCord.x) {
      // Velvet is darkest where it faces you and lights up where it turns away.
      vec3 base = mix(uMain, uSky, vTint);
      c = mix(uDeep * mix(vec3(1.0), uSky + 0.3, vTint), base, smoothstep(0.3, 0.98, d));
      c += mix(uSheen, uSky, vTint * 0.7) * graze * 0.42;
      c *= 1.0 - 0.45 * smoothstep(uCord.x - 0.05, uCord.x, vBand);
    } else if (vBand < uCord.y) {
      float across = (vBand - uCord.x) / (uCord.y - uCord.x) * 2.0 - 1.0;
      float round = sqrt(max(0.0, 1.0 - across * across));
      float twist = 0.5 + 0.5 * sin(vAlong * uStrands * 2.6 + across * 2.4);
      vec3 cord = mix(vec3(0.93, 0.76, 0.32), vec3(0.45, 0.98, 0.78), 0.32 + 0.3 * sin(vAlong * 5.0));
      c = cord * (0.35 + 0.75 * round) * (0.72 + 0.38 * twist);
    } else {
      float s = vAlong * uStrands;
      float id = floor(s);
      float x = fract(s) * 2.0 - 1.0;
      float t = (vBand - uCord.y) / (1.0 - uCord.y);
      if (t > 0.8 + 0.2 * hash(id) || abs(x) > 0.86 - 0.12 * t) discard;
      float round = sqrt(max(0.0, 1.0 - x * x));
      c = uFringe * (0.4 + 0.72 * round) * (1.05 - 0.4 * t) * (0.82 + 0.3 * hash(id + 7.0));
      c *= 0.7 + 0.5 * d;
    }
    gl_FragColor = vec4(c, 1.0);
  }
`;

function clothUniforms({ fringe = '#e9b84c', cord = [0.82, 0.87], strands = 60 } = {}) {
  return {
    uDeep: { value: rgb('#2c0010') },
    uMain: { value: rgb('#d00c45') },
    uSheen: { value: rgb('#ff6a94') },
    uSky: { value: rgb('#3f55e6') },
    uFringe: { value: rgb(fringe) },
    uCord: { value: { x: cord[0], y: cord[1] } },
    uStrands: { value: strands }
  };
}

/** Cloth whose shape is built in JS: attributes `band`, `along` and `tint`. */
export function clothMaterial(options) {
  return new ShaderMaterial({
    side: DoubleSide,
    uniforms: clothUniforms(options),
    vertexShader: /* glsl */ `
      attribute float band;
      attribute float along;
      attribute float tint;
      varying vec3 vN;
      varying vec3 vP;
      varying float vBand;
      varying float vAlong;
      varying float vTint;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        vN = normalMatrix * normal;
        vP = p.xyz;
        vBand = band;
        vAlong = along;
        vTint = tint;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: CLOTH
  });
}

/** Width of an open curtain down its height, as a share of the half gate. */
export const TIE = 0.6;
export function curtainWidth(v) {
  const s = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const top = 0.33 + (0.13 - 0.33) * s(0, TIE, v);
  return top + 0.07 * s(TIE, 0.82, v) - 0.03 * s(0.84, 1, v);
}

/**
 * A side curtain. The mesh is a flat grid; the shader hangs it, folds it and
 * draws it aside, so opening it costs one uniform.
 * uv.x runs from the outer edge (0) to the edge that meets the middle (1).
 */
export function curtainMaterial(side) {
  return new ShaderMaterial({
    side: DoubleSide,
    uniforms: {
      ...clothUniforms({ cord: [0.86, 0.9], strands: 34 }),
      uSide: { value: side },
      uHalf: { value: 1 },
      uTop: { value: 1 },
      uBottom: { value: -1 },
      uOpen: { value: 0 },
      uTime: { value: 0 }
    },
    vertexShader: /* glsl */ `
      uniform float uSide;
      uniform float uHalf;
      uniform float uTop;
      uniform float uBottom;
      uniform float uOpen;
      uniform float uTime;
      varying vec3 vN;
      varying vec3 vP;
      varying float vBand;
      varying float vAlong;
      varying float vTint;
      const float FOLDS = 5.0;

      float gathered(float v) {
        return mix(0.33, 0.13, smoothstep(0.0, ${TIE.toFixed(2)}, v))
          + 0.07 * smoothstep(${TIE.toFixed(2)}, 0.82, v) - 0.03 * smoothstep(0.84, 1.0, v);
      }

      void main() {
        float u = uv.x;
        float v = 1.0 - uv.y;
        // The hem follows the pull at the tie a little later than the top does.
        float open = smoothstep(0.0, 1.0, clamp(uOpen * 1.25 - v * 0.25, 0.0, 1.0));
        float w = uHalf * (mix(1.03, gathered(v), open) + 0.06);
        float sway = sin(uTime * 0.8 + v * 4.0 + uSide) * 0.012 * v;
        float a = 6.2832 * FOLDS * u + 0.7 * sin(v * 3.2 + uSide) + sway * 14.0;
        float slope = mix(0.95, 1.75, open);
        float amp = min(slope * w / (6.2832 * FOLDS), 0.1);
        vec3 p = vec3(
          uSide * (uHalf * 1.06 - u * w + sway),
          mix(uTop, uBottom, v),
          amp * cos(a)
        );
        vec3 n = normalize(vec3(-uSide * slope * sin(a), 0.12 * cos(v * 9.0), 1.0));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        // Both curtains are lit from the outside in, so they mirror each other.
        vN = normalMatrix * n * vec3(-uSide, 1.0, 1.0);
        vP = mv.xyz * vec3(-uSide, 1.0, 1.0);
        // The cord and the fringe keep their width however far it is drawn.
        vBand = max(0.0, 1.0 - (1.0 - u) * w * 3.6 / uHalf);
        vAlong = v * (uTop - uBottom);
        vTint = 0.0;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: CLOTH
  });
}
