import { loadCounts } from '$lib/func/loveMap.js';
import { splitLocalePath } from '$lib/config/localePath.js';
import { indexDoc, languageDoc } from '$lib/seo/llms.js';

/**
 * /llms.txt — the English index of the site and its languages.
 * /<code>/llms.txt — one language, in that language (rerouted here by hooks.js).
 */
export async function GET({ url, fetch }) {
  const counts = await loadCounts(fetch);
  const { code } = splitLocalePath(url.pathname);
  const body = code ? languageDoc(code, counts) : indexDoc(counts);
  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      // s-maxage: kept at Vercel's CDN, so crawlers don't rebuild it every time.
      // The signer counts in it can be up to a day old.
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800'
    }
  });
}
