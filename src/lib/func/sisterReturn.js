/**
 * The agreement is the entry ticket to the rest of the 1💗1 network.
 *
 * A sister site that needs a signature — consensus.1lev1.com, where signing
 * the agreement is all it takes to take part in a discussion — sends the
 * visitor here with `return=<the page they were on>`. Once they have signed,
 * they go straight back to that page instead of on to the 1lev1.com signup.
 *
 * The signature travels as cookies on .1lev1.com: www.1lev1.com/api/chezin
 * sets them (the signatory id `fpval` httpOnly) when called with credentials,
 * and `rememberSignature` below writes the readable ones as a fallback.
 */

/** Sister sites a signatory may be returned to. www / the bare domain run their own signup flow. */
const SIGNUP_HOSTS = new Set(['1lev1.com', 'www.1lev1.com']);

const isLocal = (/** @type {string} */ h) => h === 'localhost' || h === '127.0.0.1';

/**
 * The page to return to after signing, or `null` to keep the usual flow.
 *
 * `return` comes from a URL anyone can write, so it is followed only to an
 * https page on a 1lev1.com sub-domain other than the signup hosts (or to a
 * local address while this site itself runs locally).
 *
 * @param {string | null | undefined} returnParam the raw `return` parameter
 * @param {{ hostname: string }} [here] this page's location (tests pass one)
 * @returns {string | null}
 */
export function sisterReturnUrl(returnParam, here = globalThis.location) {
  if (!returnParam) return null;
  let url;
  try {
    url = new URL(returnParam);
  } catch {
    return null;
  }
  if (url.username || url.password) return null;

  const local = !!here && isLocal(here.hostname) && isLocal(url.hostname);
  if (local) return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;

  const sister =
    url.protocol === 'https:' &&
    url.port === '' &&
    url.hostname.endsWith('.1lev1.com') &&
    !SIGNUP_HOSTS.has(url.hostname);
  return sister ? url.href : null;
}

/**
 * Where this signature came from. www/api/chezin keeps it, and only someone who
 * was on the way into 1lev1.com (`from=main`) may later get a mail about
 * finishing their signup. Someone who came just to sign does not.
 *
 * @param {string} search the page's query string
 * @returns {'sister' | 'agreement_from_main' | 'agreement_direct'}
 */
export function signatureSource(search = globalThis.location?.search ?? '') {
  const params = new URLSearchParams(search);
  if (sisterReturnUrl(params.get('return'))) return 'sister';
  return params.get('from') === 'main' ? 'agreement_from_main' : 'agreement_direct';
}

/**
 * Write the readable half of the signature on .1lev1.com, so sister sites see
 * who signed even where the credentialed /api/chezin response was not stored.
 * `fpval` is included for that case only: when the server already set it
 * httpOnly, the browser refuses this write and the server's value stands.
 *
 * @param {{ id: string | number, name: string, email: string, countries: (string | number)[] }} sig
 */
export function rememberSignature({ id, name, email, countries }) {
  const host = globalThis.location?.hostname ?? '';
  const onOwnDomain = host === '1lev1.com' || host.endsWith('.1lev1.com');
  const expires = new Date();
  expires.setDate(expires.getDate() + 30);
  const attrs = `; path=/; expires=${expires.toUTCString()}; SameSite=Lax${
    onOwnDomain ? '; domain=.1lev1.com; Secure' : ''
  }`;
  const set = (/** @type {string} */ key, /** @type {string} */ value) => {
    if (value) document.cookie = `${key}=${encodeURIComponent(value)}${attrs}`;
  };
  set('fpval', String(id));
  set('un', name);
  set('email', email);
  set('country', countries.join(','));
}
