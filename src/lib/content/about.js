/**
 * Content of the "about" page, which is served both at `/` and at `/about`.
 *
 * Each locale's copy lives in `$lib/translations/<code>/about.json` and is
 * loaded on demand, so a page carries only the language it shows rather than
 * every language at once.
 *
 * Each locale gets its own entry — not a word-for-word translation of the
 * Hebrew. `audienceTabs` and `peace*` speak from inside the reader's own
 * culture: the values, the history and the texts that carry "no one may coerce
 * another" in that language. Vision / mission / principle are the project's own
 * statement and stay the same everywhere.
 *
 * To add a language: drop its `about.json` next to its `love.json`. Nothing
 * here needs editing.
 */

import { DEFAULT_LOCALE } from '$lib/config/locales.js';

const files = import.meta.glob('../translations/*/about.json', {
  import: 'default'
});

/** @param {string} code */
const pathOf = (code) => `../translations/${code}/about.json`;

/** Whether this locale has its own about copy (otherwise it gets the default). */
export const hasAbout = (/** @type {string} */ code) => pathOf(code) in files;

/** @param {string} code */
const resolve = (code) => (hasAbout(code) ? code : DEFAULT_LOCALE);

/**
 * Loaded copy, by locale. The files are static and the same for every visitor,
 * so sharing this cache between requests on the server is safe.
 * @type {Map<string, any>}
 */
const cache = new Map();

/**
 * The copy for this locale (or the default one), loading it if needed.
 * @param {string} code
 */
export async function loadAbout(code) {
  const c = resolve(code);
  if (!cache.has(c)) cache.set(c, await files[pathOf(c)]());
  return cache.get(c);
}

/**
 * The copy for this locale if it has already been loaded — the page's `load`
 * makes sure it is, so the first render (server and hydration) has it.
 * @param {string} code
 */
export const aboutFor = (code) => cache.get(resolve(code));
