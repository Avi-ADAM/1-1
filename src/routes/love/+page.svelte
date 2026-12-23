<script>
  import { lhref } from '$lib/func/lhref.js';
  import { format } from 'd3-format';
  import { page } from '$app/state';
  import { t, loadTranslations } from '$lib/translations';
  import { lang } from '$lib/stores/lang.js';
  import { localeDir } from '$lib/config/locales.js';
  import LanguageSelect from '$lib/components/LanguageSelect.svelte';
  import WorldMap from '$lib/components/love/WorldMap.svelte';
  import WorldGlobe from '$lib/components/love/WorldGlobe.svelte';
  import CountUp from '$lib/components/love/CountUp.svelte';
  import VoicesOfPeace from '$lib/components/love/VoicesOfPeace.svelte';
  import {
    nextMilestone,
    prevMilestone,
    roundsToHumanity
  } from '$lib/func/loveMap.js';

  let { data } = $props();

  const fmt = format(',');
  let counts = $derived(data.counts);
  let dir = $derived(localeDir($lang));

  const country = (name) => $t('countries.' + name, { default: name });

  let goal = $derived(nextMilestone(counts.total));
  let base = $derived(prevMilestone(counts.total));
  let pct = $derived(goal > base ? ((counts.total - base) / (goal - base)) * 100 : 0);
  let rounds = $derived(roundsToHumanity(counts.total));
  let top = $derived(counts.ranked.slice(0, 8));
  let max = $derived(counts.ranked[0]?.agrees ?? 1);

  // ── voices of peace ────────────────────────────────────────────────────
  // Loaded after the page is up, so the quotes never delay the map.
  /** @type {typeof import('$lib/quotes/quotes.js') | null} */
  let qmod = $state(null);
  let qcopy = $state(null);
  let qindex = $state(0);

  $effect(() => {
    const code = $lang;
    Promise.all([import('$lib/quotes/quotes.js'), import('$lib/quotes/copy.js')]).then(
      async ([m, c]) => {
        const copy = await c.loadQuoteCopy(code);
        if (code !== $lang) return;
        qcopy = copy;
        qmod = m;
      }
    );
  });

  /** Other cultures in a fresh order every visit; ?q=<id> opens on that one. */
  let qlist = $derived.by(() => {
    if (!qmod) return [];
    const others = qmod.QUOTES.filter((q) => !qmod.isOwn(q, $lang));
    const shuffled = others
      .map((q) => [Math.random(), q])
      .sort((a, b) => a[0] - b[0])
      .map(([, q]) => q);
    const want = page.url.searchParams.get('q');
    const at = shuffled.findIndex((q) => q.id === want);
    if (at > 0) shuffled.unshift(...shuffled.splice(at, 1));
    return shuffled;
  });
  let activeQuote = $derived(qlist[qindex]);

  /** The voice a country speaks with in the tooltip: the one shown below if it is one of its own. */
  function quoteFor(iso3) {
    const own = qmod?.QUOTES_BY_ISO3.get(iso3);
    if (!own?.length) return null;
    const q = own.includes(activeQuote) ? activeQuote : own[0];
    const v = qmod.viewOf(q, $lang, qcopy);
    return { text: v.text, source: v.source };
  }

  /** Tapping a country brings its voice under the map; tapping again, its next one. */
  function pickCountry(iso3) {
    const own = qmod?.QUOTES_BY_ISO3.get(iso3)?.filter((q) => qlist.includes(q));
    if (!own?.length) return;
    const next = own.includes(activeQuote)
      ? own[(own.indexOf(activeQuote) + 1) % own.length]
      : own[0];
    qindex = qlist.indexOf(next);
  }

  // ── what to do next ────────────────────────────────────────────────────
  // One step at a time: 1lev1.com is offered to whoever has already signed (the
  // signature leaves the `email` cookie, here and on .1lev1.com), and until
  // then the only call is to the agreement.
  let signed = $state(false);
  $effect(() => {
    signed = document.cookie.split('; ').some((c) => /^email=./.test(c));
  });

  // ── pass it on ─────────────────────────────────────────────────────────
  let copied = $state(false);
  async function share() {
    const url = `${page.url.origin}/hascama`;
    const text = $t('love.lovemap.share_text', { count: fmt(counts.total) });
    try {
      if (navigator.share) {
        await navigator.share({ title: $t('love.site_title'), text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      copied = true;
      setTimeout(() => (copied = false), 2400);
    } catch {
      /* the visitor closed the share sheet */
    }
  }
</script>

<svelte:head>
  <title>{$t('love.site_title')} · {fmt(counts.total)}</title>
</svelte:head>

<main class="love" {dir}>
  <div class="aurora" aria-hidden="true">
    <span class="a1"></span><span class="a2"></span><span class="a3"></span>
  </div>

  <nav class="topbar">
    <a class="brand" href={lhref('/home')}>1<span>💗</span>1</a>
    <LanguageSelect
      current={$lang}
    />
  </nav>

  <!-- ── Hero ────────────────────────────────────────────────────────── -->
  <header class="hero">
    <div class="live"><span class="dot"></span>{$t('love.lovemap.live')}</div>
    <h1>{$t('love.site_title')}</h1>
    <div class="big"><CountUp value={counts.total} {fmt} duration={2200} /></div>
    <p class="caption">
      {$t('love.lovemap.people_agreed')}
      <strong>{$t('love.lovemap.in_countries', { count: counts.countries })}</strong>
    </p>
    <p class="lead">{$t('love.lovemap.lead')}</p>
  </header>

  <!-- ── Map ─────────────────────────────────────────────────────────── -->
  <section class="map-card">
    <!-- A flat map on a phone is a thin strip: there the world is a globe to turn. -->
    <div class="flat">
      <WorldMap
        {counts}
        interactive
        label={country}
        {fmt}
        {dir}
        countLabel={$t('love.tooltip.Agrees')}
        emptyLabel={$t('love.lovemap.be_first')}
        {quoteFor}
        highlight={activeQuote?.iso3 ?? []}
        onpick={pickCountry}
      />
    </div>
    <div class="round">
      <WorldGlobe
        {counts}
        interactive
        label={country}
        {fmt}
        {dir}
        countLabel={$t('love.tooltip.Agrees')}
        emptyLabel={$t('love.lovemap.be_first')}
        {quoteFor}
        highlight={activeQuote?.iso3 ?? []}
        onpick={pickCountry}
      />
      <p class="turn-hint" aria-hidden="true">⟵ 🌍 ⟶</p>
    </div>
    <div class="legend">
      <span>{$t('love.lovemap.legend_few')}</span>
      <span class="ramp"></span>
      <span>{$t('love.lovemap.legend_many')}</span>
      <span class="sep"></span>
      <span class="beacon"></span>
      <span>{$t('love.lovemap.legend_beacon')}</span>
    </div>
  </section>

  <!-- ── Voices of peace ─────────────────────────────────────────────── -->
  <div class="voices-wrap">
    {#if qmod && qcopy && qlist.length}
      <VoicesOfPeace list={qlist} bind:index={qindex} code={$lang} copy={qcopy} {dir} />
    {/if}
  </div>

  <!-- ── Numbers ─────────────────────────────────────────────────────── -->
  <section class="stats">
    <div class="stat">
      <div class="value"><CountUp value={counts.total} {fmt} /></div>
      <div class="cap">{$t('love.stats.total')}</div>
    </div>
    <div class="stat">
      <div class="value"><CountUp value={counts.countries} {fmt} /></div>
      <div class="cap">{$t('love.stats.countries')}</div>
    </div>
    <div class="stat accent">
      <div class="value">{$t('love.lovemap.rounds_value', { rounds })}</div>
      <div class="cap">{$t('love.lovemap.rounds_label')}</div>
    </div>
  </section>

  <section class="grid">
    <!-- leaderboard -->
    <div class="card board">
      <h2>{$t('love.lovemap.countries_title')}</h2>
      <ol>
        {#each top as c, i (c.name)}
          <li style:--d="{i * 70}ms">
            <span class="rank">{i + 1}</span>
            <span class="name">{country(c.name)}</span>
            <span class="track">
              <span class="fill" style:width="{Math.max(4, (c.agrees / max) * 100)}%"></span>
            </span>
            <span class="n">{fmt(c.agrees)}</span>
          </li>
        {/each}
      </ol>
      {#if counts.ranked.length > top.length}
        <p class="more">
          {$t('love.lovemap.more_countries', { count: counts.ranked.length - top.length })}
        </p>
      {/if}
    </div>

    <!-- next milestone + pass it on -->
    <div class="card goal">
      <div class="eyebrow">{$t('love.lovemap.milestone_label')}</div>
      <div class="goal-num">{fmt(goal)}</div>
      <div class="bar"><span style:width="{pct}%"></span></div>
      <p class="goal-left">
        {$t('love.lovemap.milestone', { left: fmt(goal - counts.total), goal: fmt(goal) })}
      </p>
      <p class="goal-text">{$t('love.lovemap.two_text')}</p>
      <button class="btn primary" onclick={share}>
        {copied ? $t('love.lovemap.copied') : $t('love.lovemap.share_btn')}
      </button>
    </div>
  </section>

  <!-- ── Call to action ──────────────────────────────────────────────── -->
  <section class="cta">
    {#if signed}
      <h2>{$t('love.cta.footer')}</h2>
      <div class="cta-buttons">
        <a href="https://www.1lev1.com" class="btn ghost big-btn">{$t('love.cta.btn2')}</a>
      </div>
    {:else}
      <h2>{$t('love.cta.header')}</h2>
      <p>{$t('love.cta.sub')}</p>
      <div class="cta-buttons">
        <a href={lhref('/hascama')} class="btn primary big-btn">{$t('love.cta.btn1')}</a>
      </div>
    {/if}
  </section>
</main>

<style>
  .voices-wrap {
    position: relative;
    margin: 34px 0 10px;
    min-height: 330px;
  }
  .love {
    --ink: #0b0920;
    --pink: #ff2d95;
    --violet: #7c3aed;
    position: relative;
    min-height: 100vh;
    overflow: hidden;
    background: var(--ink);
    color: #fff;
    font-family: 'Heebo', system-ui, -apple-system, 'Segoe UI', sans-serif;
    padding-bottom: 40px;
  }
  /* app.postcss sets a display face on every div/p/span; this page reads in Heebo */
  .love :global(*) {
    font-family: inherit;
  }
  .love :global(:is(h1, h2, li, a)) {
    background-color: transparent;
  }

  /* moving light behind everything */
  .aurora {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
  }
  .aurora span {
    position: absolute;
    border-radius: 50%;
    filter: blur(90px);
    opacity: 0.45;
    animation: drift 22s ease-in-out infinite alternate;
  }
  .a1 {
    width: 560px;
    height: 560px;
    background: #ff2d95;
    top: -220px;
    inset-inline-start: -140px;
    opacity: 0.28 !important;
  }
  .a2 {
    width: 620px;
    height: 620px;
    background: #6d28d9;
    top: 280px;
    inset-inline-end: -220px;
    animation-delay: -8s !important;
  }
  .a3 {
    width: 480px;
    height: 480px;
    background: #0891b2;
    bottom: -200px;
    inset-inline-start: 30%;
    opacity: 0.22 !important;
    animation-delay: -14s !important;
  }
  @keyframes drift {
    to {
      transform: translate(60px, 40px) scale(1.12);
    }
  }

  .love > :not(.aurora) {
    position: relative;
  }

  .topbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    max-width: 1200px;
    margin: 0 auto;
    padding: 18px 20px;
    z-index: 20;
  }
  .brand {
    font-weight: 900;
    font-size: 22px;
    color: #fff;
    text-decoration: none;
    letter-spacing: 0.02em;
  }
  .brand span {
    display: inline-block;
    margin: 0 2px;
    animation: beat 1.6s ease-in-out infinite;
  }
  @keyframes beat {
    0%,
    100% {
      transform: scale(1);
    }
    15% {
      transform: scale(1.18);
    }
    30% {
      transform: scale(1);
    }
  }

  /* ── hero ── */
  .hero {
    text-align: center;
    max-width: 820px;
    margin: 0 auto;
    padding: 18px 20px 8px;
  }
  .live {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 5px 14px;
    border-radius: 999px;
    background: rgba(255, 45, 149, 0.12);
    border: 1px solid rgba(255, 45, 149, 0.35);
    color: #ff9ccc;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.04em;
  }
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--pink);
    animation: pulse 1.8s infinite;
  }
  @keyframes pulse {
    0% {
      box-shadow: 0 0 0 0 rgba(255, 45, 149, 0.7);
    }
    70%,
    100% {
      box-shadow: 0 0 0 10px rgba(255, 45, 149, 0);
    }
  }
  h1 {
    margin: 18px 0 0;
    font-size: clamp(1.1rem, 2.6vw, 1.4rem);
    font-weight: 600;
    letter-spacing: 0.08em;
    color: rgba(255, 255, 255, 0.7);
  }
  .big {
    margin-top: 4px;
    font-size: clamp(4.5rem, 16vw, 9.5rem);
    font-weight: 900;
    line-height: 0.95;
    letter-spacing: -0.04em;
    background: linear-gradient(115deg, #ffffff 15%, #ff9ccc 50%, #a78bfa 85%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    filter: drop-shadow(0 8px 40px rgba(255, 45, 149, 0.35));
  }
  .caption {
    margin: 10px 0 0;
    font-size: clamp(1.1rem, 3vw, 1.5rem);
    font-weight: 500;
    color: rgba(255, 255, 255, 0.9);
  }
  .caption strong {
    color: #ff7ab8;
    white-space: nowrap;
  }
  .lead {
    margin: 14px auto 0;
    max-width: 600px;
    font-size: 16px;
    line-height: 1.6;
    color: rgba(255, 255, 255, 0.62);
  }

  /* ── map ── */
  .map-card {
    max-width: 1200px;
    margin: 26px auto 0;
    padding: 18px 18px 14px;
  }
  .map-card .round {
    display: none;
  }
  .turn-hint {
    margin: 2px 0 0;
    text-align: center;
    font-size: 13px;
    letter-spacing: 0.3em;
    color: rgba(255, 255, 255, 0.4);
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-top: 10px;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.6);
  }
  .ramp {
    width: 120px;
    height: 8px;
    border-radius: 999px;
    background: linear-gradient(90deg, #1e1b3d, #6d28d9, #ff2d95);
  }
  [dir='rtl'] .ramp {
    background: linear-gradient(270deg, #1e1b3d, #6d28d9, #ff2d95);
  }
  .sep {
    width: 1px;
    height: 14px;
    background: rgba(255, 255, 255, 0.2);
    margin: 0 6px;
  }
  .beacon {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #fff3fa;
    box-shadow: 0 0 0 3px rgba(255, 45, 149, 0.6), 0 0 14px #ff2d95;
  }

  /* ── stats ── */
  .stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    max-width: 1000px;
    margin: 30px auto 0;
    padding: 0 20px;
  }
  .stat,
  .card {
    border-radius: 24px;
    background: rgba(255, 255, 255, 0.045);
    border: 1px solid rgba(255, 255, 255, 0.09);
    backdrop-filter: blur(12px);
  }
  .stat {
    padding: 22px 20px;
    text-align: center;
    transition: transform 0.3s ease, border-color 0.3s ease;
  }
  .stat:hover {
    transform: translateY(-4px);
    border-color: rgba(255, 45, 149, 0.35);
  }
  .stat .value {
    font-size: clamp(2rem, 5vw, 2.8rem);
    font-weight: 900;
    letter-spacing: -0.02em;
    color: #fff;
  }
  .stat .cap {
    margin-top: 4px;
    font-size: 14px;
    color: rgba(255, 255, 255, 0.6);
    line-height: 1.4;
  }
  .stat.accent {
    background: linear-gradient(140deg, rgba(255, 45, 149, 0.22), rgba(124, 58, 237, 0.22));
    border-color: rgba(255, 45, 149, 0.35);
  }
  .stat.accent .value {
    color: #ffd1e8;
  }

  /* ── leaderboard + goal ── */
  .grid {
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: 16px;
    max-width: 1000px;
    margin: 16px auto 0;
    padding: 0 20px;
  }
  .card {
    padding: 24px;
  }
  .card h2 {
    color: #fff;
    margin: 0 0 16px;
    font-size: 18px;
    font-weight: 800;
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 10px;
  }
  li {
    display: grid;
    grid-template-columns: 22px minmax(90px, 180px) 1fr auto;
    align-items: center;
    gap: 12px;
    font-size: 14.5px;
    animation: rise 0.6s both cubic-bezier(0.2, 0.8, 0.2, 1);
    animation-delay: var(--d);
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
  }
  .rank {
    color: rgba(255, 255, 255, 0.4);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .track {
    height: 8px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.07);
    overflow: hidden;
  }
  .fill {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--violet), var(--pink));
    box-shadow: 0 0 10px rgba(255, 45, 149, 0.5);
    transform-origin: left;
    animation: grow 1.2s both cubic-bezier(0.2, 0.8, 0.2, 1);
    animation-delay: var(--d);
  }
  [dir='rtl'] .fill {
    background: linear-gradient(270deg, var(--violet), var(--pink));
    transform-origin: right;
  }
  @keyframes grow {
    from {
      transform: scaleX(0);
    }
  }
  .n {
    font-weight: 800;
    color: #ff9ccc;
    font-variant-numeric: tabular-nums;
  }
  .more {
    margin: 14px 0 0;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.5);
  }

  .goal {
    display: flex;
    flex-direction: column;
    background: linear-gradient(160deg, rgba(124, 58, 237, 0.18), rgba(255, 255, 255, 0.03));
  }
  .eyebrow {
    font-size: 12.5px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #c4b5fd;
  }
  .goal-num {
    margin-top: 4px;
    font-size: 3rem;
    font-weight: 900;
    letter-spacing: -0.03em;
    line-height: 1.05;
  }
  .bar {
    margin-top: 12px;
    height: 10px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.1);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, var(--violet), var(--pink));
    box-shadow: 0 0 14px rgba(255, 45, 149, 0.7);
  }
  [dir='rtl'] .bar span {
    background: linear-gradient(270deg, var(--violet), var(--pink));
  }
  .goal-left {
    margin: 8px 0 0;
    font-size: 14px;
    color: rgba(255, 255, 255, 0.75);
  }
  .goal-text {
    margin: 14px 0 18px;
    font-size: 14.5px;
    line-height: 1.6;
    color: rgba(255, 255, 255, 0.62);
    flex: 1;
  }

  /* ── buttons ── */
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 12px 24px;
    border-radius: 999px;
    border: 0;
    font: inherit;
    font-size: 15px;
    font-weight: 800;
    text-decoration: none;
    cursor: pointer;
    transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
  }
  .btn:hover {
    transform: translateY(-2px);
  }
  .primary {
    color: #fff;
    background: linear-gradient(120deg, var(--pink), #a855f7);
    box-shadow: 0 10px 28px rgba(255, 45, 149, 0.35);
  }
  .primary:hover {
    box-shadow: 0 14px 34px rgba(255, 45, 149, 0.55);
  }
  .ghost {
    color: #fff;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.28);
  }
  .ghost:hover {
    background: rgba(255, 255, 255, 0.12);
  }
  .big-btn {
    padding: 15px 32px;
    font-size: 16.5px;
  }

  /* ── cta ── */
  .cta {
    max-width: 760px;
    margin: 56px auto 0;
    padding: 0 20px;
    text-align: center;
  }
  .cta h2 {
    margin: 0;
    font-size: clamp(1.6rem, 4vw, 2.3rem);
    font-weight: 900;
  }
  .cta p {
    margin: 10px 0 24px;
    font-size: 17px;
    color: rgba(255, 255, 255, 0.7);
  }
  .cta-buttons {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 14px;
  }
  .cta h2 + .cta-buttons {
    margin-top: 22px;
  }

  @media (max-width: 760px) {
    .stats {
      grid-template-columns: 1fr 1fr;
    }
    .stat.accent {
      grid-column: 1 / -1;
    }
    .grid {
      grid-template-columns: 1fr;
    }
    .map-card {
      padding: 8px 4px;
    }
    .map-card .flat {
      display: none;
    }
    .map-card .round {
      display: block;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .aurora span,
    .brand span,
    li,
    .fill {
      animation: none;
    }
  }
</style>
