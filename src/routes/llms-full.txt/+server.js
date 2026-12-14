import { loadCounts } from '$lib/func/loveMap.js';
import { fullDoc } from '$lib/seo/llms.js';

/** /llms-full.txt — the index and every language's text, in one file. */
export async function GET({ fetch }) {
  const counts = await loadCounts(fetch);
  return new Response(fullDoc(counts), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      // s-maxage: kept at Vercel's CDN, so crawlers don't rebuild it every time.
      // The signer counts in it can be up to a day old.
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800'
    }
  });
}
