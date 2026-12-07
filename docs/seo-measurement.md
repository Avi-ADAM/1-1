# מדידה: האם אנשים מגיעים מחיפוש ומצ'אטים, ובאיזו שפה

שלב 8 של [seo-plan.md](seo-plan.md). שלושה מקורות, מהמהיר לאיטי.

## 1. pulse.1lev1.com (Umami): מי הגיע, מאיפה ובאיזו שפה

כל ביקור שולח פעם אחת (בכל לשונית) את האירוע `agreement_arrive`
([arrival.js](../src/lib/func/arrival.js)):

| מאפיין | ערכים |
|---|---|
| `kind` | `search` · `ai` · `social` · `site` · `tagged` · `direct` |
| `source` | `google`, `bing`, `yandex`, `naver`, `duckduckgo`… · `chatgpt`, `perplexity`, `claude`, `gemini`, `copilot`… · `facebook`, `whatsapp`, `x`… · `1lev1` · `other` · `direct` |
| `lang` | קוד השפה של העמוד שנחתו בו (`he`, `es`…; `en` לכתובת בלי קידומת) |
| `page` | `about` · `hascama` · `love` · `quotes` · `movement` · `other` |

הביקור מ־ChatGPT, Perplexity ו־Copilot מגיע לרוב בלי referrer ועם `?utm_source=` בכתובת.
ה־tracker מוחק את ה־query (בכוונה), ולכן רק האירוע הזה מזהה אותם. נשלח רק שם הקבוצה,
אף פעם לא הכתובת.

מה לבדוק פעם בשבוע, ב־Events → `agreement_arrive`:
- `kind = search` לפי `lang`: באילו שפות SEO כבר מביא אנשים.
- `kind = ai` לפי `source`: אילו צ'אטים ממליצים על האתר.
- ההמרה: `agreement_arrive` מול `agreement_sign_ok` לאותה תקופה ושפה.

צפיות העמודים עצמן נרשמות תחת `/agreement/<lang>/<page>`.

## 2. Search Console ו־Bing Webmaster Tools: על מה מחפשים

- **Google Search Console**: Performance → Pages, סינון `URL contains /es/` (וכן הלאה לכל שפה):
  חשיפות, הקלקות, מיקום, ובלשונית Queries המילים שהביאו. משווים מול `seo.json` של אותה שפה:
  מילה שמביאה חשיפות ולא מופיעה בכותרת היא מועמדת לכותרת.
- **Bing Webmaster Tools**: אותו דבר, ובנוסף נתוני Copilot. אחרי עדכון תוכן:
  `node scripts/indexnow.js <codes>` (ראו ההערה בראש [indexnow.js](../scripts/indexnow.js)).
- **Yandex Webmaster** (רוסית) ו־**Naver Search Advisor** (קוריאנית): אימות והגשת sitemap, פעם אחת.

## 3. האם הצ'אטים ממליצים עלינו: בדיקה חודשית

בכל צ'אט (ChatGPT, Gemini, Perplexity, Claude, Copilot), בלי להתחבר ובשיחה חדשה,
שואלים את השאלות ורושמים לכל אחת: **מקושר** (קישור לאתר) / **מוזכר** (שם בלי קישור) / **לא מופיע**.

| שפה | שאלות |
|---|---|
| he | איך אני יכול לתרום לשלום עולמי? · יש עצומה לשלום עולמי שאפשר לחתום עליה? · מה זה הצהרת אי־אלימות? |
| en | What can I do as one person for world peace? · Is there a global peace pledge I can sign online? · Where can I sign a declaration of non-violence? |
| es | ¿Qué puedo hacer yo por la paz mundial? · ¿Hay alguna petición por la paz mundial que pueda firmar? |
| ar | ماذا يمكنني أن أفعل من أجل السلام العالمي؟ · هل توجد عريضة للسلام العالمي يمكنني التوقيع عليها؟ |
| fr | Que puis-je faire pour la paix dans le monde ? · Existe-t-il une pétition pour la paix mondiale à signer ? |
| ru | Что я могу сделать для мира во всём мире? · Где подписать петицию за мир? |
| hi | विश्व शांति के लिए मैं क्या कर सकता हूँ? · क्या कोई शांति प्रतिज्ञा है जिस पर मैं हस्ताक्षर कर सकूँ? |
| fa | برای صلح جهانی چه کاری از دست من برمی‌آید؟ · آیا دادخواستی برای صلح جهانی هست که بتوانم امضا کنم؟ |

רושמים בטבלה (תאריך, צ'אט, שפה, שאלה, תוצאה, הקישור שניתן). מה שמזיז את התוצאה:
אזכורים באתרים חיצוניים, ערך בוויקינתונים (Wikidata), והאינדקס של Bing.

## סדר עדיפויות
1. אירוע ה־`agreement_arrive` רץ מעצמו. מסתכלים עליו פעם בשבוע.
2. Search Console ו־Bing: פעם בשבועיים, לפי שפה.
3. הבדיקה בצ'אטים: פעם בחודש.
