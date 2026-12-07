/**
 * Questions and answers about the agreement, shown at the end of the about
 * page (`/`) and published as FAQPage JSON-LD and in llms.txt.
 *
 * Each locale's copy is `$lib/translations/<code>/faq.json`:
 *   { "title": "...", "items": [{ "q": "...", "a": "..." }, ...] }
 *
 * Optional, and with no fallback: a language without its own file shows no
 * FAQ rather than English questions on a page in another language. The
 * answers are written for that language's readers (and phrased the way they
 * would ask), not translated word for word.
 */

const files = import.meta.glob('../translations/*/faq.json', {
  import: 'default'
});

/** @param {string} code */
const pathOf = (code) => `../translations/${code}/faq.json`;

/** @param {string} code */
export const hasFaq = (code) => pathOf(code) in files;

/**
 * Loaded copy by locale; the files are static, so the server may share it.
 * @type {Map<string, { title: string, items: { q: string, a: string }[] } | null>}
 */
const cache = new Map();

/** @param {string} code */
export async function loadFaq(code) {
  if (!cache.has(code)) cache.set(code, hasFaq(code) ? await files[pathOf(code)]() : null);
  return cache.get(code);
}

/**
 * The copy if already loaded (the page's `load` makes sure it is), else null.
 * @param {string} code
 */
export const faqFor = (code) => cache.get(code) ?? null;
