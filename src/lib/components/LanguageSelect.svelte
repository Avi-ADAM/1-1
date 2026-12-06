<script>
  /**
   * Language picker as a dropdown: one button showing the current language,
   * opening a searchable list of every language in $lib/config/locales.js.
   *
   * Built to stay usable when the list grows to dozens of languages — the
   * list scrolls, a search box filters by endonym, English name or code, and
   * it works from the keyboard (arrows, Enter, Escape, typing to search).
   */
  import { locale } from '$lib/translations';
  import { setLanguage } from '$lib/stores/lang.js';
  import { LANGUAGES, localeMeta } from '$lib/config/locales.js';
  import { tick } from 'svelte';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { localizePath, splitLocalePath } from '$lib/config/localePath.js';

  /**
   * @typedef {Object} Props
   * @property {string} [current]  Selected code; defaults to the i18n locale.
   * @property {(code: string) => void | Promise<void>} [onselect]
   *   Called after the language was stored (cookie + stores).
   * @property {'dark' | 'light'} [theme]
   * @property {string} [class]  Extra classes for positioning the wrapper.
   */

  /** @type {Props} */
  let {
    current = undefined,
    onselect = undefined,
    theme = 'dark',
    class: className = ''
  } = $props();

  const SEARCH_THRESHOLD = 8;
  const uid = Math.random().toString(36).slice(2, 8);

  let open = $state(false);
  let query = $state('');
  let activeIndex = $state(0);

  /** @type {HTMLDivElement | undefined} */
  let root = $state();
  /** @type {HTMLInputElement | undefined} */
  let searchInput = $state();
  /** @type {HTMLButtonElement | undefined} */
  let trigger = $state();
  /** @type {HTMLUListElement | undefined} */
  let listEl = $state();
  /** @type {HTMLDivElement | undefined} */
  let panelEl = $state();
  /** Which edge of the trigger the panel hangs from; flipped when it would overflow the viewport. */
  let flip = $state(false);

  let selectedCode = $derived(current ?? $locale);
  let selected = $derived(localeMeta(selectedCode));

  let filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LANGUAGES;
    return LANGUAGES.filter(
      (l) =>
        l.label.toLowerCase().includes(q) ||
        (l.name ?? '').toLowerCase().includes(q) ||
        l.code.toLowerCase().startsWith(q)
    );
  });

  async function openMenu() {
    open = true;
    flip = false;
    query = '';
    activeIndex = Math.max(
      0,
      LANGUAGES.findIndex((l) => l.code === selectedCode)
    );
    await tick();
    fitPanel();
    if (searchInput) searchInput.focus();
    else listEl?.focus();
    scrollActiveIntoView();
  }

  /** Keep the panel on screen: if it spills past either side, hang it from the other edge. */
  function fitPanel() {
    if (!panelEl) return;
    const margin = 8;
    const r = panelEl.getBoundingClientRect();
    if (r.left < margin || r.right > window.innerWidth - margin) flip = true;
  }

  function closeMenu(focusTrigger = true) {
    open = false;
    if (focusTrigger) trigger?.focus();
  }

  async function choose(code) {
    closeMenu();
    if (code === selectedCode) return;
    setLanguage(code);
    locale.set(code);
    // Every language has its own URL (`/es/hascama`), so switching is a
    // navigation: the address bar, canonical and shared links all follow.
    const { path } = splitLocalePath(page.url.pathname);
    await goto(localizePath(path, code) + page.url.search + page.url.hash, {
      noScroll: true,
      keepFocus: true
    });
    await onselect?.(code);
  }

  async function scrollActiveIntoView() {
    await tick();
    // Scroll only the list — scrollIntoView would also scroll the page.
    const item = /** @type {HTMLElement | null | undefined} */ (
      listEl?.querySelector(`[data-index="${activeIndex}"]`)
    );
    if (!listEl || !item) return;
    const top = item.offsetTop;
    const bottom = top + item.offsetHeight;
    if (top < listEl.scrollTop) listEl.scrollTop = top;
    else if (bottom > listEl.scrollTop + listEl.clientHeight)
      listEl.scrollTop = bottom - listEl.clientHeight;
  }

  /** @param {KeyboardEvent} e */
  function onKeydown(e) {
    if (!open) return;
    const n = filtered.length;
    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        closeMenu();
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (n) activeIndex = (activeIndex + 1) % n;
        scrollActiveIntoView();
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (n) activeIndex = (activeIndex - 1 + n) % n;
        scrollActiveIntoView();
        break;
      case 'Home':
        if (!searchInput) {
          e.preventDefault();
          activeIndex = 0;
          scrollActiveIntoView();
        }
        break;
      case 'End':
        if (!searchInput) {
          e.preventDefault();
          activeIndex = Math.max(0, n - 1);
          scrollActiveIntoView();
        }
        break;
      case 'Enter':
        e.preventDefault();
        if (filtered[activeIndex]) choose(filtered[activeIndex].code);
        break;
      case 'Tab':
        closeMenu(false);
        break;
    }
  }

  /** @param {PointerEvent} e */
  function onWindowPointerDown(e) {
    if (open && root && !root.contains(/** @type {Node} */ (e.target))) {
      closeMenu(false);
    }
  }

</script>

<svelte:window onpointerdown={onWindowPointerDown} />

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="lang-select theme-{theme} {className}"
  bind:this={root}
  onkeydown={onKeydown}
>
  <button
    type="button"
    class="ls-trigger"
    bind:this={trigger}
    aria-haspopup="listbox"
    aria-expanded={open}
    aria-controls="ls-list-{uid}"
    aria-label="Language: {selected?.label}"
    onclick={() => (open ? closeMenu() : openMenu())}
  >
    <span class="ls-globe" aria-hidden="true">🌐</span>
    <span class="ls-current" lang={selected?.code} dir={selected?.dir}
      >{selected?.label}</span
    >
    <svg
      class="ls-chevron"
      class:ls-chevron-open={open}
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.5"
      stroke-linecap="round"
      stroke-linejoin="round"><path d="M6 9l6 6 6-6" /></svg
    >
  </button>

  {#if open}
    <div class="ls-panel" class:ls-panel-flip={flip} bind:this={panelEl}>
      {#if LANGUAGES.length > SEARCH_THRESHOLD}
        <input
          class="ls-search"
          type="search"
          bind:this={searchInput}
          bind:value={query}
          oninput={() => (activeIndex = 0)}
          placeholder="🔍 Search / חיפוש"
          aria-label="Search languages"
          aria-controls="ls-list-{uid}"
          aria-activedescendant={filtered[activeIndex]
            ? `ls-opt-${uid}-${filtered[activeIndex].code}`
            : undefined}
          autocomplete="off"
          spellcheck="false"
        />
      {/if}
      <ul
        class="ls-list"
        id="ls-list-{uid}"
        role="listbox"
        tabindex="-1"
        bind:this={listEl}
        aria-label="Languages"
        aria-activedescendant={filtered[activeIndex]
          ? `ls-opt-${uid}-${filtered[activeIndex].code}`
          : undefined}
      >
        {#each filtered as l, i (l.code)}
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <li
            id="ls-opt-{uid}-{l.code}"
            role="option"
            data-index={i}
            aria-selected={l.code === selectedCode}
            class="ls-option"
            class:ls-active={i === activeIndex}
            class:ls-selected={l.code === selectedCode}
            onclick={() => choose(l.code)}
            onpointermove={() => (activeIndex = i)}
          >
            <span class="ls-code" aria-hidden="true">{l.code}</span>
            <span class="ls-label" lang={l.code} dir={l.dir}>{l.label}</span>
            {#if l.name && l.name !== l.label}
              <span class="ls-name">{l.name}</span>
            {/if}
            {#if l.code === selectedCode}
              <span class="ls-check" aria-hidden="true">✓</span>
            {/if}
          </li>
        {:else}
          <li class="ls-empty" role="presentation">—</li>
        {/each}
      </ul>
    </div>
  {/if}
</div>

<style>
  .lang-select {
    position: relative;
    display: inline-block;
    font-family: inherit;
    --ls-bg: rgba(255, 255, 255, 0.08);
    --ls-bg-hover: rgba(255, 255, 255, 0.16);
    --ls-border: rgba(255, 255, 255, 0.16);
    --ls-text: rgba(255, 255, 255, 0.88);
    --ls-muted: rgba(255, 255, 255, 0.45);
    --ls-panel: rgba(24, 22, 48, 0.97);
    --ls-active: rgba(255, 255, 255, 0.1);
    --ls-selected: rgba(236, 72, 153, 0.2);
    --ls-accent: #f472b6;
  }

  .theme-light {
    --ls-bg: rgba(255, 255, 255, 0.85);
    --ls-bg-hover: #fff;
    --ls-border: rgba(0, 0, 0, 0.14);
    --ls-text: #1f1b3a;
    --ls-muted: rgba(31, 27, 58, 0.5);
    --ls-panel: #fff;
    --ls-active: rgba(0, 0, 0, 0.06);
    --ls-selected: rgba(236, 72, 153, 0.14);
    --ls-accent: #db2777;
  }

  .ls-trigger {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.4rem 0.85rem;
    background: var(--ls-bg);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border: 1px solid var(--ls-border);
    border-radius: 999px;
    color: var(--ls-text);
    font-size: 0.85rem;
    font-weight: 600;
    line-height: 1.2;
    cursor: pointer;
    transition:
      background 0.2s,
      border-color 0.2s;
    white-space: nowrap;
  }

  .ls-trigger:hover {
    background: var(--ls-bg-hover);
  }

  .ls-trigger:focus-visible {
    outline: 2px solid var(--ls-accent);
    outline-offset: 2px;
  }

  .ls-globe {
    font-size: 1.05rem;
  }

  .ls-chevron {
    opacity: 0.6;
    transition: transform 0.2s ease;
  }

  .ls-chevron-open {
    transform: rotate(180deg);
  }

  .ls-panel {
    position: absolute;
    top: calc(100% + 0.4rem);
    inset-inline-end: 0;
    z-index: 1000;
    width: max-content;
    min-width: 13rem;
    max-width: min(18rem, calc(100vw - 2rem));
    padding: 0.4rem;
    background: var(--ls-panel);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1px solid var(--ls-border);
    border-radius: 0.9rem;
    box-shadow: 0 14px 40px rgba(0, 0, 0, 0.35);
    animation: ls-in 0.15s ease-out;
  }

  .ls-panel-flip {
    inset-inline-end: auto;
    inset-inline-start: 0;
  }

  @keyframes ls-in {
    from {
      opacity: 0;
      transform: translateY(-6px);
    }
  }

  .ls-search {
    display: block;
    width: 100%;
    margin-bottom: 0.35rem;
    padding: 0.45rem 0.7rem;
    background: var(--ls-active);
    border: 1px solid var(--ls-border);
    border-radius: 0.6rem;
    color: var(--ls-text);
    font-size: 0.85rem;
    font-family: inherit;
    outline: none;
  }

  .ls-search::placeholder {
    color: var(--ls-muted);
  }

  .ls-search:focus {
    border-color: var(--ls-accent);
  }

  .ls-list {
    position: relative; /* offsetParent for the scroll math above */
    max-height: min(22rem, 60vh);
    overflow-y: auto;
    overscroll-behavior: contain;
    margin: 0;
    padding: 0;
    list-style: none;
    outline: none;
  }

  .ls-option {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.5rem 0.7rem;
    border-radius: 0.55rem;
    color: var(--ls-text);
    font-size: 0.9rem;
    cursor: pointer;
    user-select: none;
  }

  .ls-active {
    background: var(--ls-active);
  }

  .ls-selected {
    background: var(--ls-selected);
    font-weight: 600;
  }

  /* A language is not a country, and Windows renders flag emoji as letters
     anyway — so the list shows the language code instead. */
  .ls-code {
    flex: none;
    min-width: 2.1em;
    padding: 0.1em 0.35em;
    border: 1px solid var(--ls-border);
    border-radius: 4px;
    color: var(--ls-muted);
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-align: center;
    text-transform: uppercase;
    direction: ltr;
  }

  .ls-label {
    flex: 1;
    text-align: start;
  }

  .ls-name {
    color: var(--ls-muted);
    font-size: 0.75rem;
  }

  .ls-check {
    color: var(--ls-accent);
    font-weight: 700;
  }

  .ls-empty {
    padding: 0.5rem 0.7rem;
    color: var(--ls-muted);
    text-align: center;
  }
</style>
