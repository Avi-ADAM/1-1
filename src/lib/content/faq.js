/**
 * Questions and answers about the agreement, shown at the end of the about
 * page (`/`) and published as FAQPage JSON-LD and in llms.txt.
 *
 * Each locale's copy is `$lib/translations/<code>/faq.json`:
 *   { "title": "...", "items": [{ "q": "...", "a": "...", "see"?: "..." }, ...] }
 * `see` is a line under the answer that sends the reader on to a sister site;
 * `{{consensus}}` and `{{lev}}` in it become links (SISTERS below).
 *
 * Optional, and with no fallback: a language without its own file shows no
 * FAQ rather than English questions on a page in another language. The
 * answers are written for that language's readers (and phrased the way they
 * would ask), not translated word for word.
 */

/**
 * @typedef {{ q: string, a: string, see?: string }} FaqItem
 * @typedef {{ title: string, items: FaqItem[] }} Faq
 * @typedef {{ name: string, href: string }} Sister
 */

/** @type {Record<string, Sister>} */
const SISTERS = {
  consensus: { name: 'Consensus', href: 'https://consensus.1lev1.com' },
  lev: { name: '1💗1', href: 'https://www.1lev1.com' }
};

/**
 * A `see` line in pieces: plain text, and the sister sites it names.
 * @param {string} see
 * @returns {(string | Sister)[]}
 */
export const seeParts = (see) =>
  see
    .split(/\{\{(\w+)\}\}/)
    .map((part, i) => (i % 2 ? (SISTERS[part] ?? part) : part))
    .filter(Boolean);

/**
 * The whole answer as one text, for the places that are not a page (JSON-LD,
 * llms.txt).
 * @param {FaqItem} item
 * @param {(sister: Sister) => string} [link]
 */
export const faqText = ({ a, see }, link = ({ name }) => name) =>
  see ? `${a} ${seeParts(see).map((p) => (typeof p === 'string' ? p : link(p))).join('')}` : a;

const files = import.meta.glob('../translations/*/faq.json', {
  import: 'default'
});

/** @param {string} code */
const pathOf = (code) => `../translations/${code}/faq.json`;

/** @param {string} code */
export const hasFaq = (code) => pathOf(code) in files;

/**
 * Loaded copy by locale; the files are static, so the server may share it.
 * @type {Map<string, Faq | null>}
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
