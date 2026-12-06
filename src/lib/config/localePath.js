/**
 * The language of a page lives in its path: `/es/hascama` is the agreement in
 * Spanish, `/hascama` (no prefix) is the English one and the x-default.
 *
 * One URL, one language: Google indexes each language version on its own, and
 * Search Console can report every language separately. The old `?lang=xx`
 * URLs are 301-redirected here by `hooks.server.js`, and `hooks.js` reroutes
 * `/es/hascama` to the `/hascama` route, so no route is duplicated per language.
 */

import { isSupportedLocale } from './locales.js';

/** The language served at a path with no prefix. */
export const BARE_LOCALE = 'en';

/**
 * Split a pathname into its language prefix (if any) and the route path.
 * `/es/hascama` → `{ code: 'es', path: '/hascama' }`, `/love` → `{ code: null, path: '/love' }`.
 *
 * @param {string} pathname
 * @returns {{ code: string | null, path: string }}
 */
export function splitLocalePath(pathname) {
  const m = /^\/([a-z]{2,3})(\/.*)?$/.exec(pathname || '/');
  if (m && isSupportedLocale(m[1])) return { code: m[1], path: m[2] || '/' };
  return { code: null, path: pathname || '/' };
}

/**
 * The URL path of a route in a language. English has no prefix.
 *
 * @param {string} path  a route path such as `/` or `/hascama`, optionally with `?query`
 * @param {string | null | undefined} code
 */
export function localizePath(path, code) {
  const p = path.startsWith('/') ? path : `/${path}`;
  if (!code || code === BARE_LOCALE || !isSupportedLocale(code)) return p;
  if (p === '/') return `/${code}`;
  if (p.startsWith('/?')) return `/${code}${p.slice(1)}`;
  return `/${code}${p}`;
}
