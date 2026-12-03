<script>
  import { page } from '$app/state';
  import { locale } from '$lib/translations';
  import { localeDir, resolveLocale } from '$lib/config/locales.js';

  // The error page must work even when the translations of the route never
  // loaded (an unknown path is not one of the routes that loads love.json),
  // so it keeps its few strings here. Languages without a row show English.
  const COPY = {
    he: {
      notFound: 'הדף לא נמצא',
      notFoundText: 'נראה שהקישור שבור או שהדף הועבר. אבל אל דאגה — הדרך חזרה קצרה.',
      error: 'משהו השתבש',
      errorText: 'אירעה תקלה בטעינת הדף. אפשר לנסות שוב או לחזור לאחד הדפים הראשיים.',
      home: 'לדף הבית',
      agree: 'לחתימה על ההסכמה',
      map: 'למפת האהבה',
      retry: 'נסו שוב',
      code: 'קוד שגיאה'
    },
    en: {
      notFound: 'Page not found',
      notFoundText: "The link may be broken or the page has moved. Don't worry — the way back is short.",
      error: 'Something went wrong',
      errorText: 'There was a problem loading this page. You can try again or go to one of the main pages.',
      home: 'Home page',
      agree: 'Sign the agreement',
      map: 'Love map',
      retry: 'Try again',
      code: 'Error code'
    },
    ar: {
      notFound: 'الصفحة غير موجودة',
      notFoundText: 'ربما الرابط معطّل أو تم نقل الصفحة. لا تقلق — طريق العودة قصير.',
      error: 'حدث خطأ ما',
      errorText: 'حدثت مشكلة أثناء تحميل الصفحة. يمكنك المحاولة مرة أخرى أو الانتقال إلى إحدى الصفحات الرئيسية.',
      home: 'الصفحة الرئيسية',
      agree: 'وقّع على الاتفاق',
      map: 'خريطة الحب',
      retry: 'حاول مرة أخرى',
      code: 'رمز الخطأ'
    },
    fr: {
      notFound: 'Page introuvable',
      notFoundText: 'Le lien est peut-être cassé ou la page a été déplacée. Pas d’inquiétude — le chemin du retour est court.',
      error: 'Une erreur est survenue',
      errorText: 'Un problème est survenu lors du chargement de la page. Réessayez ou allez vers une page principale.',
      home: 'Accueil',
      agree: 'Signer l’accord',
      map: 'Carte de l’amour',
      retry: 'Réessayer',
      code: 'Code d’erreur'
    },
    es: {
      notFound: 'Página no encontrada',
      notFoundText: 'Puede que el enlace esté roto o que la página se haya movido. No te preocupes — el camino de vuelta es corto.',
      error: 'Algo salió mal',
      errorText: 'Hubo un problema al cargar la página. Puedes intentarlo de nuevo o ir a una de las páginas principales.',
      home: 'Inicio',
      agree: 'Firmar el acuerdo',
      map: 'Mapa del amor',
      retry: 'Reintentar',
      code: 'Código de error'
    },
    ru: {
      notFound: 'Страница не найдена',
      notFoundText: 'Возможно, ссылка неверна или страница перемещена. Не волнуйтесь — путь назад короткий.',
      error: 'Что-то пошло не так',
      errorText: 'При загрузке страницы возникла проблема. Попробуйте ещё раз или перейдите на одну из главных страниц.',
      home: 'На главную',
      agree: 'Подписать соглашение',
      map: 'Карта любви',
      retry: 'Попробовать снова',
      code: 'Код ошибки'
    }
  };

  let code = $derived(resolveLocale($locale || page.data?.lang, 'he'));
  let c = $derived(COPY[code] ?? COPY.en);
  let dir = $derived(localeDir(code));
  let status = $derived(page.status || 500);
  let is404 = $derived(status === 404);
</script>

<svelte:head>
  <title>{status} · {is404 ? c.notFound : c.error} · 1💗1</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<main class="err" {dir}>
  <div class="card">
    <a class="brand" href="/">1<span>💗</span>1</a>

    <p class="status" aria-label="{c.code} {status}">{status}</p>
    <h1>{is404 ? c.notFound : c.error}</h1>
    <p class="text">{is404 ? c.notFoundText : c.errorText}</p>

    <nav class="links">
      <a class="btn primary" href="/">🏠 {c.home}</a>
      <a class="btn primary" href="/hascama">✍️ {c.agree}</a>
      <a class="btn primary" href="/love">🗺️ {c.map}</a>
    </nav>

    {#if !is404}
      <button class="btn ghost" onclick={() => location.reload()}>↻ {c.retry}</button>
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
    font-size: 1.6rem;
    font-weight: 800;
    color: #be185d;
    text-decoration: none;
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
