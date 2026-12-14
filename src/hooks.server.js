import { detectLocale, isSupportedLocale } from '$lib/config/locales.js';
import {
  BARE_LOCALE,
  localizePath,
  splitLocalePath
} from '$lib/config/localePath.js';
import {
  SITE_URL,
  OG_IMAGE_SIZE,
  pageSeo,
  structuredData
} from '$lib/config/seo.js';

const manifestLink = {
  he: "https://res.cloudinary.com/love1/raw/upload/v1749551626/manifest_with_new_routes_qktyc3.json?v=3",
  en: "https://res.cloudinary.com/love1/raw/upload/v1749552534/eng-mani-updated_xpcxdf.json?v=2",
  ar: "https://res.cloudinary.com/love1/raw/upload/v1749552534/eng-mani-updated_xpcxdf.json?v=2"
};

/** Fall back to English metadata for languages without dedicated copy. */
function pick(map, code) {
  return map[code] ?? map.en;
}

/** Safe inside a double-quoted HTML attribute and inside element text. */
function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * String.replace treats `$&` and friends in the replacement as references to
 * the match, and translated copy is not guaranteed to be free of them.
 */
function fill(html, token, value) {
  return html.split(token).join(value);
}

/**
 * Canonical, hreflang, Open Graph, Twitter and JSON-LD for this page in this
 * language — see $lib/config/seo.js for where the values come from.
 */
function seoHead(seo, lang) {
  const alternates = seo.alternates
    .map(
      ({ hreflang, href }) =>
        `  <link rel="alternate" hreflang="${esc(hreflang)}" href="${esc(href)}" />`
    )
    .join('\n');

  const ogAlternates = seo.alternates
    .filter((a) => a.ogLocale && a.hreflang !== lang)
    .map((a) => a.ogLocale);

  const jsonLd = structuredData(seo);

  return `  <link rel="canonical" href="${esc(seo.canonical)}" />
  <link rel="alternate" type="text/markdown" title="llms.txt" href="${esc(
    `${SITE_URL}/${lang}/llms.txt`
  )}" />
${alternates}
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="${esc(seo.siteName)}" />
  <meta property="og:title" content="${esc(seo.title)}" />
  <meta property="og:description" content="${esc(seo.description)}" />
  <meta property="og:url" content="${esc(seo.canonical)}" />
  <meta property="og:image" content="${esc(seo.image)}" />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="${OG_IMAGE_SIZE.width}" />
  <meta property="og:image:height" content="${OG_IMAGE_SIZE.height}" />
  <meta property="og:image:alt" content="${esc(seo.imageAlt)}" />
  <meta property="og:locale" content="${esc(seo.ogLocale)}" />
${ogAlternates
  .map(
    (code) => `  <meta property="og:locale:alternate" content="${esc(code)}" />`
  )
  .join('\n')}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(seo.title)}" />
  <meta name="twitter:description" content="${esc(seo.description)}" />
  <meta name="twitter:image" content="${esc(seo.image)}" />
  <meta name="twitter:image:alt" content="${esc(seo.imageAlt)}" />
  <script type="application/ld+json">${JSON.stringify(jsonLd).replace(
    /</g,
    '\\u003c'
  )}</script>`;
}


/**
 * The language of this page: the path prefix, or English for a bare path.
 * One URL is one language — the cookie and Accept-Language only decide where
 * a bare URL sends a visitor (see `preferredBareRedirect`), never what a URL
 * with a language in it shows.
 */
function getLanguage(event) {
  return splitLocalePath(event.url.pathname).code ?? BARE_LOCALE;
}

/** A page a person (or crawler) navigates to — not data, an API or a file. */
function isDocumentRequest(event) {
  if (event.request.method !== 'GET' || event.isDataRequest) return false;
  const path = event.url.pathname;
  if (path.startsWith('/api') || /\.[a-z0-9]+$/i.test(path)) return false;
  const accept = event.request.headers.get('accept') || '';
  return accept === '' || accept.includes('text/html') || accept.includes('*/*');
}

/** The query string without `lang`, which the path now carries. */
function searchWithoutLang(url) {
  const params = new URLSearchParams(url.searchParams);
  params.delete('lang');
  const s = params.toString();
  return s ? `?${s}` : '';
}

/**
 * Where an old-style or non-canonical URL now lives, or null if it is fine:
 * - `?lang=xx` (the old scheme, still in shared links) → `/xx/...`, 301
 * - `/en/...` → `/...`, 301 (English has no prefix)
 */
function canonicalRedirect(event) {
  const { url } = event;
  const { code, path } = splitLocalePath(url.pathname);
  const qlang = url.searchParams.get('lang');

  if (isSupportedLocale(qlang)) {
    return localizePath(path, qlang) + searchWithoutLang(url);
  }
  if (code === BARE_LOCALE) {
    return path + url.search;
  }
  return null;
}

/**
 * A bare URL is the English page and the x-default. A visitor who picked
 * another language (cookie) or whose browser asks for one is sent to that
 * language's URL — Google's recommended pattern for an x-default page.
 * Crawlers send neither, so they get the English page.
 */
function preferredBareRedirect(event) {
  const { url } = event;
  if (splitLocalePath(url.pathname).code) return null;
  const cookie = event.cookies.get('lang');
  const preferred = isSupportedLocale(cookie)
    ? cookie
    : detectLocale(event.request.headers.get('accept-language'), BARE_LOCALE);
  if (preferred === BARE_LOCALE) return null;
  return localizePath(url.pathname, preferred) + url.search;
}

/** Cookies that mark a signed-in visitor; their pages are never shared. */
const SIGNED_IN_COOKIES = ['jwt', 'id', 'un', 'email'];

/**
 * A page that Vercel's CDN may keep and serve to everyone: a document request
 * for a URL with a language prefix (`/es/hascama`), from a visitor who is not
 * signed in. Bare English URLs are left out, because they redirect by the
 * visitor's cookie and browser language, which the CDN would not see.
 */
function isShareablePage(event) {
  if (!isDocumentRequest(event)) return false;
  if (!splitLocalePath(event.url.pathname).code) return false;
  return !SIGNED_IN_COOKIES.some((name) => event.cookies.get(name));
}

/**
 * How long the CDN keeps a shareable page: an hour fresh, then served stale
 * for up to a day while one request rebuilds it in the background. Crawlers
 * walking every language were rebuilding every page in a function on every
 * visit (Fast Origin Transfer). A new deployment starts with an empty cache.
 */
const SHARED_PAGE_CACHE = 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400';

/** @type {import('@sveltejs/kit').Handle} */
export async function handle({ event, resolve }) {
  if (isDocumentRequest(event)) {
    const moved = canonicalRedirect(event);
    if (moved) {
      return new Response(null, { status: 301, headers: { Location: moved } });
    }
    const preferred = preferredBareRedirect(event);
    if (preferred) {
      return new Response(null, {
        status: 302,
        headers: { Location: preferred, Vary: 'Cookie, Accept-Language' }
      });
    }
  }

  // Per request: a module-level variable here was shared by concurrent
  // requests, so a slow page could render with another visitor's language.
  const lang = getLanguage(event);

  const shareable = isShareablePage(event);

  event.locals.lang = lang;
  // A page the CDN shares must not carry one visitor's browser language or
  // country: the picker then reads navigator.languages and /api/geo instead.
  event.locals.userAgent = shareable ? null : event.request.headers.get('accept-language');
  // The country Vercel's edge places this request's IP in: coarse, from the
  // request itself, never the device's location. Orders the country picker.
  event.locals.geoCountry = shareable
    ? null
    : event.request.headers.get('x-vercel-ip-country') || null;
  event.locals.isDesktop = event.request.headers.get('sec-ch-ua-mobile') === '?0';
  event.locals.tok = event.cookies.get('jwt') || false;
  event.locals.uid = event.cookies.get('id') || false;
  event.locals.un = event.cookies.get('un') || false;
  event.locals.email = event.cookies.get('email') || false;

  // Redirect logic based on authentication
 if (event.url.pathname.startsWith('/api')) {
    return await resolve(event);
  }

  const seo = pageSeo(lang, splitLocalePath(event.url.pathname).path);

  const response = await resolve(event, {
    transformPageChunk: ({ html }) => {
      let out = fill(html, '%lang%', esc(lang));
      out = fill(out, '%title%', esc(seo.title));
      out = fill(out, '%desc%', esc(seo.description));
      out = fill(out, '%cl%', esc(seo.htmlLang));
      out = fill(out, '%manifest%', esc(pick(manifestLink, lang)));
      out = fill(out, '%seohead%', seoHead(seo, lang));
      return out;
    }
  });

  if (
    shareable &&
    response.status === 200 &&
    !response.headers.has('cache-control') &&
    !response.headers.has('set-cookie')
  ) {
    response.headers.set('cache-control', SHARED_PAGE_CACHE);
  }
  return response;
}

// Uncomment if using Sentry
// export const handle = sequence(Sentry.sentryHandle(), handle);
