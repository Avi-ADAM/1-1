<script>
  // What people offer in place of one word, or of a whole line, and a place to
  // offer something else. A person reads every offer before it is shown.
  import { KEPT, lineOf, tellBase } from '$lib/func/amanaBase.js';
  import { fill } from './words.js';
  import Line from './Line.svelte';
  import Pick from './Pick.svelte';
  import c from '$lib/translations/he/base.json';

  /**
   * @typedef {{ kind: 'word', part: string } | { kind: 'add' } | { kind: 'whole', point: import('$lib/func/amanaBase.js').Point }} Place
   * @typedef {Object} Props
   * @property {import('$lib/func/amanaBase.js').Base} base
   * @property {Place} at
   * @property {(code: string) => string} problem a sentence for an error; reloads the base when it changed
   */
  /** @type {Props} */
  let { base, at, problem } = $props();

  let word = $derived(at.kind === 'word' ? base.text.parts.find((p) => p.w === at.part) : null);
  let title = $derived(word ? `"${word.t}"` : at.kind === 'add' ? c.sheet.add : c.sheet.rewrite);
  let offers = $derived(
    base.offers.filter((o) =>
      at.kind === 'word' ? o.part === at.part : at.kind === 'add' ? o.kind === 'add' : o.kind === 'whole' && o.point === at.point
    )
  );
  let kept = $derived(at.kind === 'word' && KEPT.includes(at.part));

  /** @type {Record<string, { say?: string, hear?: string, tally?: { answers: number, say: number | null, hear: number | null }, error?: string }>} */
  let answers = $state({});
  async function answer(/** @type {string} */ id, /** @type {'say' | 'hear'} */ which, /** @type {string} */ v) {
    const a = (answers[id] ??= {});
    a[which] = v;
    const { say, hear } = a;
    if (!say || !hear) return;
    try {
      const { tally } = await tellBase(base, { action: 'judge', offer: id, say: say === 'y', hear: hear === 'y' });
      a.tally = tally;
      a.error = '';
    } catch (e) {
      a.error = problem(e?.code);
    }
  }

  let words = $state('');
  let sending = $state(false);
  let said = $state('');
  async function offer(/** @type {boolean} */ drop) {
    const text = words.trim();
    if (sending || (!drop && !text)) return;
    sending = true;
    try {
      const kind = at.kind === 'word' ? (drop ? 'drop' : 'swap') : at.kind;
      await tellBase(base, { action: 'offer', offer: { kind, words: text, part: at.kind === 'word' ? at.part : null, point: at.kind === 'whole' ? at.point : null } });
      said = drop ? c.sheet.sent_drop : fill(c.sheet.sent, { words: text });
      if (!drop) words = '';
    } catch (e) {
      said = problem(e?.code);
    } finally {
      sending = false;
    }
  }
  const YES_NO = /** @type {[string, string][]} */ ([['y', c.no.yes], ['n', c.no.no]]);
</script>

<div class="sheet">
  <h2>{title}</h2>
  {#if !offers.length}<p>{c.sheet.empty}</p>{/if}
  {#each offers as o (o.id)}
    {@const a = answers[o.id] ?? {}}
    <div class="offer">
      <p class="line"><Line line={lineOf(base.text.parts, o.point, o)} name={c.me} /></p>
      {#if o.sameMeaning}<p class="fine">{c.sheet.same}</p>{/if}
      <div class="q"><span>{c.sheet.say}</span><Pick label={c.sheet.say} options={YES_NO} value={a.say} choose={(v) => answer(o.id, 'say', v)} /></div>
      <div class="q"><span>{c.sheet.hear}</span><Pick label={c.sheet.hear} options={YES_NO} value={a.hear} choose={(v) => answer(o.id, 'hear', v)} /></div>
      <p class="fine" aria-live="polite">
        {#if a.error}{a.error}
        {:else if !a.tally}{c.sheet.closed}
        {:else if a.tally.say == null || a.tally.hear == null}{fill(c.sheet.few, { n: a.tally.answers })}
        {:else}{fill(c.sheet.tally, { say: a.tally.say, hear: a.tally.hear, n: a.tally.answers })}
          {#if a.tally.say - a.tally.hear >= 30}{c.sheet.cheap}{/if}
        {/if}
      </p>
    </div>
  {/each}

  <form
    class="offer"
    onsubmit={(e) => {
      e.preventDefault();
      offer(false);
    }}
  >
    <label for="base-offer">{at.kind === 'word' ? c.sheet.other_word : at.kind === 'add' ? c.sheet.other_reason : c.sheet.other_line}</label>
    <input id="base-offer" bind:value={words} maxlength="160" autocomplete="off" />
    <button class="send" type="submit" disabled={sending}>{sending ? c.sending : c.sheet.offer}</button>
    {#if at.kind === 'word'}
      {#if kept}<p class="fine">{c.sheet.keep}</p>
      {:else}<button class="plain" type="button" disabled={sending} onclick={() => offer(true)}>{c.sheet.drop}</button>{/if}
    {/if}
    <p role="status">{said}</p>
  </form>
  <p class="fine">{c.sheet.whole}</p>
</div>

<style>
  .sheet {
    display: grid;
    gap: 14px;
    align-content: start;
    padding: 18px 16px 26px;
    overflow: auto;
    overscroll-behavior: contain;
    background: #fbf1dc;
    color: #2a1708;
    font: 17px/1.5 'Heebo', system-ui, sans-serif;
  }
  h2 {
    margin: 0;
    padding-inline-end: 44px;
    font-size: 24px;
    font-weight: 700;
  }
  p {
    margin: 0;
  }
  .offer {
    display: grid;
    gap: 10px;
    background: #fff;
    border-radius: 14px;
    padding: 14px;
  }
  .line {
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
  label {
    font-weight: 700;
  }
  input {
    width: 100%;
    min-height: 48px;
    border: 1px solid #6a5130;
    border-radius: 10px;
    background: #fff;
    color: inherit;
    font: inherit;
    padding: 8px 12px;
  }
  .send {
    min-height: 52px;
    border: 0;
    border-radius: 14px;
    background: #b0004b;
    color: #fff;
    font: inherit;
    font-weight: 700;
    font-size: 19px;
    cursor: pointer;
  }
  .plain {
    min-height: 44px;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-decoration: underline;
    text-underline-offset: 4px;
    cursor: pointer;
  }
  :disabled {
    opacity: 0.6;
  }
  :focus-visible {
    outline: 3px solid #c9a550;
    outline-offset: 2px;
  }
</style>
