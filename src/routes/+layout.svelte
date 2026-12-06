<script>
	import "../app.postcss";

import { lang, langUs } from '$lib/stores/lang.js'
import { loadTranslations, locale } from '$lib/translations';
import { localeMeta } from '$lib/config/locales.js';

let { data, children } = $props();

// Scripts the site fonts don't cover (Devanagari, Bengali, Nastaliq…) get a
// Noto font, loaded only while that language is active. See `font` in
// LANGUAGES ($lib/config/locales.js).
let meta = $derived(localeMeta(data.lang));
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

// The URL decides the language (`/es/...` is Spanish, a bare path English),
// so the stores follow the server's `data.lang` — on the first render and on
// every navigation, including the language picker's (see LanguageSelect).
// Set once synchronously as well, so the server render (where effects do not
// run) already reads this request's language from the stores.
lang.set(data.lang);
langUs.set(data.lang);
$effect.pre(() => {
    lang.set(data.lang);
    langUs.set(data.lang);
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


