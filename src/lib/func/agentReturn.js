/**
 * The way back to an agent-prepared signup on 1lev1.com.
 *
 * 1lev1.com can prepare a signup for someone on behalf of their AI agent: one
 * screen, /hascama?agent=<token>, with their details filled in and the password
 * on the same page. That screen links here to read and sign the extended
 * agreement, with `return=<that screen's address>`. Once the person has signed
 * here, they go back to it — the same token, so the same prefilled form — to
 * choose their password and finish.
 *
 * `return` comes from a URL anyone can write, so it is followed only when it is
 * exactly that screen on a 1lev1.com host: https, no credentials, path
 * /hascama, an `agent` parameter. Anything else gets `null`, and the caller
 * keeps its ordinary way back. The only thing added is `full=<signatory row>`;
 * everything already in the address (the token, the page's own return nonce)
 * is passed through untouched. 1lev1.com checks that row itself before it
 * counts it as the person's extended signature.
 *
 * A local return address is accepted only while this site itself runs
 * locally, so a development setup can test the loop and production cannot be
 * pointed at a machine.
 *
 * @param {string | null | undefined} returnParam the raw `return` parameter
 * @param {string | number} chezinId the signatory row just created here
 * @param {{ hostname: string }} [here] this page's location (tests pass one)
 * @returns {string | null}
 */
export function agentReturnUrl(returnParam, chezinId, here = globalThis.location) {
  if (!returnParam || chezinId == null || chezinId === '') return null;
  let url;
  try {
    url = new URL(returnParam);
  } catch {
    return null;
  }
  if (url.username || url.password) return null;

  const isLocal = (/** @type {string} */ h) => h === 'localhost' || h === '127.0.0.1';
  const local = !!here && isLocal(here.hostname) && isLocal(url.hostname);
  const ours =
    url.protocol === 'https:' &&
    url.port === '' &&
    (url.hostname === '1lev1.com' || url.hostname.endsWith('.1lev1.com'));
  if (!ours && !(local && (url.protocol === 'http:' || url.protocol === 'https:'))) return null;

  if (url.pathname !== '/hascama' || !url.searchParams.get('agent')) return null;

  url.searchParams.set('full', String(chezinId));
  return url.href;
}
