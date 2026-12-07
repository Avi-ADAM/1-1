/**
 * Our own analytics on the agreement site: the Umami at pulse.1lev1.com, the
 * same website as www.1lev1.com, so the whole way in (home → declaration →
 * this site → signature → account) reads on one dashboard. Until this, every
 * signature made here was invisible there: the form posts to
 * www.1lev1.com/api/chezin from this page, and the 1lev1.com funnel counted 0
 * signatures while people signed (1.0main
 * docs/inprogress/PLAN_CONVERSION_FUNNEL.md §5.1, §5.2 M0).
 *
 * Paths go out under `/agreement` (`/agreement/hascama`, `/agreement/es/hascama`),
 * so this site's `/hascama` never merges with 1lev1.com's `/hascama`.
 *
 * The allow-list is the privacy guarantee, as on 1lev1.com: an event or a
 * property that is not listed is dropped, and a value must be a short
 * lowercase identifier, a number or a boolean — a name or an email cannot
 * leave, whatever a call site passes. The query and the hash are stripped
 * twice (the script's own flags, then `beforeSend`), because the links into
 * this site carry `?return=` and `?by=`.
 *
 * Never throws and never awaits: analytics must not be able to break a click.
 */

/** @type {Readonly<Record<string, readonly string[]>>} event → allowed property keys */
export const EVENTS = Object.freeze({
  /** The agreement form was shown. `from` = signatureSource(): agreement_from_main | agreement_direct | sister. */
  agreement_view: ['from'],
  /** Pressed sign. */
  agreement_sign_try: ['from'],
  /** The form stopped them, and where: name | email | countries | already | error. */
  agreement_sign_invalid: ['field'],
  /** /api/chezin accepted the signature. `back` = where it sends them: main | sister | agent | stay. */
  agreement_sign_ok: ['from', 'back'],
  /**
   * Once per tab, where the visit came from ($lib/func/arrival.js): `source`
   * a bucket (google | chatgpt | facebook | direct ...), `kind` search | ai |
   * social | site | tagged | direct, `lang` the page's language, `page` about | hascama | ...
   */
  agreement_arrive: ['source', 'kind', 'lang', 'page']
});

/** The 1lev1.com website in our Umami. Public by nature: it is in every page. */
export const PULSE_WEBSITE_ID = '90036726-6c43-46dd-978d-cd2f1122e54e';
export const PATH_PREFIX = '/agreement';
const BEFORE_SEND_GLOBAL = '__pulseBeforeSend';

const MAX_VALUE_LEN = 32;
const SAFE_STRING = /^[a-z0-9_-]+$/;

/**
 * @param {string} name
 * @param {Record<string, unknown>} [props]
 * @returns {Record<string, string | number | boolean> | null}
 */
export function sanitize(name, props = {}) {
  const allowed = EVENTS[name];
  if (!allowed) return null;
  /** @type {Record<string, string | number | boolean>} */
  const out = {};
  for (const key of allowed) {
    const v = props?.[key];
    if (typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) out[key] = v;
    else if (typeof v === 'string' && v.length <= MAX_VALUE_LEN && SAFE_STRING.test(v)) out[key] = v;
  }
  return out;
}

/**
 * Events fired before the deferred script defined `window.umami`. They wait
 * here and go out from its `load`. Capped, for a script that never loads.
 * @type {Array<[string, Record<string, string | number | boolean>]>}
 */
const pending = [];
const MAX_PENDING = 20;

function umamiTracker() {
  const umami = /** @type {any} */ (globalThis).umami;
  return umami && typeof umami.track === 'function' ? umami : null;
}

export function flushPulse() {
  try {
    const umami = umamiTracker();
    if (!umami) return;
    for (const [name, data] of pending.splice(0)) umami.track(name, data)?.catch?.(() => {});
  } catch {
    // swallowed on purpose: see the header
  }
}

/**
 * @param {keyof typeof EVENTS} name
 * @param {Record<string, unknown>} [props]
 */
export function pulse(name, props) {
  try {
    const data = sanitize(name, props);
    if (!data || typeof document === 'undefined') return;
    const umami = umamiTracker();
    if (umami) umami.track(name, data)?.catch?.(() => {});
    else if (document.querySelector('script[data-pulse]') && pending.length < MAX_PENDING) pending.push([name, data]);
  } catch {
    // swallowed on purpose: see the header
  }
}

/**
 * `/hascama` → `/agreement/hascama`, for a path or a full address (the
 * tracker sends the full address; the query is already gone).
 * @param {string} value
 */
function underPrefix(value) {
  const absolute = /^https?:\/\//i.test(value);
  const url = new URL(value, 'https://agreement.1lev1.com');
  const path =
    url.pathname === PATH_PREFIX || url.pathname.startsWith(`${PATH_PREFIX}/`)
      ? url.pathname
      : `${PATH_PREFIX}${url.pathname === '/' ? '' : url.pathname}`;
  return absolute ? `${url.origin}${path}` : path;
}

/**
 * Umami's `data-before-send` hook: no query or hash on the page or the
 * referrer, and this site's pages under `/agreement`. A payload that cannot be
 * cleaned is not sent at all.
 * @param {string} _type
 * @param {{ url?: string, referrer?: string }} payload
 */
export function beforeSend(_type, payload) {
  try {
    for (const key of /** @type {const} */ (['url', 'referrer'])) {
      const v = payload?.[key];
      if (typeof v === 'string') payload[key] = v.replace(/[?#].*$/, '');
    }
    if (typeof payload?.url === 'string' && payload.url) payload.url = underPrefix(payload.url);
    return payload;
  } catch {
    return false;
  }
}

/**
 * Add the tracker once. Its `data-domains` sends nothing from any host but
 * agreement.1lev1.com, so local runs and previews stay out of the dashboard.
 */
export function loadPulse({ websiteId = PULSE_WEBSITE_ID, src = 'https://pulse.1lev1.com/p.js' } = {}) {
  if (typeof document === 'undefined' || !websiteId) return;
  if (document.querySelector('script[data-pulse]')) return;
  /** @type {any} */ (globalThis)[BEFORE_SEND_GLOBAL] = beforeSend;
  const s = document.createElement('script');
  s.defer = true;
  s.src = src;
  s.dataset.pulse = '';
  s.dataset.websiteId = websiteId;
  s.dataset.domains = 'agreement.1lev1.com';
  s.dataset.excludeSearch = 'true';
  s.dataset.excludeHash = 'true';
  s.dataset.doNotTrack = 'true';
  s.dataset.beforeSend = BEFORE_SEND_GLOBAL;
  s.addEventListener('load', flushPulse);
  document.head.appendChild(s);
}
