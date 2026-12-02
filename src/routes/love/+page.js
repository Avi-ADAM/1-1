import { loadCounts } from '$lib/func/loveMap.js';

// Signer counts per country, through this site's /api/love-map proxy of
// 1lev1.com's API. Awaited so the first paint already shows the numbers.
export const load = async ({ fetch }) => ({ counts: await loadCounts(fetch) });
