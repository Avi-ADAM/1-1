/**
 * Translations of the quotes, one file per reader language, loaded on demand
 * so a page carries only the language it shows.
 */

const files = import.meta.glob('../translations/*/quotes.json', {
  import: 'default'
});

/** @type {Map<string, any>} */
const cache = new Map();

/**
 * The reader's translations (or English, for a locale without its file).
 * @param {string} code
 * @returns {Promise<{ ui: Record<string, string>, q: Record<string, [string, string]> }>}
 */
export async function loadQuoteCopy(code) {
  const own = `../translations/${code}/quotes.json`;
  const key = own in files ? own : '../translations/en/quotes.json';
  if (!cache.has(key)) cache.set(key, await files[key]());
  return cache.get(key);
}
