import { loadAbout } from '$lib/content/about.js';
import { loadFaq } from '$lib/content/faq.js';

/** Load the about copy and FAQ in the visitor's language before the page renders. */
export async function load({ parent }) {
  const { lang } = await parent();
  await Promise.all([loadAbout(lang), loadFaq(lang)]);
  return {};
}
