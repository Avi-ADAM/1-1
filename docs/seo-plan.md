# תכנית SEO וגילוי ע״י בינה מלאכותית — בכל השפות

המטרה: שאדם שמחפש בגוגל (או שואל צ'אט בינה מלאכותית) בכל אחת מ־75 השפות על הצהרת שלום, אי־אלימות,
עצומה לשלום עולמי וכו' — יגיע להסכמה ויחתום. בונים את זה **פעם אחת** כך שכל שפה מקבלת את זה אוטומטית,
ומאפשרים **התאמה לכל שפה** במילים ובמושגים שבאמת מחפשים בה.

## מצב ביצוע (6.12.2026)

| שלב | מצב |
|---|---|
| 1 — תיקונים טכניים: sitemap לכל שפה, `h1` יחיד, JSON-LD מקושר | ✅ |
| 2 — כתובת לכל שפה `/<lang>/...`, הפניות 301 מ־`?lang=` ומ־`/en/` | ✅ |
| 3 — מושגים (`src/lib/seo/concepts.js`) + `seo.json` לכל שפה + `npm run seo:check` | ✅ |
| 4 — מחקר מילים: `seo.json` לכל 74 השפות (ה־skill `seo-locale`, `scripts/seo-suggest.js`). כמחצית נכתבו בלי נתוני השלמה אוטומטית — כדאי בדיקה של דובר/ת שפת אם | ✅ |
| 5 — שאלות ותשובות בסוף עמוד הבית (`translations/<code>/faq.json`), כ־FAQPage ב־JSON-LD וב־llms.txt: ✅ עברית, אנגלית. שאר השפות — ⏳ (שפה בלי קובץ לא מציגה שאלות) | חלקי |
| 6 — תמונת שיתוף לכל שפה: `static/og/<code>.jpg`, נוצרות ב־`node scripts/og-images.js` (להריץ שוב אחרי שינוי כותרת או כפתור) | ✅ |
| 7 — `robots.txt` מפורש ל־AI, `/llms.txt`, `/<lang>/llms.txt`, `/llms-full.txt` | ✅ · Bing/IndexNow, ויקידאטה, אזכורים — ⏳ (דורש את המשתמש) |
| 8 — מדידה: אירוע `agreement_arrive` (מקור ההגעה, כולל צ'אטים, ושפה) ב־pulse.1lev1.com, ומדריך ב־[seo-measurement.md](seo-measurement.md). IndexNow: `node scripts/indexnow.js` | ✅ |

---

## 1. מה כבר קיים (נבדק בקוד ובאתר החי)

| קיים | איפה |
|---|---|
| רינדור בשרת — גוגל רואה את הטקסט בשפה הנכונה כבר ב־HTML | `hooks.server.js` → `app.html` |
| title / description לכל עמוד ולכל שפה, מורכבים מהתרגומים | [seo.js](../src/lib/config/seo.js) |
| canonical, hreflang לכל 75 השפות + x-default, Open Graph, Twitter | [hooks.server.js](../src/hooks.server.js) |
| JSON-LD מסוג `WebSite` | שם |
| sitemap עם alternates | [sitemap.xml](../src/routes/sitemap.xml/+server.js) |
| robots.txt פתוח לכולם, אימות Google Search Console ו־Bing | `static/robots.txt`, `app.html` |

כלומר הבסיס הטכני טוב. מה שחסר הוא **מילות מפתח מכוונות**, **תוכן שעונה על שאלות**, ו**שכבת ה־AI**.

## 2. ליקויים שנמצאו

1. **מבנה URL של `?lang=xx`.** גוגל מאנדקס את זה, אבל ההמלצה הרווחת (וגם של גוגל לאורך השנים) היא תיקייה לכל שפה:
   `/es/hascama` ולא `/hascama?lang=es`. בנוסף, היום `/` מוגש בשפה לפי cookie / Accept-Language, ואז ה־canonical
   של אותה כתובת משתנה — אם Googlebot יזחל עם Accept-Language אחר, הוא יקבל canonical סותר. היום `/he` הוא רק הפניה
   שמציבה cookie וחוזרת ל־`/`.
2. **ה־sitemap מציג רק את הגרסה האנגלית כ־`<loc>`.** לפי גוגל כל גרסת שפה צריכה `<url>` משלה עם כל ה־alternates.
   היום 5 רשומות; צריכות להיות 5 × 75 = 375.
3. **כמה `<h1>` בעמוד `/hascama`** (הכותרת, "ההצהרה שלי", והאותיות 1💗1). צריך `<h1>` אחד שנושא את מילת המפתח.
4. **אין מילות מפתח בכלל** — הכותרות נגזרות משם האתר ("מפת השלום"), שאיש לא מחפש. אף אחד לא מקליד "Peace Map";
   מקלידים "sign peace pledge", "עצומה לשלום", "平和宣言 署名".
5. **תמונת שיתוף אחת, באנגלית/ללא טקסט**, לכל השפות.
6. **אין `llms.txt`** (404 באתר החי), ואין גרסת טקסט נקייה של ההצהרה ושל הנתונים לסורקים של AI.
7. **הנתונים החיים (כמה הסכימו, מכמה מדינות) מוצגים במפה/גלובוס** — סורק לא בהכרח קורא אותם כטקסט, ודווקא
   מספרים כאלה הם מה שצ'אטים אוהבים לצטט.
8. `lastmod` ב־sitemap הוא תמיד "היום" — גוגל לומד להתעלם ממנו.

## 3. הארכיטקטורה: "פעם אחת, בכל שפה, עם התאמות"

### 3.1 מושגים במקום מילים
קובץ אחד שמגדיר **מושגי חיפוש ניטרליים לשפה** — `src/lib/seo/concepts.js`:

```js
export const CONCEPTS = [
  'peace_declaration',     // הצהרת שלום
  'nonviolence_pledge',    // התחייבות לאי־אלימות
  'world_peace_petition',  // עצומה לשלום עולמי
  'sign_for_peace',        // לחתום על שלום
  'how_to_help_peace',     // איך אני יכול לעזור לשלום
  'non_coercion',          // אי־כפייה / חירות
  'global_ceasefire',      // הפסקת אש עולמית
  'peace_map'              // מפת השלום (המותג)
];
```

### 3.2 קובץ `seo.json` אופציונלי לכל שפה
`src/lib/translations/<code>/seo.json` — ממפה כל מושג לביטויים שבאמת מחפשים **בשפה הזאת**, ומאפשר לדרוס כל דבר:

```json
{
  "concepts": {
    "peace_declaration": ["הצהרת שלום", "אמנת שלום"],
    "world_peace_petition": ["עצומה לשלום", "לחתום על עצומה לשלום"]
  },
  "local": ["אמנה עולמית לשלום", "שלום מלמטה"],
  "pages": {
    "/": { "title": "…", "description": "…", "h1": "…" },
    "/hascama": { "title": "…" }
  },
  "faq": [{ "q": "…", "a": "…" }]
}
```

`local` הוא המקום למושגים שקיימים רק בשפה מסוימת (למשל "אמנה" בעברית, 平和宣言 ביפנית, صلح/سلام בערבית ובפרסית).

### 3.3 סדר הקדימויות ב־`seo.js`
`seo.json` של השפה → תבנית שמורכבת מהמושגים של השפה → ההרכבה של היום מהתרגומים → אנגלית.
כך **שפה חדשה עובדת מהיום הראשון**, ושפה שמישהו השקיע בה מקבלת ניסוח מדויק.

תבניות לדוגמה (גם הן מתורגמות פעם אחת):
- title של `/hascama`: `{{sign_for_peace}} — {{peace_declaration}} | 1💗1`
- description: משפט שמכיל את המושג הראשי + את המספר החי ("כבר 1,240 אנשים מ־63 מדינות").

### 3.4 שמירה על איכות — הרחבה של `npm run i18n:check`
לכל שפה ולכל עמוד: title עד ~60 תווים, description עד ~155, המושג הראשי מופיע ב־title, ב־description וב־h1,
אין title כפול בין עמודים. אזהרה — לא שבירת build.

## 4. שלבים

### שלב 1 — תיקונים טכניים (מהיר, בלי החלטות)
- sitemap: `<url>` לכל שפה × עמוד, `lastmod` אמיתי (תאריך עדכון התוכן).
- `<h1>` יחיד בכל עמוד; שאר הכותרות `h2`/`span`.
- JSON-LD מורחב: `Organization` (עם `sameAs` לרשתות ולוויקידאטה), `WebPage` לכל עמוד, `FAQPage` בעמוד השאלות,
  `CreativeWork` לטקסט ההצהרה עם `inLanguage`, ו־`JoinAction` כ־`potentialAction`.
- נתונים חיים כטקסט רגיל ב־HTML (מוסתר מבחינה עיצובית רק אם צריך, לא `display:none`): "X אנשים מ־Y מדינות".

### שלב 2 — מבנה URL לפי שפה (דורש החלטה שלך)
מעבר ל־`/<lang>/...` עם פרמטר אופציונלי של SvelteKit (`src/routes/[[lang]]/...`):
- `/` = x-default (אנגלית, או בחירת שפה), `/he/`, `/es/hascama` וכו'.
- `?lang=xx` ו־`/he` הישנים → הפניה 301 לכתובת החדשה, כך שקישורים ששותפו ממשיכים לעבוד.
- ה־cookie ממשיך לקבוע את השפה למשתמש, אבל **לא** את התוכן של כתובת עם שפה מפורשת.
- שינוי אחד ב־`localeUrl()` ובניתוב; כל השאר (hreflang, sitemap, canonical) כבר נבנה ממנו.

### שלב 3 — מנגנון המושגים (סעיף 3)
`concepts.js`, טעינת `seo.json` ב־`seo.js`, תבניות, ובדיקת האיכות.

### שלב 4 — מחקר מילות מפתח לכל שפה
- לכל שפה: מועמדים לכל מושג (ניסוח של דובר שפת אם, לא תרגום מילולי), ואז אימות מול
  Google Autocomplete ו־Google Trends בשפה/מדינה, ובחירת 1 ראשי + 2–4 משניים לכל מושג.
- סדר: לפי היקף דוברים ולפי מה ש־Search Console מראה שכבר מביא חשיפות. 15 השפות הראשונות ביסודיות,
  השאר בסבב מהיר יותר.
- **Skill לפרויקט:** `.claude/skills/seo-locale/SKILL.md` — "קח שפה X, הפק מועמדים, אמת בגוגל דרך הדפדפן,
  מלא את `seo.json`, הרץ את הבדיקה". כך כל שפה (וכל שפה חדשה מתכנית השפות) נעשית באותו תהליך, גם ע״י סשן אחר.
- המלצה: דובר/ת שפת אם יעבור על הביטויים בשפות המרכזיות.

### שלב 5 — תוכן שעונה על שאלות
גוגל וצ'אטים מצטטים עמודים שעונים על שאלה, לא סיסמאות.
- **עמוד `/faq` מתורגם:** מה זה? זו עצומה? מי עומד מאחורי זה? זה פוליטי? מה קורה אחרי שחותמים? האם המידע שלי פרטי?
  איך זה שונה מאמנות של מדינות? — כל תשובה פותחת במשפט עובדתי וקצר שאפשר לצטט.
- **פסקת "מה זה" בטון אנציקלופדי** בראש עמוד הבית בכל שפה (2–3 משפטים, עם המושג הראשי ועם המספר החי).
- **לא** לייצר עמוד נפרד לכל מילת מפתח (doorway pages) — גוגל מעניש על זה. מילים נכנסות לעמודים הקיימים.

### שלב 6 — תמונת שיתוף לכל שפה
נתיב `/og/[lang]/[page].png` שמייצר תמונה (satori / `@vercel/og`) עם הכותרת בשפה ובכתב הנכון והמספר החי.
משפר הקלקות משיתופים בוואטסאפ/פייסבוק, שהם גם אות עקיף לגוגל.

### שלב 7 — גילוי ע״י בינה מלאכותית
חשוב לדעת מראש מה עובד ומה פחות (ראו מקורות למטה):

| כלי | מה הוא נותן | עדיפות |
|---|---|---|
| **SEO רגיל טוב** (שלבים 1–5) | AI Overviews / AI Mode של גוגל משתמשים באותו אינדקס ובאותו דירוג; גוגל אמרה במפורש שאין צורך ב"טריקים" ייעודיים | הכי גבוהה |
| **Bing Webmaster Tools + IndexNow** | ChatGPT ו־Copilot נשענים על אינדקס של Bing בחיפוש חי. IndexNow מודיע ל־Bing (ו־Yandex) מיד על כל עדכון | גבוהה |
| **robots.txt מפורש ל־AI** | להתיר במפורש גם סורקי חיפוש (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot) וגם סורקי אימון (GPTBot, ClaudeBot, Google-Extended, CCBot). לאתר שרוצה שכולם יכירו אותו — כדאי להיות גם בנתוני האימון | גבוהה, זול |
| **אזכורים חיצוניים** | הגורם החזק ביותר להמלצה בצ'אטים: Reddit, ויקידאטה, ספריות של ארגוני שלום, כתבות, סרטוני YouTube (יש כבר את תיקיית `video/`) עם קישור בתיאור | גבוהה, עבודה אנושית מתמשכת |
| **ויקידאטה** | רשומת ישות ("1💗1 Peace Agreement") עם תוויות בכל השפות, קישור לאתר — מודלים מיישרים ישויות מולה. ויקיפדיה דורשת חשיבות אנציקלופדית וכתבות עצמאיות — לא להתחיל משם | בינונית |
| **`/llms.txt` + `/llms-full.txt`** | נוצרים אוטומטית מהתרגומים: תקציר, קישורים לכל השפות, טקסט ההצהרה המלא, הנתונים החיים, שאלות ותשובות. גוגל לא משתמשת בזה, והמחקרים לא מצאו השפעה מובהקת על ציטוטים — אבל זה זול, חלק מהסורקים (למשל OAI-SearchBot) קוראים אותו, ומודלים שגולשים לאתר מקבלים ממנו תמונה נקייה | נמוכה–בינונית, זול |
| **גרסאות Markdown** | `/hascama.md?lang=es` (או `/es/hascama.md`) — טקסט נקי של כל עמוד לסוכני AI שגולשים | נמוכה, זול |

**תוכן שמודלים אוהבים לצטט** (לפי מחקר GEO של פרינסטון): מספרים, ציטוטים, משפטים עובדתיים וקצרים, ניסוח
ניטרלי ולא שיווקי. זה נכנס לשלב 5.

### שלב 8 — מדידה
- Search Console: חשיפות, הקלקות ומילים לפי שפה (סינון לפי `/<lang>/` אחרי שלב 2 — עוד סיבה למעבר).
- Bing Webmaster Tools: אותו דבר, וגם נתוני Copilot.
- מנועים מקומיים: Yandex (רוסית), Naver (קוריאנית) — אימות ו־sitemap. Baidu כמעט לא מאנדקס אתרים שמתארחים מחוץ לסין; לא להשקיע.
- **מעקב ציטוטים בצ'אטים:** פעם בחודש, רשימה קבועה של ~10 שאלות ב־~8 שפות ("איך אני יכול לתרום לשלום עולמי?",
  "is there a global peace pledge I can sign?") ב־ChatGPT, Gemini, Perplexity, Claude ו־Copilot, ללא התחברות —
  ולרשום: מוזכר / מקושר / לא מופיע. אפשר להפוך את זה למשימה מתוזמנת.

## 5. מה לא לעשות
- תגית `<meta name="keywords">` — גוגל מתעלמת ממנה מ־2009.
- עמוד לכל מילת מפתח, טקסט מוסתר, או ריפוד מילים — עונש.
- הפניה אוטומטית לפי IP/שפת דפדפן בכתובת שיש בה שפה מפורשת — גוגל ממליצה שלא.
- לחסום סורקי AI "כדי להגן על התוכן" — המטרה כאן הפוכה.

## 6. ציפיות
SEO אורגני לוקח 2–6 חודשים להראות תוצאות. בשפות עם תחרות נמוכה (רוב 75 השפות, למילים כמו "הצהרת שלום")
אפשר לעלות מהר יחסית; באנגלית התחרות על "world peace petition" גבוהה ושם יקבעו בעיקר קישורים ואזכורים חיצוניים.

## מקורות
- [Google — Managing multi-regional and multilingual sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
- [Google — Optimizing your website for generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Google — AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)
- [Search Engine Journal — Google's new AI search guide calls AEO and GEO "still SEO"](https://www.searchenginejournal.com/googles-new-ai-search-guide-calls-aeo-and-geo-still-seo/)
- [SE Ranking — llms.txt: what the data says](https://visible.seranking.com/blog/llms-txt/)
- [Search Engine Land — Does llms.txt matter? We tracked 10 sites](https://searchengineland.com/does-llms-txt-matter-467740)
- [OtterlyAI — llms.txt experiment](https://otterly.ai/blog/the-llms-txt-experiment/)
- [Generative Engine Optimization (arXiv)](https://arxiv.org/pdf/2509.08919)
- [Search Engine Journal — Complete crawler list for AI user agents](https://searchenginejournal.com/complete-crawler-list-for-ai-user-agents-nov-2026/588766)
- [SE Ranking — How to get recommended in AI search engines](https://seranking.com/blog/how-to-increase-visibility-in-ai-search-engines/)
- [Martin Splitt — 3 SEO tips for multilingual sites (SEJ)](https://www.searchenginejournal.com/googles-martin-splitt-shares-3-seo-tips-for-multilingual-sites/530103/)
