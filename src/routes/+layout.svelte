<script>
	import "../app.postcss";

import { lang, doesLang, langUs } from '$lib/stores/lang.js'
import { onMount } from 'svelte';
import { loadTranslations, locale } from '$lib/translations';
import { detectLocale, resolveLocale, localeMeta } from '$lib/config/locales.js';

let { data, children } = $props();

// Scripts the site fonts don't cover (Devanagari, Bengali, Nastaliq…) get a
// Noto font, loaded only while that language is active. See `font` in
// LANGUAGES ($lib/config/locales.js).
let meta = $derived(localeMeta($lang || data.lang));
let fontHref = $derived(
    meta?.font
        ? `https://fonts.googleapis.com/css2?family=${meta.font.replaceAll(' ', '+')}:wght@400;500;700&display=swap`
        : null
);
let fontCss = $derived(
    meta?.font
        ? `<style>body, body * { font-family: '${meta.font}', 'Rubik', system-ui, sans-serif !important;${
              meta.lineHeight ? ` line-height: ${meta.lineHeight} !important;` : ''
          } }</style>`
        : ''
);

// The server sets <html lang>; keep it right when the language changes here.
$effect(() => {
    if (meta) document.documentElement.lang = meta.htmlLang;
});

async function getLang() {
    // A language picked during this session wins; otherwise use what the
    // server already resolved (?lang / language path / cookie) and only fall
    // back to the browser's Accept-Language when none of those applied.
    const fallback = resolveLocale(data.lang, detectLocale(data.userAgent, 'en'));
    const la = $doesLang ? resolveLocale($langUs, fallback) : fallback;

    lang.set(la);
    locale.set(la);
    await loadTranslations(la);
    document.cookie =
        `lang=${la}; path=/; expires=` + new Date(2029, 0, 1).toUTCString();
}

onMount(async () => {
    await getLang();
});

// Sync locale whenever lang store changes
$effect(() => {
    if ($lang) {
        locale.set($lang);
        loadTranslations($lang);
    }
});
</script>

<svelte:head>
    {#if fontHref}
        <link rel="stylesheet" href={fontHref} />
        {@html fontCss}
    {/if}
</svelte:head>

	{@render children?.()}


