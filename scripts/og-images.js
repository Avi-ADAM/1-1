#!/usr/bin/env node
/**
 * The share card (og:image) of every language: static/og/<code>.jpg,
 * 1200×630, with the agreement's headline, the site's name and the "sign"
 * button in that language — so a link shared in Persian previews in Persian.
 *
 *   node scripts/og-images.js            every language
 *   node scripts/og-images.js he es ja   only these
 *
 * Renders an HTML card per language with headless Microsoft Edge or Google
 * Chrome (set BROWSER=<path> to use another), so every script is drawn by a
 * real text engine with the language's own font (`font` in locales.js).
 * Run it again after changing a headline, a button or a language.
 */
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  mkdtempSync,
  rmSync,
  statSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LANGUAGES } from '../src/lib/config/locales.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tdir = join(root, 'src/lib/translations');
const out = join(root, 'static/og');

const BROWSERS = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/microsoft-edge'
].filter(Boolean);
const browser = BROWSERS.find((p) => existsSync(p));
if (!browser) {
  console.error('No Edge or Chrome found; set BROWSER=<path to the executable>.');
  process.exit(1);
}

const read = (code, name) => {
  const p = join(tdir, code, `${name}.json`);
  return JSON.parse(readFileSync(existsSync(p) ? p : join(tdir, 'en', `${name}.json`), 'utf8'));
};

const esc = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** @param {typeof LANGUAGES[number]} l */
function card(l) {
  const love = read(l.code, 'love');
  const about = read(l.code, 'about');
  const fonts = ['Rubik:wght@500;700', l.font && `${l.font.replace(/ /g, '+')}:wght@500;700`]
    .filter(Boolean)
    .map((f) => `family=${f}`)
    .join('&');
  const family = [l.font && `'${l.font}'`, "'Rubik'", "'Segoe UI'", 'system-ui', 'sans-serif']
    .filter(Boolean)
    .join(', ');
  const lh = Math.max(l.lineHeight ?? 0, 1.22);

  return `<!doctype html>
<html lang="${l.htmlLang}" dir="${l.dir}">
<head>
<meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?${fonts}&display=block" rel="stylesheet">
<style>
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
  body {
    font-family: ${family};
    color: #fff;
    background:
      radial-gradient(ellipse 70% 90% at 85% 15%, rgba(236, 72, 153, .45), transparent 60%),
      radial-gradient(ellipse 70% 80% at 10% 95%, rgba(139, 92, 246, .45), transparent 60%),
      #0b0612;
    box-sizing: border-box;
    padding: 64px 80px 56px;
    display: flex; flex-direction: column;
  }
  .bg { position: fixed; inset: 0; overflow: hidden; pointer-events: none; }
  .heart {
    position: absolute; inset-inline-end: -40px; bottom: -120px;
    font-size: 520px; opacity: .10; line-height: 1;
    font-family: 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif;
  }
  .brand { font-size: 44px; font-weight: 700; letter-spacing: 1px; direction: ltr; align-self: flex-start; }
  .brand span { font-family: 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif; }
  .site { margin-top: 10px; font-size: 30px; font-weight: 500; color: #f9a8d4; }
  main { flex: 1; min-height: 0; overflow: hidden; display: flex; align-items: center; padding: 12px 0; box-sizing: border-box; }
  h1 { margin: 0; font-weight: 700; line-height: ${lh}; text-wrap: balance; }
  footer { display: flex; align-items: center; justify-content: space-between; gap: 24px; }
  .cta {
    background: linear-gradient(90deg, #ec4899, #8b5cf6);
    border-radius: 999px; padding: 16px 40px; font-size: 32px; font-weight: 700;
    box-shadow: 0 10px 30px rgba(236, 72, 153, .35); white-space: nowrap;
  }
  .url { font-size: 26px; color: rgba(255,255,255,.7); direction: ltr; font-family: 'Rubik', 'Segoe UI', sans-serif; }
</style>
</head>
<body>
  <div class="bg"><div class="heart">💗</div></div>
  <div class="brand">1<span>💗</span>1</div>
  <div class="site">${esc(love.site_title)}</div>
  <main><h1 id="h">${esc(love.hascama?.headline ?? about.heroSubtitle)}</h1></main>
  <footer>
    <div class="cta">${esc(about.ctaButton)}</div>
    <div class="url">agreement.1lev1.com</div>
  </footer>
  <script>
    // The largest size at which the headline fits its box.
    document.fonts.ready.then(() => {
      const h = document.getElementById('h');
      const box = h.parentElement;
      for (let s = 76; s >= 30; s -= 2) {
        h.style.fontSize = s + 'px';
        if (h.scrollHeight <= box.clientHeight && h.scrollWidth <= box.clientWidth) break;
      }
    });
  </script>
</body>
</html>`;
}

/** Wait until the file exists and has stopped growing. */
async function settled(file, ms = 30_000) {
  let last = -1;
  for (const end = Date.now() + ms; Date.now() < end; ) {
    const size = existsSync(file) ? statSync(file).size : -1;
    if (size > 0 && size === last) return true;
    last = size;
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
}

const only = process.argv.slice(2);
const langs = only.length ? LANGUAGES.filter((l) => only.includes(l.code)) : LANGUAGES;
mkdirSync(out, { recursive: true });
const work = mkdtempSync(join(tmpdir(), 'og-'));

try {
  for (const l of langs) {
    const html = join(work, `${l.code}.html`);
    writeFileSync(html, card(l));
    const file = join(out, `${l.code}.jpg`);
    rmSync(file, { force: true });
    execFileSync(
      browser,
      [
        '--headless=new',
        '--no-first-run',
        '--disable-gpu',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        '--window-size=1200,630',
        '--virtual-time-budget=8000',
        `--user-data-dir=${join(work, 'profile')}`,
        `--screenshot=${file}`,
        pathToFileURL(html).href
      ],
      { stdio: 'ignore', timeout: 60_000 }
    );
    // Edge on Windows may hand the job to a background process and return
    // before the image is written.
    const ok = await settled(file);
    console.log(ok ? `✓ ${l.code}` : `✗ ${l.code} (no image)`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
