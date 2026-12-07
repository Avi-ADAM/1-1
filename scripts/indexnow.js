#!/usr/bin/env node
/**
 * Tell Bing (and, through IndexNow, Yandex, Naver, Seznam, Yep) that pages
 * changed, so they recrawl now rather than in weeks. Bing's index is what
 * ChatGPT search and Copilot answer from, which is why this matters here.
 *
 *   node scripts/indexnow.js              every page in every language
 *   node scripts/indexnow.js he es        every page in these languages
 *   node scripts/indexnow.js --dry he     list the URLs, send nothing
 *
 * Run it after a deploy that changed what pages say (copy, titles, a new
 * language), not after every deploy: IndexNow is for changed pages, and
 * resubmitting unchanged ones gets a site throttled.
 *
 * The URLs come from the live sitemap, so only deployed pages are sent. The
 * key is public by design: IndexNow checks that SITE/KEY.txt (in static/)
 * holds it, which proves the submitter controls the site.
 */
const SITE = 'https://agreement.1lev1.com';
const KEY = '5ee1915ee379796a1d21e0666662c611';

const args = process.argv.slice(2);
const dry = args.includes('--dry');
const langs = args.filter((a) => !a.startsWith('--'));

const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
let urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

if (langs.length) {
  // English has no prefix: its pages are the ones without a language segment.
  urls = urls.filter((u) => {
    const seg = new URL(u).pathname.split('/')[1];
    const code = /^[a-z]{2,3}$/.test(seg) ? seg : 'en';
    return langs.includes(code);
  });
}
if (!urls.length) {
  console.error('No URLs to send.');
  process.exit(1);
}

if (dry) {
  console.log(urls.join('\n'));
  console.log(`\n${urls.length} URLs (not sent)`);
  process.exit(0);
}

const keyRes = await fetch(`${SITE}/${KEY}.txt`);
if (!keyRes.ok || (await keyRes.text()).trim() !== KEY) {
  console.error(`${SITE}/${KEY}.txt is not live yet: deploy first.`);
  process.exit(1);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: new URL(SITE).host,
    key: KEY,
    keyLocation: `${SITE}/${KEY}.txt`,
    urlList: urls
  })
});
// 200 = received; 202 = received, key still being checked.
console.log(`${res.status} ${res.statusText}: ${urls.length} URLs`);
if (res.status >= 300) {
  console.log(await res.text());
  process.exit(1);
}
