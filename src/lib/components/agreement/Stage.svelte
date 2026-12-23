<script>
  // The 3D stage behind the agreement (stage/scene.js), and a still picture of
  // it for a browser without WebGL or a visitor saving data. The page is
  // complete without it: this loads after the text is on screen.
  import { onMount } from 'svelte';

  /**
   * @typedef {Object} Props
   * @property {HTMLElement[]} docks where the globe sits on the page
   * @property {ReturnType<typeof import('$lib/func/loveMap.js').toCounts> | null} counts
   * @property {string | null} shown the country (iso3) to light and turn to
   * @property {() => number} barHeight
   */

  /** @type {Props} */
  let { docks, counts, shown, barHeight } = $props();

  /** @type {HTMLCanvasElement | undefined} */
  let canvas = $state();
  let ready = $state(false);
  let failed = $state(false);
  /** @type {ReturnType<typeof import('./stage/scene.js').createStage> | null} */
  let stage = $state.raw(null);

  export const drag = (px) => stage?.drag(px);
  export const release = (v) => stage?.release(v);

  onMount(() => {
    let gone = false;
    /** @type {any} */
    const net = /** @type {any} */ (navigator).connection;
    if (net?.saveData) {
      failed = true;
      return;
    }
    const start = async () => {
      try {
        const { createStage } = await import('./stage/scene.js');
        if (gone || !canvas) return;
        stage = createStage(canvas, {
          still: matchMedia('(prefers-reduced-motion: reduce)').matches,
          barHeight
        });
        ready = true;
      } catch (e) {
        console.warn('[stage] showing the still picture instead:', e);
        failed = true;
      }
    };
    // Give the text and the fonts the first frame.
    const id = setTimeout(start, 60);
    return () => {
      gone = true;
      clearTimeout(id);
      stage?.destroy();
      stage = null;
    };
  });

  $effect(() => stage?.setDocks(docks));
  $effect(() => {
    if (counts?.total) stage?.setCounts(counts);
  });
  $effect(() => stage?.show(shown));
</script>

<div class="stage" class:ready aria-hidden="true">
  {#if failed}
    <picture>
      <source media="(max-aspect-ratio: 4/5)" srcset="/agreement/gate-tall.webp" />
      <img src="/agreement/gate-wide.webp" alt="" />
    </picture>
  {:else}
    <canvas bind:this={canvas}></canvas>
  {/if}
</div>

<style>
  .stage {
    position: fixed;
    inset: 0;
    /* the tallest the screen gets, so a phone's address bar never resizes it */
    height: 100vh;
    height: 100lvh;
    pointer-events: none;
    background: radial-gradient(110% 62% at 50% 45%, #43184f 0%, #210c3b 44%, #0c0619 100%);
  }
  canvas {
    display: block;
    width: 100%;
    height: 100%;
    opacity: 0;
    transition: opacity 0.7s ease;
  }
  .ready canvas {
    opacity: 1;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 0;
  }
</style>
