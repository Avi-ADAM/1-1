#!/usr/bin/env node
/**
 * Check every locale's search setup.
 *
 *   npm run seo:check            all languages
 *   npm run seo:check -- he es   only these
 *
 * For each translations/<code>/seo.json:
 *  - every concept key is one of $lib/seo/concepts.js, with at least one phrase
 *  - every page key is an indexed page
 *  - title ≤ TITLE_MAX and description ≤ DESCRIPTION_MAX characters
 *  - a page's title and description each contain a phrase of one of its
 *    concepts (case-insensitive), so the page actually targets them
 *  - no two pages share a title
 * Then lists the languages with no seo.json yet (they still work: their
 * titles are composed from their copy — they just target no researched terms).
 *
 * Exits 1 on an invalid file (bad key, missing phrase); length and coverage
 * are warnings, so this can gate CI without blocking on research in progress.
 */
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { LANGUAGES } from '../src/lib/config/locales.js';
import {
  CONCEPT_IDS,
  PAGE_CONCEPTS,
  TITLE_MAX,
  DESCRIPTION_MAX
} from '../src/lib/seo/concepts.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tdir = join(root, 'src/lib/translations');
const only = process.argv.slice(2);

let failed = false;
const missing = [];

/** Characters as a reader counts them, not UTF-16 units. */
const len = (s) => [...s].length;

for (const { code, name } of LANGUAGES) {
  if (only.length && !only.includes(code)) continue;
  const file = join(tdir, code, 'seo.json');
  if (!existsSync(file)) {
    missing.push(code);
    continue;
  }

  const errors = [];
  const warnings = [];
  let seo;
  try {
    seo = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    console.log(`✗ ${code} (${name}): invalid JSON — ${e.message}`);
    failed = true;
    continue;
  }

  const concepts = seo.concepts ?? {};
  for (const [id, phrases] of Object.entries(concepts)) {
    if (!CONCEPT_IDS.includes(id)) errors.push(`unknown concept "${id}"`);
    if (!Array.isArray(phrases) || !phrases.length || phrases.some((p) => !p?.trim()))
      errors.push(`concept "${id}" needs at least one phrase`);
  }
  const absent = CONCEPT_IDS.filter((id) => !concepts[id]);
  if (absent.length) warnings.push(`no phrases yet for: ${absent.join(', ')}`);

  const titles = new Map();
  for (const [path, page] of Object.entries(seo.pages ?? {})) {
    if (!PAGE_CONCEPTS[path]) {
      errors.push(`unknown page "${path}"`);
      continue;
    }
    const phrases = PAGE_CONCEPTS[path]
      .flatMap((id) => concepts[id] ?? [])
      .concat(seo.local ?? [])
      .map((p) => p.toLowerCase());
    const has = (text) => phrases.some((p) => text.toLowerCase().includes(p));

    for (const field of ['title', 'description']) {
      const text = page[field];
      if (!text) continue;
      const max = field === 'title' ? TITLE_MAX : DESCRIPTION_MAX;
      if (len(text) > max) warnings.push(`${path} ${field} is ${len(text)} chars (> ${max})`);
      if (phrases.length && !has(text))
        warnings.push(`${path} ${field} contains none of its concepts' phrases`);
    }
    if (page.title) {
      if (titles.has(page.title)) errors.push(`${path} repeats the title of ${titles.get(page.title)}`);
      titles.set(page.title, path);
    }
  }

  if (errors.length) failed = true;
  const mark = errors.length ? '✗' : warnings.length ? '!' : '✓';
  console.log(`${mark} ${code} (${name})`);
  for (const e of errors) console.log(`    error: ${e}`);
  for (const w of warnings) console.log(`    warn:  ${w}`);
}

if (missing.length) {
  console.log(`\nNo seo.json yet (${missing.length}): ${missing.join(' ')}`);
}

process.exit(failed ? 1 : 0);
