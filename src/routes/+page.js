import { loadAbout } from '$lib/content/about.js';

/** Load the about copy in the visitor's language before the page renders. */
export async function load({ parent }) {
  const { lang } = await parent();
  await loadAbout(lang);
  return {};
}
