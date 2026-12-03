import { QUOTES } from '$lib/quotes/quotes.js';
import { loadQuoteCopy } from '$lib/quotes/copy.js';

// Rendered on the server with the reader's translations, so the quotes are in
// the first byte of the page and a crawler reads them in every language.
export const load = async ({ parent }) => {
  const { lang } = await parent();
  return { quotes: QUOTES, copy: await loadQuoteCopy(lang) };
};
