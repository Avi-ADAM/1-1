<script>
  import { untrack } from 'svelte';

  /** @type {{ value: number, fmt?: (n: number) => string, duration?: number }} */
  let { value = 0, fmt = (n) => String(n), duration = 1600 } = $props();

  // Server-render the real number (no-JS visitors and crawlers see it); in
  // the browser it counts up from where it is to the new value.
  let shown = $state(value);
  let started = false;

  $effect(() => {
    const to = value;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // untrack: reading `shown` must not make every frame restart the effect.
    const from = started ? untrack(() => shown) : 0;
    started = true;
    if (reduce || from === to) {
      shown = to;
      return;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      shown = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 4)));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  });
</script>

<span class="countup">{fmt(shown)}</span>

<style>
  .countup {
    font-variant-numeric: tabular-nums;
  }
</style>
