import { page } from '$app/state';
import { localizePath } from '$lib/config/localePath.js';

/**
 * An internal link in the language of the current page: `lhref('/love')` is
 * `/love` on an English page and `/es/love` on a Spanish one. Reactive inside
 * markup, since `page` is.
 *
 * @param {string} path a route path such as `/hascama`, optionally with `?query`
 */
export const lhref = (path) => localizePath(path, page.data?.lang);
