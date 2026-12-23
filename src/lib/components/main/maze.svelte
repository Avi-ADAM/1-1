<script>
  // The agreement's help dialog: how to sign, and the questions people ask
  // before they do. It is about this agreement only; the sister sites appear
  // where an answer names them.
  import { untrack } from 'svelte';
  import { t, locale } from '$lib/translations';
  import { localeDir } from '$lib/config/locales.js';
  import { loadFaq, faqFor } from '$lib/content/faq.js';
  import LanguageSelect from '$lib/components/LanguageSelect.svelte';
  import FaqAnswer from '$lib/components/love/FaqAnswer.svelte';

  let dir = $derived(localeDir($locale));

  // The form's own words, so the steps always match what the page shows.
  let howTo = $derived([
    ['name', 'country', 'email'].map((f) => $t(`love.form.${f}_placeholder`)).join(' · '),
    $t('love.form.submit_button')
  ]);

  let faq = $state(untrack(() => faqFor($locale)));
  $effect(() => {
    const code = $locale;
    loadFaq(code).then((f) => {
      if (code === $locale) faq = f;
    });
  });
</script>

<div class="maze-overlay" {dir}>
  <div class="inner">
    <!-- Language selector -->
    <div class="lang-bar">
      <LanguageSelect />
    </div>

    <!-- Title -->
    <h2 class="maze-title">{$t('love.maze.title')}</h2>

    <!-- Intro strip -->
    <div class="intro-strip">{$t('love.hascama.lead')}</div>

    <!-- How it works steps -->
    <div class="section-label">{$t('love.maze.how_works')}</div>
    <div class="steps">
      {#each howTo as step, i (i)}
        <div class="step">
          <div class="step-num">{i + 1}</div>
          <span>{step}</span>
        </div>
      {/each}
    </div>

    {#if faq}
      <div class="section-label">{faq.title}</div>
      <div class="faq">
        {#each faq.items as item, i (i)}
          <details>
            <summary>{item.q}</summary>
            <div class="answer"><FaqAnswer {item} /></div>
          </details>
        {/each}
      </div>
    {/if}
  </div>
</div>

<style>
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Assistant:wght@300;400;600&display=swap');

  :root {
    --gold: #c9a84c;
    --gold-light: #f0d080;
    --barbi: #e05a9b;
    --deep: #0a0a14;
    --panel: rgba(255, 255, 255, 0.04);
    --border: rgba(201, 168, 76, 0.25);
    --radius: 18px;
  }

  .maze-overlay {
    position: relative;
    z-index: 9000;
    background: linear-gradient(135deg, #0d0d1e 0%, #12102a 50%, #0a0a14 100%);
    border: 1px solid var(--border);
    border-radius: 24px;
    padding: 2.5rem 2rem;
    max-width: 780px;
    margin: 0 auto;
    box-shadow:
      0 0 80px rgba(201, 168, 76, 0.08),
      0 40px 80px rgba(0, 0, 0, 0.6),
      inset 0 1px 0 rgba(255, 255, 255, 0.07);
    font-family: 'Assistant', sans-serif;
    color: #e8e0d0;
    overflow: hidden;
  }

  .maze-overlay::before {
    content: '';
    position: absolute;
    inset: 0;
    background:
      radial-gradient(
        ellipse 60% 40% at 80% 10%,
        rgba(201, 168, 76, 0.07) 0%,
        transparent 70%
      ),
      radial-gradient(
        ellipse 40% 60% at 10% 90%,
        rgba(224, 90, 155, 0.05) 0%,
        transparent 70%
      );
    pointer-events: none;
    z-index: 0;
  }

  .inner {
    position: relative;
    z-index: 1;
  }

  /* Language Bar */
  .lang-bar {
    display: flex;
    gap: 0.4rem;
    flex-wrap: wrap;
    justify-content: center;
    margin-bottom: 2rem;
  }


  /* Title */
  .maze-title {
    font-family: 'Playfair Display', serif;
    font-size: clamp(1.3rem, 3vw, 1.9rem);
    font-weight: 900;
    color: var(--gold-light);
    text-align: center;
    margin-bottom: 1rem;
    line-height: 1.3;
    letter-spacing: 0.01em;
  }

  /* Intro strip */
  .intro-strip {
    background: rgba(201, 168, 76, 0.06);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 1rem 1.4rem;
    text-align: center;
    margin-bottom: 2rem;
    font-size: 0.95rem;
    line-height: 1.8;
    color: #ccc;
  }

  /* Section label */
  .section-label {
    font-family: 'Playfair Display', serif;
    font-size: 0.72rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--gold);
    margin-bottom: 1.2rem;
    text-align: center;
    opacity: 0.8;
  }

  /* Steps */
  .steps {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
    margin-bottom: 1.8rem;
  }

  .step {
    display: flex;
    align-items: flex-start;
    gap: 0.9rem;
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 0.75rem 1rem;
    font-size: 0.88rem;
    color: #c0b8a8;
  }

  .step-num {
    flex-shrink: 0;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--gold), #a07830);
    color: #0a0a14;
    font-weight: 900;
    font-size: 0.8rem;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* Questions and answers */
  .faq {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  details {
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 0.75rem 1rem;
    font-size: 0.92rem;
    line-height: 1.7;
  }

  summary {
    cursor: pointer;
    color: var(--gold-light);
    font-weight: 700;
  }

  .answer {
    padding-top: 0.5rem;
    color: #c0b8a8;
  }
</style>
