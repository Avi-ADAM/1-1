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
import { PAGE_CONCEPTS } from '../seo/concepts.js';
import { faqText } from '../content/faq.js';

/** This site. Not 1lev1.com, which is the sister platform it registers into. */
export const SITE_URL = 'https://agreement.1lev1.com';

/** The sister platform, named as the publisher and linked to as such. */
export const PARENT_SITE_URL = 'https://www.1lev1.com/';

export const CONTACT_EMAIL = 'baruch@1lev1.com';

export const OG_IMAGE =
  'https://res.cloudinary.com/love1/image/upload/v1640020897/cropped-PicsArt_01-28-07.49.25-1_wvt4qz.png';

/**
 * The share card of a language: its headline, name and "sign" button,
 * drawn by `scripts/og-images.js` into static/og/<code>.jpg (run it again
 * after changing those strings or adding a language).
 * @param {string} code
 */
export const ogImage = (code) => `${SITE_URL}/og/${code}.jpg`;
export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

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

/** `base.json`: the page at /base. Hebrew only so far, see PAGE_LOCALES. */
const BASE = import.meta.glob('../translations/*/base.json', { eager: true, import: 'default' });

/** Pages that exist in some of the languages only. @type {Record<string, string[]>} */
const PAGE_LOCALES = { '/base': ['he'] };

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

/**
 * `seo.json` for the locales that have one: the phrases its speakers search
 * for (per concept in $lib/seo/concepts.js) and, per page, a title and
 * description written around them. Optional — a language without it gets the
 * title and description composed from its own copy, below.
 *
 * @type {Record<string, { concepts?: Record<string, string[]>, local?: string[], pages?: Record<string, { title?: string, description?: string }> }>}
 */
const SEO = Object.fromEntries(
  Object.entries(
    import.meta.glob('../translations/*/seo.json', {
      eager: true,
      import: 'default'
    })
  ).map(([path, json]) => [path.split('/').at(-2), json])
);

/**
 * `faq.json` for the locales that have one: the questions and answers shown
 * at the end of the about page, published here as FAQPage. Optional, no
 * fallback — see $lib/content/faq.js.
 *
 * @type {Record<string, import('$lib/content/faq.js').Faq>}
 */
const FAQ = Object.fromEntries(
  Object.entries(
    import.meta.glob('../translations/*/faq.json', {
      eager: true,
      import: 'default'
    })
  ).map(([path, json]) => [path.split('/').at(-2), json])
);

/** The FAQ of a language, or null. @param {string} code */
export const languageFaq = (code) => FAQ[code] ?? null;

/**
 * The search phrases a page targets in a language: the phrases of its
 * concepts, in order, then the language's own `local` terms.
 *
 * @param {string} code
 * @param {string} path
 */
export function pageKeywords(code, path) {
  const s = SEO[code];
  if (!s) return [];
  const fromConcepts = (PAGE_CONCEPTS[path] ?? PAGE_CONCEPTS['/']).flatMap(
    (id) => s.concepts?.[id] ?? []
  );
  return [...new Set([...fromConcepts, ...(s.local ?? [])])];
}

/**
 * Every phrase a language lists, by concept — for llms.txt.
 * @param {string} code
 */
export function languageConcepts(code) {
  return SEO[code]?.concepts ?? {};
}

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
    description: `${c.hascama.headline} – ${c.card_agreement_desc}`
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
  }),
  '/base': (c) => {
    const base = /** @type {any} */ (BASE['../translations/he/base.json']);
    return { title: `${base.title} | ${c.site_title}`, description: base.description };
  }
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
  const only = PAGE_LOCALES[path];
  return [
    ...LANGUAGES.filter(({ code }) => !only || only.includes(code)).map(({ code }) => ({
      hreflang: code,
      ogLocale: ogLocale(code),
      href: localeUrl(path, code)
    })),
    { hreflang: 'x-default', href: localeUrl(path, only ? only[0] : BARE_URL_LOCALE) }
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
  const composed = (PAGES[path] ?? PAGES['/'])(c, about(code), q);
  // A language's own seo.json wins, field by field, over the composed pair.
  const override = SEO[code]?.pages?.[path] ?? {};
  const page = {
    title: override.title || composed.title,
    description: override.description || composed.description
  };

  return {
    ...page,
    code,
    /** The site's own name, in the reader's language. */
    siteName: c.site_title,
    siteDescription: about(code).metaDescription,
    joinLabel: about(code).ctaButton,
    keywords: pageKeywords(code, path),
    /** Only the about page shows the questions and answers. */
    faq: path === '/' ? languageFaq(code) : null,
    ogLocale: ogLocale(code),
    htmlLang: localeMeta(code).htmlLang,
    dir: c.lang.dir,
    path,
    canonical: localeUrl(path, code),
    alternates: alternates(path),
    image: ogImage(code),
    imageAlt: `${c.site_title} — ${c.hascama?.headline ?? about(code).heroSubtitle}`
  };
}

/** Profiles of the movement elsewhere, for the Organization's `sameAs`. */
export const SAME_AS = [
  PARENT_SITE_URL,
  'https://www.facebook.com/worldnonviolent',
  'https://www.wikidata.org/wiki/Q142406858'
];

/**
 * schema.org graph for a page: who runs the site (Organization), the site
 * (WebSite) and this page in this language (WebPage), linked by @id so search
 * engines and AI systems read them as one entity in 75 languages rather than
 * 75 unrelated pages. The agreement page also offers its action: joining.
 *
 * @param {ReturnType<typeof pageSeo>} seo
 */
export function structuredData(seo) {
  const orgId = `${SITE_URL}/#organization`;
  const siteId = `${SITE_URL}/#website`;
  const agreementUrl = localeUrl('/hascama', seo.code);

  /** @type {Record<string, any>} */
  const webPage = {
    '@type': 'WebPage',
    '@id': `${seo.canonical}#webpage`,
    url: seo.canonical,
    name: seo.title,
    description: seo.description,
    inLanguage: seo.htmlLang,
    isPartOf: { '@id': siteId },
    publisher: { '@id': orgId },
    primaryImageOfPage: seo.image,
    potentialAction: {
      '@type': 'JoinAction',
      name: seo.joinLabel,
      target: agreementUrl
    }
  };
  if (seo.keywords.length) webPage.keywords = seo.keywords.join(', ');
  // The questions and answers the page shows, word for word.
  if (seo.faq?.items?.length) {
    webPage['@type'] = ['WebPage', 'FAQPage'];
    webPage.mainEntity = seo.faq.items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: faqText(item) }
    }));
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': orgId,
        name: '1💗1',
        alternateName: [seo.siteName, '1lev1', 'One Heart One'],
        url: PARENT_SITE_URL,
        email: CONTACT_EMAIL,
        logo: OG_IMAGE,
        sameAs: SAME_AS
      },
      {
        '@type': 'WebSite',
        '@id': siteId,
        url: `${SITE_URL}/`,
        name: seo.siteName,
        alternateName: '1💗1',
        description: seo.siteDescription,
        inLanguage: LANGUAGES.map((l) => l.htmlLang),
        publisher: { '@id': orgId }
      },
      webPage
    ]
  };
}

/** Routes worth offering to a crawler, in the order they matter. */
export const INDEXED_PATHS = ['/', '/hascama', '/love', '/quotes', '/home'];
