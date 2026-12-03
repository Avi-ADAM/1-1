#!/usr/bin/env node
/**
 * Compare every locale against English and report what is missing.
 *
 *   npm run i18n:check
 *
 * Checks, for each language in LANGUAGES:
 *  - translations/<code>/love.json exists and has every key of en/love.json
 *    (and no keys English doesn't have)
 *  - translations/<code>/about.json exists and has every field of en/about.json
 *
 * Exits with code 1 when anything required is missing, so it can gate CI.
 */
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { LANGUAGES } from '../src/lib/config/locales.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tdir = join(root, 'src/lib/translations');

/** Flatten nested JSON into dotted keys. */
function flatKeys(obj, prefix = '') {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? flatKeys(v, `${prefix}${k}.`)
      : [`${prefix}${k}`]
  );
}

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const enLove = new Set(flatKeys(readJson(join(tdir, 'en/love.json'))));
const enAbout = Object.keys(readJson(join(tdir, 'en/about.json')));

let failed = false;
const rows = [];

for (const { code, name } of LANGUAGES) {
  const problems = [];
  const lovePath = join(tdir, code, 'love.json');

  if (!existsSync(lovePath)) {
    problems.push('love.json missing');
  } else {
    const keys = new Set(flatKeys(readJson(lovePath)));
    const missing = [...enLove].filter((k) => !keys.has(k));
    const extra = [...keys].filter((k) => !enLove.has(k));
    if (missing.length) problems.push(`love.json missing ${missing.length}: ${missing.join(', ')}`);
    if (extra.length) problems.push(`love.json extra (unused?) ${extra.length}: ${extra.join(', ')}`);
  }

  const aboutPath = join(tdir, code, 'about.json');
  if (!existsSync(aboutPath)) {
    problems.push('about.json missing (falls back to Hebrew)');
  } else {
    const about = readJson(aboutPath);
    const missing = enAbout.filter((k) => !(k in about));
    if (missing.length) problems.push(`about.json missing ${missing.length}: ${missing.join(', ')}`);
  }

  const hasCountries = existsSync(join(tdir, code, 'countries.json'));
  const required = problems.filter((p) => !p.startsWith('love.json extra'));
  if (required.length) failed = true;

  rows.push({ code, name, problems, hasCountries });
}

for (const { code, name, problems, hasCountries } of rows) {
  const mark = problems.some((p) => !p.startsWith('love.json extra')) ? '✗' : '✓';
  const note = hasCountries ? '' : '  (countries: English)';
  console.log(`${mark} ${code.padEnd(4)} ${name}${note}`);
  for (const p of problems) console.log(`      - ${p}`);
}

console.log(
  `\n${LANGUAGES.length} languages, ${enLove.size} love.json keys, ${enAbout.length} about fields.`
);
process.exit(failed ? 1 : 0);
