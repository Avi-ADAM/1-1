<script>
  // "And how do you say it?" After the base, and only where 1.0 has an AI for it:
  // the person writes, the AI says beside each line whether it reads the same, and
  // what is marked here is the person's own. It signs, counts and sends nothing.
  import { DEFENCE_POINTS, POINTS, compareWords, lineOf, tellBase } from '$lib/func/amanaBase.js';
  import { fill } from './words.js';
  import Line from './Line.svelte';
  import Pick from './Pick.svelte';
  import c from '$lib/translations/he/base.json';

  /**
   * @typedef {import('$lib/func/amanaBase.js').Base} Base
   * @typedef {import('$lib/func/amanaBase.js').Point} Point
   * @typedef {{ id: Point, stand: 'agree' | 'against' | 'defence' | 'unclear' | 'silent' | null, quote: string, why: string }} Row
   * @typedef {Object} Props
   * @property {Base} base
   * @property {(base: Base) => void} set the server's new answer
   * @property {(code: string) => string} problem
   * @property {() => Promise<unknown>} withdraw
   * @property {() => void} toSign
   */
  /** @type {Props} */
  let { base, set, problem, withdraw, toSign } = $props();

  let words = $state('');
  let note = $state('');
  /** @type {AbortController | null} */
  let asking = $state.raw(null);
  /** @type {{ rows: Row[], question: string, offer: { kind: 'swap' | 'whole', point: Point, part: string | null, words: string } | null, care: boolean, manual: boolean } | null} */
  let result = $state.raw(null);
  /** What the person marked: y, n, or d (no, only because of defence). @type {Partial<Record<Point, string>>} */
  let mark = $state({});
  let more = $state('');
  let offerWords = $state('');
  let offered = $state(false);
  let shown = $state(false);
  let busy = $state(false);
  /** @type {HTMLElement | undefined} */
  let card = $state();

  function clear() {
    asking?.abort();
    asking = null;
    result = null;
    mark = {};
    more = note = '';
    offered = shown = false;
  }

  async function compare() {
    const text = words.trim();
    if (text.length < 3) {
      note = c.errors.words;
      return;
    }
    clear();
    const mine = (asking = new AbortController());
    try {
      const r = await compareWords(base, text, mine.signal);
      if (asking !== mine) return;
      result = { rows: r.points, question: r.question, offer: r.offer, care: r.care, manual: false };
      offerWords = r.offer?.words ?? '';
      // The AI's "same" and "different" are where the marks begin; "defence" is always left open.
      mark = Object.fromEntries(r.points.flatMap((p) => (p.stand === 'agree' ? [[p.id, 'y']] : p.stand === 'against' ? [[p.id, 'n']] : [])));
    } catch (e) {
      if (asking !== mine) return;
      note = e?.code === 'down' ? c.errors.failed : problem(e?.code);
    } finally {
      if (asking === mine) asking = null;
    }
    card?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function stop() {
    clear();
    note = c.own.stopped;
  }
  function manual() {
    clear();
    result = { rows: POINTS.map((id) => ({ id, stand: null, quote: '', why: '' })), question: '', offer: null, care: false, manual: true };
  }
  function again() {
    if (!more.trim()) return;
    words = `${words.trim()}\n${more.trim()}`.slice(0, 600);
    compare();
  }

  let yes = $derived(POINTS.filter((p) => mark[p] === 'y').length);
  let other = $derived(POINTS.filter((p) => mark[p] === 'n'));
  let defence = $derived(POINTS.filter((p) => mark[p] === 'd'));
  let waits = $derived(!!result?.rows.some((r) => r.stand === 'defence' && !mark[r.id]));
  let heading = $derived(
    yes === POINTS.length
      ? c.own.great
      : other.length
        ? c.own.differs
        : waits
          ? c.own.is_defence
          : defence.length
            ? c.own.only_defence
            : result?.manual
              ? c.own.mark
              : c.own.unclear
  );

  /** @param {() => Promise<void>} step */
  async function run(step) {
    if (busy) return;
    busy = true;
    note = '';
    try {
      await step();
    } catch (e) {
      note = problem(e?.code);
    } finally {
      busy = false;
    }
  }
  const log = () =>
    run(async () =>
      set(
        await tellBase(base, {
          action: 'no',
          no: Object.fromEntries([...other.map((p) => [p, { because: 'other' }]), ...defence.map((p) => [p, { because: 'defence' }])])
        })
      )
    );
  const propose = () =>
    run(async () => {
      if (!result?.offer || !offerWords.trim()) return;
      set(await tellBase(base, { action: 'offer', offer: { ...result.offer, words: offerWords } }));
      offered = true;
    });
  const show = () =>
    run(async () => {
      set(await tellBase(base, { action: 'say', words, no: [...other, ...defence] }));
      shown = true;
    });

  const YES_NO = /** @type {[string, string][]} */ ([['y', c.no.yes], ['n', c.no.no]]);
  const THREE = /** @type {[string, string][]} */ ([['y', c.own.opt_yes], ['d', c.own.opt_defence], ['n', c.own.opt_no]]);
</script>

<svelte:head>
  <link href="https://fonts.googleapis.com/css2?family=Amatic+SC:wght@700&display=swap" rel="stylesheet" />
</svelte:head>

<section class="own">
  <div class="in">
    <h2>{c.own.title}</h2>
    <p>{c.own.lead}</p>
    <textarea class="hand" bind:value={words} maxlength="600" aria-label={c.own.title} placeholder={c.own.placeholder}></textarea>
    <p class="privacy">{c.own.privacy}</p>
    <div class="row">
      <button type="button" class="big" disabled={!!asking} onclick={compare}>{c.own.compare}</button>
      <button type="button" class="link" onclick={manual}>{c.own.manual}</button>
    </div>
    <p class="note" role="status">{note}</p>

    {#if asking}
      <div class="card" role="status">
        <b>{c.own.busy}</b>
        <button type="button" class="link" onclick={stop}>{c.own.stop}</button>
      </div>
    {:else if result?.care}
      <div class="card" bind:this={card}>
        <h3>{c.own.care_title}</h3>
        <p>{c.own.care}</p>
        <p>{c.own.care_kept}</p>
      </div>
    {:else if result}
      <div class="card" bind:this={card}>
        <h3>{heading}</h3>
        {#if !result.manual}<p class="fine">{c.own.ai}</p>{/if}
        {#each result.rows as r (r.id)}
          <div class="part">
            <p class="line"><Line line={lineOf(base.text.parts, r.id)} name={c.me} /></p>
            {#if r.stand}
              <p class="stand {r.stand}">{c.own.stand[r.stand]}</p>
              {#if r.quote}<q class="hand">{r.quote}</q>{/if}
              <p>{r.why}</p>
            {/if}
            {#if r.stand === 'defence' || (result.manual && DEFENCE_POINTS.includes(r.id) && (mark[r.id] === 'n' || mark[r.id] === 'd'))}
              <p>{result.manual ? c.own.fits : c.own.attacked}</p>
              <Pick stack label={c.points[r.id]} options={THREE} value={mark[r.id]} choose={(v) => (mark[r.id] = v)} />
              <p class="fine">{c.no.defence_means}</p>
            {:else}
              <p>{c.own.fits}</p>
              <Pick label={c.points[r.id]} options={YES_NO} value={mark[r.id]} choose={(v) => (mark[r.id] = v)} />
            {/if}
          </div>
        {/each}

        {#if yes < POINTS.length && result.question}
          <div class="part">
            <label for="own-more">{result.question}</label>
            <textarea id="own-more" class="field" rows="2" maxlength="300" placeholder={c.own.optional} bind:value={more}></textarea>
            <button type="button" class="ghost" onclick={again}>{c.own.again}</button>
          </div>
        {/if}

        {#if result.offer && (other.length || yes === POINTS.length)}
          <div class="part">
            <p><b>{other.length ? c.own.change : c.own.change_also}</b></p>
            <p class="line"><Line line={lineOf(base.text.parts, result.offer.point, { ...result.offer, words: offerWords })} name={c.me} /></p>
            {#if offered}<p>{c.own.proposed}</p>
            {:else}
              <label for="own-offer">{c.own.change_words}</label>
              <input id="own-offer" class="field" maxlength="160" bind:value={offerWords} />
              <button type="button" class="ghost" disabled={busy} onclick={propose}>{c.own.propose}</button>
            {/if}
          </div>
        {/if}

        <div class="part">
          {#if base.mine.signed}
            <p>{other.length || defence.length ? c.own.signed_differs : c.own.already}</p>
            {#if other.length || defence.length}<button type="button" class="link" onclick={withdraw}>{c.signed.withdraw}</button>{/if}
          {:else if yes === POINTS.length}
            <button type="button" class="big red" onclick={toSign}>{c.own.sign}</button>
          {:else if other.length || defence.length}
            <button type="button" class="ghost" disabled={busy} onclick={log}>{c.own.log}</button>
          {:else}
            <p class="fine">{c.own.nothing}</p>
          {/if}
          {#if words.trim().length > 2 && Object.keys(mark).length === POINTS.length}
            {#if shown}<p>{c.own.shown}</p>{:else}<button type="button" class="link" disabled={busy} onclick={show}>{c.own.show}</button>{/if}
          {/if}
        </div>
      </div>
    {/if}

    {#if base.sayings.length}
      <h2>{c.own.wall}</h2>
      {#each base.sayings as s (s.id)}
        <div class="card"><q class="hand">{s.words}</q><small>{s.no.length ? fill(c.own.wall_no, { list: s.no.map((p) => `"${c.points[p]}"`).join(c.answered.and) }) : c.own.wall_yes}</small></div>
      {/each}
    {/if}
  </div>
</section>

<style>
  .own {
    padding-block: 26px 34px;
    background: #b0004b;
    color: #fff6e2;
  }
  .own :is(h2, h3, p, b, q, small, label, button, input, textarea) {
    font-family: inherit;
  }
  .in {
    width: min(100% - 32px, 680px);
    margin-inline: auto;
    display: grid;
    gap: 14px;
  }
  h2,
  h3,
  p {
    margin: 0;
    background: none;
  }
  h2 {
    font-size: 28px;
    line-height: 1.15;
    font-weight: 700;
  }
  h3 {
    font-size: 25px;
    line-height: 1.2;
    font-weight: 700;
  }
  .own .hand {
    font-family: 'Amatic SC', 'David', cursive;
    font-weight: 700;
    font-size: 30px;
    line-height: 1.15;
    color: #7d0036;
    quotes: none;
    white-space: pre-line;
    overflow-wrap: anywhere;
  }
  textarea.hand {
    width: 100%;
    min-height: 150px;
    field-sizing: content;
    padding: 18px 20px;
    border: 0;
    border-radius: 6px 26px 6px 6px;
    background: #fff6e2;
    font-size: 34px;
    white-space: pre-wrap;
  }
  textarea.hand::placeholder {
    color: #a5647c;
    opacity: 1;
  }
  .privacy {
    padding: 12px 14px;
    border-radius: 12px;
    background: #8a003a;
    font-size: 16px;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
  }
  .big {
    flex: 1 1 230px;
    min-height: 60px;
    border: 0;
    border-radius: 14px;
    background: #fff6e2;
    color: #b0004b;
    font-size: 22px;
    font-weight: 700;
    cursor: pointer;
  }
  .big.red {
    background: #b0004b;
    color: #fff;
  }
  .ghost {
    min-height: 52px;
    border: 1px solid currentColor;
    border-radius: 14px;
    background: none;
    color: inherit;
    font-weight: 500;
    cursor: pointer;
  }
  .link {
    min-height: 44px;
    border: 0;
    background: none;
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 4px;
    cursor: pointer;
  }
  .note {
    font-weight: 700;
  }
  .note:empty {
    display: none;
  }
  .card {
    display: grid;
    gap: 12px;
    padding: 16px;
    border-radius: 16px;
    background: #fbf1dc;
    color: #2a1708;
  }
  .part {
    display: grid;
    gap: 8px;
    padding-top: 14px;
    border-top: 1px solid #d9c391;
  }
  .own .line,
  .own .line :global(*) {
    font-family: 'David', 'Bellefair', serif;
  }
  .line {
    font-size: 21px;
    line-height: 1.5;
  }
  .stand {
    display: flex;
    gap: 8px;
    align-items: center;
    font-weight: 700;
  }
  .stand::before {
    content: '';
    flex: none;
    width: 14px;
    height: 14px;
    border: 3px solid #6a5130;
    border-radius: 50%;
  }
  .stand.agree::before {
    background: #2a1708;
    border-color: #2a1708;
  }
  .stand.against::before {
    background: #b0004b;
    border-color: #b0004b;
    border-radius: 3px;
  }
  .stand.defence::before {
    background: #c9a550;
    border-color: #2a1708;
  }
  label {
    font-weight: 700;
  }
  .field {
    width: 100%;
    min-height: 48px;
    padding: 9px 12px;
    border: 1px solid #6a5130;
    border-radius: 10px;
    background: #fff;
    color: inherit;
  }
  .fine {
    font-size: 15px;
    color: #6a5130;
  }
  :disabled {
    opacity: 0.6;
  }
</style>
