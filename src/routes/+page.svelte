<script>
  import { page } from '$app/state';
  import { lhref } from '$lib/func/lhref.js';
  import { t, locale } from '$lib/translations';
  import LanguageSelect from '$lib/components/LanguageSelect.svelte';
  import MovementStrip from '$lib/components/love/MovementStrip.svelte';
  import PeaceQuotes from '$lib/components/love/PeaceQuotes.svelte';
  import { derived } from 'svelte/store';
  import { untrack } from 'svelte';
  import {
    RTL_LOCALES,
    DEFAULT_LOCALE
  } from '$lib/config/locales.js';
  // The about copy, one file per locale — shared with the other route that
  // renders it. `+page.js` loads the visitor's language before the first render.
  import { hasAbout, loadAbout, aboutFor } from '$lib/content/about.js';
  // Questions and answers, for the languages that have their own (see faq.js).
  import { loadFaq, faqFor } from '$lib/content/faq.js';

  // ── Infographic images (place in /static/infographics/) ──────────────────
  //const INFOGRAPHIC_1 = '/he/infographic-consensus.png'; // unnamed.png  → rename
  //const INFOGRAPHIC_2 = '/he/infographic-agreement.png'; // unnamed__1___2_.png → rename

  // ── Reactive state ────────────────────────────────────────────────────────
  // The language comes from the i18n locale store, which the root layout sets
  // from the cookie / ?lang= / Accept-Language on the server. Deriving it
  // (rather than starting at 'he' and correcting after hydration) means the
  // server already renders this page in the visitor's own language.
  // The page's own language (from its URL, via the layout's load) rather than
  // the i18n store: on the server that store is shared by every request, so
  // two requests at once could render one language's page with the other's
  // copy, or with copy not loaded at all.
  let currentLang = $derived(
    hasAbout(page.data.lang) ? page.data.lang : DEFAULT_LOCALE
  );
  let activeTab = $state(0);

  // ── Background image rotation ─────────────────────────────────────────────
  const BG_IMAGES = [3, 6];
  let bgIndex = $state(0);

  $effect(() => {
    const interval = setInterval(() => {
      bgIndex = (bgIndex + 1) % BG_IMAGES.length;
    }, 15000);
    return () => clearInterval(interval);
  });

  // A different language means a different set of tabs — start from the first.
  $effect(() => {
    currentLang;
    activeTab = 0;
  });

  // Switching language in the picker loads that language's file; the current
  // copy stays on screen until it arrives.
  let content = $state(untrack(() => aboutFor(currentLang)));
  $effect(() => {
    const code = currentLang;
    loadAbout(code).then((c) => {
      if (code === currentLang) content = c;
    });
  });

  // What the signature opens: consensus.1lev1.com, where a signatory settles
  // disagreements by agreement. Languages without their own copy get English.
  const CONSENSUS = {
    he: {
      title: 'חתמת? יש לך דרך לפתור מחלוקות בהסכמה',
      text: 'Consensus פתוחה לכל מי שבחרו להתנהל בהסכמה ובלי כפייה: פלטפורמה שבה כל הצדדים מציעים, טוענים ומגיעים יחד לנוסח שכולם יכולים לחיות איתו. החתימה על ההסכמה היא כל מה שצריך כדי להשתתף.',
      button: 'ל־Consensus'
    },
    en: {
      title: 'Signed? You now have a way to settle disagreements by agreement',
      text: 'Whoever agrees to act by consent and without coercion gets Consensus — a platform where every side proposes, argues and reaches together a wording everyone can live with. Signing the agreement is all it takes to take part.',
      button: 'Go to Consensus'
    },
    ar: {
      title: 'وقّعت؟ لديك الآن طريقة لحلّ الخلافات بالتراضي',
      text: 'من يوافق على التصرّف بالتراضي ودون إكراه يحصل على Consensus — منصة يقترح فيها كل طرف ويحاجّ ويصل الجميع معاً إلى صيغة يمكنهم التعايش معها. التوقيع على الاتفاقية هو كل ما يلزم للمشاركة.',
      button: 'إلى Consensus'
    }
  };
  let consensus = $derived(CONSENSUS[currentLang] || CONSENSUS.en);
  let faq = $state(untrack(() => faqFor(currentLang)));
  $effect(() => {
    const code = currentLang;
    loadFaq(code).then((f) => {
      if (code === currentLang) faq = f;
    });
  });

  let isRTL = $derived(RTL_LOCALES.includes(currentLang));

  // The STA"M font is a Hebrew scribal typeface — it says nothing in Persian,
  // Chinese or Cyrillic, so only Hebrew gets it.
  let peaceFont = $derived(
    currentLang === 'he' ? "font-family: 'StamSefarad', serif;" : ''
  );

</script>

<!-- ═══════════════════════════════════════════════════════════════════════════
     ABOUT PAGE
════════════════════════════════════════════════════════════════════════════ -->
<div
  class="about-root min-h-screen bg-black text-white overflow-x-hidden relative"
  dir={content.dir}
  lang={currentLang}
>
  <!-- Light dimming overlay -->
  <div class="fixed inset-0 pointer-events-none bg-black/20 z-[60]"></div>

  <!-- ── Hero banner ──────────────────────────────────────────────────────── -->

  <!-- Language picker (dropdown) — outside the hero so its overflow-hidden
       does not clip the list. See $lib/components/LanguageSelect.svelte -->
  <div class="absolute top-3 end-3 z-[70]">
    <LanguageSelect current={currentLang} />
  </div>

  <div class="relative w-full overflow-hidden" style="aspect-ratio: 9/2;">
    {#each BG_IMAGES as bg, i}
      <div
        class="absolute inset-0 w-full h-full transition-all duration-[3000ms] ease-in-out {bgIndex ===
        i
          ? 'opacity-100 scale-105'
          : 'opacity-0 scale-100'}"
      >
        <!-- WebP at 2400px wide: about 80 KB instead of 7-8 MB of PNG.
             Only the first slide loads up front; the next one waits. -->
        <img
          src="/bg/{bg}.webp"
          alt={content.heroSubtitle}
          width="2400"
          height="526"
          loading={i === 0 ? 'eager' : 'lazy'}
          fetchpriority={i === 0 ? 'high' : 'auto'}
          decoding="async"
          class="w-full h-full object-cover"
        />
      </div>
    {/each}

    <div
      class="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/80 z-10"
    ></div>


    <!-- Hero text overlay -->
    <div class="absolute bottom-4 start-0 end-0 px-6 text-center">
      <h1
        class="text-2xl sm:text-4xl md:text-5xl font-bold text-white drop-shadow-2xl leading-tight"
      >
        <span class="text-pink-400">{content.heroTitle}</span><br />
        {content.heroSubtitle}
      </h1>
    </div>
  </div>

  <!-- ── Hero lead text ──────────────────────────────────────────────────── -->
  <div class="max-w-3xl mx-auto px-6 py-8 text-center">
    <p
      class="text-cyan-300 text-base sm:text-lg leading-relaxed whitespace-pre-line font-light"
    >
      {content.heroLead}
    </p>
  </div>

  <!-- ── The movement, live ─────────────────────────────────────────────── -->
  <div class="max-w-5xl mx-auto px-4 pb-10">
    <MovementStrip />
  </div>

  <!-- ── Vision / Mission / Principle cards ─────────────────────────────── -->
  <div class="max-w-5xl mx-auto px-4 pb-10">
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <!-- Vision -->
      <div
        class="rounded-2xl bg-gradient-to-br from-pink-900/40 to-purple-900/40 border border-pink-500/20 p-6 backdrop-blur-sm"
      >
        <div class="text-3xl mb-3 text-center">💗</div>
        <h2 class="text-pink-400 font-bold text-lg mb-3 text-center">
          {content.visionTitle}
        </h2>
        <p class="text-white/80 text-sm leading-relaxed text-center">
          {content.visionText}
        </p>
      </div>

      <!-- Mission -->
      <div
        class="rounded-2xl bg-gradient-to-br from-cyan-900/40 to-blue-900/40 border border-cyan-500/20 p-6 backdrop-blur-sm"
      >
        <div class="text-3xl mb-3 text-center">🌍</div>
        <h2 class="text-cyan-400 font-bold text-lg mb-3 text-center">
          {content.missionTitle}
        </h2>
        <p class="text-white/80 text-sm leading-relaxed text-center">
          {content.missionText}
        </p>
      </div>

      <!-- Principle -->
      <div
        class="rounded-2xl bg-gradient-to-br from-amber-900/40 to-orange-900/40 border border-amber-500/20 p-6 backdrop-blur-sm"
      >
        <div class="text-3xl mb-3 text-center">✨</div>
        <h2 class="text-amber-400 font-bold text-lg mb-3 text-center">
          {content.principleTitle}
        </h2>
        <p class="text-white/80 text-sm leading-relaxed text-center">
          {content.principleText}
        </p>
      </div>
    </div>
  </div>

  <!-- ── Infographics ────────────────────────────────────────────────────── -->
  <div class="max-w-6xl mx-auto px-4 pb-10">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      <!-- Infographic 1 
      {#if lang == 'he'}
        <figure
          class="rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-pink-900/20 bg-white/5"
        >
          <img
            src={INFOGRAPHIC_1}
            alt={content.infographic1Alt}
            class="w-full h-auto object-contain"
            loading="lazy"
          />
          <figcaption class="text-center text-white/60 text-sm py-3 px-4">
            {content.infographic1Caption}
          </figcaption>
        </figure>

      -->
      <!-- Infographic 2  --><!----
        <figure
          class="rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-cyan-900/20 bg-white/5"
        >
          <img
            src={INFOGRAPHIC_2}
            alt={content.infographic2Alt}
            class="w-full h-auto object-contain"
            loading="lazy"
          />
          <figcaption class="text-center text-white/60 text-sm py-3 px-4">
            {content.infographic2Caption}
          </figcaption>
        </figure>
      {/if}-->
    </div>
  </div>

  <!-- ── Audience-specific tabs ──────────────────────────────────────────── -->
  {#if content.audienceTabs && content.audienceTabs.length > 1}
    <div class="max-w-3xl mx-auto px-4 pb-10">
      <div class="rounded-2xl border border-white/10 overflow-hidden">
        <!-- Tab buttons -->
        <div class="flex" role="tablist">
          {#each content.audienceTabs as tab, i}
            <button
              role="tab"
              aria-selected={activeTab === i}
              onclick={() => (activeTab = i)}
              class="flex-1 py-3 px-4 text-sm font-semibold transition-all duration-200 border-b-2
              {activeTab === i
                ? 'bg-pink-500/20 border-pink-500 text-pink-300'
                : 'bg-white/5 border-transparent text-white/50 hover:text-white/80 hover:bg-white/10'}"
            >
              {tab.label}
            </button>
          {/each}
        </div>

        <!-- Tab content -->
        <div class="p-6 bg-white/5">
          <h3 class="text-pink-300 font-bold text-lg mb-3">
            {content.audienceTabs[activeTab].title}
          </h3>
          <p class="text-white/80 leading-relaxed">
            {content.audienceTabs[activeTab].text}
          </p>
        </div>
      </div>
    </div>
  {:else if content.audienceTabs && content.audienceTabs.length === 1}
    <div class="max-w-3xl mx-auto px-4 pb-10">
      <div class="rounded-2xl border border-pink-500/20 bg-pink-900/10 p-6">
        <h3 class="text-pink-300 font-bold text-lg mb-3">
          {content.audienceTabs[0].title}
        </h3>
        <p class="text-white/80 leading-relaxed">
          {content.audienceTabs[0].text}
        </p>
      </div>
    </div>
  {/if}

  <!-- ── Peace text, from the reader's own culture ──────────────────────── -->
  <div class="max-w-3xl mx-auto px-6 pb-10">
    <div
      class="rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-950/60 to-blue-950/60 p-6 sm:p-8 text-center"
    >
      <div class="text-2xl mb-4">🕊️</div>
      <h3 class="text-cyan-400 font-bold text-base mb-4" style={peaceFont}>
        {content.peaceTitle}
      </h3>
      <p
        class="text-cyan-200/80 leading-loose whitespace-pre-line text-sm sm:text-base"
        style={peaceFont}
      >
        {content.peaceText}
      </p>
    </div>
  </div>

  <!-- ── Voices of peace from the other cultures ────────────────────────── -->
  <div class="pb-12">
    <PeaceQuotes code={currentLang} dir={isRTL ? 'rtl' : 'ltr'} />
  </div>

  <!-- ── 9 Billion Steps Journey (NEW SECTION) ──────────────────────────── -->
  <div class="max-w-4xl mx-auto px-6 pb-12 text-center">
    <div
      class="relative rounded-3xl p-8 sm:p-12 overflow-hidden border border-pink-500/30 bg-black/40 shadow-2xl backdrop-blur-md"
    >
      <!-- decorative glow -->
      <div
        class="absolute inset-0 bg-gradient-to-t from-pink-900/20 to-transparent pointer-events-none"
      ></div>

      <h3
        class="text-2xl sm:text-3xl font-bold text-pink-400 mb-6 drop-shadow-md"
      >
        {content.journeyTitle}
      </h3>
      <p
        class="text-white/90 text-lg sm:text-xl leading-relaxed whitespace-pre-line font-light"
      >
        {content.journeyText}
      </p>
    </div>
  </div>

  <!-- ── Questions and answers ─────────────────────────────────────────── -->
  {#if faq}
    <section id="faq" class="max-w-3xl mx-auto px-6 pb-12" aria-labelledby="faq-title">
      <h2 id="faq-title" class="text-2xl sm:text-3xl font-bold text-pink-400 mb-6 text-center">
        {faq.title}
      </h2>
      <div class="space-y-3">
        {#each faq.items as item, i (i)}
          <details
            class="group rounded-2xl bg-white/5 border border-white/10 open:border-pink-500/30 open:bg-white/[0.07] transition-colors"
          >
            <summary
              class="cursor-pointer list-none flex items-start justify-between gap-4 p-5 text-white font-semibold leading-snug"
            >
              <h3 class="text-base sm:text-lg">{item.q}</h3>
              <span
                class="shrink-0 text-pink-400 text-xl leading-none transition-transform group-open:rotate-45"
                aria-hidden="true">+</span
              >
            </summary>
            <p class="px-5 pb-5 -mt-1 text-white/80 leading-relaxed whitespace-pre-line">
              {item.a}
            </p>
          </details>
        {/each}
      </div>
    </section>
  {/if}

  <!-- ── CTA ────────────────────────────────────────────────────────────── -->
  <div class="max-w-xl mx-auto px-6 pb-10 text-center">
    <div
      class="rounded-2xl bg-gradient-to-br from-pink-600/20 to-purple-600/20 border border-pink-500/30 p-8"
    >
      <div class="text-4xl mb-4">1💗1</div>
      <h2 class="text-white font-bold text-2xl mb-2">{content.ctaTitle}</h2>
      <p class="text-white/70 mb-6">{content.ctaText}</p>
      <a
        href={lhref('/hascama')}
        class="inline-block bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-400 hover:to-purple-400
               text-white font-bold py-3 px-8 rounded-full transition-all duration-200
               shadow-lg shadow-pink-500/30 hover:shadow-pink-500/50 hover:scale-105"
      >
        {content.ctaButton}
      </a>
    </div>
  </div>

  <!-- ── Consensus ──────────────────────────────────────────────────────── -->
  <div class="max-w-xl mx-auto px-6 pb-10 text-center">
    <div class="rounded-2xl bg-gradient-to-br from-violet-600/20 to-indigo-600/20 border border-violet-400/30 p-8">
      <h2 class="text-white font-bold text-xl mb-2">{consensus.title}</h2>
      <p class="text-white/70 mb-6 leading-relaxed">{consensus.text}</p>
      <a
        href="https://consensus.1lev1.com"
        class="inline-block border border-violet-300/60 hover:bg-violet-500/20 text-violet-100 font-semibold py-2.5 px-7 rounded-full transition-all"
      >
        {consensus.button}
      </a>
    </div>
  </div>

  <!-- ── Social links ───────────────────────────────────────────────────── -->
  <div class="pb-10 flex flex-wrap justify-center gap-4 px-4">
    <a
      target="_blank"
      href="https://www.facebook.com/worldnonviolent"
      class="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full px-4 py-2 text-pink-300 text-sm transition-all"
    >
      <img
        height="20"
        width="20"
        alt="facebook"
        src="https://res.cloudinary.com/love1/image/upload/v1639258134/NicePng_oro-png_2336309_rkhbf8.png"
      />
      {content.communityLinkText}
    </a>
    <!-- <a
      target="_blank"
      href="https://discord.gg/DNaMwrXzyS"
      class="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full px-4 py-2 text-pink-300 text-sm transition-all"
    >
      <img
        height="20"
        width="40"
        alt="Discord"
        src="https://res.cloudinary.com/love1/image/upload/v1641482980/discord-seeklogo.com_tkftet.svg"
      />
    </a>-->
    <a
      target="_blank"
      href="https://www.1lev1.com/project/15"
      class="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full px-4 py-2 text-pink-300 text-sm transition-all"
    >
      {content.teamLinkText}
    </a>
  </div>

  <!-- ── Contact footer ─────────────────────────────────────────────────── -->
  <div class="text-center pb-8 px-4">
    <p class="text-white/40 text-sm">
      {content.contactText}
      <a
        href="mailto:baruch@1lev1.com"
        class="text-pink-400 hover:text-pink-300 transition-colors"
      >
        baruch@1lev1.com
      </a>
    </p>
    <p class="text-white/30 text-xs mt-2">
      <a
        target="_blank"
        class="hover:text-pink-300 transition-colors"
        href="https://www.1lev1.com"
      >
        1💗1
      </a>
    </p>
  </div>

  <!-- ── Bottom Decorative Image ────────────────────────────────────────── -->
  <div
    class="w-full relative overflow-hidden mt-12"
    style="aspect-ratio: 1881/836; min-height: 300px;"
  >
    <img
      src="/bg/1.webp"
      alt="background decoration"
      width="1600"
      height="711"
      loading="lazy"
      decoding="async"
      class="w-full h-full object-cover"
    />
    <!-- Gradient: Dimmed at top, full brightness at bottom -->
    <div
      class="absolute inset-0 bg-gradient-to-b from-black via-black/40 to-transparent"
    ></div>
  </div>
</div>

<style>
  .about-root {
    font-family:
      'Segoe UI', 'Noto Sans Hebrew', 'Noto Sans Arabic', system-ui, sans-serif;
  }

  /* Logical properties for RTL/LTR layout */
  [dir='rtl'] .start-0 {
    right: 0;
    left: auto;
  }
  [dir='rtl'] .end-3 {
    left: 0.75rem;
    right: auto;
  }
  [dir='ltr'] .start-0 {
    left: 0;
    right: auto;
  }
  [dir='ltr'] .end-3 {
    right: 0.75rem;
    left: auto;
  }

  /* StamSefarad font for the prayer section */
  @font-face {
    font-family: 'StamSefarad';
    src: local('StamSefarad');
    font-display: swap;
  }

  /* Smooth tab transitions */
  [role='tabpanel'],
  .tab-content {
    animation: fadeIn 0.2s ease;
  }
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(4px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* Mobile: full-width infographic images */
  @media (max-width: 640px) {
    figure img {
      max-height: 85vw;
      object-fit: contain;
    }
  }
</style>
