import i18n from 'sveltekit-i18n';
import { LANGUAGES } from '$lib/config/locales.js';

/**
 * Translations are registered from `LANGUAGES` in `$lib/config/locales.js`.
 *
 * To add a language: add its row to `LANGUAGES` and drop its files in
 * `./<code>/love.json` (required), `./<code>/errors.json` (the error page) and
 * `./<code>/countries.json` (optional —
 * falls back to English). Nothing here needs editing.
 */

const loveFiles = import.meta.glob('./*/love.json', { import: 'default' });
const countryFiles = import.meta.glob('./*/countries.json', {
  import: 'default'
});
// The error page's strings. Loaded on every route (no `routes`), because an
// unknown path matches none of LOVE_ROUTES and would otherwise show raw keys.
const errorFiles = import.meta.glob('./*/errors.json', { import: 'default' });

const LOVE_ROUTES = ['/love', '/quotes', '/home', '/hascama', '/convention', '/'];

/** Endonyms of every language, available to each locale as `lang.<code>`. */
const lang = Object.fromEntries(LANGUAGES.map((l) => [l.code, l.label]));

/**
 * The locale's own file, or the English one when it has none.
 * @param {Record<string, () => Promise<any>>} files
 * @param {string} code
 */
const fileFor = (files, code) => {
  const name =
    files === loveFiles ? 'love' : files === errorFiles ? 'errors' : 'countries';
  return files[`./${code}/${name}.json`] ?? files[`./en/${name}.json`];
};

export const config = {
  translations: Object.fromEntries(LANGUAGES.map((l) => [l.code, { lang }])),
  loaders: LANGUAGES.flatMap(({ code }) => [
    {
      locale: code,
      key: 'love',
      routes: LOVE_ROUTES,
      loader: fileFor(loveFiles, code)
    },
    {
      locale: code,
      key: 'countries',
      loader: fileFor(countryFiles, code)
    },
    {
      locale: code,
      key: 'errors',
      loader: fileFor(errorFiles, code)
    }
  ])
};

if (import.meta.env.DEV) {
  for (const { code } of LANGUAGES) {
    if (!loveFiles[`./${code}/love.json`]) {
      console.warn(
        `[i18n] "${code}" is in LANGUAGES but has no translations/${code}/love.json — showing English.`
      );
    }
  }
}

export const { t, loading, locales, locale, loadTranslations } = new i18n(config);

loading.subscribe(($loading) => $loading && console.log('Loading translations...'));
