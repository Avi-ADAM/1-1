import { browser } from '$app/environment';
import { locale, loadTranslations } from '$lib/translations';
import { splitLocalePath, BARE_LOCALE } from '$lib/config/localePath.js';
import { loadPulse } from '$lib/func/pulse.js';
import { reportArrival } from '$lib/func/arrival.js';

// Our own analytics (pulse.1lev1.com), beside Vercel's: see $lib/func/pulse.js.
// The arrival (where the visit came from) is read now, on the landing page.
if (browser) {
  loadPulse();
  reportArrival();
}

export const load = async ({ url, data }) => {
  // The language is the URL's (`/es/...`, or English for a bare path). Read
  // here rather than taken from the server load, which does not rerun on a
  // client-side navigation — so the language picker's goto would keep the old one.
  const { code, path } = splitLocalePath(url.pathname);
  const lang = code ?? BARE_LOCALE;
  locale.set(lang);
  // The translations are registered per route, so match the route path
  // (`/hascama`), not the URL with its language prefix (`/es/hascama`).
  await loadTranslations(lang, path);

  return { ...data, lang };
};
