<script module>
  import { feature } from 'topojson-client';
  import { geoNaturalEarth1, geoPath, geoArea } from 'd3-geo';
  import world from '$lib/components/main/countries110m.json';

  // The geometry never changes, so it is projected once per module load and
  // shared by every map on the page.
  const W = 960;
  const all = feature(world, world.objects.units);
  const features = all.features.filter((f) => f.geometry && f.properties.iso3 !== 'ATA');
  const fc = { type: 'FeatureCollection', features };
  const projection = geoNaturalEarth1().fitWidth(W, fc);
  const path = geoPath(projection);
  const H = Math.ceil(path.bounds(fc)[1][1]) + 2;

  /** Centre of a country's largest landmass: keeps Alaska from pulling the US dot. */
  function mainCentroid(f) {
    const g = f.geometry;
    if (g.type !== 'MultiPolygon') return path.centroid(f);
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
    return path.centroid(best);
  }

  const shapes = features.map((f) => ({
    name: f.properties.name,
    d: path(f),
    c: mainCentroid(f)
  }));

  let uid = 0;
</script>

<script>
  import { scaleLinear } from 'd3-scale';

  /**
   * @typedef {Object} Props
   * @property {import('$lib/func/loveMap.js').LoveCounts | null} [counts]
   * @property {boolean} [interactive] hover/tap shows a country's count
   * @property {boolean} [arcs] draw the threads spreading from the largest country
   * @property {(name: string) => string} [label] country name for display
   * @property {(n: number) => string} [fmt] number formatter
   * @property {string} [countLabel] word after the number in the tooltip
   * @property {string} [emptyLabel] tooltip text for a country without signers
   * @property {string} [dir]
   */

  /** @type {Props} */
  let {
    counts = null,
    interactive = false,
    arcs = true,
    label = (n) => n,
    fmt = (n) => String(n),
    countLabel = '',
    emptyLabel = '',
    dir = 'ltr'
  } = $props();

  const id = `lm${++uid}`;

  let max = $derived(counts?.ranked[0]?.agrees ?? 1);

  // Log scale: one country with hundreds of signers must not wash the others
  // out to nothing.
  const tint = scaleLinear().domain([0, 1]).range(['#6d28d9', '#ff2d95']);
  function fillFor(n) {
    if (!n) return null;
    const t = max > 1 ? Math.log1p(n) / Math.log1p(max) : 1;
    return tint(t);
  }

  let beacons = $derived(
    shapes
      .filter((s) => counts?.byName.get(s.name))
      .map((s) => {
        const n = counts.byName.get(s.name);
        return { ...s, n, r: 2.6 + Math.sqrt(n) * 0.9 };
      })
      .sort((a, b) => b.n - a.n)
  );

  // Threads from the movement's heart to every other country that has joined.
  let threads = $derived.by(() => {
    if (!arcs || beacons.length < 2) return [];
    const [hub, ...rest] = beacons;
    const [x0, y0] = hub.c;
    return rest.slice(0, 30).map((b, i) => {
      const [x1, y1] = b.c;
      const dx = x1 - x0;
      const dy = y1 - y0;
      const dist = Math.hypot(dx, dy);
      const lift = Math.min(160, dist * 0.35);
      const cx = (x0 + x1) / 2 - (dy / (dist || 1)) * lift * 0.2;
      const cy = (y0 + y1) / 2 - lift;
      return { d: `M${x0},${y0} Q${cx},${cy} ${x1},${y1}`, delay: (i % 10) * 0.45, name: b.name };
    });
  });

  // ── tooltip ────────────────────────────────────────────────────────────
  let wrap = $state();
  let hover = $state(null);

  function show(e, s) {
    if (!interactive || !wrap) return;
    const r = wrap.getBoundingClientRect();
    hover = {
      name: s.name,
      n: counts?.byName.get(s.name) ?? 0,
      x: e.clientX - r.left,
      y: e.clientY - r.top,
      flip: e.clientX - r.left > r.width / 2
    };
  }
</script>

<div
  class="worldmap"
  class:interactive
  bind:this={wrap}
  role="img"
  aria-label={counts ? `${fmt(counts.total)} · ${counts.countries}` : ''}
  onpointerleave={() => (hover = null)}
>
  <svg viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid meet">
    <defs>
      <filter id="{id}-glow" x="-200%" y="-200%" width="500%" height="500%">
        <feGaussianBlur stdDeviation="5" result="b" />
        <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <filter id="{id}-soft" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="2.2" />
      </filter>
      <linearGradient id="{id}-thread" x1="0" x2="1">
        <stop offset="0" stop-color="#ff2d95" stop-opacity="0.9" />
        <stop offset="1" stop-color="#a78bfa" stop-opacity="0.6" />
      </linearGradient>
    </defs>

    <!-- land -->
    <g class="land">
      {#each shapes as s (s.name)}
        {@const f = fillFor(counts?.byName.get(s.name))}
        <path
          d={s.d}
          class:joined={!!f}
          class:hovered={hover?.name === s.name}
          style:fill={f}
          onpointermove={(e) => show(e, s)}
          onpointerdown={(e) => show(e, s)}
        />
      {/each}
    </g>

    <!-- a soft halo under the countries that joined -->
    <g class="halo" filter="url(#{id}-soft)" aria-hidden="true">
      {#each shapes as s (s.name)}
        {@const f = fillFor(counts?.byName.get(s.name))}
        {#if f}<path d={s.d} style:fill={f} />{/if}
      {/each}
    </g>

    <!-- threads -->
    <g class="threads" aria-hidden="true">
      {#each threads as t (t.name)}
        <path d={t.d} stroke="url(#{id}-thread)" style:animation-delay="{t.delay}s" />
      {/each}
    </g>

    <!-- beacons -->
    <g class="beacons" aria-hidden="true">
      {#each beacons as b, i (b.name)}
        <g transform="translate({b.c[0]},{b.c[1]})">
          <circle class="ripple" r={b.r * 1.6} style:animation-delay="{(i % 7) * 0.4}s" />
          <circle class="ripple" r={b.r * 1.6} style:animation-delay="{(i % 7) * 0.4 + 1.4}s" />
          <circle class="glow" r={b.r} filter="url(#{id}-glow)" />
          <circle class="core" r={Math.max(1.4, b.r * 0.45)} />
        </g>
      {/each}
    </g>
  </svg>

  {#if hover}
    <div
      class="tip"
      class:flip={hover.flip}
      style:left="{hover.x}px"
      style:top="{hover.y}px"
      {dir}
    >
      <div class="tip-name">{label(hover.name)}</div>
      {#if hover.n}
        <div class="tip-count"><b>{fmt(hover.n)}</b> {countLabel}</div>
      {:else}
        <div class="tip-empty">{emptyLabel}</div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .worldmap {
    position: relative;
    width: 100%;
    line-height: 0;
  }
  svg {
    width: 100%;
    height: auto;
    display: block;
    overflow: visible;
  }

  .land path {
    fill: #1e1b3d;
    stroke: #34306a;
    stroke-width: 0.5;
    transition: fill 0.6s ease, stroke 0.2s ease;
  }
  .land path.joined {
    stroke: #ff8cc6;
    stroke-width: 0.6;
  }
  .interactive .land path {
    cursor: pointer;
  }
  .interactive .land path:hover,
  .land path.hovered {
    stroke: #fff;
    stroke-width: 1;
  }
  .interactive .land path:not(.joined):hover {
    fill: #2c2860;
  }

  .halo {
    opacity: 0.55;
    pointer-events: none;
    mix-blend-mode: screen;
  }

  .threads path {
    fill: none;
    stroke-width: 1.1;
    stroke-linecap: round;
    stroke-dasharray: 3 7;
    opacity: 0.75;
    animation: flow 2.4s linear infinite;
  }

  .beacons {
    pointer-events: none;
  }
  .beacons .glow {
    fill: #ff2d95;
    opacity: 0.9;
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
      transform: scale(2.6);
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
    .beacons .ripple {
      animation: none;
    }
  }

  .tip {
    position: absolute;
    transform: translate(14px, -50%);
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
  .tip.flip {
    transform: translate(calc(-100% - 14px), -50%);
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
</style>
