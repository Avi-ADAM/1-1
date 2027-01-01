<script>
  // Another wording of a line: does it fit me, and would it calm me to hear it from
  // others. What everyone answered opens after both.
  import { lineOf, tellBase } from '$lib/func/amanaBase.js';
  import { fill } from './words.js';
  import Line from './Line.svelte';
  import Pick from './Pick.svelte';
  import c from '$lib/translations/he/base.json';

  /**
   * @typedef {Object} Props
   * @property {import('$lib/func/amanaBase.js').Base} base
   * @property {import('$lib/func/amanaBase.js').Offer} offer
   * @property {(code: string) => string} problem a sentence for an error; reloads the base when it changed
   * @property {boolean} [from] say here that it comes from an earlier draft
   */
  /** @type {Props} */
  let { base, offer, problem, from = true } = $props();

  /** @type {string | undefined} */
  let say = $state();
  /** @type {string | undefined} */
  let hear = $state();
  /** @type {{ answers: number, say: number | null, hear: number | null } | null} */
  let tally = $state.raw(null);
  let error = $state('');

  async function send() {
    if (!say || !hear) return;
    try {
      tally = (await tellBase(base, { action: 'judge', offer: offer.id, say: say === 'y', hear: hear === 'y' })).tally;
      error = '';
    } catch (e) {
      error = problem(e?.code);
    }
  }
  const FITS = /** @type {[string, string][]} */ ([['y', c.no.fits], ['n', c.no.fits_not]]);
  const YES_NO = /** @type {[string, string][]} */ ([['y', c.no.yes], ['n', c.no.no]]);
</script>

<div class="wording">
  <p class="say"><Line line={lineOf(base.text.parts, offer.point, offer)} name={c.me} /></p>
  {#if from && offer.draft}<p class="fine">{c.sheet.draft}</p>{/if}
  {#if offer.sameMeaning}<p class="fine">{c.sheet.same}</p>{/if}
  <Pick label={c.sheet.say} options={FITS} value={say} choose={(v) => ((say = v), send())} />
  {#if say}
    <div class="q"><span>{c.sheet.hear}</span><Pick label={c.sheet.hear} options={YES_NO} value={hear} choose={(v) => ((hear = v), send())} /></div>
    <p class="fine" aria-live="polite">
      {#if error}{error}
      {:else if !tally}{c.sheet.closed}
      {:else if tally.say == null || tally.hear == null}{fill(c.sheet.few, { n: tally.answers })}
      {:else}{fill(c.sheet.tally, { say: tally.say, hear: tally.hear, n: tally.answers })}
        {#if tally.say - tally.hear >= 30}{c.sheet.cheap}{/if}
      {/if}
    </p>
  {/if}
</div>

<style>
  .wording {
    display: grid;
    gap: 10px;
    background: #fff;
    border-radius: 14px;
    padding: 14px;
  }
  .wording :is(p, div, span) {
    font-family: inherit;
  }
  p {
    margin: 0;
  }
  .wording .say {
    font: 500 21px/1.5 'David', 'Bellefair', serif;
  }
  .q {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 124px;
    gap: 10px;
    align-items: center;
  }
  .fine {
    font-size: 15px;
    color: #6a5130;
  }
</style>
