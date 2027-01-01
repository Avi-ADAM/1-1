<script>
  // "Live and let live": the shared base, three lines. Sign it with one press,
  // say which point is a no, or touch a word and offer a better one. The page
  // keeps nothing itself: what was answered, and every number, is the server's.
  import { onMount, tick } from 'svelte';
  import { lhref } from '$lib/func/lhref.js';
  import { FIRST, POINTS, lineOf, loadBase, tellBase } from '$lib/func/amanaBase.js';
  import Modal from '$lib/components/agreement/Modal.svelte';
  import Line from './Line.svelte';
  import Pick from './Pick.svelte';
  import WordSheet from './WordSheet.svelte';
  import Wording from './Wording.svelte';
  import OwnWords from './OwnWords.svelte';
  import { fill, num } from './words.js';
  import c from '$lib/translations/he/base.json';

  /** @typedef {import('$lib/func/amanaBase.js').Point} Point */

  /** null: not asked yet. @type {import('$lib/func/amanaBase.js').Base | import('$lib/func/amanaBase.js').Closed | null} */
  let server = $state.raw(null);
  let base = $derived(server?.open ? server : null);
  let parts = $derived(base?.text.parts ?? FIRST);
  let signed = $derived(base?.mine.signed ?? null);
  let mineNo = $derived(base ? POINTS.filter((p) => base.mine.no[p]) : []);

  async function load() {
    server = null;
    server = await loadBase();
  }
  onMount(load);

  /** The answer is being changed, or given for the first time, point by point. */
  let choosing = $state(false);
  /** Someone who said no came back to sign. */
  let returning = $state(false);
  let editing = $state(false);
  let name = $state('');
  let busy = $state(false);
  let message = $state('');
  /** `others`: the other wordings of the line are in view. @type {Record<string, { v?: string, others?: boolean, stop?: string }>} */
  let draft = $state({});

  /** @type {HTMLInputElement | undefined} */
  let nameField = $state();
  /** @type {HTMLElement | undefined} */
  let stage = $state();

  function problem(/** @type {string | undefined} */ code) {
    if (code === 'changed') load();
    return c.errors[code ?? 'down'] ?? c.errors.down;
  }

  /** @param {Record<string, unknown>} body */
  async function tell(body) {
    if (!base || busy) return false;
    busy = true;
    message = '';
    try {
      server = await tellBase(base, body);
      await tick();
      stage?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      return true;
    } catch (e) {
      message = problem(e?.code);
      return false;
    } finally {
      busy = false;
    }
  }

  async function sign() {
    if (!name.trim()) {
      message = c.errors.name;
      nameField?.focus();
      return;
    }
    if (await tell({ action: 'sign', name })) choosing = returning = false;
  }

  function choose() {
    draft = Object.fromEntries(mineNo.map((p) => [p, { v: 'n', others: true }]));
    choosing = true;
    message = '';
  }

  async function send() {
    const no = POINTS.filter((p) => draft[p]?.v === 'n');
    if (!no.length) {
      message = c.no.first;
      return;
    }
    const ok = await tell({
      action: 'no',
      no: Object.fromEntries(no.map((p) => [p, { because: 'other', stop: draft[p].stop ?? '' }]))
    });
    if (ok) choosing = editing = returning = false;
  }

  // ── a word, or a line, being looked at ──
  /** @type {import('./WordSheet.svelte').Place | null} */
  let place = $state(null);
  let open = $state(false);
  function look(/** @type {import('./WordSheet.svelte').Place} */ at) {
    place = at;
    open = true;
  }
  const touch = (/** @type {string} */ part) => look({ kind: 'word', part });

  /** Nothing answered yet, or answering again from the start. */
  let start = $derived(!!base && !signed && (!mineNo.length || returning));
  let answered = $derived(!!signed || (mineNo.length > 0 && !choosing && !returning));
  let counts = $derived(base?.counts ?? null);
  let all = $derived(counts ? counts.signed + counts.no : 0);
  const FITS = /** @type {[string, string][]} */ ([['y', c.no.fits], ['n', c.no.fits_not]]);
</script>

{#snippet bar(/** @type {string} */ words, /** @type {number} */ n, /** @type {string} */ tone)}
  <div class="bar">
    <div><span>{words}</span><b>{num(n)}</b></div>
    <i><u style:width="{all ? (n / all) * 100 : 0}%" class={tone}></u></i>
  </div>
{/snippet}

<main class="base" dir="rtl" lang="he">
  <section class="stage" bind:this={stage}>
    <div class="in">
      {#if !answered || choosing}<h1>{choosing ? c.no.which : c.ask}</h1>{/if}

      {#if !choosing}
        <div class="scroll">
          <h2>{c.title}</h2>
          <ol>
            {#each POINTS as p (p)}
              <li>
                {#if start}
                  <Line line={lineOf(parts, p)} touch={null}>
                    {#snippet slot()}<input
                        class="name"
                        bind:this={nameField}
                        bind:value={name}
                        maxlength="80"
                        autocomplete="given-name"
                        enterkeyhint="done"
                        aria-label={c.name}
                        placeholder={c.name}
                      />{/snippet}
                  </Line>
                {:else}
                  <Line line={lineOf(parts, p)} name={signed?.name || c.me} touch={editing ? touch : null} />
                {/if}
              </li>
            {/each}
          </ol>
          {#if signed}<p class="signature">{signed.name}</p>{/if}
          {#if base}<p class="version">{fill(c.version, { n: base.text.number })}</p>{/if}
        </div>
      {/if}

      {#if editing && !choosing}
        <div class="ask">
          <p>{c.signed.edit_how}</p>
          <div class="chips">
            <button type="button" class="chip" onclick={() => look({ kind: 'add' })}>{c.signed.add}</button>
            <button type="button" class="chip" onclick={() => look({ kind: 'whole', point: 'coerce' })}>{c.sheet.rewrite} (2)</button>
          </div>
        </div>
      {/if}

      <div class="ask">
        {#if !server}
          <p class="fine" role="status">{c.closed.loading}</p>
        {:else if !server.open}
          <p role="status">{c.closed[server.why] ?? c.closed.down}</p>
          <a class="big" href={lhref('/hascama')}>{c.to_full}</a>
          {#if server.why === 'down'}<button type="button" class="ghost" onclick={load}>{c.closed.again}</button>{/if}
        {:else if choosing}
          {#each POINTS as p (p)}
            {@const d = draft[p] ?? {}}
            {@const others = base?.offers.filter((o) => o.point === p) ?? []}
            {@const drafts = others.every((o) => o.draft)}
            <div class="card">
              <p class="say"><Line line={lineOf(parts, p)} name={c.me} touch={d.v === 'n' ? touch : null} /></p>
              <Pick label={c.points[p]} options={FITS} value={d.v} choose={(v) => ((draft[p] = { ...d, v, others: d.others || v === 'n' }), (message = ''))} />
              {#if others.length && !d.others}
                <button type="button" class="link" onclick={() => (draft[p] = { ...d, others: true })}>{fill(c.no.others, { n: others.length })}</button>
              {:else if others.length && base}
                <p><b>{c.no.maybe}</b></p>
                {#if drafts}<p class="fine">{c.no.drafts}</p>{/if}
                {#each others as o (o.id)}<Wording {base} offer={o} {problem} from={!drafts} />{/each}
              {/if}
              {#if d.v === 'n'}
                <div class="chips">
                  <button type="button" class="chip" onclick={() => look({ kind: 'whole', point: p })}>{c.no.own}</button>
                </div>
                <p class="fine">{c.no.touch}</p>
                <label for="stop-{p}">{c.no.stop}</label>
                <textarea id="stop-{p}" rows="2" maxlength="300" placeholder={c.no.stop_how} value={d.stop ?? ''} oninput={(e) => (draft[p] = { ...d, stop: e.currentTarget.value })}></textarea>
              {/if}
            </div>
          {/each}
          <button type="button" class="big" disabled={busy} onclick={send}>{busy ? c.sending : c.no.send}</button>
          <p class="error" role="status">{message}</p>
          <p class="fine">{c.no.none}</p>
          <button type="button" class="link" onclick={() => ((choosing = false), (message = ''))}>{c.no.back}</button>
        {:else if signed}
          <h2>{c.signed.title}</h2>
          <p>{c.signed.body}</p>
          <button type="button" class="ghost" aria-pressed={editing} onclick={() => (editing = !editing)}>{editing ? c.signed.edit_done : c.signed.edit}</button>
          <button type="button" class="link" disabled={busy} onclick={async () => { if (await tell({ action: 'withdraw' })) editing = false; }}>{c.signed.withdraw}</button>
          <button type="button" class="link" onclick={choose}>{c.not_all}</button>
          <p class="error" role="status">{message}</p>
        {:else if !start}
          <h2>{c.answered.title}</h2>
          <p>{c.answered.body}</p>
          {#each mineNo as p (p)}<p class="say"><Line line={lineOf(parts, p)} name={c.me} /></p>{/each}
          <button type="button" class="ghost" onclick={choose}>{c.answered.change}</button>
          <button type="button" class="link" onclick={() => ((returning = true), tick().then(() => nameField?.focus()))}>{c.yes}</button>
          <p class="error" role="status">{message}</p>
        {:else}
          <button type="button" class="big" disabled={busy} onclick={sign}>{busy ? c.sending : c.yes}</button>
          <button type="button" class="ghost" disabled={busy} onclick={choose}>{c.not_all}</button>
          <p class="error" role="status">{message}</p>
          <p class="count">{all ? fill(c.count, { signed: num(counts?.signed ?? 0), no: num(counts?.no ?? 0) }) : c.count_none}</p>
          <p class="fine">{c.keeps}</p>
        {/if}
        {#if base}<p class="fine">{c.apart} <a href={lhref('/hascama')}>{c.to_full}</a></p>{/if}
      </div>
    </div>
  </section>

  {#if base?.ai}
    <OwnWords {base} {problem} set={(s) => (server = s)} withdraw={() => tell({ action: 'withdraw' })} toSign={() => { choosing = false; returning = true; stage?.scrollIntoView({ block: 'start', behavior: 'smooth' }); tick().then(() => nameField?.focus({ preventScroll: true })); }} />
  {/if}

  {#if base && counts}
    <section class="numbers">
      <div class="in">
        {#if answered}
          <h2>{c.numbers.title}</h2>
          <div class="bars">
            {@render bar(c.numbers.signed, counts.signed, 'yes')}
            {@render bar(c.numbers.no, counts.no, 'no')}
          </div>
          <h3>{c.numbers.where}</h3>
          <div class="bars">
            {#each POINTS as p, i (p)}
              {@render bar(fill(c.numbers.line, { n: i + 1, point: c.points[p] }), counts.points[p].no, 'no')}
            {/each}
          </div>
          <p class="soft">{c.numbers.self}</p>
        {:else}
          <p>{c.numbers.later}</p>
        {/if}
        <a href={lhref('/quotes')}>{c.numbers.quotes}</a>
      </div>
    </section>
  {/if}
</main>

{#if base && place}
  <Modal bind:open label={c.signed.edit} dir="rtl">
    {#key place}<WordSheet {base} at={place} {problem} />{/key}
  </Modal>
{/if}

<style>
  .base {
    --ink: #2a1708;
    --soft: #6a5130;
    --red: #b0004b;
    --gold: #c9a550;
    --light: #fff6e2;
    --text: 'David', 'Bellefair', 'Times New Roman', serif;
    --ui: 'Heebo', system-ui, sans-serif;
    min-height: 100vh;
    background: #210c3b;
    color: var(--light);
    font: 17px/1.55 var(--ui);
    overflow-x: clip;
  }
  /* app.postcss sets a face and a colour on bare elements */
  .base :is(h1, h2, h3, p, ol, li, div, span, b, a, button, input, textarea) {
    font-family: inherit;
  }
  h1,
  h2,
  h3,
  p,
  ol {
    margin: 0;
    background: none;
  }
  .in {
    width: min(100% - 32px, 680px);
    margin-inline: auto;
    display: grid;
    gap: 18px;
  }
  .stage {
    padding-block: 30px 44px;
    background: radial-gradient(110% 60% at 50% 30%, #4b1c58 0%, #210c3b 64%);
  }
  h1 {
    font-size: clamp(32px, 8.6vw, 46px);
    line-height: 1.08;
    font-weight: 700;
    text-align: center;
    text-wrap: balance;
  }
  h2 {
    font-size: 26px;
    line-height: 1.2;
    font-weight: 700;
  }
  h3 {
    font-size: 21px;
    font-weight: 700;
  }
  .base .scroll,
  .base .scroll :global(*) {
    font-family: var(--text);
  }
  .scroll {
    position: relative;
    margin: 12px 9px;
    padding: 36px clamp(14px, 5vw, 44px) 34px;
    background: linear-gradient(90deg, #ecd9b0, #fbf1dc 9%, #fbf1dc 91%, #ecd9b0);
    color: var(--ink);
    text-align: center;
  }
  .scroll::before,
  .scroll::after {
    content: '';
    position: absolute;
    inset-inline: -11px;
    height: 20px;
    border-radius: 10px;
    background: linear-gradient(#5d3512, #d6a254 38%, #8a5420 70%, #432409);
    box-shadow: 0 7px 10px -5px #0009;
  }
  .scroll::before {
    top: -9px;
  }
  .scroll::after {
    bottom: -9px;
  }
  .scroll h2 {
    margin-bottom: 12px;
    font-size: clamp(27px, 7.4vw, 36px);
    color: var(--red);
  }
  ol {
    display: grid;
    gap: 12px;
    padding: 0;
    list-style: none;
    font-size: clamp(21px, 5.9vw, 27px);
    line-height: 1.45;
    font-weight: 500;
    text-wrap: pretty;
  }
  .name {
    width: 6em;
    min-width: 4.6em;
    max-width: 100%;
    field-sizing: content;
    padding: 0 4px;
    border: 0;
    border-bottom: 2px solid var(--red);
    background: #fff8;
    color: var(--red);
    font: inherit;
    line-height: 1.3;
    text-align: center;
  }
  .name::placeholder {
    color: #8d5b52;
    opacity: 1;
  }
  .signature {
    margin-top: 16px;
    font-size: 40px;
    line-height: 1;
    font-weight: 700;
    color: var(--red);
    transform: rotate(-3deg);
    overflow-wrap: anywhere;
  }
  .version {
    margin-top: 12px;
    font-size: 14px;
    color: var(--soft);
  }
  .ask {
    display: grid;
    gap: 12px;
    text-align: center;
  }
  .big,
  .ghost {
    display: grid;
    place-items: center;
    width: 100%;
    min-height: 60px;
    padding: 6px 22px;
    border-radius: 14px;
    font-size: 22px;
    font-weight: 700;
    text-decoration: none;
    cursor: pointer;
  }
  .big {
    border: 0;
    background: var(--red);
    color: #fff;
    box-shadow: 0 4px 0 #6d002e;
  }
  .ghost {
    min-height: 52px;
    border: 1px solid currentColor;
    background: none;
    color: inherit;
    font-size: 17px;
    font-weight: 500;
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
  .base a:not(.big) {
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .count {
    font-size: 19px;
    font-weight: 700;
  }
  .fine {
    font-size: 15px;
    color: #d9cae3;
  }
  .error {
    color: #ffc2d1;
    font-weight: 700;
  }
  .error:empty {
    display: none;
  }
  .card {
    display: grid;
    gap: 12px;
    padding: 16px;
    border-radius: 16px;
    background: #fbf1dc;
    color: var(--ink);
    text-align: start;
  }
  .card .fine {
    color: var(--soft);
  }
  .base .say,
  .base .say :global(*) {
    font-family: var(--text);
  }
  .say {
    font-size: 21px;
    line-height: 1.5;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
  }
  .card .chips {
    justify-content: start;
  }
  .chip {
    min-height: 44px;
    padding: 4px 14px;
    border: 1px solid var(--soft);
    border-radius: 22px;
    background: #fff;
    color: var(--ink);
    font-size: 16px;
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    background: var(--ink);
    color: var(--light);
  }
  label {
    font-weight: 700;
  }
  textarea {
    width: 100%;
    min-height: 48px;
    padding: 9px 12px;
    border: 1px solid var(--soft);
    border-radius: 10px;
    background: #fff;
    color: var(--ink);
    font: inherit;
  }
  .numbers {
    padding-block: 34px 48px;
    background: #fbf1dc;
    color: var(--ink);
  }
  .bars {
    display: grid;
    gap: 12px;
  }
  .bar div {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 12px;
  }
  .bar b {
    font-size: 20px;
  }
  .bar i {
    display: block;
    height: 16px;
    margin-top: 3px;
    border-radius: 8px;
    background: #e6d2a3;
    overflow: hidden;
  }
  .bar u {
    display: block;
    height: 100%;
    background: #4b1c58;
  }
  .bar u.yes {
    background: var(--red);
  }
  .soft {
    font-size: 15px;
    color: var(--soft);
  }
  :disabled {
    opacity: 0.6;
  }
  .base :global(:focus-visible) {
    outline: 3px solid var(--gold);
    outline-offset: 2px;
  }
</style>
