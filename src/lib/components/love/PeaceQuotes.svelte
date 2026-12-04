<script>
  import VoicesOfPeace from './VoicesOfPeace.svelte';

  /**
   * The voices-of-peace carousel for a page without the map: it loads the
   * quotes and their translations by itself, after the page is up, and shows
   * the other cultures in a fresh order every visit.
   *
   * @typedef {Object} Props
   * @property {string} code reader's locale
   * @property {string} dir
   */

  /** @type {Props} */
  let { code, dir } = $props();

  /** @type {typeof import('$lib/quotes/quotes.js') | null} */
  let qmod = $state(null);
  let qcopy = $state(null);
  let index = $state(0);

  $effect(() => {
    const want = code;
    Promise.all([import('$lib/quotes/quotes.js'), import('$lib/quotes/copy.js')]).then(
      async ([m, c]) => {
        const copy = await c.loadQuoteCopy(want);
        if (want !== code) return;
        qcopy = copy;
        qmod = m;
      }
    );
  });

  let list = $derived.by(() => {
    if (!qmod) return [];
    return qmod.QUOTES.filter((q) => !qmod.isOwn(q, code))
      .map((q) => [Math.random(), q])
      .sort((a, b) => a[0] - b[0])
      .map(([, q]) => q);
  });

  $effect(() => {
    list;
    index = 0;
  });
</script>

<div class="peace-quotes">
  {#if qcopy && list.length}
    <VoicesOfPeace {list} bind:index {code} copy={qcopy} {dir} lead={qcopy.ui.page_lead} />
  {/if}
</div>

<style>
  .peace-quotes {
    /* Holds its place while the quotes load, so the page does not jump. */
    min-height: 360px;
    color: #fff;
  }
</style>
