// The gate: the crown, the swags under it and the two curtains — the page's
// original artwork (Gold-German-Imperial-Crown… .svg, 870 KB) rebuilt as
// geometry, so it can open, turn and be walked through, and fits any screen.
import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LatheGeometry,
  Mesh,
  Object3D,
  PlaneGeometry,
  ShaderMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3
} from 'three';
import {
  TIE,
  clothMaterial,
  curtainMaterial,
  curtainWidth,
  gemMatcap,
  goldMatcap,
  heartMatcap,
  matcap,
  pearlMatcap
} from './materials.js';

const TAU = Math.PI * 2;

/** Cloth from a grid function: at(u, v) → [x, y, z], plus its band/along/tint. */
function cloth(nu, nv, at, { along = (u) => u, band = (u, v) => v, tint = () => 0 } = {}) {
  const pos = [];
  const bands = [];
  const alongs = [];
  const tints = [];
  const index = [];
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const u = i / nu;
      const v = j / nv;
      pos.push(...at(u, v));
      bands.push(band(u, v));
      alongs.push(along(u, v));
      tints.push(tint(u, v));
      if (i < nu && j < nv) {
        const a = j * (nu + 1) + i;
        index.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('band', new BufferAttribute(new Float32Array(bands), 1));
  g.setAttribute('along', new BufferAttribute(new Float32Array(alongs), 1));
  g.setAttribute('tint', new BufferAttribute(new Float32Array(tints), 1));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** A festoon hanging between two points. */
function swag([x0, y0], [x1, y1], depth, { sky = 0, z = 0 } = {}) {
  const span = Math.abs(x1 - x0);
  return cloth(
    44,
    26,
    (u, v) => {
      const s = Math.pow(Math.sin(Math.PI * u), 0.72);
      return [
        x0 + (x1 - x0) * u,
        y0 + (y1 - y0) * u - depth * (0.06 + 0.94 * v) * s,
        z + 0.16 * s * v + 0.02 * span * Math.sin(v * TAU * 3.5 + 0.6) * s
      ];
    },
    { along: (u) => u * span, tint: (u, v) => sky * Math.max(0, 1 - v * 1.35) }
  );
}

/** The bunched cloth where swag and curtain meet. */
function rosette(r) {
  return cloth(
    56,
    30,
    (u, v) => {
      const a = u * TAU;
      const b = v * Math.PI * 0.62;
      const petal = 1 + 0.17 * Math.sin(a * 5 + b * 5) * Math.sin(b) + 0.07 * Math.sin(a * 9 - b * 7);
      const q = r * petal * Math.sin(b * 0.96);
      return [Math.cos(a) * q, Math.sin(a) * q * 1.12, r * 0.85 * Math.cos(b) * (1 + 0.1 * Math.sin(a * 5 + b * 9))];
    },
    { band: () => 0 }
  );
}

function crown(gold, pearl, gem) {
  const g = new Group();
  const add = (geometry, material) => {
    const m = new Mesh(geometry, material);
    g.add(m);
    return m;
  };
  const lathe = (points, seg = 72) =>
    new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), seg);
  const around = (i, n, r, y, offset = 0) => {
    const a = ((i + offset) / n) * TAU;
    return new Vector3(Math.sin(a) * r, y, Math.cos(a) * r);
  };
  const dummy = new Object3D();
  const instances = (geometry, material, list) => {
    const m = new InstancedMesh(geometry, material, list.length);
    list.forEach((it, i) => {
      dummy.position.copy(it.at);
      dummy.scale.set(...(it.scale ?? [1, 1, 1]));
      dummy.rotation.set(0, Math.atan2(it.at.x, it.at.z), it.roll ?? 0);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      if (it.color) m.setColorAt(i, new Color(it.color));
    });
    g.add(m);
    return m;
  };

  // band
  add(
    lathe([
      [0.94, -0.26], [0.99, -0.26], [1.02, -0.23], [1.02, -0.19], [0.985, -0.17], [1.0, -0.02],
      [1.02, 0.13], [1.065, 0.15], [1.075, 0.19], [1.05, 0.23], [1.0, 0.24], [0.95, 0.2]
    ]),
    gold
  );

  // velvet cap, blue at the band and crimson above, puffed between the arches
  const cap = [[0.95, 0.18], [1.0, 0.42], [1.05, 0.7], [0.99, 0.95], [0.74, 1.15], [0.4, 1.25], [0.02, 1.24]];
  const capCurve = new CatmullRomCurve3(cap.map(([x, y]) => new Vector3(x, y, 0)));
  add(
    cloth(
      96,
      28,
      (u, v) => {
        const p = capCurve.getPoint(v);
        const a = u * TAU;
        const r = p.x * (1 + 0.055 * Math.cos(a * 8 + Math.PI) * Math.sin(Math.PI * v) + 0.02 * Math.sin(a * 19 + v * 9));
        return [Math.sin(a) * r, p.y, Math.cos(a) * r];
      },
      { band: () => 0, tint: (u, v) => Math.max(0, 1 - v * 2.4) }
    ),
    clothMaterial()
  );

  // stones on the band
  const RUBY = '#ff1238';
  const SAPPHIRE = '#2f7dff';
  const EMERALD = '#16d68a';
  const stones = [];
  for (let i = 0; i < 16; i++) {
    const oval = i % 2 === 0;
    stones.push({
      at: around(i, 16, 1.0, -0.02),
      scale: oval ? [0.13, 0.085, 0.06] : [0.075, 0.075, 0.05],
      color: oval ? RUBY : i % 4 === 1 ? '#ff4668' : EMERALD
    });
  }

  // eight crosses
  const arm = new Shape();
  const X = 0.25;
  arm.moveTo(0.045, 0.045);
  arm.quadraticCurveTo(0.1, 0.12, 0.15, X);
  arm.quadraticCurveTo(0, X + 0.05, -0.15, X);
  arm.quadraticCurveTo(-0.1, 0.12, -0.045, 0.045);
  arm.quadraticCurveTo(-0.12, 0.1, -X, 0.14);
  arm.quadraticCurveTo(-X - 0.04, 0, -X, -0.14);
  arm.quadraticCurveTo(-0.12, -0.1, -0.045, -0.045);
  arm.quadraticCurveTo(-0.1, -0.12, -0.13, -X);
  arm.lineTo(0.13, -X);
  arm.quadraticCurveTo(0.1, -0.12, 0.045, -0.045);
  arm.quadraticCurveTo(0.12, -0.1, X, -0.14);
  arm.quadraticCurveTo(X + 0.04, 0, X, 0.14);
  arm.quadraticCurveTo(0.12, 0.1, 0.045, 0.045);
  const cross = new ExtrudeGeometry(arm, {
    depth: 0.03,
    bevelEnabled: true,
    bevelSize: 0.022,
    bevelThickness: 0.035,
    bevelSegments: 3,
    curveSegments: 7
  });
  const crosses = [];
  const pearls = [];
  for (let i = 0; i < 8; i++) {
    crosses.push({ at: around(i, 8, 1.12, 0.5) });
    stones.push({
      at: around(i, 8, 1.21, 0.5),
      scale: [0.082, 0.1, 0.06],
      color: i % 2 ? RUBY : SAPPHIRE
    });
    pearls.push({ at: around(i, 8, 1.13, 0.42, 0.5), scale: [1.05, 1.05, 1.05] });
  }
  instances(cross, gold, crosses);

  // scallops carrying the pearl between two crosses
  const scallop = [];
  for (let i = 0; i < 8; i++) scallop.push({ at: around(i, 8, 1.09, 0.36, 0.5) });
  instances(new TorusGeometry(0.17, 0.028, 8, 20, Math.PI), gold, scallop.map((s) => ({ ...s, roll: Math.PI })));

  // four full arches, dipping at the middle, each beaded with pearls
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const curve = new CatmullRomCurve3(
      [[1.13, 0.68], [1.29, 0.98], [1.21, 1.34], [0.86, 1.56], [0.42, 1.55], [0.05, 1.38]].map(
        ([r, y]) => new Vector3(Math.sin(a) * r, y, Math.cos(a) * r)
      )
    );
    add(new TubeGeometry(curve, 34, 0.052, 8), gold);
    for (let k = 0; k < 10; k++) {
      const t = 0.05 + k * 0.095;
      const p = curve.getPoint(t);
      const out = p.clone().sub(new Vector3(0, 0.9, 0)).normalize().multiplyScalar(0.075);
      const s = 1.02 - k * 0.03;
      pearls.push({ at: p.add(out), scale: [s, s, s] });
    }
  }
  instances(new SphereGeometry(0.066, 14, 10), pearl, pearls);
  instances(new SphereGeometry(1, 16, 12), gem, stones);

  // and a heart on top
  add(new SphereGeometry(0.1, 20, 14), gold).position.y = 1.43;
  const h = new Shape();
  h.moveTo(0, -0.2);
  h.bezierCurveTo(-0.08, -0.12, -0.23, -0.02, -0.23, 0.11);
  h.bezierCurveTo(-0.23, 0.22, -0.07, 0.27, 0, 0.13);
  h.bezierCurveTo(0.07, 0.27, 0.23, 0.22, 0.23, 0.11);
  h.bezierCurveTo(0.23, -0.02, 0.08, -0.12, 0, -0.2);
  const heart = new ExtrudeGeometry(h, {
    depth: 0.01,
    bevelEnabled: true,
    bevelSize: 0.07,
    bevelThickness: 0.11,
    bevelOffset: -0.07,
    bevelSegments: 9,
    curveSegments: 18
  });
  heart.translate(0, 0, -0.005);
  heart.scale(1.25, 1.25, 1.25);
  const top = add(heart, matcap(heartMatcap()));
  top.position.y = 1.78;
  return g;
}

function tassel(gold, fringe) {
  const g = new Group();
  const knob = new Mesh(new SphereGeometry(0.05, 14, 10), gold);
  g.add(knob);
  const skirt = new Mesh(
    cloth(
      40,
      8,
      (u, v) => {
        const a = u * TAU;
        const r = 0.032 + 0.034 * Math.pow(v, 0.6);
        return [Math.cos(a) * r, -0.035 - v * 0.24, Math.sin(a) * r];
      },
      { band: (u, v) => 0.88 + v * 0.12, along: (u) => u * 0.42 }
    ),
    fringe
  );
  g.add(skirt);
  const collar = new Mesh(new ConeGeometry(0.045, 0.05, 14, 1, true), gold);
  collar.position.y = -0.05;
  g.add(collar);
  return g;
}

export function createGate() {
  const gold = matcap(goldMatcap());
  const pearl = matcap(pearlMatcap());
  const gem = matcap(gemMatcap());
  const root = new Group();
  const theCrown = crown(gold, pearl, gem);
  root.add(theCrown);

  const curtains = [-1, 1].map((side) => {
    const m = new Mesh(new PlaneGeometry(1, 1, 90, 48), curtainMaterial(side));
    m.frustumCulled = false; // the shader moves it, its own bounds mean nothing
    root.add(m);
    return m;
  });

  const velvet = clothMaterial({ strands: 46 });
  const salmon = clothMaterial({ strands: 52, fringe: '#f58a5c' });
  const tasselFringe = clothMaterial({ strands: 60, cord: [0.84, 0.86] });
  let fitted = new Group();
  root.add(fitted);

  const ties = [-1, 1].map((side) => {
    const g = new Group();
    const cords = [0, 1].map(() => {
      const m = new Mesh(new BufferGeometry(), gold);
      g.add(m);
      return m;
    });
    const t = tassel(gold, tasselFringe);
    g.add(t);
    root.add(g);
    return { side, g, cords, t };
  });

  let half = 1;
  let top = 1;
  let bottom = -1;

  /**
   * Lay the gate out for a view this wide and high (world units at its plane).
   * `barTop` is where the page's own top bar ends. The crown's size is repeated
   * as --crown in Agreement.svelte, which keeps the globe right under it.
   */
  function fit(w, h, barTop) {
    const narrow = w / h < 0.8;
    half = Math.min(w / 2, h * 1.15);
    const crownScale = narrow ? Math.min(0.215 * w, 0.11 * h) : Math.min(0.122 * h, 0.12 * w);
    const crownTop = h / 2 - barTop - 0.02 * h;
    const crownBase = crownTop - crownScale * 2.12;
    theCrown.scale.setScalar(crownScale);
    theCrown.position.set(0, crownBase, 0.42);

    top = h / 2 + 0.2;
    bottom = -h / 2 - 0.25;
    for (const c of curtains) {
      c.material.uniforms.uHalf.value = half;
      c.material.uniforms.uTop.value = top;
      c.material.uniforms.uBottom.value = bottom;
      c.position.z = -0.14;
    }

    root.remove(fitted);
    fitted.traverse((o) => o.isMesh && o.userData.own && o.geometry.dispose());
    fitted = new Group();
    const put = (geometry, material, z = 0) => {
      const m = new Mesh(geometry, material);
      m.userData.own = true;
      m.position.z = z;
      fitted.add(m);
      return m;
    };
    const k = narrow ? 1 : 1.25;
    const inner = half * (narrow ? 0.5 : 0.4);
    const outer = half * 0.84;
    const y = crownBase - crownScale * 0.12;
    const d = narrow ? 0.34 * w * 0.62 : 0.17 * h;
    for (const s of [-1, 1]) {
      put(swag([s * inner, y - 0.02 * h], [s * outer, y - 0.012 * h], d * 0.72), velvet, 0.02);
      put(swag([s * 0.0, y + 0.02 * h], [s * inner * 1.12, y - 0.01 * h], d, { sky: 1 }), salmon, 0.1);
      const r = put(rosette(narrow ? 0.085 * half + 0.045 : 0.062 * h + 0.04), velvet, 0.14);
      r.position.x = s * outer;
      r.position.y = y;
      // the looped cord behind each rosette
      const loop = new CatmullRomCurve3(
        [[-0.02, 0], [0.09, 0.24], [0.16, 0.34], [0.2, 0.16], [0.1, -0.06], [0.05, -0.34], [0.07, -0.5]].map(
          ([lx, ly]) => new Vector3(s * (outer - lx * k), y + ly * k * 0.8, 0.06)
        )
      );
      put(new TubeGeometry(loop, 50, 0.0085 * k, 7), gold);
      const t = tassel(gold, tasselFringe);
      t.position.copy(loop.getPoint(1));
      t.scale.setScalar(0.85 * k);
      fitted.add(t);
    }
    root.add(fitted);

    const thick = narrow ? 0.02 : 0.03;
    for (const { side, g, cords, t } of ties) {
      const r = half * (curtainWidth(TIE) + 0.06) * 0.53;
      g.position.set(side * (half * 1.06 - r / 1.06), top + (bottom - top) * TIE, 0.02);
      cords.forEach((m, i) => {
        const line = [];
        for (let a = 0; a <= 12; a++) {
          const q = (a / 12) * Math.PI;
          line.push(
            new Vector3(
              -side * Math.cos(q) * r,
              -Math.sin(q) * thick * 2.4 + (i ? -1 : 1) * thick * 0.86,
              Math.sin(q) * (0.1 + half * 0.03)
            )
          );
        }
        m.geometry.dispose();
        m.geometry = new TubeGeometry(new CatmullRomCurve3(line), 30, thick, 8);
      });
      t.position.set(-side * r * 0.72, -thick * 3.2, 0.12 + half * 0.02);
      t.scale.setScalar(narrow ? 1 : 1.5);
    }
  }

  /** @param {number} t seconds  @param {number} open 0 closed … 1 drawn aside */
  function update(t, open, still) {
    theCrown.rotation.set(0.2, still ? 0.12 : Math.sin(t * 0.35) * 0.42, 0);
    for (const c of curtains) {
      c.material.uniforms.uOpen.value = open;
      c.material.uniforms.uTime.value = still ? 0 : t;
    }
    const pull = Math.max(0, Math.min(1, (open - 0.55) / 0.45));
    for (const { side, g, t: tas } of ties) {
      g.visible = pull > 0.01;
      g.scale.setScalar(0.4 + 0.6 * pull);
      tas.rotation.z = still ? 0 : Math.sin(t * 1.1 + side) * 0.05;
    }
  }

  return { root, fit, update };
}
