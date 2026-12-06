<script>
  import { lhref } from '$lib/func/lhref.js';
  // A compact "the movement is growing" card: the live map in miniature, the
  // number of people who have already agreed, and the next milestone. It
  // loads its own numbers, so any page can drop it in.
  import { onMount } from 'svelte';
  import { format } from 'd3-format';
  import { t } from '$lib/translations';
  import { lang } from '$lib/stores/lang.js';
  import { localeDir } from '$lib/config/locales.js';
  import { loadCounts, nextMilestone, prevMilestone } from '$lib/func/loveMap.js';
  import WorldMap from './WorldMap.svelte';
  import CountUp from './CountUp.svelte';

  /** @type {{ counts?: import('$lib/func/loveMap.js').LoveCounts | null, showJoin?: boolean }} */
  let { counts = null, showJoin = true } = $props();

  let loaded = $state(null);
  let data = $derived(counts ?? loaded);
  const fmt = format(',');

  onMount(async () => {
    if (!counts) loaded = await loadCounts();
  });

  let goal = $derived(data ? nextMilestone(data.total) : 0);
  let base = $derived(data ? prevMilestone(data.total) : 0);
  let pct = $derived(data && goal > base ? ((data.total - base) / (goal - base)) * 100 : 0);
</script>

<section class="strip" dir={localeDir($lang)} aria-label={$t('love.lovemap.strip_title')}>
  <a class="map" href={lhref('/love')} aria-label={$t('love.lovemap.strip_cta')}>
    <WorldMap counts={data} />
  </a>

  <div class="body">
    <div class="live"><span class="dot"></span>{$t('love.lovemap.live')}</div>

    {#if data}
      <div class="big">
        <CountUp value={data.total} {fmt} />
      </div>
      <p class="caption">
        {$t('love.lovemap.people_agreed')}
        <span class="countries">{$t('love.lovemap.in_countries', { count: data.countries })}</span>
      </p>

      {#if data.total > 0}
        <div class="progress" title={$t('love.lovemap.milestone', { left: fmt(goal - data.total), goal: fmt(goal) })}>
          <div class="bar"><span style:width="{pct}%"></span></div>
          <small>{$t('love.lovemap.milestone', { left: fmt(goal - data.total), goal: fmt(goal) })}</small>
        </div>
      {/if}
    {:else}
      <div class="big skeleton">&nbsp;</div>
      <p class="caption skeleton-line">&nbsp;</p>
    {/if}

    <div class="actions">
      {#if showJoin}
        <a class="btn primary" href={lhref('/hascama')}>{$t('love.cta.btn1')}</a>
      {/if}
      <a class="btn ghost" href={lhref('/love')}>{$t('love.lovemap.strip_cta')} <span class="arrow">→</span></a>
    </div>
  </div>
</section>

<style>
  .strip {
    position: relative;
    display: grid;
    grid-template-columns: 1.35fr 1fr;
    align-items: center;
    gap: 8px 28px;
    padding: 22px 26px;
    border-radius: 28px;
    background:
      radial-gradient(120% 140% at 15% 0%, rgba(255, 45, 149, 0.16), transparent 55%),
      radial-gradient(120% 140% at 100% 100%, rgba(109, 40, 217, 0.22), transparent 55%),
      #0f0c24;
    border: 1px solid rgba(255, 255, 255, 0.09);
    box-shadow: 0 20px 60px rgba(8, 4, 30, 0.45);
    color: #fff;
    overflow: hidden;
    text-align: start;
    font-family: 'Heebo', system-ui, -apple-system, 'Segoe UI', sans-serif;
  }
  /* app.postcss sets a display face on every div/p/span; this card reads in Heebo */
  .strip :global(*) {
    font-family: inherit;
  }
  .map {
    display: block;
    border-radius: 18px;
  }
  .map:focus-visible {
    outline: 2px solid #ff5cab;
    outline-offset: 4px;
  }

  .live {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 4px 12px;
    border-radius: 999px;
    background: rgba(255, 45, 149, 0.12);
    border: 1px solid rgba(255, 45, 149, 0.35);
    color: #ff9ccc;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.04em;
  }
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #ff2d95;
    box-shadow: 0 0 0 0 rgba(255, 45, 149, 0.7);
    animation: pulse 1.8s infinite;
  }
  @keyframes pulse {
    70% {
      box-shadow: 0 0 0 9px rgba(255, 45, 149, 0);
    }
    100% {
      box-shadow: 0 0 0 0 rgba(255, 45, 149, 0);
    }
  }

  .big {
    margin-top: 10px;
    font-size: clamp(2.6rem, 6vw, 4rem);
    font-weight: 900;
    line-height: 1;
    letter-spacing: -0.03em;
    background: linear-gradient(120deg, #fff 10%, #ffb3d9 45%, #c4b5fd 90%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  .caption {
    margin: 8px 0 0;
    font-size: 15px;
    color: rgba(255, 255, 255, 0.78);
    line-height: 1.45;
  }
  .countries {
    color: #ff9ccc;
    font-weight: 700;
    white-space: nowrap;
  }

  .progress {
    margin-top: 14px;
  }
  .bar {
    height: 6px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.1);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, #7c3aed, #ff2d95);
    box-shadow: 0 0 12px rgba(255, 45, 149, 0.6);
    transition: width 1.4s cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  [dir='rtl'] .bar span {
    background: linear-gradient(270deg, #7c3aed, #ff2d95);
    margin-inline-start: 0;
  }
  .progress small {
    display: block;
    margin-top: 6px;
    font-size: 12.5px;
    color: rgba(255, 255, 255, 0.6);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 18px;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    border-radius: 999px;
    font-size: 14.5px;
    font-weight: 700;
    text-decoration: none;
    transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
  }
  .btn:hover {
    transform: translateY(-2px);
  }
  .primary {
    color: #fff;
    background: linear-gradient(120deg, #ff2d95, #a855f7);
    box-shadow: 0 8px 24px rgba(255, 45, 149, 0.35);
  }
  .primary:hover {
    box-shadow: 0 12px 30px rgba(255, 45, 149, 0.5);
  }
  .ghost {
    color: #fff;
    border: 1px solid rgba(255, 255, 255, 0.25);
    background: rgba(255, 255, 255, 0.04);
  }
  .ghost:hover {
    background: rgba(255, 255, 255, 0.1);
  }
  [dir='rtl'] .arrow {
    display: inline-block;
    transform: scaleX(-1);
  }

  .skeleton,
  .skeleton-line {
    border-radius: 10px;
    background: linear-gradient(90deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.06));
    background-size: 200% 100%;
    animation: shimmer 1.4s infinite;
    color: transparent;
  }
  .skeleton {
    width: 60%;
  }
  .skeleton-line {
    width: 85%;
  }
  @keyframes shimmer {
    to {
      background-position: -200% 0;
    }
  }

  @media (max-width: 720px) {
    .strip {
      grid-template-columns: 1fr;
      padding: 18px;
      text-align: center;
    }
    .actions {
      justify-content: center;
    }
  }
</style>
