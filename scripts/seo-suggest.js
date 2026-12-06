#!/usr/bin/env node
/**
 * What do speakers of a language actually type? Google Autocomplete, per seed.
 *
 *   node scripts/seo-suggest.js <lang> "<seed>" ["<seed>" ...]
 *   node scripts/seo-suggest.js he "הצהרת שלום" "עצומה לשלום"
 *
 * Prints each seed's suggestions; a seed with no suggestions is a phrase few
 * people search. Used by the `seo-locale` skill to choose the phrases in
 * translations/<lang>/seo.json. Sends only the seed phrases and the language
 * code — nothing about the site or its readers.
 */
const [lang, ...seeds] = process.argv.slice(2);
if (!lang || !seeds.length) {
  console.error('usage: node scripts/seo-suggest.js <lang> "<seed>" ...');
  process.exit(2);
}

for (const seed of seeds) {
  const url =
    'https://suggestqueries.google.com/complete/search?client=firefox' +
    `&hl=${encodeURIComponent(lang)}&q=${encodeURIComponent(seed)}`;
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const [, suggestions = []] = await res.json();
    console.log(`\n${seed}  (${suggestions.length})`);
    for (const s of suggestions) console.log(`  ${s}`);
  } catch (e) {
    console.log(`\n${seed}  (failed: ${e.message})`);
  }
  await new Promise((r) => setTimeout(r, 300));
}
