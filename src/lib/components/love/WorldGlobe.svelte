<script module>
  import { feature } from 'topojson-client';
  import { geoOrthographic, geoPath, geoArea, geoCentroid, geoDistance, geoGraticule10 } from 'd3-geo';
  import world from '$lib/components/main/countries110m.json';

  // The globe of the love map, for narrow screens: a flat world map on a phone
  // is a thin strip, while a globe fills the width and shows one region large.
  // It turns on one axis only (east/west), so a vertical swipe still scrolls
  // the page.
  const S = 600;
  const R = S / 2 - 14;
  const TILT = -22; // look a little from the north, where most land is

  const all = feature(world, world.objects.units);
  const features = all.features.filter((f) => f.geometry && f.properties.iso3 !== 'ATA');
  const graticule = geoGraticule10();

  /** Centre of a country's largest landmass, in lon/lat. */
  function mainCentroid(f) {
    const g = f.geometry;
    if (g.type !== 'MultiPolygon') return geoCentroid(f);
    let best = null;
    let bestArea = -1;
    for (const coords of g.coordinates) {
      const poly = { type: 'Polygon', coordinates: coords };
      const a = geoArea(poly);
      if (a > bestArea) {
        bestArea = a;
        best = poly;
      }
    }
    return geoCentroid(best);
  }

  const countries = features.map((f, i) => ({
    i,
    name: f.properties.name,
    iso3: f.properties.iso3,
    f,
    c: mainCentroid(f)
  }));
  const byIso3 = new Map(countries.map((c) => [c.iso3, c]));

  let uid = 0;
</script>

<script>
  import { onMount } from 'svelte';
  import { scaleLinear } from 'd3-scale';

  /** Same props as WorldMap, so the page can show either one. */
  let {
    counts = null,
    interactive = false,
    arcs = true,
    label = (n) => n,
    fmt = (n) => String(n),
    countLabel = '',
    emptyLabel = '',
    dir = 'ltr',
    quoteFor = () => null,
    highlight = [],
    onpick = () => {}
  } = $props();

  const id = `lg${++uid}`;
  let lit = $derived(new Set(highlight));
  let max = $derived(counts?.ranked[0]?.agrees ?? 1);

  const tint = scaleLinear().domain([0, 1]).range(['#6d28d9', '#ff2d95']);
  function fillFor(n) {
    if (!n) return null;
    const t = max > 1 ? Math.log1p(n) / Math.log1p(max) : 1;
    return tint(t);
  }

  let joined = $derived(
    countries
      .filter((s) => counts?.byName.get(s.name))
      .map((s) => {
        const n = counts.byName.get(s.name);
        return { ...s, n, r: 3.2 + Math.sqrt(n) * 1.1 };
      })
      .sort((a, b) => b.n - a.n)
  );

  // ── rotation ───────────────────────────────────────────────────────────
  // Start facing the movement's heart.
  let lambda = $state(-(joined[0]?.c[0] ?? 35));

  let projection = $derived(
    geoOrthographic()
      .scale(R)
      .translate([S / 2, S / 2])
      .rotate([lambda, TILT])
      .clipAngle(90)
      .precision(0.6)
  );
  let path = $derived(geoPath(projection));
  let front = $derived([-lambda, -TILT]);

  let land = $derived(countries.map((s) => ({ s, d: path(s.f) })).filter((x) => x.d));
  let grid = $derived(path(graticule));

  let beacons = $derived(
    joined
      .filter((b) => geoDistance(b.c, front) < Math.PI / 2 - 0.05)
      .map((b) => ({ ...b, p: projection(b.c) }))
  );

  let threads = $derived.by(() => {
    if (!arcs || joined.length < 2) return [];
    const [hub, ...rest] = joined;
    return rest
      .slice(0, 30)
      .map((b, i) => ({
        name: b.name,
        delay: (i % 10) * 0.45,
        d: path({ type: 'LineString', coordinates: [hub.c, b.c] })
      }))
      .filter((t) => t.d);
  });

  // ── motion: idle spin, drag, glide to the country being quoted ─────────
  let wrap = $state();
  let visible = false;
  let reduced = false;
  let dragging = null;
  let resumeAt = 0;
  let glide = null; // { from, to, t0 }
  let raf = 0;
  let prev = 0;
  let inertia = 0; // degrees per ms after a fling

  const SPIN = 5; // degrees per second when nobody touches it
  const IDLE = 6000;

  function frame(now) {
    raf = 0;
    const dt = prev ? Math.min(64, now - prev) : 16;
    prev = now;
    if (!visible) return;
    if (glide) {
      const k = Math.min(1, (now - glide.t0) / 900);
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      lambda = glide.from + (glide.to - glide.from) * e;
      if (k === 1) glide = null;
    } else if (!dragging && inertia) {
      lambda += inertia * dt;
      inertia *= 0.94;
      if (Math.abs(inertia) < 0.002) inertia = 0;
    } else if (!dragging && !hover && !reduced && now > resumeAt) {
      lambda += (SPIN * dt) / 1000;
    }
    tick();
  }
  function tick() {
    if (!raf && visible) raf = requestAnimationFrame(frame);
  }

  /** Turn the globe so this country faces the visitor. */
  function turnTo(iso3) {
    const c = byIso3.get(iso3);
    if (!c) return;
    let to = -c.c[0];
    // the short way round
    while (to - lambda > 180) to -= 360;
    while (to - lambda < -180) to += 360;
    resumeAt = performance.now() + IDLE;
    if (Math.abs(to - lambda) < 1) return;
    inertia = 0;
    if (reduced) {
      lambda = to;
      return;
    }
    glide = { from: lambda, to, t0: performance.now() };
    tick();
  }

  // When the voice below the map changes, bring its country to the front.
  let lastLit = '';
  $effect(() => {
    const key = highlight.join(',');
    if (key === lastLit) return;
    lastLit = key;
    if (highlight.length && !dragging) turnTo(highlight[0]);
  });

  onMount(() => {
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Spin only while the globe is on screen: hidden on wide screens, or
    // scrolled away, it costs nothing.
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      prev = 0;
      tick();
    });
    io.observe(wrap);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  });

  /** px on screen → degrees of longitude */
  function degPerPx() {
    return 180 / (Math.PI * R * (width / S));
  }

  function down(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    glide = null;
    inertia = 0;
    dragging = { x: e.clientX, y: e.clientY, lambda, moved: false, last: e.clientX, t: e.timeStamp, v: 0 };
  }
  function move(e) {
    if (!dragging) {
      if (e.pointerType === 'mouse') hoverAt(e);
      return;
    }
    const dx = e.clientX - dragging.x;
    const dy = e.clientY - dragging.y;
    if (!dragging.moved) {
      if (Math.abs(dx) < 6) return;
      // a mostly vertical swipe belongs to the page
      if (Math.abs(dy) > Math.abs(dx)) {
        dragging = null;
        return;
      }
      dragging.moved = true;
      hover = null;
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    const k = degPerPx();
    lambda = dragging.lambda + dx * k;
    const dt = Math.max(1, e.timeStamp - dragging.t);
    dragging.v = ((e.clientX - dragging.last) * k) / dt;
    dragging.last = e.clientX;
    dragging.t = e.timeStamp;
  }
  function up(e) {
    if (!dragging) return;
    const d = dragging;
    dragging = null;
    resumeAt = performance.now() + IDLE;
    if (d.moved) {
      inertia = reduced ? 0 : Math.max(-0.2, Math.min(0.2, d.v));
      tick();
      return;
    }
    // a tap
    const s = countryAt(e);
    if (!s) {
      hover = null;
      return;
    }
    if (!interactive) return;
    onpick(s.iso3);
    quote = null;
    hover = null;
    show(null, s);
    turnTo(s.iso3);
  }

  function countryAt(e) {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const i = el?.getAttribute?.('data-i');
    return i == null ? null : countries[+i];
  }

  // ── tooltip ────────────────────────────────────────────────────────────
  let hover = $state(null);
  let quote = $state(null);
  let width = $state(S);
  let tipW = $state(0);
  let tipH = $state(0);

  function hoverAt(e) {
    const s = countryAt(e);
    if (!s) hover = null;
    else show(e, s);
  }

  /**
   * A tapped country's card stays pinned to the country as the globe turns;
   * a mouse hover follows the pointer. @param {PointerEvent | null} e
   */
  function show(e, s) {
    if (!interactive || !wrap) return;
    if (hover?.name !== s.name) quote = quoteFor(s.iso3);
    const r = wrap.getBoundingClientRect();
    hover = {
      name: s.name,
      c: s.c,
      n: counts?.byName.get(s.name) ?? 0,
      at: e ? [e.clientX - r.left, e.clientY - r.top] : null
    };
  }

  /** Where the card sits, kept inside the globe's box; null once its country turns away. */
  let tip = $derived.by(() => {
    if (!hover) return null;
    let x, y;
    if (hover.at) [x, y] = hover.at;
    else {
      if (geoDistance(hover.c, front) > Math.PI / 2 - 0.05) return null;
      const p = projection(hover.c);
      x = (p[0] / S) * width;
      y = (p[1] / S) * width;
    }
    const below = y < width * 0.42;
    const pad = 6;
    const left = Math.max(pad, Math.min(width - tipW - pad, x - tipW / 2));
    const top = below ? y + 16 : y - tipH - 16;
    return { left, top, x, y };
  });
</script>

<div
  class="globe"
  class:interactive
  bind:this={wrap}
  bind:clientWidth={width}
  role="img"
  aria-label={counts ? `${fmt(counts.total)} · ${counts.countries}` : ''}
  onpointerleave={(e) => {
    if (e.pointerType === 'mouse') hover = null;
  }}
>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <svg
    viewBox="0 0 {S} {S}"
    onpointerdown={down}
    onpointermove={move}
    onpointerup={up}
    onpointercancel={() => (dragging = null)}
  >
    <defs>
      <radialGradient id="{id}-sea" cx="42%" cy="36%" r="70%">
        <stop offset="0" stop-color="#1f1a4d" />
        <stop offset="0.7" stop-color="#110d2c" />
        <stop offset="1" stop-color="#0a0820" />
      </radialGradient>
      <radialGradient id="{id}-air" cx="50%" cy="50%" r="50%">
        <stop offset={R / (S / 2) - 0.02} stop-color="#a78bfa" stop-opacity="0.45" />
        <stop offset={R / (S / 2) + 0.03} stop-color="#ff2d95" stop-opacity="0.12" />
        <stop offset="1" stop-color="#ff2d95" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="{id}-shade" cx="38%" cy="32%" r="75%">
        <stop offset="0.55" stop-color="#000" stop-opacity="0" />
        <stop offset="1" stop-color="#000" stop-opacity="0.45" />
      </radialGradient>
      <radialGradient id="{id}-beacon">
        <stop offset="0" stop-color="#ff2d95" stop-opacity="0.95" />
        <stop offset="0.45" stop-color="#ff2d95" stop-opacity="0.6" />
        <stop offset="1" stop-color="#ff2d95" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="{id}-thread" x1="0" x2="1">
        <stop offset="0" stop-color="#ff2d95" stop-opacity="0.9" />
        <stop offset="1" stop-color="#a78bfa" stop-opacity="0.6" />
      </linearGradient>
    </defs>

    <circle class="air" cx={S / 2} cy={S / 2} r={S / 2} fill="url(#{id}-air)" />
    <circle cx={S / 2} cy={S / 2} r={R} fill="url(#{id}-sea)" />
    <path class="grid" d={grid} />

    <g class="land">
      {#each land as { s, d } (s.name)}
        {@const f = fillFor(counts?.byName.get(s.name))}
        <path
          {d}
          data-i={s.i}
          class:joined={!!f}
          class:hovered={hover?.name === s.name}
          class:voice={lit.has(s.iso3)}
          style:fill={f}
        />
      {/each}
    </g>

    <g class="threads" aria-hidden="true">
      {#each threads as t (t.name)}
        <path d={t.d} stroke="url(#{id}-thread)" style:animation-delay="{t.delay}s" />
      {/each}
    </g>

    <circle class="shade" cx={S / 2} cy={S / 2} r={R} fill="url(#{id}-shade)" />

    <g class="beacons" aria-hidden="true">
      {#each beacons as b, i (b.name)}
        <g transform="translate({b.p[0]},{b.p[1]})">
          <circle class="ripple" r={b.r * 1.6} style:animation-delay="{(i % 7) * 0.4}s" />
          <circle class="glow" r={b.r * 2.2} fill="url(#{id}-beacon)" />
          <circle class="core" r={Math.max(1.6, b.r * 0.45)} />
        </g>
      {/each}
    </g>
  </svg>

  {#if hover && tip}
    <span class="pin" style:left="{tip.x}px" style:top="{tip.y}px"></span>
    <div
      class="tip"
      style:left="{tip.left}px"
      style:top="{tip.top}px"
      bind:offsetWidth={tipW}
      bind:offsetHeight={tipH}
      {dir}
    >
      <div class="tip-name">{label(hover.name)}</div>
      {#if hover.n}
        <div class="tip-count"><b>{fmt(hover.n)}</b> {countLabel}</div>
      {:else}
        <div class="tip-empty">{emptyLabel}</div>
      {/if}
      {#if quote}
        <div class="tip-quote">
          <p>{quote.text}</p>
          <small>— {quote.source}</small>
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .globe {
    position: relative;
    width: 100%;
    max-width: 560px;
    margin: 0 auto;
    line-height: 0;
  }
  svg {
    width: 100%;
    height: auto;
    display: block;
    /* east/west belongs to the globe, up/down still scrolls the page */
    touch-action: pan-y;
    cursor: grab;
    user-select: none;
    -webkit-user-select: none;
    -webkit-tap-highlight-color: transparent;
  }
  svg:active {
    cursor: grabbing;
  }

  .grid {
    fill: none;
    stroke: #3b3580;
    stroke-width: 0.5;
    opacity: 0.45;
  }
  .shade,
  .air {
    pointer-events: none;
  }

  .land path {
    fill: #262158;
    stroke: #3d3878;
    stroke-width: 0.5;
  }
  .land path.joined {
    stroke: #ff8cc6;
    stroke-width: 0.7;
  }
  .land path.hovered {
    stroke: #fff;
    stroke-width: 1.2;
  }
  .land path.voice {
    stroke: #ffd36e;
    stroke-width: 1.4;
    animation: voice 2.6s ease-in-out infinite;
  }
  .land path.voice:not(.joined) {
    fill: #3a2f5e;
  }
  @keyframes voice {
    50% {
      stroke: #fff3c4;
      stroke-width: 2;
    }
  }

  .threads {
    pointer-events: none;
  }
  .threads path {
    fill: none;
    stroke-width: 1.3;
    stroke-linecap: round;
    stroke-dasharray: 3 7;
    opacity: 0.8;
    animation: flow 2.4s linear infinite;
  }

  .beacons {
    pointer-events: none;
  }
  .beacons .core {
    fill: #fff3fa;
  }
  .beacons .ripple {
    fill: none;
    stroke: #ff5cab;
    stroke-width: 1.2;
    transform-box: fill-box;
    transform-origin: center;
    animation: ripple 2.8s ease-out infinite;
    opacity: 0;
  }
  @keyframes ripple {
    0% {
      transform: scale(0.4);
      opacity: 0.9;
    }
    100% {
      transform: scale(2.4);
      opacity: 0;
    }
  }
  @keyframes flow {
    to {
      stroke-dashoffset: -20;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .threads path,
    .land path.voice,
    .beacons .ripple {
      animation: none;
    }
  }

  .pin {
    position: absolute;
    width: 8px;
    height: 8px;
    margin: -4px 0 0 -4px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 0 0 3px rgba(255, 45, 149, 0.55);
    pointer-events: none;
    z-index: 5;
  }
  .tip {
    position: absolute;
    pointer-events: none;
    z-index: 5;
    min-width: 140px;
    padding: 10px 14px;
    border-radius: 14px;
    background: rgba(17, 14, 40, 0.92);
    border: 1px solid rgba(255, 92, 171, 0.45);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45), 0 0 24px rgba(255, 45, 149, 0.18);
    backdrop-filter: blur(8px);
    color: #fff;
    line-height: 1.35;
    white-space: nowrap;
  }
  .tip-name {
    font-weight: 700;
    font-size: 15px;
  }
  .tip-count {
    margin-top: 2px;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.75);
  }
  .tip-count b {
    color: #ff7ab8;
    font-size: 17px;
  }
  .tip-empty {
    margin-top: 2px;
    font-size: 12.5px;
    color: rgba(255, 255, 255, 0.6);
    white-space: normal;
    max-width: 200px;
  }
  .tip-quote {
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid rgba(255, 255, 255, 0.12);
    white-space: normal;
    width: max-content;
    max-width: min(270px, 70vw);
  }
  .tip-quote p {
    margin: 0;
    font-size: 13.5px;
    line-height: 1.45;
    color: rgba(255, 255, 255, 0.92);
    display: -webkit-box;
    -webkit-line-clamp: 4;
    line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .tip-quote small {
    display: block;
    margin-top: 4px;
    font-size: 11.5px;
    color: #ffd36e;
  }
</style>
