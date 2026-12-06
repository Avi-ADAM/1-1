import { splitLocalePath } from '$lib/config/localePath.js';

/**
 * `/es/hascama` renders the `/hascama` route; the language is read from the
 * prefix in `hooks.server.js`. Runs on the server and in the browser, so
 * client-side navigation between language URLs works too.
 *
 * @type {import('@sveltejs/kit').Reroute}
 */
export function reroute({ url }) {
  const { code, path } = splitLocalePath(url.pathname);
  if (code) return path;
}
