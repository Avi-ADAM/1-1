<script>
  import { lhref } from '$lib/func/lhref.js';
  import { page } from '$app/state';
  import { loadTranslations } from '$lib/translations';
  import { lang } from '$lib/stores/lang.js';
  import { localeDir } from '$lib/config/locales.js';
  import { isOwn } from '$lib/quotes/quotes.js';
  import { loadQuoteCopy } from '$lib/quotes/copy.js';
  import LanguageSelect from '$lib/components/LanguageSelect.svelte';
  import QuoteCard from '$lib/components/love/QuoteCard.svelte';

  let { data } = $props();

  // The server rendered the reader's language; a language picked here swaps it.
  let copy = $state(data.copy);
  let loadedFor = data.lang;
  $effect(() => {
    const code = $lang;
    if (code === loadedFor) return;
    loadQuoteCopy(code).then((c) => {
      if (code !== $lang) return;
      loadedFor = code;
      copy = c;
    });
  });

  let dir = $derived(localeDir($lang));
  let own = $derived(data.quotes.filter((q) => isOwn(q, $lang)));
  let others = $derived(data.quotes.filter((q) => !isOwn(q, $lang)));
</script>

<main class="quotes" {dir}>
  <div class="aurora" aria-hidden="true"><span class="a1"></span><span class="a2"></span></div>

  <nav class="topbar">
    <a class="brand" href={lhref('/home')}>1<span>💗</span>1</a>
    <LanguageSelect
      current={$lang}
    />
  </nav>

  <header class="hero">
    <h1>{copy.ui.page_title}</h1>
    <p>{copy.ui.page_lead}</p>
  </header>

  {#if own.length}
    <section class="own">
      {#each own as quote (quote.id)}
        <QuoteCard {quote} code={$lang} {copy} large />
      {/each}
    </section>
  {/if}

  <section class="grid">
    {#each others as quote (quote.id)}
      <QuoteCard {quote} code={$lang} {copy} href={lhref(`/love?q=${quote.id}`)} />
    {/each}
  </section>

  <section class="cta">
    <a class="btn primary" href={lhref('/hascama')}>{copy.ui.add_voice} 💗</a>
    <a class="btn ghost" href={lhref('/love')}>{copy.ui.back_map}</a>
  </section>
</main>

<style>
  .quotes {
    position: relative;
    min-height: 100vh;
    overflow: hidden;
    background: #0b0920;
    color: #fff;
    font-family: 'Heebo', system-ui, -apple-system, 'Segoe UI', sans-serif;
    padding: 0 0 60px;
  }
  /* app.postcss sets a display face on every div/p/span; this page reads in Heebo */
  .quotes :global(*) {
    font-family: inherit;
  }
  .quotes :global(:is(h1, h2, li, a, p, figure, blockquote)) {
    background-color: transparent;
  }
  .aurora {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .aurora span {
    position: absolute;
    border-radius: 50%;
    filter: blur(100px);
    opacity: 0.35;
  }
  .a1 {
    width: 520px;
    height: 520px;
    background: #7c3aed;
    top: -160px;
    inset-inline-start: -120px;
  }
  .a2 {
    width: 460px;
    height: 460px;
    background: #ff2d95;
    top: 30%;
    inset-inline-end: -160px;
  }
  .topbar {
    position: relative;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 18px 24px;
  }
  .brand {
    color: #fff;
    font-weight: 800;
    font-size: 22px;
    text-decoration: none;
  }
  .hero {
    position: relative;
    max-width: 760px;
    margin: 20px auto 36px;
    padding: 0 20px;
    text-align: center;
  }
  h1 {
    margin: 0 0 12px;
    font-size: clamp(30px, 5vw, 48px);
    font-weight: 900;
    background: linear-gradient(90deg, #fff, #ffb3d9 60%, #c4b5fd) !important;
    -webkit-background-clip: text !important;
    background-clip: text !important;
    color: transparent;
  }
  .hero p {
    margin: 0;
    font-size: 17px;
    line-height: 1.6;
    color: rgba(255, 255, 255, 0.72);
  }
  .own {
    position: relative;
    max-width: 760px;
    margin: 0 auto 28px;
    padding: 0 20px;
  }
  .grid {
    position: relative;
    max-width: 1180px;
    margin: 0 auto;
    padding: 0 20px;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
  }
  .cta {
    position: relative;
    display: flex;
    justify-content: center;
    gap: 12px;
    flex-wrap: wrap;
    margin-top: 44px;
    padding: 0 20px;
  }
  .btn {
    padding: 13px 26px;
    border-radius: 999px;
    font-weight: 700;
    text-decoration: none;
    color: #fff;
  }
  .btn.primary {
    background: linear-gradient(90deg, #ff2d95, #7c3aed) !important;
  }
  .btn.ghost {
    border: 1px solid rgba(255, 255, 255, 0.25);
  }
</style>
