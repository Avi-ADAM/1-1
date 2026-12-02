import { json } from '@sveltejs/kit';
import { UPSTREAM_LOVE_MAP_URL } from '$lib/func/loveMap.js';

// Same-origin proxy for 1lev1.com's signer counts, so the map and the
// movement strip work from any page (and from localhost) without CORS.
// Kept for a minute in memory and at the edge, like the upstream answer.
const TTL_MS = 60_000;
let cached = null;
let cachedAt = 0;

export async function GET({ fetch, setHeaders }) {
  setHeaders({ 'cache-control': 'public, max-age=60, s-maxage=60' });

  if (cached && Date.now() - cachedAt < TTL_MS) return json(cached);

  try {
    const res = await fetch(UPSTREAM_LOVE_MAP_URL);
    if (!res.ok) throw new Error(`upstream ${res.status}`);
    const body = await res.json();
    cached = { countries: body.countries ?? [] };
    cachedAt = Date.now();
    return json(cached);
  } catch (e) {
    console.error('[api/love-map]', e);
    // A stale answer beats an empty map.
    if (cached) return json(cached);
    return json({ countries: [] }, { status: 502 });
  }
}
