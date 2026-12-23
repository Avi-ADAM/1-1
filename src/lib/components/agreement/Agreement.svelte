<script>
  // The agreement, in two views of one page:
  //  - the gate: a stage of velvet, gold and a world of hearts (Stage.svelte),
  //    with the declaration on parchment in front of it;
  //  - the clean view: the same text as an official document.
  // The switch at the top only changes an attribute on <html>, so whatever was
  // already filled in stays. The name and the country are filled in inside the
  // text itself, once, and every other place that needs them follows.
  import { onMount, tick } from 'svelte';
  import { fade } from 'svelte/transition';
  import { browser } from '$app/environment';
  import { page } from '$app/state';
  import { track } from '@vercel/analytics';
  import { t } from '$lib/translations';
  import { lang } from '$lib/stores/lang.js';
  import { localeDir, localeMeta } from '$lib/config/locales.js';
  import { lhref } from '$lib/func/lhref.js';
  import { pulse } from '$lib/func/pulse.js';
  import { orderCountries } from '$lib/func/countryOrder.js';
  import { countryLabels } from '$lib/func/countryNames.js';
  import { loadCounts, mapName } from '$lib/func/loveMap.js';
  import { rememberSignature, signatureSource, sisterReturnUrl } from '$lib/func/sisterReturn.js';
  import { agentReturnUrl } from '$lib/func/agentReturn.js';
  import { invitedBy } from '$lib/func/invitedBy.js';
  import { liUN } from '$lib/stores/liUN.js';
  import { linkos } from '$lib/stores/linkos.js';
  import { regHelper } from '$lib/stores/regHelper.js';
  import { userName } from '$lib/stores/store.js';
  import { email } from '$lib/components/registration/email.js';
  import { contriesi } from '$lib/components/registration/contries.js';
  import { fpval } from '$lib/components/registration/fpval.js';
  import LanguageSelect from '$lib/components/LanguageSelect.svelte';
  import QuoteCard from '$lib/components/love/QuoteCard.svelte';
  import CountryPicker from './CountryPicker.svelte';
  import Modal from './Modal.svelte';
  import Stage from './Stage.svelte';
  import { COUNTRY_ROWS } from './countryRows.js';

  /** @type {{ idx?: number }} idx: how many have signed */
  let { idx = 1 } = $props();

  // The signup funnel on pulse.1lev1.com ($lib/func/pulse.js): the form was shown.
  onMount(() => pulse('agreement_view', { from: signatureSource() }));

  // ── the view ────────────────────────────────────────────────────────────
  const VIEW_KEY = 'agreementView';
  let clean = $state(false);
  onMount(() => {
    clean = document.documentElement.dataset.view === 'clean';
    return () => delete document.documentElement.dataset.view;
  });
  function setView(/** @type {boolean} */ on) {
    clean = on;
    if (on) document.documentElement.dataset.view = 'clean';
    else delete document.documentElement.dataset.view;
    try {
      localStorage.setItem(VIEW_KEY, on ? 'clean' : 'gate');
    } catch {}
  }
  // Runs before the first paint, so a visitor who chose the clean view never
  // sees the other one flash by. The page itself comes from a shared cache.
  const EARLY = `<script>try{if(new URLSearchParams(location.search).get('view')==='clean'||localStorage.getItem('${VIEW_KEY}')==='clean')document.documentElement.dataset.view='clean'}catch(e){}<\/script>`;

  // ── language ────────────────────────────────────────────────────────────
  let dir = $derived(localeDir($lang));
  const fmt = (/** @type {number} */ n) => n.toLocaleString(localeMeta($lang)?.htmlLang ?? 'en');

  // ── the fields ──────────────────────────────────────────────────────────
  let name = $state($userName || '');
  let mail = $state($email || '');
  /** Row ids of the chosen countries. @type {number[]} */
  let places = $state([]);
  let picking = $state(false);
  let errors = $state({ name: false, country: false, email: false });

  // A page served from the CDN carries no visitor country (see hooks.server.js),
  // so ask for it once here to order the country picker.
  let geoFromApi = $state(null);
  onMount(() => {
    if (page.data?.geoCountry) return;
    fetch('/api/geo')
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => {
        if (body?.country) geoFromApi = body.country;
      })
      .catch(() => {});
  });

  let labels = $derived(countryLabels(COUNTRY_ROWS, $lang));
  // The country their request comes from, then where their language is spoken,
  // then A–Z. Never the device's own location.
  let options = $derived(
    orderCountries(COUNTRY_ROWS, (c) => labels.get(c.value), {
      lang: $lang,
      acceptLanguage:
        page.data?.userAgent ?? (browser && navigator.languages ? navigator.languages.join(',') : null),
      geoCountry: page.data?.geoCountry ?? geoFromApi
    }).map((c) => ({ id: c.value, name: labels.get(c.value) ?? c.label, en: c.label }))
  );

  $effect(() => {
    if ($userName) name = $userName;
  });
  $effect(() => {
    if ($email) mail = $email;
  });
  // From an invitation or a return link: ids, or names in some language.
  $effect(() => {
    const given = $contriesi;
    if (!given?.length || places.length) return;
    places = given
      .map((g) => {
        const s = String(g).trim();
        if (/^\d+$/.test(s)) return Number(s);
        return COUNTRY_ROWS.find((c) => c.label === s || c.heb === s || labels.get(c.value) === s)?.value;
      })
      .filter((id) => id != null && labels.has(id));
  });
  $effect(() => {
    if (name.trim()) errors.name = false;
    if (places.length) errors.country = false;
    if (mail) errors.email = false;
  });

  // ── the text, with places to fill in ────────────────────────────────────
  // How a language lists several countries: in "all the people of …", in
  // "the State of …" and in "the army of …".
  const JOIN = {
    he: [' וכל אוכלוסיית ', ' ומדינת ', ' ושל צבא '],
    ar: [' وكل سكان ', ' ودولة ', ' وجيش '],
    fa: [' و همهٔ مردم ', ' و ', ' و ارتش '],
    hu: [' és ', ' és ', ' és '],
    ja: ['、', '、', '、'],
    zh: ['、', '、', '、'],
    am: ['፣ ', '፣ ', '፣ '],
    ur: ['، ', '، ', '، '],
    pnb: ['، ', '، ', '، '],
    ps: ['، ', '، ', '، '],
    ckb: ['، ', '، ', '، ']
  };
  let placeNames = $derived(places.map((id) => labels.get(id)).filter(Boolean));
  const joined = (/** @type {number} */ use) => placeNames.join(JOIN[$lang]?.[use] ?? ', ');

  const NAME = '\u0001';
  const PLACE = '\u0002';
  /**
   * One sentence of the declaration as text and slots.
   * @param {string} text
   * @param {number[]} uses which JOIN form each country slot takes, in order
   */
  function parts(text, uses = [0, 1]) {
    let k = 0;
    return text
      .split(/([\u0001\u0002])/)
      .filter(Boolean)
      .map((s) =>
        s === NAME
          ? { slot: 'name', text: name.trim() }
          : s === PLACE
            ? { slot: 'place', text: joined(uses[k++] ?? 0) }
            : { slot: null, text: s }
      );
  }
  const vars = $derived({ name: NAME, countries: PLACE, appoint: places.length > 1 ? 'ממנות' : 'ממנה' });
  let title = $derived(
    name.trim() ? $t('love.declaration.title', { name: name.trim() }) : $t('love.declaration.title_empty')
  );

  // The home page's card carries an emoji after its title.
  let plainTitle = $derived($t('love.card_agreement_title').replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').trim());

  /** @type {HTMLInputElement | undefined} */
  let firstName = $state();
  function toName() {
    firstName?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    firstName?.focus({ preventScroll: true });
  }

  // ── signing ─────────────────────────────────────────────────────────────
  let sending = $state(false);
  let failure = $state(null);

  function validate() {
    errors = {
      name: !name.trim(),
      country: !places.length,
      email: !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail.trim())
    };
    return !errors.name && !errors.country && !errors.email;
  }

  async function sign(/** @type {Event} */ e) {
    e.preventDefault();
    if (sending) return;
    track('tryToSign', {}, { flags: ['tryToSign'] });
    pulse('agreement_sign_try', { from: signatureSource() });
    if (!validate()) {
      const field = errors.name ? 'name' : errors.country ? 'countries' : 'email';
      pulse('agreement_sign_invalid', { field });
      await tick();
      document.getElementById(`sign-${field}`)?.focus();
      return;
    }
    failure = null;
    sending = true;
    const signer = name.trim();
    const address = mail.toLowerCase().trim();
    const countries = [...places];
    try {
      const response = await fetch('https://www.1lev1.com/api/chezin', {
        method: 'POST',
        // Store the .1lev1.com signature cookies the response sets (see sisterReturn.js).
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          name: signer,
          email: address,
          countries,
          publishedAt: new Date().toISOString(),
          fullAgreement: true,
          source: signatureSource(),
          invitedBy: invitedBy(),
          lang: $lang
        })
      });
      const result = await response.json();
      if (result.errors) {
        pulse('agreement_sign_invalid', { field: result.alreadySigned ? 'already' : 'error' });
        failure = { detail: result.errors[0]?.message ?? '' };
        return;
      }
      const id = result.data.createChezin.data.id;

      const expires = new Date();
      expires.setFullYear(expires.getFullYear() + 1);
      document.cookie = `email=${address}; path=/; expires=${expires.toUTCString()}`;
      document.cookie = `un=${encodeURIComponent(signer)}; path=/; expires=${expires.toUTCString()}`;
      userName.set(signer);
      liUN.set(signer);
      email.set(address);
      contriesi.set(countries);
      fpval.set(id);

      const linko = `ref=true&id=${id}&con=${countries}&un=${encodeURIComponent(signer)}&em=${encodeURIComponent(address)}&lang=${$lang}`;
      linkos.set(linko);
      try {
        localStorage.setItem('linkos', linko);
      } catch {}

      // Back to an agent-prepared signup on 1lev1.com, when that is where they
      // came from (and only then — see agentReturnUrl).
      const returnParam = new URLSearchParams(window.location.search).get('return');
      const agentBack = agentReturnUrl(returnParam, id);
      const sisterBack = sisterReturnUrl(returnParam);
      // Before any of the redirects below: the tracker sends with keepalive.
      pulse('agreement_sign_ok', {
        from: signatureSource(),
        back: agentBack ? 'agent' : sisterBack ? 'sister' : returnParam ? 'main' : 'stay'
      });
      if (agentBack) {
        window.location.href = agentBack;
        return;
      }
      // Signed on behalf of a sister site (consensus.1lev1.com): the
      // signature is all it asks for, so go straight back to the page.
      rememberSignature({ id, name: signer, email: address, countries });
      if (sisterBack) {
        window.location.href = sisterBack;
        return;
      }
      if (returnParam) {
        window.location.href = `https://www.1lev1.com/hascama?${linko}`;
        return;
      }
      window.scrollTo(0, 0);
      regHelper.set(1);
    } catch (err) {
      console.error('[agreement] signing failed:', err);
      failure = { detail: '' };
    } finally {
      sending = false;
    }
  }

  // ── the world: who signed, and what each culture says about peace ───────
  /** @type {ReturnType<typeof import('$lib/func/loveMap.js').toCounts> | null} */
  let counts = $state.raw(null);
  /** @type {typeof import('$lib/quotes/quotes.js') | null} */
  let qmod = $state.raw(null);
  let qcopy = $state.raw(null);
  /** @type {Map<string, string> | null} map name → iso3 */
  let isoOf = $state.raw(null);
  let qindex = $state(0);
  let qlist = $state.raw([]);

  onMount(() => {
    loadCounts().then((c) => (counts = c));
    import('./heartLand.json').then((m) => {
      isoOf = new Map(m.default.countries.map((c) => [c[0], c[1]]));
    });
  });
  $effect(() => {
    const code = $lang;
    Promise.all([import('$lib/quotes/quotes.js'), import('$lib/quotes/copy.js')]).then(async ([m, c]) => {
      const copy = await c.loadQuoteCopy(code);
      if (code !== $lang) return;
      qcopy = copy;
      qmod = m;
      qlist = m.QUOTES.map((q) => [Math.random(), q])
        .sort((a, b) => a[0] - b[0])
        .map(([, q]) => q);
    });
  });

  let homeRow = $derived(COUNTRY_ROWS.find((c) => c.value === places.at(-1)));
  let homeName = $derived(homeRow ? mapName({ id: homeRow.value, name: homeRow.label }) : null);
  let homeIso = $derived(homeName ? (isoOf?.get(homeName) ?? null) : null);
  let homeCount = $derived(homeName ? (counts?.byName.get(homeName) ?? 0) : 0);

  let quote = $derived(qlist[qindex]);
  // The country in front: the visitor's own while it was just chosen, then the
  // one whose words are being quoted.
  let browsing = $state(false);
  let shown = $derived(!browsing && homeIso ? homeIso : browsing ? (quote?.iso3[0] ?? null) : null);

  $effect(() => {
    if (!homeIso || !qmod) return;
    browsing = false;
    const own = qmod.QUOTES_BY_ISO3.get(homeIso)?.[0];
    const at = own ? qlist.indexOf(own) : -1;
    if (at >= 0) qindex = at;
  });
  function turnQuote(/** @type {number} */ step) {
    browsing = true;
    qindex = (qindex + step + qlist.length) % qlist.length;
  }

  // Beside the deed the quote has a frame of one size, so that neither the globe
  // nor the arrows move from one quote to the next: the words are set as large
  // as the frame allows, and only the longest give up their original on a low screen.
  /** @type {HTMLElement | undefined} */
  let voice = $state();
  $effect(() => {
    if (!voice || !quote || !qcopy) return;
    const el = voice;
    const beside = matchMedia('(min-width: 1100px)');
    const over = () => el.scrollHeight > el.clientHeight;
    function fit() {
      el.classList.remove('flow', 'brief', 'scrolls');
      if (!beside.matches) return el.style.removeProperty('--quote');
      // as it is, then the original as one paragraph, then without it
      for (const step of [null, 'flow', 'brief']) {
        if (step) el.classList.add(step);
        let size = 23;
        do el.style.setProperty('--quote', size + 'px');
        while (over() && (size -= 0.5) >= 14);
        if (!over()) return;
      }
      el.classList.add('scrolls'); // a window a few lines high
    }
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    document.fonts?.ready.then(() => el.isConnected && fit());
    return () => watch.disconnect();
  });

  // ── the globe under the finger ──────────────────────────────────────────
  /** @type {Stage | undefined} */
  let stage = $state();
  /** @type {HTMLElement | undefined} */
  let heroDock = $state();
  /** @type {HTMLElement | undefined} */
  let worldDock = $state();
  /** @type {HTMLElement | undefined} */
  let bar = $state();
  let docks = $derived([heroDock, worldDock].filter((d) => !!d));

  /** Turns the globe sideways; up and down stay the page's scroll. */
  function turnable(/** @type {HTMLElement} */ node) {
    let last = null;
    let v = 0;
    const down = (/** @type {PointerEvent} */ e) => {
      if (e.button) return;
      last = { x: e.clientX, t: e.timeStamp };
      v = 0;
      node.setPointerCapture(e.pointerId);
    };
    const move = (/** @type {PointerEvent} */ e) => {
      if (!last) return;
      const dx = e.clientX - last.x;
      const dt = Math.max(1, e.timeStamp - last.t);
      v = v * 0.6 + (dx / dt) * 1000 * 0.4;
      last = { x: e.clientX, t: e.timeStamp };
      stage?.drag(dx);
    };
    const up = () => {
      if (!last) return;
      last = null;
      stage?.release(v);
    };
    node.addEventListener('pointerdown', down);
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerup', up);
    node.addEventListener('pointercancel', up);
    return {
      destroy() {
        node.removeEventListener('pointerdown', down);
        node.removeEventListener('pointermove', move);
        node.removeEventListener('pointerup', up);
        node.removeEventListener('pointercancel', up);
      }
    };
  }

  // Past the gate the bar gets a ground of its own, to stay readable over the deed.
  let past = $state(false);

  // ── menu and dialogs ────────────────────────────────────────────────────
  /** @type {HTMLDetailsElement | undefined} */
  let menu = $state();
  /** @type {'help' | 'change' | 'translate' | null} */
  let dialog = $state(null);
  let dialogOpen = $state(false);
  let sent = $state(/** @type {null | 'done' | 'error'} */ (null));
  const DIALOGS = {
    help: () => import('$lib/components/main/maze.svelte'),
    change: () => import('$lib/components/main/tikunolam.svelte'),
    translate: () => import('$lib/components/main/translatehe.svelte')
  };
  function show(/** @type {'help' | 'change' | 'translate'} */ which) {
    if (menu) menu.open = false;
    sent = null;
    dialog = which;
    dialogOpen = true;
  }
</script>

<svelte:head>
  {@html EARLY}
</svelte:head>

<svelte:window
  onscroll={() => (past = window.scrollY > window.innerHeight * 0.55)}
  onpointerdown={(e) => {
    if (menu?.open && !menu.contains(/** @type {Node} */ (e.target))) menu.open = false;
  }}
/>

{#snippet text(/** @type {ReturnType<typeof parts>} */ list, first = '')}
  {#each list as p, i (i)}{#if !p.slot}{p.text}{:else if p.slot === 'name' && first === 'name' && i === list.findIndex((x) => x.slot === 'name')}<span
        class="grow"
        class:bad={errors.name}
        data-v={name || $t('love.form.name_placeholder')}
        ><input
          bind:this={firstName}
          bind:value={name}
          dir={name ? 'auto' : undefined}
          size="1"
          maxlength="80"
          autocomplete="name"
          enterkeyhint="done"
          aria-label={$t('love.form.name_placeholder')}
          placeholder={$t('love.form.name_placeholder')}
        /></span
      >{:else if p.slot === 'name'}<button type="button" class="slot" class:empty={!p.text} tabindex="-1" onclick={toName}
        >{p.text || $t('love.form.name_placeholder')}</button
      >{:else}<button
        type="button"
        class="slot"
        class:empty={!p.text}
        class:pick={first === 'place' && i === list.findIndex((x) => x.slot === 'place')}
        class:bad={errors.country && !p.text}
        tabindex={first === 'place' && i === list.findIndex((x) => x.slot === 'place') ? 0 : -1}
        onclick={() => (picking = true)}>{p.text || $t('love.form.country_placeholder')}</button
      >{/if}{/each}
{/snippet}

<div class="agreement" {dir}>
  {#if browser && !clean}
    <Stage bind:this={stage} {docks} {counts} {shown} barHeight={() => bar?.offsetHeight ?? 0} />
  {:else}
    <div class="sky" aria-hidden="true"></div>
  {/if}

  <header class="bar" class:past bind:this={bar}>
    <details class="menu" bind:this={menu}>
      <summary aria-label={$t('love.maze.details_title')}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </summary>
      <nav>
        <a href={lhref('/')}>{$t('love.menu.about')}</a>
        <a href={lhref('/love')}>{$t('love.menu.map')}</a>
        <button type="button" onclick={() => show('help')}>{$t('love.maze.title')}</button>
        <button type="button" onclick={() => show('change')}>{$t('love.menu.suggest_change')}</button>
        <button type="button" onclick={() => show('translate')}>{$t('love.menu.translate')}</button>
      </nav>
    </details>
    <LanguageSelect theme={clean ? 'light' : 'dark'} current={$lang} />
    <button class="switch" type="button" role="switch" aria-checked={clean} onclick={() => setView(!clean)}>
      <span>{$t('love.hascama.clean_view')}</span>
      <i aria-hidden="true"></i>
    </button>
  </header>

  <section class="hero">
    <div class="dock" bind:this={heroDock} use:turnable></div>
    <div class="hero-text">
      <p class="name-of">{$t('love.site_subtitle')}</p>
      <h1>{$t('love.hascama.headline')}</h1>
      <p class="lead">{$t('love.hascama.lead')}</p>
      <p class="counter">
        {#if idx > 1}<span transition:fade>{$t('love.hascama.counter', { count: fmt(idx) })}</span>{/if}
      </p>
      <a class="go" href="#declaration">
        {plainTitle}
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M12 5v14M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </a>
    </div>
  </section>

  <div class="spread">
    <article class="deed" id="declaration">
      <h2>{title}</h2>

      <ol>
        <li>
          <b class="num" aria-hidden="true">1</b>
          <h3>{$t('love.declaration.step1_title')}</h3>
          <p>
            {@render text(parts($t('love.declaration.body_1', vars)), 'name')}
            {@render text(parts($t('love.declaration.body_2', vars)))}
          </p>
          <p>
            {@render text(parts($t('love.declaration.body_3_start', vars)))}
            <bdi class="logo" dir="ltr">1<span>💗</span>1</bdi>
            {@render text(parts($t('love.declaration.body_3_end', vars)))}
          </p>
        </li>
        <li>
          <b class="num" aria-hidden="true">2</b>
          <h3>{$t('love.declaration.step2_title')}</h3>
          <p>{@render text(parts($t('love.declaration.body_4', vars)), 'place')}</p>
        </li>
        <li>
          <b class="num" aria-hidden="true">3</b>
          <h3>{$t('love.declaration.step3_title')}</h3>
          <p>{@render text(parts($t('love.declaration.body_5', vars), [2]))}</p>
        </li>
      </ol>

      <p class="closing">{$t('love.declaration.body_6')}</p>

      <form class="sign" onsubmit={sign} novalidate>
        <label class:bad={errors.name}>
          <span>{$t('love.form.name_label')}</span>
          <input
            id="sign-name"
            bind:value={name}
            dir={name ? 'auto' : undefined}
            maxlength="80"
            autocomplete="name"
            placeholder={$t('love.form.name_placeholder')}
            aria-invalid={errors.name}
            aria-describedby={errors.name ? 'err-name' : undefined}
          />
          {#if errors.name}<small id="err-name">{$t('love.form.error_name')}</small>{/if}
        </label>
        <div class="field" class:bad={errors.country}>
          <span id="lbl-country">{$t('love.form.country_label')}</span>
          <button
            type="button"
            id="sign-countries"
            class:empty={!placeNames.length}
            aria-labelledby="lbl-country sign-countries"
            aria-haspopup="dialog"
            onclick={() => (picking = true)}
          >
            {placeNames.length ? placeNames.join(' · ') : $t('love.form.country_placeholder')}
          </button>
          {#if errors.country}<small>{$t('love.form.error_country')}</small>{/if}
        </div>
        <label class:bad={errors.email}>
          <span>{$t('love.form.email_label')}</span>
          <input
            id="sign-email"
            type="email"
            bind:value={mail}
            dir={mail ? 'ltr' : undefined}
            autocomplete="email"
            inputmode="email"
            placeholder={$t('love.form.email_placeholder')}
            aria-invalid={errors.email}
            aria-describedby={errors.email ? 'err-email' : undefined}
          />
          {#if errors.email}<small id="err-email">{$t('love.form.error_email')}</small>{/if}
        </label>

        <div class="act">
          <p class="note">{$t('love.declaration.reassurance')}</p>
          <button class="seal" class:sending type="submit" title={$t('love.form.submit_title')} disabled={sending}>
            <svg class="wax" viewBox="-60 -60 120 120" aria-hidden="true">
              <defs>
                <radialGradient id="wax" cx="38%" cy="30%" r="78%">
                  <stop offset="0" stop-color="#ff5c98" />
                  <stop offset="0.35" stop-color="#d80f56" />
                  <stop offset="0.8" stop-color="#8c0034" />
                  <stop offset="1" stop-color="#5a001f" />
                </radialGradient>
                <radialGradient id="wax-in" cx="60%" cy="70%" r="75%">
                  <stop offset="0" stop-color="#e92a6c" />
                  <stop offset="1" stop-color="#9c0a3f" />
                </radialGradient>
              </defs>
              <path
                fill="url(#wax)"
                d="M2-55C14-58 22-49 32-45 43-41 52-36 53-24 54-13 58-6 55 6 52 18 53 29 43 37 33 45 26 52 13 54 1 56-9 57-20 52-31 47-43 43-49 32-54 22-52 12-55 1-58-11-52-21-46-31-40-41-30-43-20-49-13-53-7-53 2-55Z"
              />
              <circle r="39" fill="url(#wax-in)" stroke="#6b0127" stroke-width="1.6" />
              <circle r="39" fill="none" stroke="#ff8db6" stroke-width="1.2" stroke-dasharray="62 183" stroke-dashoffset="-14" opacity="0.7" />
              <g font-size="27" font-weight="700" text-anchor="middle" font-family="Georgia, serif">
                <g fill="#5c0020" transform="translate(-0.8,-0.9)"><text x="-23" y="10">1</text><text x="23" y="10">1</text></g>
                <g fill="#ff9cc0"><text x="-23" y="10">1</text><text x="23" y="10">1</text></g>
              </g>
              <path
                fill="#ff9cc0"
                stroke="#5c0020"
                stroke-width="0.8"
                d="M0 13C-7 7-14 2-14-5-14-10-10-13-6-13-3-13-1-11 0-8.5 1-11 3-13 6-13 10-13 14-10 14-5 14 2 7 7 0 13Z"
              />
            </svg>
            <span class="say">{sending ? $t('love.loading') : $t('love.form.submit_button')}</span>
          </button>
          {#if failure}
            <p class="failure" role="alert">
              {$t('love.status.error')}{failure.detail ? `: ${failure.detail}` : ''}<br />
              <a href="mailto:baruch@1lev1.com">baruch@1lev1.com</a>
            </p>
          {/if}
        </div>
      </form>
    </article>

    <aside class="world">
      <div class="dock" bind:this={worldDock} use:turnable></div>
      <p class="tally" aria-live="polite">
        {#if homeRow && homeCount && !browsing}
          <b>{fmt(homeCount)}</b>
          {$t('love.tooltip.Agrees')} · {labels.get(homeRow.value)}
        {:else if counts?.total}
          <b>{fmt(counts.total)}</b>
          {$t('love.lovemap.people_agreed')}
          {$t('love.lovemap.in_countries', { count: fmt(counts.countries) })}
        {/if}
      </p>
      {#if quote && qcopy}
        <div class="voice" bind:this={voice}>
          {#key quote.id}
            <div in:fade={{ duration: 400 }}><QuoteCard {quote} code={$lang} copy={qcopy} compact /></div>
          {/key}
        </div>
        <!-- ‹ and › are brackets to the browser: it mirrors them itself in right-to-left text. -->
        <div class="turn">
          <button type="button" onclick={() => turnQuote(-1)} aria-label={qcopy.ui.prev}>‹</button>
          <span><a href={lhref('/quotes')}>{qcopy.ui.all}</a> <a href={lhref('/love')}>{$t('love.lovemap.strip_cta')}</a></span>
          <button type="button" onclick={() => turnQuote(1)} aria-label={qcopy.ui.next}>›</button>
        </div>
      {/if}
    </aside>
  </div>

  <footer>
    <a href="https://www.1lev1.com" dir="ltr">1💗1</a>
    <span>{$t('love.site_subtitle')}</span>
  </footer>
</div>

<CountryPicker bind:open={picking} bind:ids={places} {options} {dir} />

<Modal bind:open={dialogOpen} label={$t('love.menu.suggest_change')} dark>
  {#if dialog && sent}
    <p class="sent" {dir}>{sent === 'done' ? $t('love.status.success') : $t('love.status.error')}</p>
  {:else if dialog}
    {#await DIALOGS[dialog]() then { default: Content }}
      <div class="dialog-content" class:form={dialog !== 'help'} dir={dialog === 'help' ? dir : 'rtl'}>
        <Content onDone={() => (sent = 'done')} onErore={() => (sent = 'error')} />
      </div>
    {/await}
  {/if}
</Modal>

<style>
  /* ═══ The gate view ═══════════════════════════════════════════════════ */
  .agreement {
    --ink: #2a1708;
    --soft: #6a5130;
    --accent: #b0004b;
    --line: #c9a550;
    --stam: 'StamSefarad', 'Bellefair', 'David', serif;
    --text: 'David', 'Bellefair', 'Times New Roman', serif;
    position: relative;
    flex: 1;
    width: 100%;
    min-height: 100vh;
    color: #fff6e2;
    background: #0c0619;
    font-family: var(--text);
    isolation: isolate;
    overflow-x: clip;
  }
  .agreement :is(p, h1, h2, h3, span, b, a, li, label, input, button, small, div) {
    font-family: inherit;
  }
  .sky {
    position: fixed;
    inset: 0;
    background: radial-gradient(110% 62% at 50% 45%, #43184f 0%, #210c3b 44%, #0c0619 100%);
  }
  .bar,
  .hero,
  .spread,
  footer {
    position: relative;
    z-index: 1;
  }

  /* ── top bar ── */
  .bar {
    position: sticky;
    top: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    background: linear-gradient(rgba(12, 6, 25, 0.82), rgba(12, 6, 25, 0));
  }
  .bar::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background: #1a0a31;
    box-shadow: 0 1px 0 rgba(245, 217, 139, 0.45);
    opacity: 0;
    transition: opacity 0.25s;
  }
  .past::before {
    opacity: 1;
  }
  .menu {
    position: relative;
  }
  .menu summary {
    list-style: none;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    cursor: pointer;
  }
  .menu summary::-webkit-details-marker {
    display: none;
  }
  .menu summary:hover {
    background: rgba(255, 255, 255, 0.12);
  }
  .menu nav {
    position: absolute;
    inset-inline-start: 0;
    top: 46px;
    min-width: 232px;
    padding: 8px;
    border-radius: 14px;
    background: #fffaf0;
    color: var(--ink);
    box-shadow: 0 18px 50px rgba(10, 2, 24, 0.45);
  }
  .menu nav > * {
    display: block;
    width: 100%;
    padding: 11px 12px;
    border: 0;
    border-radius: 9px;
    background: none;
    color: inherit;
    font-size: 17px;
    line-height: 1.3;
    text-align: start;
    text-decoration: none;
    cursor: pointer;
  }
  .menu nav > *:hover,
  .menu nav > *:focus-visible {
    background: #f3e5c3;
  }
  .switch {
    margin-inline-start: auto;
    display: inline-flex;
    align-items: center;
    gap: 9px;
    min-height: 40px;
    padding: 4px 6px 4px 6px;
    border: 0;
    background: none;
    color: inherit;
    font-size: 16px;
    cursor: pointer;
  }
  .switch i {
    position: relative;
    width: 42px;
    height: 24px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.2);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.35);
    transition: background 0.2s;
  }
  .switch i::after {
    content: '';
    position: absolute;
    inset-block-start: 3px;
    inset-inline-start: 3px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #fff;
    transition: inset-inline-start 0.2s;
  }
  .switch[aria-checked='true'] i::after {
    inset-inline-start: 21px;
  }

  /* ── hero ── */
  .hero {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-height: calc(100vh - 56px);
    min-height: calc(100svh - 56px);
    padding: 0 clamp(44px, 13vw, 120px) 22px;
    text-align: center;
  }
  /* where the globe sits: under the crown (its size is set in stage/gate.js),
     its top just behind the swags, between the curtains */
  .hero {
    --crown: min(21.5vw, 11vh);
    --drop: 11vw;
    --over: 26px;
  }
  .hero .dock {
    flex: none;
    width: min(60vw, 33svh);
    aspect-ratio: 1;
    margin-top: calc(var(--crown) * 2.12 + 2vh + var(--drop));
  }
  @media (min-aspect-ratio: 4/5) {
    .hero {
      --crown: min(12.2vh, 12vw);
      --drop: 5vh;
      --over: 17vh;
    }
    .hero .lead {
      max-width: 76ch;
    }
    .hero .dock {
      width: min(60vw, 47vh);
    }
  }
  .dock {
    touch-action: pan-y;
    cursor: grab;
    border-radius: 50%;
  }
  .dock:active {
    cursor: grabbing;
  }
  .hero-text {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-top: calc(-1 * var(--over));
    max-width: 940px;
    text-shadow: 0 1px 14px rgba(12, 4, 28, 0.85);
    pointer-events: none;
  }
  .go {
    pointer-events: auto;
  }
  /* the dusk the words stand in, over the bottom of the globe */
  .hero-text::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset: -34px -22% -30px;
    background: radial-gradient(closest-side, rgba(17, 7, 36, 0.94) 35%, rgba(17, 7, 36, 0.6) 66%, rgba(17, 7, 36, 0));
  }
  .name-of {
    margin: 0 0 4px;
    font-size: clamp(14px, 1.7vw, 18px);
    color: #f5d98b;
  }
  h1 {
    margin: 0;
    font-family: var(--stam) !important;
    font-size: clamp(27px, min(4.3vw, 6.6vh), 56px);
    font-weight: 400;
    line-height: 1.22;
    text-wrap: balance;
    background: none;
  }
  .lead {
    margin: 10px auto 0;
    max-width: 56ch;
    font-size: clamp(16px, 1.7vw, 19px);
    line-height: 1.5;
    color: #eadfe9;
    text-wrap: pretty;
  }
  .counter {
    min-height: 1.6em;
    margin: 8px 0 0;
    font-size: clamp(15px, 1.6vw, 18px);
    color: #ffb3d1;
  }
  .go {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-top: 8px;
    padding: 11px 24px;
    border-radius: 99px;
    background: linear-gradient(105deg, #b38728, #fbf0b7 38%, #d8ae4c 62%, #aa771c);
    color: #3a1d02;
    font-size: 18px;
    font-weight: 700;
    text-decoration: none;
    text-shadow: none;
    box-shadow: 0 8px 26px rgba(0, 0, 0, 0.4);
  }
  .go:hover {
    filter: brightness(1.07);
  }

  /* ── the deed ── */
  .spread {
    display: grid;
    justify-items: center;
    padding: 26px 12px 40px;
  }
  .deed {
    width: 100%;
    max-width: 720px;
    scroll-margin-top: 62px;
    padding: clamp(46px, 8vw, 74px) clamp(20px, 6vw, 62px) clamp(30px, 6vw, 54px);
    color: var(--ink);
    border: 9px solid transparent;
    /* an arched head, like the gate it came through */
    border-radius: 50% 50% 26px 26px / 76px 76px 26px 26px;
    background:
      radial-gradient(90% 40% at 50% 0, #fffdf6, rgba(255, 253, 246, 0)) padding-box,
      linear-gradient(#fcf3dd, #f8e9c6) padding-box,
      linear-gradient(120deg, #bf953f, #fcf6ba 18%, #b38728 34%, #fbf5b7 52%, #aa771c 70%, #fcf6ba 86%, #b38728) border-box;
    box-shadow:
      0 0 0 1px rgba(74, 40, 4, 0.5),
      0 30px 90px rgba(6, 0, 18, 0.6);
  }
  h2 {
    margin: 0 0 26px;
    font-family: var(--stam) !important;
    font-size: clamp(28px, 5.4vw, 44px);
    font-weight: 400;
    line-height: 1.25;
    text-align: center;
    color: var(--accent);
    background: none;
    overflow-wrap: anywhere;
    text-wrap: balance;
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    position: relative;
  }
  li {
    position: relative;
    padding-inline-start: 54px;
    padding-bottom: 30px;
    background: none;
  }
  /* the thread that ties the three together */
  li::before {
    content: '';
    position: absolute;
    inset-inline-start: 17px;
    top: 20px;
    bottom: -16px;
    width: 2px;
    background: linear-gradient(#e7cd86, #b98f35);
  }
  li:last-child::before {
    display: none;
  }
  .num {
    position: absolute;
    inset-inline-start: 0;
    top: -2px;
    width: 36px;
    height: 36px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    font-size: 21px;
    font-weight: 400;
    line-height: 1;
    color: #45260a;
    background: radial-gradient(circle at 34% 28%, #fffbe0, #eccb70 42%, #b1822a 88%);
    box-shadow: 0 1px 0 #fff inset, 0 2px 6px rgba(82, 48, 4, 0.4);
  }
  h3 {
    margin: 0 0 6px;
    min-height: 30px;
    display: flex;
    align-items: center;
    font-size: 19px;
    font-weight: 700;
    line-height: 1.3;
    color: var(--accent);
    background: none;
  }
  li p,
  .closing {
    margin: 0 0 12px;
    font-size: clamp(20px, 2.3vw, 22px);
    line-height: 1.72;
    background: none;
    text-wrap: pretty;
  }
  li p:last-child {
    margin-bottom: 0;
  }
  .closing {
    padding-top: 22px;
    border-top: 1px solid rgba(185, 143, 53, 0.55);
  }
  .logo {
    font-weight: 400;
    color: var(--accent);
    white-space: nowrap;
  }

  /* ── places to fill in, inside the text ── */
  .grow {
    display: inline-grid;
    max-width: 100%;
    vertical-align: baseline;
  }
  .grow::after {
    content: attr(data-v);
    visibility: hidden;
    white-space: pre;
    overflow: hidden;
    grid-area: 1 / 1;
    min-width: 3em;
    height: 0;
    padding: 0 0.4em;
    font-weight: 700;
  }
  .grow input {
    grid-area: 1 / 1;
    width: 100%;
    min-width: 0;
    text-align: center;
  }
  .grow input,
  .slot {
    display: inline;
    margin: 0;
    padding: 0 0.3em 1px;
    border: 0;
    border-bottom: 2px solid var(--accent);
    border-radius: 5px 5px 0 0;
    background: rgba(214, 0, 92, 0.07);
    color: var(--accent);
    font-size: inherit;
    font-weight: 700;
    line-height: 1.35;
    cursor: pointer;
    text-align: center;
  }
  .grow input {
    cursor: text;
    background: rgba(255, 255, 255, 0.75);
  }
  .grow input::placeholder,
  .slot.empty {
    color: #a2567a;
    font-weight: 400;
    opacity: 1;
  }
  .slot {
    border-bottom: 1px dashed rgba(176, 0, 75, 0.55);
    background: none;
    white-space: normal;
  }
  .slot.pick {
    border-bottom: 2px solid var(--accent);
    background: rgba(255, 255, 255, 0.75);
  }
  .grow input:focus-visible,
  .slot:focus-visible,
  .sign input:focus-visible,
  .field button:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  /* ── signing ── */
  .sign {
    display: grid;
    gap: 14px;
    margin-top: 26px;
    padding-top: 26px;
    border-top: 1px solid rgba(185, 143, 53, 0.55);
  }
  .sign label,
  .field {
    display: grid;
    grid-template-columns: minmax(74px, auto) 1fr;
    align-items: baseline;
    column-gap: 12px;
  }
  .sign label > span,
  .field > span {
    font-size: 18px;
    color: var(--soft);
  }
  .sign input,
  .field button {
    width: 100%;
    min-width: 0;
    padding: 7px 4px;
    border: 0;
    border-bottom: 1.5px solid #a98a4b;
    border-radius: 0;
    background: none;
    color: var(--ink);
    font-size: 21px;
    font-weight: 700;
    line-height: 1.3;
    text-align: start;
    box-shadow: none;
  }
  .field button {
    cursor: pointer;
  }
  .sign input::placeholder,
  .field .empty {
    color: #86704c;
    font-weight: 400;
    opacity: 1;
  }
  .bad input,
  .bad button,
  .slot.bad,
  .grow.bad input {
    border-bottom-color: #d0002f;
    border-bottom-style: solid;
  }
  small {
    grid-column: 2;
    margin-top: 5px;
    font-size: 16px;
    color: #b80029;
  }
  .act {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    margin-top: 10px;
    text-align: center;
  }
  .note {
    margin: 0;
    max-width: 46ch;
    font-size: 17px;
    line-height: 1.5;
    color: var(--soft);
    background: none;
    text-wrap: pretty;
  }
  .seal {
    display: grid;
    justify-items: center;
    padding: 0;
    border: 0;
    background: none;
    color: #fff;
    cursor: pointer;
  }
  .wax {
    width: 128px;
    height: 128px;
    margin-bottom: -20px;
    filter: drop-shadow(0 7px 9px rgba(76, 6, 30, 0.42));
    transition: transform 0.25s cubic-bezier(0.3, 1.6, 0.5, 1);
  }
  .say {
    position: relative;
    padding: 11px 36px;
    border-radius: 99px;
    background: linear-gradient(#d4105a, #a80045);
    box-shadow:
      0 0 0 2px #f0cf7a,
      0 9px 24px rgba(120, 0, 50, 0.4);
    font-size: 23px;
    font-weight: 700;
    line-height: 1.25;
  }
  .seal:hover .wax {
    transform: rotate(-5deg) scale(1.04);
  }
  .seal:active .wax {
    transform: scale(0.93);
  }
  .seal:focus-visible {
    outline: 0;
  }
  .seal:focus-visible .say {
    outline: 3px solid var(--ink);
    outline-offset: 4px;
  }
  .sending .wax {
    animation: beat 0.9s ease-in-out infinite;
  }
  @keyframes beat {
    50% {
      transform: scale(0.9);
    }
  }
  .failure {
    margin: 0;
    font-size: 17px;
    line-height: 1.5;
    color: #b80029;
    background: none;
  }
  .failure a {
    color: inherit;
  }

  /* ── the world ── */
  .world {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    max-width: 520px;
    padding: 46px 8px 0;
    text-align: center;
  }
  .world .dock {
    width: min(76vw, 420px);
    aspect-ratio: 1;
  }
  .tally {
    min-height: 3.1em;
    margin: 22px 0 14px;
    max-width: 34ch;
    font-size: 18px;
    line-height: 1.5;
    color: #f1e4ef;
  }
  .tally b {
    font-size: 1.4em;
    font-weight: 400;
    color: #ffd98a;
  }
  .voice {
    width: 100%;
    text-align: start;
  }
  .turn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    margin-top: 12px;
  }
  .turn button {
    width: 44px;
    height: 44px;
    border: 1px solid rgba(255, 255, 255, 0.28);
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.06);
    color: #fff;
    font: 26px/1 system-ui, sans-serif; /* the deed's font draws ‹ › too small to read */
    padding: 0 0 4px;
    cursor: pointer;
  }
  .turn button:hover {
    border-color: #ff7eb4;
  }
  .turn span {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 6px 18px;
  }
  .turn a {
    color: #ffb3d1;
    font-size: 17px;
    text-underline-offset: 4px;
  }
  footer {
    display: flex;
    justify-content: center;
    gap: 12px;
    padding: 24px 16px calc(30px + env(safe-area-inset-bottom));
    font-size: 16px;
    color: rgba(255, 240, 250, 0.72);
  }
  footer a {
    color: inherit;
    text-decoration: none;
  }

  /* On a phone the way in comes before the paragraph, to stay on screen. */
  @media (max-aspect-ratio: 4/5) {
    .lead {
      order: 1;
      margin-top: 18px;
    }
  }
  @media (max-width: 480px) {
    .switch {
      font-size: 14.5px;
      line-height: 1.15;
      text-align: end;
    }
    li {
      padding-inline-start: 0;
    }
    li::before {
      display: none;
    }
    h3 {
      padding-inline-start: 46px;
      margin-bottom: 10px;
    }
  }
  @media (min-width: 1100px) {
    .spread {
      grid-template-columns: minmax(0, 720px) minmax(340px, 480px);
      justify-content: center;
      column-gap: clamp(36px, 5vw, 84px);
      align-items: start;
      padding-top: 60px;
    }
    .world {
      --top: calc(56px + clamp(10px, 3vh, 28px));
      position: sticky;
      top: var(--top);
      height: calc(100vh - var(--top) - 12px);
      padding: 0 8px;
    }
    .world .dock {
      flex: 0 1000 37vh; /* the first to give way on a low screen */
      width: auto;
      max-width: 94%;
      min-height: 110px;
    }
    .tally {
      flex: none;
      min-height: 0;
      max-width: none;
      margin: clamp(8px, 2.4vh, 22px) 0 clamp(8px, 1.6vh, 14px);
      font-size: clamp(16px, 2.2vh, 18px);
      line-height: 1.4;
      text-wrap: balance;
    }
    .voice {
      flex: 0 1 clamp(190px, 28vh, 236px);
      min-height: 0;
      overflow: hidden;
    }
    .voice:global(.scrolls) {
      overflow-y: auto;
    }
    .voice > div,
    .voice :global(.qcard) {
      min-height: 100%;
    }
    .voice > div {
      display: grid;
    }
    .voice:global(.flow) :global(.original br) {
      display: none;
    }
    .voice:global(.brief) :global(.original) {
      display: none;
    }
    .turn {
      flex: none;
    }
  }
  /* a wide, low screen (a phone on its side): words beside the gate's middle */
  @media (max-height: 560px) and (min-width: 600px) {
    .hero {
      min-height: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .wax,
    .sending .wax {
      transition: none;
      animation: none;
    }
  }

  /* ═══ The clean view: an official document ════════════════════════════ */
  :global(html[data-view='clean']) .agreement {
    --ink: #16181d;
    --soft: #545a66;
    --accent: #16181d;
    --stam: 'David', 'Bellefair', 'Times New Roman', serif;
    color: var(--ink);
    background: #fff;
  }
  :global(html[data-view='clean']) :is(.sky, .hero .dock, .go, .world, .wax) {
    display: none;
  }
  :global(html[data-view='clean']) .agreement > :global(.stage) {
    display: none;
  }
  :global(html[data-view='clean']) .bar {
    background: #fff;
    border-bottom: 1px solid #e3e5ea;
  }
  :global(html[data-view='clean']) .bar::before {
    display: none;
  }
  :global(html[data-view='clean']) .menu summary:hover {
    background: #eef0f3;
  }
  :global(html[data-view='clean']) .menu nav {
    background: #fff;
    box-shadow: 0 0 0 1px #dfe2e8, 0 16px 40px rgba(20, 24, 40, 0.16);
  }
  :global(html[data-view='clean']) .menu nav > *:is(:hover, :focus-visible) {
    background: #f1f3f6;
  }
  :global(html[data-view='clean']) .switch i {
    background: #16181d;
    box-shadow: none;
  }
  :global(html[data-view='clean']) .hero {
    min-height: 0;
    padding: clamp(34px, 7vw, 72px) 22px 0;
  }
  :global(html[data-view='clean']) .hero-text::before {
    display: none;
  }
  :global(html[data-view='clean']) .hero-text {
    max-width: 660px;
    margin: 0;
    text-shadow: none;
  }
  :global(html[data-view='clean']) .name-of {
    color: var(--soft);
  }
  :global(html[data-view='clean']) h1 {
    font-size: clamp(29px, 4.6vw, 42px);
    font-weight: 700;
  }
  :global(html[data-view='clean']) .lead {
    order: 0;
    margin-top: 14px;
    color: #343943;
  }
  :global(html[data-view='clean']) .counter {
    margin-top: 12px;
    color: var(--soft);
  }
  :global(html[data-view='clean']) .spread {
    display: block;
    padding: 0 22px 40px;
  }
  :global(html[data-view='clean']) .deed {
    max-width: 660px;
    margin: 22px auto 0;
    padding: 34px 0 0;
    border: 0;
    border-top: 3px double #16181d;
    border-radius: 0;
    background: none;
    box-shadow: none;
  }
  :global(html[data-view='clean']) h2 {
    margin-bottom: 30px;
    font-size: clamp(24px, 3.6vw, 31px);
    font-weight: 700;
  }
  :global(html[data-view='clean']) li::before {
    display: none;
  }
  :global(html[data-view='clean']) .num {
    background: none;
    box-shadow: none;
    color: var(--ink);
    font-size: 26px;
    place-items: center start;
  }
  :global(html[data-view='clean']) :is(li p, .closing) {
    font-size: 20px;
    line-height: 1.7;
  }
  :global(html[data-view='clean']) :is(.closing, .sign) {
    border-top-color: #d5d8de;
  }
  :global(html[data-view='clean']) :is(.grow input, .slot.pick) {
    background: #f3f5f8;
    border-bottom-color: #16181d;
  }
  :global(html[data-view='clean']) .slot {
    border-bottom-color: #8b919d;
  }
  :global(html[data-view='clean']) :is(.grow input, .sign input)::placeholder {
    color: #646b78;
  }
  :global(html[data-view='clean']) :is(.slot, .field button).empty {
    color: #646b78;
  }
  :global(html[data-view='clean']) :is(.sign input, .field button) {
    border-bottom-color: #8b919d;
  }
  :global(html[data-view='clean']) .act {
    align-items: flex-start;
    text-align: start;
    gap: 18px;
    margin-top: 14px;
  }
  :global(html[data-view='clean']) .note {
    max-width: none;
  }
  :global(html[data-view='clean']) .say {
    padding: 13px 40px;
    border-radius: 6px;
    background: #16181d;
    box-shadow: none;
    font-size: 20px;
  }
  :global(html[data-view='clean']) .seal:hover .say {
    background: #343943;
  }
  :global(html[data-view='clean']) footer {
    max-width: 660px;
    margin: 20px auto 0;
    border-top: 1px solid #e3e5ea;
    color: var(--soft);
  }

  /* ── dialogs ── */
  .dialog-content.form {
    padding: 48px 22px 26px;
    background: linear-gradient(147deg, #000 0%, #04619f 100%);
  }
  .sent {
    margin: 0;
    padding: 56px 24px 40px;
    font-size: 20px;
    text-align: center;
  }
</style>
