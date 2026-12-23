// The world as hearts: the page's "prismatic hearts" map on a globe. Every
// heart belongs to a country; the ones where people have signed shine.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LineSegments,
  Mesh,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  SphereGeometry,
  Vector3
} from 'three';
import { rgb } from './materials.js';

const RAD = Math.PI / 180;

/** Unit vector of a place, with longitude 0 facing the camera. */
export function onSphere(lon, lat, r = 1) {
  const c = Math.cos(lat * RAD);
  return new Vector3(Math.sin(lon * RAD) * c * r, Math.sin(lat * RAD) * r, Math.cos(lon * RAD) * c * r);
}

/** A cut heart: a fan of facets rising to its middle. */
function heartShape(n = 22) {
  const rim = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    rim.push([
      (16 * Math.sin(t) ** 3) / 17,
      (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2) / 17
    ]);
  }
  const pos = [];
  for (let i = 0; i < n; i++) {
    const a = rim[i];
    const b = rim[(i + 1) % n];
    // drawn clockwise by the formula, so the pair is swapped to face outwards
    pos.push(0, 0.06, 0.42, b[0], b[1], 0, a[0], a[1], 0);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  return g;
}

const PRISM = ['#ff7a2e', '#ffd23a', '#7bea3a', '#1fe0c4', '#2f9bff', '#8a5bff', '#ff2fa0', '#ff4545'];

/** @param {{ countries: [string, string, number, number][], points: number[] }} land */
export function createHeartGlobe(land) {
  const root = new Group(); // placed and sized by the stage
  const spin = new Group(); // turned by hand, by time, by turnTo()
  const tilt = new Group();
  tilt.rotation.x = 22 * RAD; // a little from the north, where most land is
  root.add(tilt);
  tilt.add(spin);

  const n = land.points.length / 3;
  const heart = heartShape();
  const geo = new InstancedBufferGeometry();
  geo.setAttribute('position', heart.getAttribute('position'));
  geo.setAttribute('normal', heart.getAttribute('normal'));
  geo.instanceCount = n;
  const at = new Float32Array(n * 3);
  const colorA = new Float32Array(n * 3);
  const colorB = new Float32Array(n * 3);
  const info = new Float32Array(n * 3); // lit, seed, country
  const prism = PRISM.map(rgb);
  // same colours on every visit: a small fixed generator, not Math.random
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const p = onSphere(land.points[i * 3] / 10, land.points[i * 3 + 1] / 10);
    p.toArray(at, i * 3);
    const c = Math.floor(rand() * prism.length);
    prism[c].toArray(colorA, i * 3);
    prism[(c + 1 + Math.floor(rand() * 2)) % prism.length].toArray(colorB, i * 3);
    info[i * 3 + 1] = rand();
    info[i * 3 + 2] = land.points[i * 3 + 2];
  }
  geo.setAttribute('aAt', new InstancedBufferAttribute(at, 3));
  geo.setAttribute('aA', new InstancedBufferAttribute(colorA, 3));
  geo.setAttribute('aB', new InstancedBufferAttribute(colorB, 3));
  const infoAttr = new InstancedBufferAttribute(info, 3);
  geo.setAttribute('aInfo', infoAttr);

  const shared = {
    uTime: { value: 0 },
    uReveal: { value: 0 },
    uPick: { value: -1 },
    uPicked: { value: 0 }
  };

  const hearts = new Mesh(
    geo,
    new ShaderMaterial({
      uniforms: shared,
      vertexShader: /* glsl */ `
        attribute vec3 aAt;
        attribute vec3 aA;
        attribute vec3 aB;
        attribute vec3 aInfo;
        uniform float uTime;
        uniform float uReveal;
        uniform float uPick;
        uniform float uPicked;
        varying vec3 vN;
        varying vec3 vP;
        varying vec3 vColor;
        varying float vGlow;
        void main() {
          vec3 north = normalize(vec3(0.0, 1.0, 0.0) - aAt * aAt.y);
          vec3 east = cross(north, aAt);
          mat3 frame = mat3(east, north, aAt);
          float lit = aInfo.x;
          float seed = aInfo.y;
          float picked = (1.0 - step(0.5, abs(aInfo.z - uPick))) * uPicked;
          // they come out one after the other, from the south up
          float born = smoothstep(0.0, 1.0, clamp(uReveal * 2.2 - (aAt.y * 0.5 + 0.5) - seed * 0.2, 0.0, 1.0));
          float beat = 1.0 + (0.05 + 0.13 * lit + 0.2 * picked) * pow(0.5 + 0.5 * sin(uTime * (1.1 + seed) + seed * 40.0), 3.0);
          float size = 0.0245 * (1.0 + 0.22 * lit * (1.0 - picked) + 0.3 * picked) * beat * born;
          vec3 p = aAt * (1.0 + 0.012 * lit + 0.03 * picked) + frame * position * size;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vN = normalMatrix * (frame * normal);
          vP = mv.xyz;
          vec3 c = mix(aA, aB, smoothstep(-0.8, 0.8, position.x + position.y * 0.5));
          vec3 quiet = mix(c * 0.46, vec3(0.25, 0.2, 0.52), 0.34);
          vec3 loud = mix(c, vec3(1.0, 0.36, 0.66), 0.35) * 1.12;
          vColor = mix(quiet, loud, lit);
          vColor = mix(vColor, vec3(1.0, 0.76, 0.25), picked * 0.8);
          vGlow = max(lit * 0.5, picked * 0.55);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vN;
        varying vec3 vP;
        varying vec3 vColor;
        varying float vGlow;
        void main() {
          vec3 n = normalize(vN);
          float d = dot(n, normalize(vec3(-0.5, 0.62, 0.6)));
          float spec = pow(max(0.0, dot(reflect(normalize(vP), n), normalize(vec3(-0.35, 0.5, 0.8)))), 14.0);
          vec3 c = vColor * (0.62 + 0.5 * d) + vec3(1.0) * spec * 0.4 + vColor * vGlow * 0.4;
          gl_FragColor = vec4(c, 1.0);
        }`
    })
  );
  hearts.frustumCulled = false;
  spin.add(hearts);

  // the sea
  const sea = new Mesh(
    new SphereGeometry(0.985, 72, 48),
    new ShaderMaterial({
      vertexShader: /* glsl */ `
        varying vec3 vN;
        varying vec3 vP;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalMatrix * normal;
          vP = mv.xyz;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vN;
        varying vec3 vP;
        void main() {
          vec3 n = normalize(vN);
          float f = 1.0 - clamp(dot(n, normalize(-vP)), 0.0, 1.0);
          float d = dot(n, normalize(vec3(-0.5, 0.62, 0.6))) * 0.5 + 0.5;
          vec3 c = mix(vec3(0.035, 0.02, 0.11), vec3(0.16, 0.1, 0.38), d * d);
          c += vec3(0.25, 0.95, 0.9) * pow(f, 3.2) * 0.85;
          c += vec3(1.0, 0.25, 0.6) * pow(f, 7.0) * 0.7;
          gl_FragColor = vec4(c, 1.0);
        }`
    })
  );
  tilt.add(sea);

  // the light the gate opens onto: turquoise around the world, gold beyond it
  const halo = new Mesh(
    new PlaneGeometry(1, 1),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
        premultipliedAlpha: true, // adds light and leaves the page behind it visible
      uniforms: { uTime: shared.uTime, uPower: { value: 1 } },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uPower;
        varying vec2 vUv;
        void main() {
          float r = length(vUv) * 2.7; // 1.0 is the globe's edge
          if (r > 2.7) discard;
          float a = atan(vUv.y, vUv.x);
          float rays = 0.5 + 0.5 * sin(a * 9.0 + uTime * 0.11) * sin(a * 14.0 - uTime * 0.07);
          float out1 = max(0.0, r - 0.96);
          float fade = 1.0 - smoothstep(1.2, 2.7, r);
          vec3 c = vec3(0.25, 0.95, 0.88) * exp(-out1 * 5.5) * 0.75;
          c += vec3(1.0, 0.76, 0.28) * exp(-out1 * 1.7) * (0.34 + 0.3 * rays);
          c += vec3(0.75, 0.16, 0.55) * exp(-out1 * 1.0) * 0.16;
          gl_FragColor = vec4(c * fade * uPower, 0.0);
        }`
    })
  );
  halo.scale.setScalar(5.4);
  halo.position.z = -1.05;
  root.add(halo);

  // ── who has signed ─────────────────────────────────────────────────────
  const byName = new Map(land.countries.map((c, i) => [c[0], i]));
  const byIso3 = new Map(land.countries.map((c, i) => [c[1], i]));
  let marks = null;
  let threads = null;

  function setCounts(counts) {
    const max = counts.ranked[0]?.agrees ?? 1;
    const level = land.countries.map(([name]) => {
      const k = counts.byName.get(name) ?? 0;
      return k ? 0.55 + (0.45 * Math.log1p(k)) / Math.log1p(max) : 0;
    });
    for (let i = 0; i < n; i++) info[i * 3] = level[info[i * 3 + 2]];
    infoAttr.needsUpdate = true;

    for (const old of [marks, threads]) {
      if (!old) continue;
      spin.remove(old);
      old.geometry.dispose();
      old.material.dispose();
    }

    const signed = counts.ranked.map((r) => [byName.get(r.name), r.agrees]).filter(([i]) => i != null);
    const pos = [];
    const size = [];
    for (const [i, k] of signed) {
      const [, , lon, lat] = land.countries[i];
      pos.push(...onSphere(lon, lat, 1.02).toArray());
      size.push(0.1 + 0.1 * (Math.log1p(k) / Math.log1p(max)));
    }
    const pg = new BufferGeometry();
    pg.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    pg.setAttribute('size', new BufferAttribute(new Float32Array(size), 1));
    marks = new Points(
      pg,
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        premultipliedAlpha: true, // adds light and leaves the page behind it visible
        uniforms: { uTime: shared.uTime, uReveal: shared.uReveal, uPx: pxPerUnit },
        vertexShader: /* glsl */ `
          attribute float size;
          uniform float uTime;
          uniform float uReveal;
          uniform float uPx;
          varying float vFace;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vFace = smoothstep(0.02, 0.35, normalize(normalMatrix * position).z) * smoothstep(0.6, 1.0, uReveal);
            float pulse = 1.0 + 0.18 * sin(uTime * 1.6 + position.x * 9.0);
            gl_PointSize = size * pulse * uPx;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          varying float vFace;
          void main() {
            float r = length(gl_PointCoord - 0.5) * 2.0;
            float g = pow(max(0.0, 1.0 - r), 2.4);
            vec3 c = mix(vec3(1.0, 0.18, 0.58), vec3(1.0, 0.93, 0.97), pow(g, 2.0));
            gl_FragColor = vec4(c * g * vFace * 0.8, 0.0);
          }`
      })
    );
    marks.frustumCulled = false;
    spin.add(marks);

    // threads from where it started to everywhere it reached
    const line = [];
    const along = [];
    if (signed.length > 1) {
      const from = onSphere(land.countries[signed[0][0]][2], land.countries[signed[0][0]][3]);
      signed.slice(1, 34).forEach(([i], k) => {
        const to = onSphere(land.countries[i][2], land.countries[i][3]);
        const angle = from.angleTo(to);
        const point = (t) => {
          const a = Math.sin((1 - t) * angle) / Math.sin(angle);
          const b = Math.sin(t * angle) / Math.sin(angle);
          return from
            .clone()
            .multiplyScalar(a)
            .addScaledVector(to, b)
            .multiplyScalar(1.02 + 0.16 * angle * Math.sin(Math.PI * t));
        };
        const STEPS = 36;
        for (let s = 0; s < STEPS; s++) {
          line.push(...point(s / STEPS).toArray(), ...point((s + 1) / STEPS).toArray());
          along.push(s / STEPS + k * 0.37, (s + 1) / STEPS + k * 0.37);
        }
      });
    }
    const lg = new BufferGeometry();
    lg.setAttribute('position', new BufferAttribute(new Float32Array(line), 3));
    lg.setAttribute('along', new BufferAttribute(new Float32Array(along), 1));
    threads = new LineSegments(
      lg,
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        premultipliedAlpha: true, // adds light and leaves the page behind it visible
        uniforms: shared,
        vertexShader: `attribute float along; varying float vA; void main() { vA = along; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uReveal;
          varying float vA;
          void main() {
            float spark = pow(fract(vA - uTime * 0.16), 7.0);
            vec3 c = mix(vec3(0.62, 0.38, 1.0) * 0.34, vec3(1.0, 0.72, 0.86), spark);
            gl_FragColor = vec4(c * smoothstep(0.7, 1.0, uReveal), 0.0);
          }`
      })
    );
    threads.frustumCulled = false;
    spin.add(threads);
  }
  const pxPerUnit = { value: 200 };

  // ── turning ────────────────────────────────────────────────────────────
  let yaw = -30 * RAD; // Europe, Africa and the Middle East in front
  let glide = null;
  let inertia = 0;
  let holdUntil = 0;

  function turnTo(iso3, now) {
    const i = byIso3.get(iso3);
    if (i == null) return;
    let to = -land.countries[i][2] * RAD;
    while (to - yaw > Math.PI) to -= Math.PI * 2;
    while (to - yaw < -Math.PI) to += Math.PI * 2;
    glide = { from: yaw, to, t0: now };
    inertia = 0;
    holdUntil = now + 7;
  }

  let picked = 0;
  let wantPick = false;

  function update(now, dt, still) {
    shared.uTime.value = still ? 0 : now;
    if (glide) {
      const k = still ? 1 : Math.min(1, (now - glide.t0) / 1.3);
      const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
      yaw = glide.from + (glide.to - glide.from) * e;
      if (k === 1) glide = null;
    } else if (Math.abs(inertia) > 0.0004) {
      yaw += inertia * dt;
      inertia *= Math.exp(-dt * 2.6);
    } else if (!still && now > holdUntil) {
      yaw += dt * 0.09;
    }
    spin.rotation.y = yaw;
    picked += ((wantPick ? 1 : 0) - picked) * Math.min(1, dt * 5);
    shared.uPicked.value = still ? Number(wantPick) : picked;
  }

  return {
    root,
    halo,
    pxPerUnit,
    reveal: shared.uReveal,
    update,
    setCounts,
    turnTo,
    /** Light one country's hearts, or none. */
    pick(iso3) {
      const i = iso3 ? byIso3.get(iso3) : null;
      wantPick = i != null;
      if (i != null) shared.uPick.value = i;
    },
    drag(radians) {
      glide = null;
      inertia = 0;
      holdUntil = Infinity;
      yaw += radians;
    },
    release(velocity, now) {
      inertia = Math.max(-5, Math.min(5, velocity));
      holdUntil = now + 3;
    }
  };
}
