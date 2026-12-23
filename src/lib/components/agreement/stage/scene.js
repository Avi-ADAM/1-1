// The stage behind the agreement: the gate, and the world of hearts seen
// through it. Loaded on its own after the page is readable (see Stage.svelte).
import { PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { createGate } from './gate.js';
import { createHeartGlobe } from './heartGlobe.js';
import land from '../heartLand.json';

const FOV = 30;
const DIST = 10;
const TAN = Math.tan((FOV * Math.PI) / 360);
const GATE_Z = 1.8; // the gate stands in front of the world, clear of its bulge

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ still?: boolean, barHeight?: () => number }} options
 *   still: no motion of its own (the visitor asked for reduced motion)
 */
export function createStage(canvas, { still = false, barHeight = () => 0 } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  let ratio = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.75);
  renderer.setPixelRatio(ratio);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.z = DIST;

  const gate = createGate();
  gate.root.position.z = GATE_Z;
  scene.add(gate.root);
  const globe = createHeartGlobe(land);
  scene.add(globe.root);

  const pose = { x: 0, y: 0, r: 0.01, set: false };
  let w = 0;
  let h = 0;
  function resize() {
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (!cw || !ch || (cw === w && ch === h)) return;
    w = cw;
    h = ch;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    pose.set = false; // a new layout: the globe is placed anew, not flown there
    const H = 2 * (DIST - GATE_Z) * TAN;
    gate.fit((H * w) / h, H, (barHeight() / h) * H);
  }

  /** @type {HTMLElement[]} places on the page the globe may sit in, first visible wins */
  let docks = [];

  /** The dock most in view, as centre and radius in world units. */
  function dockTarget() {
    let best = null;
    let most = 0;
    for (const el of docks) {
      const b = el.getBoundingClientRect();
      if (!b.width) continue;
      const seen = Math.min(b.bottom, h) - Math.max(b.top, 0);
      const share = seen / b.height;
      if (share > most + 0.001) {
        most = share;
        best = b;
      }
    }
    if (!best || most <= 0) return null;
    const unit = (2 * DIST * TAN) / h;
    return {
      x: (best.left + best.width / 2 - w / 2) * unit,
      y: (h / 2 - best.top - best.height / 2) * unit,
      r: (Math.min(best.width, best.height) / 2) * unit
    };
  }

  // A device that can't keep up gets a coarser picture rather than a slow one.
  let frames = 0;
  let spent = 0;
  function pace(dt) {
    if (ratio <= 1 || document.hidden) return;
    spent += dt;
    if (++frames < 45) return;
    if (spent / frames > 1 / 32) {
      ratio = Math.max(1, ratio * 0.7);
      renderer.setPixelRatio(ratio);
      w = 0; // lay out again at the new size
    }
    frames = spent = 0;
  }

  let raf = 0;
  let prev = 0;
  let start = 0;
  let dead = false;
  let drawn = 0;

  function frame(ms) {
    raf = 0;
    if (dead) return;
    const now = ms / 1000;
    const dt = prev ? Math.min(0.05, now - prev) : 0.016;
    if (prev && now - start > 1) pace(dt);
    prev = now;
    if (!start) start = now;
    resize();

    const p = Math.min(1.4, window.scrollY / Math.max(1, window.innerHeight));
    const intro = still ? 1 : Math.min(1, (now - start - 0.25) / 2.2);
    const open = intro <= 0 ? 0 : 1 - Math.pow(1 - intro, 3);

    // Scrolling walks through the gate.
    const gateOn = p < 1.05;
    gate.root.visible = gateOn;
    if (gateOn) {
      const walk = p * p * (3 - 2 * Math.min(1, p));
      gate.root.position.z = GATE_Z + 6.4 * walk;
      gate.root.position.y = 0.5 * walk;
      gate.update(now - start, open, still);
    }

    const target = dockTarget();
    globe.root.visible = !!target;
    if (target) {
      const jump = !pose.set || still;
      const k = jump ? 1 : 1 - Math.exp(-dt * 14);
      pose.x += (target.x - pose.x) * k;
      pose.y += (target.y - pose.y) * k;
      pose.r += (target.r - pose.r) * k;
      pose.set = true;
      globe.root.position.set(pose.x, pose.y, 0);
      globe.root.scale.setScalar(pose.r);
      // the light is behind the globe: moved so that it is seen right behind it
      globe.halo.position.x = (-globe.halo.position.z * pose.x) / DIST;
      globe.halo.position.y = (-globe.halo.position.z * pose.y) / DIST;
      globe.pxPerUnit.value = (pose.r / (2 * DIST * TAN)) * h * ratio;
      globe.reveal.value = still ? 1 : Math.min(1, Math.max(0, (now - start - 0.5) / 2.4));
      globe.update(now, dt, still);
    } else {
      pose.set = false;
    }

    if (gateOn || target || drawn) renderer.render(scene, camera);
    drawn = gateOn || target ? 1 : 0;

    // Nothing of the stage in view: sleep until the page moves again.
    if (drawn && !document.hidden && (!still || dirty > 0)) tick();
    if (dirty > 0) dirty--;
  }
  let dirty = 6;

  function tick() {
    if (!raf && !dead) raf = requestAnimationFrame(frame);
  }
  function wake() {
    dirty = Math.max(dirty, 3);
    prev = 0;
    tick();
  }

  const onScroll = () => {
    dirty = Math.max(dirty, 3);
    tick();
  };
  const onLost = (e) => {
    e.preventDefault();
    cancelAnimationFrame(raf);
    raf = 0;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', wake);
  document.addEventListener('visibilitychange', wake);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', wake);
  tick();

  const clock = () => performance.now() / 1000;
  return {
    setDocks(els) {
      docks = els;
      wake();
    },
    setCounts(counts) {
      globe.setCounts(counts);
      wake();
    },
    /** Light a country and bring it to the front; null puts it out. */
    show(iso3) {
      globe.pick(iso3);
      if (iso3) globe.turnTo(iso3, clock());
      wake();
    },
    drag(px) {
      const unit = (2 * DIST * TAN) / h;
      globe.drag((px * unit) / Math.max(0.2, pose.r));
      wake();
    },
    release(pxPerSecond) {
      const unit = (2 * DIST * TAN) / h;
      globe.release(still ? 0 : (pxPerSecond * unit) / Math.max(0.2, pose.r), clock());
      wake();
    },
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', wake);
      document.removeEventListener('visibilitychange', wake);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', wake);
      scene.traverse((o) => {
        o.geometry?.dispose?.();
        const m = o.material;
        if (m) {
          m.matcap?.dispose?.();
          m.dispose?.();
        }
      });
      renderer.dispose();
    }
  };
}
