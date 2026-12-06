<script>
  import { lhref } from '$lib/func/lhref.js';
  import { onMount } from 'svelte';
  import QuoteCard from './QuoteCard.svelte';

  /**
   * One quote at a time from another culture, under the map. It moves on by
   * itself, stops while the reader is hovering, focused or has just chosen
   * one, and follows the country the reader touches on the map.
   *
   * @typedef {Object} Props
   * @property {import('$lib/quotes/quotes.js').Quote[]} list in display order
   * @property {number} index bindable: the quote shown
   * @property {string} code reader's locale
   * @property {any} copy the reader's quotes.json
   * @property {string} dir
   * @property {string} [lead] the line under the title (default: the map's "touch a country")
   */

  /** @type {Props} */
  let { list, index = $bindable(0), code, copy, dir, lead = undefined } = $props();

  const EVERY = 9000;
  let paused = $state(false);
  let lastTouch = 0;
  let reduced = false;

  /** @param {number} step */
  function go(step) {
    index = (index + step + list.length) % list.length;
    lastTouch = Date.now();
  }

  onMount(() => {
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = setInterval(() => {
      if (reduced || paused || document.hidden) return;
      // Leave a chosen quote up for a while before moving on.
      if (Date.now() - lastTouch < EVERY * 2) return;
      index = (index + 1) % list.length;
    }, EVERY);
    return () => clearInterval(id);
  });

  // A quote picked from the map counts as a choice too.
  $effect(() => {
    index;
    lastTouch = Date.now();
  });

  let quote = $derived(list[index]);
</script>

<section
  class="voices"
  {dir}
  aria-roledescription="carousel"
  aria-label={copy.ui.title}
  onpointerenter={() => (paused = true)}
  onpointerleave={() => (paused = false)}
  onfocusin={() => (paused = true)}
  onfocusout={() => (paused = false)}
>
  <header>
    <h2>{copy.ui.title}</h2>
    <p>{lead ?? copy.ui.lead}</p>
  </header>

  <div class="stage" aria-live="polite">
    {#key quote.id}
      <div class="slide">
        <QuoteCard {quote} {code} {copy} large />
      </div>
    {/key}
  </div>

  <div class="controls">
    <!-- In a right-to-left page the row is mirrored, so are the glyphs. -->
    <button class="arrow" onclick={() => go(-1)} aria-label={copy.ui.prev}>{dir === 'rtl' ? '›' : '‹'}</button>
    <span class="pos" dir="ltr">{index + 1} / {list.length}</span>
    <button class="arrow" onclick={() => go(1)} aria-label={copy.ui.next}>{dir === 'rtl' ? '‹' : '›'}</button>
    <a class="all" href={lhref('/quotes')}>{copy.ui.all} <span aria-hidden="true">{dir === 'rtl' ? '←' : '→'}</span></a>
  </div>
</section>

<style>
  .voices {
    max-width: 760px;
    margin: 0 auto;
    padding: 0 20px;
  }
  header {
    text-align: center;
    margin-bottom: 18px;
  }
  h2 {
    margin: 0 0 6px;
    font-size: clamp(22px, 3vw, 30px);
    font-weight: 800;
  }
  header p {
    margin: 0;
    color: rgba(255, 255, 255, 0.65);
    font-size: 15px;
    line-height: 1.5;
  }
  .stage {
    display: grid;
  }
  .slide {
    grid-area: 1 / 1;
    animation: rise 0.55s ease both;
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .slide {
      animation: none;
    }
  }
  .controls {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    margin-top: 14px;
    flex-wrap: wrap;
  }
  .arrow {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.18);
    background: rgba(255, 255, 255, 0.05);
    color: #fff;
    font-size: 22px;
    line-height: 1;
    cursor: pointer;
  }
  .arrow:hover,
  .arrow:focus-visible {
    border-color: #ff5cab;
  }
  .pos {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.5);
    min-width: 54px;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
  .all {
    color: #ff9ccb;
    font-size: 14px;
    text-decoration: none;
    margin-inline-start: 10px;
  }
  .all:hover {
    text-decoration: underline;
  }
</style>
