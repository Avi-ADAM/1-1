import { loadCounts } from '$lib/func/loveMap.js';
import { fullDoc } from '$lib/seo/llms.js';

/** /llms-full.txt — the index and every language's text, in one file. */
export async function GET({ fetch }) {
  const counts = await loadCounts(fetch);
  return new Response(fullDoc(counts), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=3600'
    }
  });
}
