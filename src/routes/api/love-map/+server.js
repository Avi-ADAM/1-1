import { json } from '@sveltejs/kit';
import { UPSTREAM_LOVE_MAP_URL, UPSTREAM_SIGNERS_URL } from '$lib/func/loveMap.js';

// Same-origin proxy for 1lev1.com's signer counts, so the map and the
// movement strip work from any page (and from localhost) without CORS.
// Kept for a minute in memory and at the edge, like the upstream answer.
const TTL_MS = 60_000;
let cached = null;
let cachedAt = 0;
let signers = null;

/** How many people signed. The last known number when upstream is slow or down. */
async function countSigners(fetch) {
  try {
    const res = await fetch(UPSTREAM_SIGNERS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'list' }),
      signal: AbortSignal.timeout(6000)
    });
    if (!res.ok) throw new Error(`upstream ${res.status}`);
    signers = (await res.json())?.data?.chezins?.meta?.pagination?.total ?? signers;
  } catch (e) {
    console.error('[api/love-map] signers:', e);
  }
  return signers;
}

export async function GET({ fetch, setHeaders }) {
  setHeaders({ 'cache-control': 'public, max-age=60, s-maxage=60' });

  if (cached && Date.now() - cachedAt < TTL_MS) return json(cached);

  try {
    const [res, people] = await Promise.all([fetch(UPSTREAM_LOVE_MAP_URL), countSigners(fetch)]);
    if (!res.ok) throw new Error(`upstream ${res.status}`);
    const body = await res.json();
    cached = { countries: body.countries ?? [], signers: people };
    cachedAt = Date.now();
    return json(cached);
  } catch (e) {
    console.error('[api/love-map]', e);
    // A stale answer beats an empty map.
    if (cached) return json(cached);
    return json({ countries: [] }, { status: 502 });
  }
}
