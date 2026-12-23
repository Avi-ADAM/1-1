<script>
  import { localeMeta, localeDir } from '$lib/config/locales.js';
  import { viewOf } from '$lib/quotes/quotes.js';

  /**
   * @typedef {Object} Props
   * @property {import('$lib/quotes/quotes.js').Quote} quote
   * @property {string} code reader's locale
   * @property {any} copy the reader's quotes.json
   * @property {string} [href] link for the whole card
   * @property {boolean} [large]
   * @property {boolean} [compact] who said it and in what language share one line under the words;
   *   the text size comes from `--quote` (px), set by whoever holds the card
   */

  /** @type {Props} */
  let { quote, code, copy, href = undefined, large = false, compact = false } = $props();

  let v = $derived(viewOf(quote, code, copy));
  let meta = $derived(localeMeta(v.originalLang));
  let lines = (/** @type {string} */ s) => s.split('\n');
</script>

<svelte:element
  this={href ? 'a' : 'figure'}
  {href}
  class="qcard"
  class:large
  class:compact
  class:own={v.own}
  dir={localeDir(code)}
>
  {#snippet language()}
    <span lang={meta.htmlLang} dir={meta.dir}>{meta.label}</span>
    {#if v.own}<span class="own-badge">{copy?.ui?.own}</span>{/if}
  {/snippet}

  {#if !compact}
    <div class="lang">
      <span class="flag" aria-hidden="true">{meta.flag}</span>
      {@render language()}
    </div>
  {/if}

  <blockquote>
    {#if v.translated}
      <p class="text">{v.text}</p>
      <p class="original" lang={meta.htmlLang} dir={meta.dir}>
        {#each lines(v.original) as l, i}{#if i}{' '}<br />{/if}{l}{/each}
      </p>
    {:else}
      <p class="text" lang={meta.htmlLang} dir={meta.dir}>
        {#each lines(v.original) as l, i}{#if i}<br />{/if}{l}{/each}
      </p>
    {/if}
  </blockquote>

  {#if compact}
    <figcaption><span class="who">— {v.source}</span> <span class="lang">{@render language()}</span></figcaption>
  {:else}
    <figcaption>— {v.source}</figcaption>
  {/if}
</svelte:element>

<style>
  .qcard {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 0;
    padding: 20px 22px;
    border-radius: 20px;
    background: linear-gradient(160deg, rgba(255, 255, 255, 0.07), rgba(255, 255, 255, 0.02));
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: #fff;
    text-decoration: none;
    line-height: 1.55;
    transition: border-color 0.2s ease, transform 0.2s ease;
  }
  a.qcard:hover,
  a.qcard:focus-visible {
    border-color: rgba(255, 92, 171, 0.55);
    transform: translateY(-2px);
  }
  .qcard.own {
    border-color: rgba(255, 92, 171, 0.45);
    background: linear-gradient(160deg, rgba(255, 45, 149, 0.14), rgba(124, 58, 237, 0.08));
  }
  .lang {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.6);
  }
  .own-badge {
    padding: 2px 9px;
    border-radius: 999px;
    background: rgba(255, 45, 149, 0.22);
    color: #ffc2df;
    font-size: 11.5px;
  }
  blockquote {
    margin: 0;
  }
  .text {
    margin: 0;
    font-size: 17px;
    color: #fff;
  }
  .large .text {
    font-size: clamp(18px, 2.3vw, 23px);
    line-height: 1.5;
  }
  .original {
    margin: 10px 0 0;
    font-size: 13.5px;
    color: rgba(255, 255, 255, 0.55);
  }
  figcaption {
    font-size: 13px;
    color: #ff9ccb;
    margin-top: auto;
  }
  .compact {
    gap: 8px;
    padding: 14px 20px 12px;
  }
  .compact blockquote {
    margin-block: auto;
  }
  .compact .text {
    font-size: var(--quote, 17px);
    line-height: 1.45;
    text-wrap: balance;
  }
  .compact .original {
    margin-top: 0.5em;
    font-size: max(12px, calc(var(--quote, 17px) * 0.78));
    line-height: 1.4;
  }
  .compact figcaption {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 2px 14px;
    margin-top: 0;
  }
</style>
