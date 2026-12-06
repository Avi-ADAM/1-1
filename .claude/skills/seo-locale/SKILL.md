---
name: seo-locale
description: Research what speakers of one site language actually search for about peace, non-violence and petitions, and write that language's src/lib/translations/<code>/seo.json (search phrases per concept + a title and description per page). Use when asked to do SEO / keywords for a language, to add search terms for a new language, or to improve how the agreement ranks in a given language.
---

# SEO for one language

The site gives every language its own URL (`/es/hascama`) and builds canonical,
hreflang, sitemap and JSON-LD for all of them automatically. What a language
needs on top is **its own search phrases**: not translations of the English
ones, but what its speakers type. Those live in
`src/lib/translations/<code>/seo.json`. Read `docs/seo-plan.md` once for why.

## Inputs
- The language code (see `src/lib/config/locales.js`). One language per run.
- The concepts to cover: `src/lib/seo/concepts.js` (`CONCEPTS`, each with an
  English description of the intent) and the pages each one targets
  (`PAGE_CONCEPTS`).
- Examples: `src/lib/translations/en/seo.json`, `src/lib/translations/he/seo.json`.
- What the pages say in that language: `translations/<code>/love.json`
  (`site_title`, `hascama.headline`, `card_*`), `about.json`, `quotes.json`.
  Titles must describe what the page really is.

## Steps
1. **Seeds.** For every concept, write 2–4 ways a native speaker would phrase
   that intent in a search box — everyday words, not a literal translation of
   the English. Add terms that exist only in this language or culture (they go
   in `local`).
2. **Check them against real searches:**
   ```
   node scripts/seo-suggest.js <code> "<seed 1>" "<seed 2>" ...
   ```
   A seed that comes back with suggestions is searched; one with none is
   rarely searched. Follow promising suggestions with a second round. Drop
   suggestions about something else (a song, a legal form, a news event).
   Scripts with no spaces between words (zh, ja, th, my, km) work the same.
3. **Choose** per concept 1–3 phrases, the most searched first. Prefer phrases
   with suggestions; keep one natural phrase even if it has none, so every
   concept has a phrase.
4. **Write the page pairs** in `pages` for `/`, `/hascama`, `/love`, `/quotes`,
   `/home`:
   - `title` ≤ 60 characters, ends with ` | 1💗1`, starts with the phrase of
     the page's first concept.
   - `description` ≤ 160 characters, one or two plain sentences that contain a
     phrase of the page's concepts and say what the reader can do there.
   - True to the page; no stuffing, no counts that will go stale ("hundreds",
     not "237"), no claims the page doesn't make.
5. **Check:** `npm run seo:check -- <code>` must print `✓`. Fix every warning
   unless the language really has no searched phrase for a concept.
6. **See it:** with the dev server running (`preview_start` name `dev`),
   `curl -s -H "Accept: text/html" http://localhost:5973/<code>/hascama | grep -o '<title>[^<]*'`.
7. **Commit** only `src/lib/translations/<code>/seo.json` (other sessions share
   this folder — never `git add -A`), message like
   `Add <Language> search phrases and page titles (seo.json)`, and push to main.

## Notes
- Do not add `<meta name="keywords">` or hidden text: Google ignores the one
  and penalises the other. The phrases reach the page through the title,
  description and JSON-LD `keywords`.
- If a phrase belongs in the visible copy too (a headline in `love.json`),
  propose that change to the user rather than making it here — the copy is
  shared by the whole page.
- Model-written phrases are a starting point; for the big languages, ask the
  user to have a native speaker look at them.
