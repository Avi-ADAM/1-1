<script>
  // What is offered for one line, first what touches the word that was pressed, and
  // a place to offer something else. A person reads every offer before it is shown.
  import { KEPT, openingOf, tellBase } from '$lib/func/amanaBase.js';
  import { fill } from './words.js';
  import Line from './Line.svelte';
  import Wording from './Wording.svelte';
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
  let point = $derived(at.kind === 'whole' ? at.point : at.kind === 'add' ? 'coerce' : word?.i);
  let line = $derived(base.offers.filter((o) => o.point === point));
  let here = $derived(line.filter((o) => (at.kind === 'word' ? o.part === at.part : o.kind === at.kind)));
  let more = $derived(line.filter((o) => !here.includes(o)));
  let opening = $derived(at.kind === 'whole' ? openingOf(base.text.parts, at.point) : []);
  let kept = $derived(at.kind === 'word' && KEPT.includes(at.part));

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
</script>

<div class="sheet">
  <h2>{title}</h2>
  {#if !here.length}<p>{c.sheet.empty}</p>{/if}
  {#each here as o (o.id)}<Wording {base} offer={o} {problem} />{/each}
  <form
    class="offer"
    onsubmit={(e) => {
      e.preventDefault();
      offer(false);
    }}
  >
    <label for="base-offer">{at.kind === 'word' ? c.sheet.other_word : at.kind === 'add' ? c.sheet.other_reason : c.sheet.other_line}</label>
    {#if opening.length}<p class="say"><Line line={opening} name={c.me} /></p>{/if}
    <input id="base-offer" bind:value={words} maxlength="160" autocomplete="off" />
    <button class="send" type="submit" disabled={sending}>{sending ? c.sending : c.sheet.offer}</button>
    {#if at.kind === 'word'}
      {#if kept}<p class="fine">{c.sheet.keep}</p>
      {:else}<button class="plain" type="button" disabled={sending} onclick={() => offer(true)}>{c.sheet.drop}</button>{/if}
    {/if}
    <p role="status">{said}</p>
  </form>
  <p class="fine">{c.sheet.whole}</p>
  {#if more.length}
    <h3>{c.sheet.more}</h3>
    {#each more as o (o.id)}<Wording {base} offer={o} {problem} />{/each}
  {/if}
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
  /* app.postcss sets a face on bare elements */
  .sheet :is(h2, h3, p, div, span, label) {
    font-family: inherit;
  }
  h2,
  h3 {
    margin: 0;
    background: none;
    font-size: 24px;
    font-weight: 700;
  }
  h2 {
    padding-inline-end: 44px;
  }
  h3 {
    margin-top: 8px;
    font-size: 20px;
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
  .sheet .say {
    font: 500 21px/1.5 'David', 'Bellefair', serif;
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
