<script>
  import { lhref } from '$lib/func/lhref.js';
  import { page } from '$app/state';
  import { t, locale } from '$lib/translations';
  import { localeDir, resolveLocale } from '$lib/config/locales.js';

  // Strings live in translations/<code>/errors.json, which is loaded on every
  // route (see $lib/translations), so they are there even for unknown paths.
  let code = $derived(resolveLocale($locale || page.data?.lang, 'he'));
  let dir = $derived(localeDir(code));
  let status = $derived(page.status || 500);
  let is404 = $derived(status === 404);
</script>

<svelte:head>
  <title>{status} · {is404 ? $t('errors.not_found') : $t('errors.error')} · 1💗1</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<main class="err" {dir}>
  <div class="card">
    <a class="brand" href={lhref('/')}><img src="/amana-scroll.svg" alt={$t('errors.home')} width="96" height="96" /></a>

    <p class="status" aria-label="{$t('errors.code')} {status}">{status}</p>
    <h1>{is404 ? $t('errors.not_found') : $t('errors.error')}</h1>
    <p class="text">{is404 ? $t('errors.not_found_text') : $t('errors.error_text')}</p>

    <nav class="links">
      <a class="btn primary" href={lhref('/')}>🏠 {$t('errors.home')}</a>
      <a class="btn primary" href={lhref('/hascama')}>✍️ {$t('errors.agree')}</a>
      <a class="btn primary" href={lhref('/love')}>🗺️ {$t('errors.map')}</a>
    </nav>

    {#if !is404}
      <button class="btn ghost" onclick={() => location.reload()}>↻ {$t('errors.retry')}</button>
    {/if}
  </div>
</main>

<style>
  .err {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
    font-family: 'Rubik', 'Heebo', system-ui, sans-serif;
    background:
      radial-gradient(circle at 20% 20%, rgba(244, 114, 182, 0.25), transparent 45%),
      radial-gradient(circle at 80% 80%, rgba(139, 92, 246, 0.25), transparent 45%),
      linear-gradient(135deg, #fff1f5 0%, #f5f3ff 100%);
    color: #1f2937;
  }
  .card {
    width: 100%;
    max-width: 34rem;
    text-align: center;
    background: rgba(255, 255, 255, 0.85);
    backdrop-filter: blur(8px);
    border-radius: 1.5rem;
    padding: 2.5rem 1.75rem;
    box-shadow: 0 20px 45px -15px rgba(190, 24, 93, 0.25);
  }
  .brand {
    display: inline-block;
  }
  .brand img {
    display: block;
  }
  .status {
    margin: 1rem 0 0;
    font-size: clamp(4rem, 18vw, 7rem);
    font-weight: 900;
    line-height: 1;
    background: linear-gradient(135deg, #ec4899, #8b5cf6);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  h1 {
    margin: 0.5rem 0 0.75rem;
    font-size: 1.6rem;
    font-weight: 700;
  }
  .text {
    margin: 0 0 1.75rem;
    color: #4b5563;
    line-height: 1.6;
  }
  .links {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }
  .btn {
    display: block;
    padding: 0.85rem 1.25rem;
    border-radius: 999px;
    font-weight: 600;
    font-size: 1rem;
    text-decoration: none;
    cursor: pointer;
    transition: transform 0.15s ease, box-shadow 0.15s ease;
  }
  .btn:hover,
  .btn:focus-visible {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px -10px rgba(139, 92, 246, 0.6);
  }
  .primary {
    color: #fff;
    background: linear-gradient(135deg, #ec4899, #8b5cf6);
    border: none;
  }
  .ghost {
    margin-top: 0.75rem;
    width: 100%;
    background: transparent;
    color: #7c3aed;
    border: 2px solid #c4b5fd;
  }
  @media (min-width: 640px) {
    .links {
      flex-direction: row;
      flex-wrap: wrap;
      justify-content: center;
    }
    .links .btn {
      flex: 1 1 auto;
    }
  }
</style>
