import { INDEXED_PATHS, alternates } from '$lib/config/seo.js';

/**
 * Every language version of every page as its own entry, each listing all
 * of its alternates — the shape Google asks for: "each language version must
 * list itself and all other language versions".
 *
 * No <lastmod>: it used to be today's date on every request, which tells a
 * crawler nothing and teaches it to ignore the field. <priority> and
 * <changefreq> are ignored by Google, so they are gone too.
 */
export async function GET() {
  const urls = INDEXED_PATHS.flatMap((path) => {
    const set = alternates(path);
    const links = set
      .map(
        ({ hreflang, href }) =>
          `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}" />`
      )
      .join('\n');

    return set
      .filter(({ hreflang }) => hreflang !== 'x-default')
      .map(
        ({ href }) => `  <url>
    <loc>${href}</loc>
${links}
  </url>`
      );
  }).join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml',
      // s-maxage lets Vercel's CDN keep it: without it every request rebuilt the
      // ~2.6 MB file in a function (Fast Origin Transfer).
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800'
    }
  });
}
