/**
 * Where a visit came from, once per browser tab: the measurement for the SEO
 * and AI-visibility work (docs/seo-plan.md, stage 8).
 *
 * The pageviews on pulse.1lev1.com already carry the language (in the path)
 * and the referring domain. What they lose is the AI assistants: ChatGPT,
 * Perplexity and Copilot often send no referrer and mark their links with
 * `?utm_source=...` instead, which the tracker strips (on purpose: links into
 * this site carry `?return=` and `?by=`). So this reads the referrer and
 * utm_source here, in the page, and sends only a bucket name from a fixed
 * list — `agreement_arrive` { source, kind, lang, page } — never the URL.
 */
import { pulse } from './pulse.js';
import { splitLocalePath, BARE_LOCALE } from '$lib/config/localePath.js';

/** [bucket, kind, host or utm_source patterns] — first match wins. */
const SOURCES = /** @type {const} */ ([
  ['chatgpt', 'ai', /(^|\.)(chatgpt\.com|chat\.openai\.com|openai\.com)$/],
  ['perplexity', 'ai', /(^|\.)perplexity\.ai$/],
  ['claude', 'ai', /(^|\.)claude\.ai$/],
  ['gemini', 'ai', /(^|\.)gemini\.google\.com$|^gemini$/],
  ['copilot', 'ai', /(^|\.)copilot\.microsoft\.com$|^copilot/],
  ['deepseek', 'ai', /(^|\.)deepseek\.com$/],
  ['mistral', 'ai', /(^|\.)(chat\.)?mistral\.ai$/],
  ['meta_ai', 'ai', /(^|\.)meta\.ai$/],
  ['grok', 'ai', /(^|\.)grok\.com$/],
  ['you', 'ai', /(^|\.)you\.com$/],
  ['google', 'search', /(^|\.)google\.[a-z.]+$/],
  ['bing', 'search', /(^|\.)bing\.com$/],
  ['duckduckgo', 'search', /(^|\.)duckduckgo\.com$/],
  ['yandex', 'search', /(^|\.)yandex\.[a-z.]+$|(^|\.)ya\.ru$/],
  ['naver', 'search', /(^|\.)naver\.com$/],
  ['baidu', 'search', /(^|\.)baidu\.com$/],
  ['yahoo', 'search', /(^|\.)yahoo\.[a-z.]+$/],
  ['ecosia', 'search', /(^|\.)ecosia\.org$/],
  ['brave', 'search', /(^|\.)search\.brave\.com$/],
  ['facebook', 'social', /(^|\.)(facebook\.com|fb\.com|fb\.me)$/],
  ['instagram', 'social', /(^|\.)instagram\.com$/],
  ['x', 'social', /(^|\.)(x\.com|twitter\.com|t\.co)$/],
  ['whatsapp', 'social', /(^|\.)(whatsapp\.com|wa\.me)$/],
  ['telegram', 'social', /(^|\.)(t\.me|telegram\.org)$/],
  ['linkedin', 'social', /(^|\.)(linkedin\.com|lnkd\.in)$/],
  ['reddit', 'social', /(^|\.)reddit\.com$/],
  ['youtube', 'social', /(^|\.)(youtube\.com|youtu\.be)$/],
  ['tiktok', 'social', /(^|\.)tiktok\.com$/],
  ['wikipedia', 'site', /(^|\.)wikipedia\.org$/],
  ['1lev1', 'site', /(^|\.)1lev1\.com$/]
]);

/** The page, as a name: `/` → about, `/hascama` → hascama. */
const PAGES = { '/': 'about', '/about': 'about', '/hascama': 'hascama', '/love': 'love', '/quotes': 'quotes', '/home': 'movement' };

/**
 * @param {string} referrer   document.referrer
 * @param {string | null} utm utm_source, if any
 * @param {string} ownHost
 * @returns {{ source: string, kind: string }}
 */
export function classify(referrer, utm, ownHost) {
  const tag = (utm ?? '').trim().toLowerCase();
  let host = '';
  try {
    host = referrer ? new URL(referrer).hostname.toLowerCase() : '';
  } catch {
    host = '';
  }
  if (host === ownHost) host = '';
  // utm_source first: it is how AI answers mark links that carry no referrer.
  for (const candidate of [tag, host]) {
    if (!candidate) continue;
    for (const [source, kind, re] of SOURCES) if (re.test(candidate)) return { source, kind };
  }
  if (host) return { source: 'other', kind: 'site' };
  if (tag) return { source: 'other_tagged', kind: 'tagged' };
  return { source: 'direct', kind: 'direct' };
}

const FLAG = 'agreement_arrived';

/** Send `agreement_arrive` once per tab; later navigations are not arrivals. */
export function reportArrival() {
  try {
    if (typeof window === 'undefined' || sessionStorage.getItem(FLAG)) return;
    sessionStorage.setItem(FLAG, '1');
    const url = new URL(window.location.href);
    const { code, path } = splitLocalePath(url.pathname);
    const { source, kind } = classify(
      document.referrer,
      url.searchParams.get('utm_source'),
      url.hostname
    );
    pulse('agreement_arrive', {
      source,
      kind,
      lang: code ?? BARE_LOCALE,
      page: PAGES[/** @type {keyof typeof PAGES} */ (path.replace(/\/+$/, '') || '/')] ?? 'other'
    });
  } catch {
    // analytics must never break the page
  }
}
