/**
 * Single source of truth for the site languages.
 *
 * Add a language here (plus its `love.json` under `src/lib/translations/<code>/`)
 * and the translation loaders, every language switcher, the `<html lang>`
 * attribute and the accept-language detection pick it up automatically.
 * `npm run i18n:check` lists anything still missing.
 */

/**
 * @typedef {Object} LocaleMeta
 * @property {string} code   BCP-47 primary subtag used as the i18n locale key
 * @property {string} label  Endonym shown in the language switchers
 * @property {string} [name] English name, used to search the language picker
 * @property {string} flag   Emoji shown next to the label
 * @property {'ltr'|'rtl'} dir
 * @property {string} htmlLang  Value for `<html lang>` / og:locale
 * @property {string} [font] Google Font for a script the site fonts lack
 *   (Rubik/Heebo cover Latin, Hebrew, Cyrillic and Arabic). Loaded only while
 *   this language is active — see `+layout.svelte`.
 * @property {number} [lineHeight] Minimum line height that `font` needs
 *   (Nastaliq's tall, sloping words collide at the site's tight leading).
 */

/** @type {LocaleMeta[]} */
export const LANGUAGES = [
  { code: 'he', name: 'Hebrew', label: 'עברית', flag: '🇮🇱', dir: 'rtl', htmlLang: 'he-IL' },
  { code: 'en', name: 'English', label: 'English', flag: '🇺🇸', dir: 'ltr', htmlLang: 'en-GB' },
  { code: 'ar', name: 'Arabic', label: 'العربية', flag: '🌍', dir: 'rtl', htmlLang: 'ar-EG' },
  { code: 'fa', name: 'Persian', label: 'فارسی', flag: '🌍', dir: 'rtl', htmlLang: 'fa-IR' },
  { code: 'es', name: 'Spanish', label: 'Español', flag: '🇪🇸', dir: 'ltr', htmlLang: 'es-ES' },
  { code: 'fr', name: 'French', label: 'Français', flag: '🇫🇷', dir: 'ltr', htmlLang: 'fr-FR' },
  { code: 'de', name: 'German', label: 'Deutsch', flag: '🇩🇪', dir: 'ltr', htmlLang: 'de-DE' },
  { code: 'hu', name: 'Hungarian', label: 'Magyar', flag: '🇭🇺', dir: 'ltr', htmlLang: 'hu-HU' },
  { code: 'ru', name: 'Russian', label: 'Русский', flag: '🇷🇺', dir: 'ltr', htmlLang: 'ru-RU' },
  { code: 'zh', name: 'Chinese', label: '中文', flag: '🇨🇳', dir: 'ltr', htmlLang: 'zh-CN' },
  { code: 'ja', name: 'Japanese', label: '日本語', flag: '🇯🇵', dir: 'ltr', htmlLang: 'ja-JP' },
  { code: 'pt', name: 'Portuguese', label: 'Português', flag: '🌍', dir: 'ltr', htmlLang: 'pt-BR' },
  { code: 'id', name: 'Indonesian', label: 'Bahasa Indonesia', flag: '🇮🇩', dir: 'ltr', htmlLang: 'id-ID' },
  { code: 'hi', name: 'Hindi', label: 'हिन्दी', flag: '🇮🇳', dir: 'ltr', htmlLang: 'hi-IN', font: 'Noto Sans Devanagari' },
  { code: 'bn', name: 'Bengali', label: 'বাংলা', flag: '🌍', dir: 'ltr', htmlLang: 'bn-BD', font: 'Noto Sans Bengali' },
  { code: 'ur', name: 'Urdu', label: 'اردو', flag: '🌍', dir: 'rtl', htmlLang: 'ur-PK', font: 'Noto Nastaliq Urdu', lineHeight: 1.9 },
  { code: 'tr', name: 'Turkish', label: 'Türkçe', flag: '🇹🇷', dir: 'ltr', htmlLang: 'tr-TR' },
  { code: 'vi', name: 'Vietnamese', label: 'Tiếng Việt', flag: '🇻🇳', dir: 'ltr', htmlLang: 'vi-VN' },
  { code: 'it', name: 'Italian', label: 'Italiano', flag: '🇮🇹', dir: 'ltr', htmlLang: 'it-IT' },
  { code: 'ko', name: 'Korean', label: '한국어', flag: '🇰🇷', dir: 'ltr', htmlLang: 'ko-KR', font: 'Noto Sans KR' },
  { code: 'fil', name: 'Filipino Tagalog', label: 'Filipino', flag: '🇵🇭', dir: 'ltr', htmlLang: 'fil-PH' },
  { code: 'sw', name: 'Swahili', label: 'Kiswahili', flag: '🌍', dir: 'ltr', htmlLang: 'sw-KE' },
  { code: 'ha', name: 'Hausa', label: 'Hausa', flag: '🌍', dir: 'ltr', htmlLang: 'ha-NG' },
  { code: 'jv', name: 'Javanese', label: 'Basa Jawa', flag: '🇮🇩', dir: 'ltr', htmlLang: 'jv-ID' },
  { code: 'th', name: 'Thai', label: 'ไทย', flag: '🇹🇭', dir: 'ltr', htmlLang: 'th-TH', font: 'Noto Sans Thai' },
  { code: 'am', name: 'Amharic', label: 'አማርኛ', flag: '🇪🇹', dir: 'ltr', htmlLang: 'am-ET', font: 'Noto Sans Ethiopic' },
  { code: 'mr', name: 'Marathi', label: 'मराठी', flag: '🇮🇳', dir: 'ltr', htmlLang: 'mr-IN', font: 'Noto Sans Devanagari' },
  { code: 'te', name: 'Telugu', label: 'తెలుగు', flag: '🇮🇳', dir: 'ltr', htmlLang: 'te-IN', font: 'Noto Sans Telugu' },
  { code: 'ta', name: 'Tamil', label: 'தமிழ்', flag: '🇮🇳', dir: 'ltr', htmlLang: 'ta-IN', font: 'Noto Sans Tamil' },
  { code: 'gu', name: 'Gujarati', label: 'ગુજરાતી', flag: '🇮🇳', dir: 'ltr', htmlLang: 'gu-IN', font: 'Noto Sans Gujarati' },
  { code: 'kn', name: 'Kannada', label: 'ಕನ್ನಡ', flag: '🇮🇳', dir: 'ltr', htmlLang: 'kn-IN', font: 'Noto Sans Kannada' },
  { code: 'pa', name: 'Punjabi Gurmukhi', label: 'ਪੰਜਾਬੀ', flag: '🇮🇳', dir: 'ltr', htmlLang: 'pa-IN', font: 'Noto Sans Gurmukhi' },
  { code: 'pnb', name: 'Punjabi Shahmukhi', label: 'پنجابی', flag: '🇵🇰', dir: 'rtl', htmlLang: 'pnb-PK', font: 'Noto Nastaliq Urdu', lineHeight: 1.9 },
  { code: 'pl', name: 'Polish', label: 'Polski', flag: '🇵🇱', dir: 'ltr', htmlLang: 'pl-PL' },
  { code: 'uk', name: 'Ukrainian', label: 'Українська', flag: '🇺🇦', dir: 'ltr', htmlLang: 'uk-UA' },
  { code: 'nl', name: 'Dutch', label: 'Nederlands', flag: '🇳🇱', dir: 'ltr', htmlLang: 'nl-NL' },
  { code: 'ro', name: 'Romanian', label: 'Română', flag: '🇷🇴', dir: 'ltr', htmlLang: 'ro-RO' },
  { code: 'ms', name: 'Malay', label: 'Bahasa Melayu', flag: '🇲🇾', dir: 'ltr', htmlLang: 'ms-MY' },
  { code: 'yo', name: 'Yoruba', label: 'Yorùbá', flag: '🇳🇬', dir: 'ltr', htmlLang: 'yo-NG' },
  { code: 'ig', name: 'Igbo', label: 'Asụsụ Igbo', flag: '🇳🇬', dir: 'ltr', htmlLang: 'ig-NG' },
  { code: 'om', name: 'Oromo', label: 'Afaan Oromoo', flag: '🇪🇹', dir: 'ltr', htmlLang: 'om-ET' },
  { code: 'uz', name: 'Uzbek', label: 'Oʻzbek', flag: '🇺🇿', dir: 'ltr', htmlLang: 'uz-Latn-UZ' },
  { code: 'az', name: 'Azerbaijani', label: 'Azərbaycanca', flag: '🇦🇿', dir: 'ltr', htmlLang: 'az-AZ' },
  { code: 'my', name: 'Burmese', label: 'မြန်မာ', flag: '🇲🇲', dir: 'ltr', htmlLang: 'my-MM', font: 'Noto Sans Myanmar', lineHeight: 1.9 },
  { code: 'or', name: 'Odia', label: 'ଓଡ଼ିଆ', flag: '🇮🇳', dir: 'ltr', htmlLang: 'or-IN', font: 'Noto Sans Oriya' },
  { code: 'ml', name: 'Malayalam', label: 'മലയാളം', flag: '🇮🇳', dir: 'ltr', htmlLang: 'ml-IN', font: 'Noto Sans Malayalam' },
  { code: 'ne', name: 'Nepali', label: 'नेपाली', flag: '🇳🇵', dir: 'ltr', htmlLang: 'ne-NP', font: 'Noto Sans Devanagari' },
  { code: 'si', name: 'Sinhala', label: 'සිංහල', flag: '🇱🇰', dir: 'ltr', htmlLang: 'si-LK', font: 'Noto Sans Sinhala' },
  { code: 'ps', name: 'Pashto', label: 'پښتو', flag: '🌍', dir: 'rtl', htmlLang: 'ps-AF', font: 'Noto Naskh Arabic' },
  { code: 'ckb', name: 'Kurdish Sorani', label: 'کوردی', flag: '🌍', dir: 'rtl', htmlLang: 'ckb-IQ', font: 'Noto Naskh Arabic' },
  { code: 'ku', name: 'Kurdish Kurmanji', label: 'Kurmancî', flag: '🌍', dir: 'ltr', htmlLang: 'ku-Latn' },
  { code: 'su', name: 'Sundanese', label: 'Basa Sunda', flag: '🇮🇩', dir: 'ltr', htmlLang: 'su-ID' },
  { code: 'el', name: 'Greek', label: 'Ελληνικά', flag: '🇬🇷', dir: 'ltr', htmlLang: 'el-GR', font: 'Noto Sans' },
  { code: 'cs', name: 'Czech', label: 'Čeština', flag: '🇨🇿', dir: 'ltr', htmlLang: 'cs-CZ' },
  { code: 'sv', name: 'Swedish', label: 'Svenska', flag: '🇸🇪', dir: 'ltr', htmlLang: 'sv-SE' },
  { code: 'kk', name: 'Kazakh', label: 'Қазақ тілі', flag: '🇰🇿', dir: 'ltr', htmlLang: 'kk-KZ' },
  { code: 'zu', name: 'Zulu', label: 'isiZulu', flag: '🇿🇦', dir: 'ltr', htmlLang: 'zu-ZA' },
  { code: 'xh', name: 'Xhosa', label: 'isiXhosa', flag: '🇿🇦', dir: 'ltr', htmlLang: 'xh-ZA' },
  { code: 'so', name: 'Somali', label: 'Soomaali', flag: '🇸🇴', dir: 'ltr', htmlLang: 'so-SO' },
  { code: 'rw', name: 'Kinyarwanda', label: 'Ikinyarwanda', flag: '🇷🇼', dir: 'ltr', htmlLang: 'rw-RW' },
  { code: 'sn', name: 'Shona', label: 'chiShona', flag: '🇿🇼', dir: 'ltr', htmlLang: 'sn-ZW' },
  { code: 'km', name: 'Khmer', label: 'ខ្មែរ', flag: '🇰🇭', dir: 'ltr', htmlLang: 'km-KH', font: 'Noto Sans Khmer', lineHeight: 1.9 },
  { code: 'bg', name: 'Bulgarian', label: 'Български', flag: '🇧🇬', dir: 'ltr', htmlLang: 'bg-BG' },
  { code: 'sr', name: 'Serbian', label: 'Српски', flag: '🇷🇸', dir: 'ltr', htmlLang: 'sr-RS' },
  { code: 'hr', name: 'Croatian', label: 'Hrvatski', flag: '🇭🇷', dir: 'ltr', htmlLang: 'hr-HR' },
  { code: 'da', name: 'Danish', label: 'Dansk', flag: '🇩🇰', dir: 'ltr', htmlLang: 'da-DK' },
  { code: 'fi', name: 'Finnish', label: 'Suomi', flag: '🇫🇮', dir: 'ltr', htmlLang: 'fi-FI' },
  { code: 'no', name: 'Norwegian', label: 'Norsk', flag: '🇳🇴', dir: 'ltr', htmlLang: 'nb-NO' },
  { code: 'sk', name: 'Slovak', label: 'Slovenčina', flag: '🇸🇰', dir: 'ltr', htmlLang: 'sk-SK' },
  { code: 'be', name: 'Belarusian', label: 'Беларуская', flag: '🌍', dir: 'ltr', htmlLang: 'be-BY' },
  { code: 'hy', name: 'Armenian', label: 'Հայերեն', flag: '🇦🇲', dir: 'ltr', htmlLang: 'hy-AM', font: 'Noto Sans Armenian' },
  { code: 'ka', name: 'Georgian', label: 'ქართული', flag: '🇬🇪', dir: 'ltr', htmlLang: 'ka-GE', font: 'Noto Sans Georgian' },
  { code: 'ti', name: 'Tigrinya', label: 'ትግርኛ', flag: '🌍', dir: 'ltr', htmlLang: 'ti-ER', font: 'Noto Sans Ethiopic' },
  { code: 'ln', name: 'Lingala', label: 'Lingála', flag: '🇨🇩', dir: 'ltr', htmlLang: 'ln-CD' }
];

export const DEFAULT_LOCALE = 'he';

/** @type {string[]} */
export const SUPPORTED_LOCALES = LANGUAGES.map((l) => l.code);

/** @type {string[]} */
export const RTL_LOCALES = LANGUAGES.filter((l) => l.dir === 'rtl').map(
  (l) => l.code
);

/** @param {string|null|undefined} code */
export function isSupportedLocale(code) {
  return !!code && SUPPORTED_LOCALES.includes(code);
}

/**
 * @param {string|null|undefined} code
 * @param {string} [fallback]
 */
export function resolveLocale(code, fallback = DEFAULT_LOCALE) {
  return isSupportedLocale(code) ? /** @type {string} */ (code) : fallback;
}

/** @param {string|null|undefined} code */
export function localeMeta(code) {
  return (
    LANGUAGES.find((l) => l.code === code) ||
    LANGUAGES.find((l) => l.code === DEFAULT_LOCALE)
  );
}

/** @param {string|null|undefined} code */
export function localeDir(code) {
  return RTL_LOCALES.includes(/** @type {string} */ (code)) ? 'rtl' : 'ltr';
}

/**
 * Older or alternative codes browsers send for a language we list under
 * another code: Tagalog for Filipino, the legacy `jw` for Javanese, `kmr`
 * (Kurmanji) for our Latin-script Kurdish `ku`, and Bokmål `nb` and Nynorsk
 * `nn` for Norwegian `no`.
 * @type {Record<string, string>}
 */
const LOCALE_ALIASES = { tl: 'fil', jw: 'jv', kmr: 'ku', nb: 'no', nn: 'no' };

/**
 * Full tags that pick a different locale than their primary subtag:
 * Punjabi from Pakistan, or written in Arabic script, is Shahmukhi (`pnb`);
 * any other Punjabi stays Gurmukhi (`pa`). Kurdish in Arabic script or from
 * Iran is Sorani (`ckb`); any other Kurdish stays Kurmanji (`ku`).
 * @type {Record<string, string>}
 */
const TAG_ALIASES = { 'pa-pk': 'pnb', 'pa-arab': 'pnb', 'pa-arab-pk': 'pnb', 'ku-arab': 'ckb', 'ku-arab-iq': 'ckb', 'ku-arab-ir': 'ckb', 'ku-ir': 'ckb' };

/**
 * Pick the best supported locale out of an `Accept-Language` header
 * (or any comma separated list of language tags), honouring q-weights.
 *
 * @param {string|null|undefined} header
 * @param {string} [fallback]
 */
export function detectLocale(header, fallback = 'en') {
  if (!header) return fallback;

  const ranked = String(header)
    .split(',')
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params
        .map((p) => p.trim())
        .find((p) => p.startsWith('q='));
      const quality = q ? parseFloat(q.slice(2)) : 1;
      return {
        tag: tag.trim().toLowerCase(),
        quality: Number.isNaN(quality) ? 0 : quality,
        index
      };
    })
    .filter((entry) => entry.tag)
    .sort((a, b) => b.quality - a.quality || a.index - b.index);

  for (const { tag } of ranked) {
    const primary =
      TAG_ALIASES[tag] ?? LOCALE_ALIASES[tag.split('-')[0]] ?? tag.split('-')[0];
    if (isSupportedLocale(primary)) return primary;
  }

  return fallback;
}
