import { redirect } from '@sveltejs/kit';
import { localizePath } from '$lib/config/localePath.js';

/** The base is only in Hebrew so far, so the other languages' addresses lead there. */
export async function load({ parent }) {
  const { lang } = await parent();
  if (lang !== 'he') redirect(307, localizePath('/base', 'he'));
  return {};
}
