/**
 * Everything a crawler or a share card sees, in the visitor's language.
 *
 * This site used to serve metadata copied from the sister site 1lev1.com: a
 * canonical and og:url pointing at that domain, a Hebrew title and description
 * regardless of the language being read, a JSON-LD block describing the
 * partnership platform rather than the agreement, and hreflang for three of the
 * languages. All of it is built here now, from the translations the pages
 * already use, so a new language needs nothing added to this file.
 *
 * `hooks.server.js` renders this into `app.html`, which means it is correct in
 * the very first byte of the response — before any JavaScript runs.
 */

import { LANGUAGES, localeMeta } from './locales.js';
import { BARE_LOCALE, localizePath } from './localePath.js';

/** This site. Not 1lev1.com, which is the sister platform it registers into. */
export const SITE_URL = 'https://agreement.1lev1.com';

/** The sister platform, named as the publisher and linked to as such. */
export const PARENT_SITE_URL = 'https://www.1lev1.com/';

export const CONTACT_EMAIL = 'baruch@1lev1.com';

export const OG_IMAGE =
  'https://res.cloudinary.com/love1/image/upload/v1640020897/cropped-PicsArt_01-28-07.49.25-1_wvt4qz.png';

/**
 * A URL with no language prefix is served in this language (see
 * `localePath.js`), so it is what x-default and the English alternate both
 * point at.
 */
const BARE_URL_LOCALE = BARE_LOCALE;

/** `love.json` for every locale, keyed by code — no per-language wiring here. */
const COPY = Object.fromEntries(
  Object.entries(
    import.meta.glob('../translations/*/love.json', {
      eager: true,
      import: 'default'
    })
  ).map(([path, json]) => [path.split('/').at(-2), json])
);

/** @param {string} code */
const copy = (code) => COPY[code] ?? COPY[BARE_URL_LOCALE];

/**
 * `about.json` for every locale. This file runs on the server only (hooks and
 * the sitemap), so loading them all here costs the browser nothing.
 */
const ABOUT = Object.fromEntries(
  Object.entries(
    import.meta.glob('../translations/*/about.json', {
      eager: true,
      import: 'default'
    })
  ).map(([path, json]) => [path.split('/').at(-2), json])
);

/** `quotes.json` for every locale: the page titles of /quotes. */
const QUOTES = Object.fromEntries(
  Object.entries(
    import.meta.glob('../translations/*/quotes.json', {
      eager: true,
      import: 'default'
    })
  ).map(([path, json]) => [path.split('/').at(-2), json])
);

/** @param {string} code */
const about = (code) => ABOUT[code] ?? ABOUT[BARE_URL_LOCALE];

/** og:locale wants underscores and an uppercase region: he_IL, not he-IL. */
const ogLocale = (/** @type {string} */ code) =>
  localeMeta(code).htmlLang.replace('-', '_');

/** The card titles carry a trailing emoji, which reads as noise in a SERP. */
const plain = (/** @type {string} */ text) =>
  text.replace(/[\s‏‎]*[\p{Extended_Pictographic}️]+[\s‏‎]*$/u, '').trim();

/**
 * Title and description per route, composed from the copy the page itself
 * shows. Every route needs its own pair: one title repeated across a site is
 * the single most common on-page SEO defect.
 *
 * @type {Record<string, (c: any, a: any, q: any) => { title: string, description: string }>}
 */
const PAGES = {
  '/': (c, a) => ({
    title: `${c.site_title} | ${c.site_subtitle}`,
    description: a.metaDescription
  }),
  '/hascama': (c) => ({
    title: `${plain(c.card_agreement_title)} | ${c.site_title}`,
    description: `${c.hascama.headline} ${c.card_agreement_desc}`
  }),
  '/love': (c) => ({
    title: `${plain(c.card_love_title)} | ${c.site_title}`,
    description: c.card_love_desc
  }),
  '/home': (c) => ({
    title: `${c.hero_title} | ${c.site_title}`,
    description: c.hero_subtitle
  }),
  '/quotes': (c, a, q) => ({
    title: `${q.ui.page_title} | ${c.site_title}`,
    description: q.ui.page_lead
  })
};

/**
 * `/` and `/about` render the very same component, so `/about` points at `/`
 * instead of competing with it for the same searches.
 *
 * @param {string} pathname
 */
export function canonicalPath(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';
  return path === '/about' ? '/' : path;
}

/**
 * @param {string} path  a path already through `canonicalPath`
 * @param {string} code
 */
export function localeUrl(path, code) {
  const local = localizePath(path, code);
  return `${SITE_URL}${local}`;
}

/**
 * Every language this page exists in, plus the x-default every hreflang set
 * needs, so a reader is offered their own language rather than Hebrew.
 *
 * @param {string} path a path already through `canonicalPath`
 */
export function alternates(path) {
  return [
    ...LANGUAGES.map(({ code }) => ({
      hreflang: code,
      ogLocale: ogLocale(code),
      href: localeUrl(path, code)
    })),
    { hreflang: 'x-default', href: localeUrl(path, BARE_URL_LOCALE) }
  ];
}

/**
 * @param {string} code    a supported locale
 * @param {string} pathname
 */
export function pageSeo(code, pathname) {
  const path = canonicalPath(pathname);
  const c = copy(code);
  const q = QUOTES[code] ?? QUOTES[BARE_URL_LOCALE];
  const page = (PAGES[path] ?? PAGES['/'])(c, about(code), q);

  return {
    ...page,
    /** The site's own name, in the reader's language. */
    siteName: c.site_title,
    ogLocale: ogLocale(code),
    htmlLang: localeMeta(code).htmlLang,
    dir: c.lang.dir,
    canonical: localeUrl(path, code),
    alternates: alternates(path),
    image: OG_IMAGE
  };
}

/** Routes worth offering to a crawler, in the order they matter. */
export const INDEXED_PATHS = ['/', '/hascama', '/love', '/quotes', '/home'];
