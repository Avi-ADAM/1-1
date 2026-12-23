// Orders the country picker of the declaration form (agreement/Agreement.svelte) for the
// person reading it: the country their request comes from first, then the
// regions their browser's languages name, then the countries that speak the
// page's language, then everyone else alphabetically in that language.
//
// Location here is only what the request headers already say — the hosting
// edge's IP country (`x-vercel-ip-country`) and region subtags such as the
// `IL` of `he-IL` in Accept-Language. Never the device's precise location.

/** ISO 3166-1 alpha-2 for each country row id (Strapi ids, as in agreement/countryRows.js). */
export const ISO_BY_ID = {
  1: 'AL', 2: 'AS', 3: 'AO', 4: 'AI', 5: 'AQ', 6: 'AG', 7: 'AD', 8: 'AR', 9: 'AW',
  10: 'AU', 11: 'AF', 12: 'AT', 13: 'DZ', 14: 'AM', 15: 'AZ', 16: 'BS', 17: 'BH',
  18: 'BD', 19: 'BB', 20: 'BY', 23: 'BO', 24: 'BM', 25: 'BA', 27: 'BT', 28: 'BW',
  29: 'BV', 30: 'BR', 31: 'IO', 32: 'BN', 33: 'BF', 34: 'BG', 35: 'KH', 36: 'BI',
  37: 'CM', 38: 'CV', 39: 'CA', 40: 'KY', 41: 'CF', 42: 'TD', 43: 'CL', 44: 'CN',
  45: 'CX', 46: 'CG', 47: 'CO', 48: 'KM', 49: 'CC', 50: 'CK', 51: 'CR', 52: 'HR',
  53: 'CU', 54: 'CY', 55: 'DK', 56: 'DM', 57: 'CZ', 58: 'DJ', 59: 'DO', 60: 'TL',
  61: 'EC', 62: 'EG', 63: 'SV', 65: 'ER', 66: 'GQ', 67: 'FK', 68: 'FO', 69: 'EE',
  70: 'ET', 71: 'FJ', 72: 'FI', 73: 'FR', 74: 'GF', 75: 'PF', 76: 'GM', 77: 'GE',
  78: 'TF', 79: 'GA', 80: 'DE', 81: 'GH', 82: 'GI', 83: 'GL', 84: 'GR', 85: 'GD',
  86: 'GP', 87: 'GU', 88: 'GT', 89: 'GW', 90: 'GN', 91: 'GY', 92: 'HT', 93: 'HM',
  94: 'VA', 95: 'HU', 96: 'HK', 97: 'IS', 98: 'HN', 99: 'IN', 100: 'ID', 101: 'IR',
  102: 'IQ', 103: 'IE', 104: 'IL', 105: 'IT', 107: 'JM', 108: 'JO', 109: 'JP',
  110: 'KZ', 111: 'KE', 112: 'KI', 113: 'KW', 114: 'KG', 116: 'LV', 117: 'LB',
  118: 'LS', 119: 'LR', 120: 'LI', 121: 'LY', 122: 'LT', 123: 'MO', 124: 'MK',
  125: 'LU', 126: 'MG', 127: 'MW', 128: 'MY', 129: 'MV', 130: 'ML', 131: 'MH',
  132: 'MT', 133: 'MU', 134: 'MR', 135: 'MQ', 136: 'YT', 137: 'FM', 138: 'MX',
  139: 'MD', 140: 'MC', 141: 'ME', 142: 'MN', 143: 'MS', 144: 'MZ', 145: 'MA',
  146: 'NA', 147: 'NR', 148: 'AN', 149: 'MM', 150: 'NP', 151: 'NC', 152: 'NL',
  153: 'NZ', 154: 'NE', 155: 'NI', 156: 'NG', 157: 'NU', 158: 'NF', 161: 'MP',
  162: 'NO', 163: 'PK', 164: 'OM', 165: 'PW', 166: 'PA', 167: 'PS', 168: 'PG',
  169: 'PY', 170: 'PE', 171: 'PH', 172: 'PN', 173: 'PT', 174: 'PL', 175: 'PR',
  176: 'QA', 177: 'RE', 178: 'RO', 179: 'RU', 180: 'RW', 181: 'SH', 182: 'KN',
  183: 'LC', 184: 'PM', 185: 'VC', 186: 'WS', 187: 'SM', 188: 'ST', 189: 'SA',
  191: 'SN', 192: 'RS', 193: 'SL', 194: 'SC', 195: 'SG', 196: 'SK', 197: 'ZA',
  198: 'SB', 199: 'SI', 200: 'GS', 201: 'KR', 202: 'SS', 203: 'ES', 204: 'LK',
  205: 'SD', 206: 'SR', 208: 'SE', 209: 'SJ', 210: 'CH', 211: 'SO', 212: 'SY',
  213: 'TJ', 214: 'TH', 215: 'TZ', 216: 'CD', 217: 'TK', 218: 'TG', 219: 'TO',
  220: 'TT', 221: 'TN', 222: 'TM', 223: 'TC', 224: 'TR', 225: 'TV', 226: 'UG',
  227: 'UA', 228: 'AE', 229: 'GB', 230: 'US', 231: 'UY', 232: 'UZ', 233: 'UM',
  234: 'VU', 235: 'VE', 236: 'VN', 237: 'VG', 239: 'VI', 240: 'WF', 241: 'EH',
  242: 'YE', 243: 'ZW', 244: 'ZM', 245: 'AX', 246: 'PS', 247: 'BQ', 249: 'CW',
  250: 'SZ', 251: 'GG', 252: 'IM', 253: 'JE', 254: 'KURD', 255: 'BL', 256: 'MF',
  257: 'SX', 258: 'TW', 259: 'TIBET', 160: 'KP', 115: 'LA', 248: 'CI'
};

/**
 * Countries that are brought up together: Israel and Palestine (the West Bank
 * and Gaza rows) — the declaration is about both, so whoever stands in one
 * sees the other right beside it.
 */
const TOGETHER = { IL: ['PS'], PS: ['IL'] };

/**
 * Where each site language is spoken, the largest or most expected first.
 * `KURD` is the Kurdistan row, which has no ISO code.
 * @type {Record<string, string[]>}
 */
export const LANG_COUNTRIES = {
  he: ['IL'],
  en: ['US', 'GB', 'CA', 'AU', 'IE', 'NZ', 'ZA'],
  ar: ['PS', 'IL', 'EG', 'SA', 'JO', 'LB', 'SY', 'IQ', 'AE', 'MA', 'DZ', 'TN', 'LY', 'YE', 'KW', 'QA', 'BH', 'OM', 'SD'],
  fa: ['IR', 'AF', 'TJ'],
  es: ['ES', 'MX', 'AR', 'CO', 'PE', 'VE', 'CL', 'EC', 'GT', 'CU', 'BO', 'DO', 'HN', 'PY', 'SV', 'NI', 'CR', 'PA', 'UY', 'PR'],
  fr: ['FR', 'CA', 'CH', 'LU', 'MC', 'SN', 'CI', 'CM', 'HT'],
  de: ['DE', 'AT', 'CH', 'LI', 'LU'],
  hu: ['HU'],
  ru: ['RU', 'BY', 'KZ', 'KG', 'UA'],
  zh: ['CN', 'TW', 'HK', 'SG', 'MO'],
  ja: ['JP'],
  pt: ['BR', 'PT', 'AO', 'MZ', 'CV'],
  id: ['ID'],
  hi: ['IN'],
  bn: ['BD', 'IN'],
  ur: ['PK', 'IN'],
  tr: ['TR', 'CY'],
  vi: ['VN'],
  it: ['IT', 'CH', 'SM', 'VA'],
  ko: ['KR'],
  fil: ['PH'],
  sw: ['TZ', 'KE', 'UG'],
  ha: ['NG', 'NE'],
  jv: ['ID'],
  th: ['TH'],
  am: ['ET'],
  mr: ['IN'],
  te: ['IN'],
  ta: ['IN', 'LK', 'SG'],
  gu: ['IN'],
  kn: ['IN'],
  pa: ['IN'],
  pnb: ['PK'],
  pl: ['PL'],
  uk: ['UA'],
  nl: ['NL', 'SR', 'AW', 'CW', 'SX'],
  ro: ['RO', 'MD'],
  ms: ['MY', 'BN', 'SG'],
  yo: ['NG'],
  ig: ['NG'],
  om: ['ET'],
  uz: ['UZ'],
  az: ['AZ'],
  my: ['MM'],
  or: ['IN'],
  ml: ['IN'],
  ne: ['NP'],
  si: ['LK'],
  ps: ['AF', 'PK'],
  ckb: ['KURD', 'IQ', 'IR'],
  ku: ['KURD', 'TR', 'SY', 'IQ'],
  su: ['ID'],
  el: ['GR', 'CY'],
  cs: ['CZ'],
  sv: ['SE', 'FI', 'AX'],
  kk: ['KZ'],
  zu: ['ZA'],
  xh: ['ZA'],
  so: ['SO', 'DJ', 'ET'],
  rw: ['RW'],
  sn: ['ZW'],
  km: ['KH'],
  bg: ['BG'],
  sr: ['RS', 'BA', 'ME'],
  hr: ['HR', 'BA'],
  da: ['DK', 'GL', 'FO'],
  fi: ['FI'],
  no: ['NO', 'SJ'],
  sk: ['SK'],
  be: ['BY'],
  hy: ['AM'],
  ka: ['GE'],
  ti: ['ER', 'ET'],
  ln: ['CD', 'CG']
};

/** The region subtags (`IL` in `he-IL`) of an Accept-Language header, by q-weight. */
export function regionsFromAcceptLanguage(header) {
  if (!header) return [];
  return String(header)
    .split(',')
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
      const quality = q ? parseFloat(q.slice(2)) : 1;
      return { tag: tag.trim(), quality: Number.isNaN(quality) ? 0 : quality, index };
    })
    .sort((a, b) => b.quality - a.quality || a.index - b.index)
    .flatMap(({ tag }) =>
      tag
        .split('-')
        .slice(1)
        .filter((sub) => /^[a-z]{2}$/i.test(sub))
        .map((sub) => sub.toUpperCase())
    );
}

/** A two-letter country code from a geo header, or null. */
export function cleanCountryCode(value) {
  const code = String(value ?? '').trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) && code !== 'XX' ? code : null;
}

/**
 * The country codes to bring first, most likely first.
 * @param {{ lang?: string, acceptLanguage?: string|null, geoCountry?: string|null }} hints
 */
export function preferredCountryCodes({ lang, acceptLanguage, geoCountry } = {}) {
  const out = [];
  const add = (code) => {
    if (!code || out.includes(code)) return;
    out.push(code);
    for (const other of TOGETHER[code] ?? []) if (!out.includes(other)) out.push(other);
  };
  add(cleanCountryCode(geoCountry));
  regionsFromAcceptLanguage(acceptLanguage).forEach(add);
  (LANG_COUNTRIES[lang] ?? []).forEach(add);
  return out;
}

/**
 * The country rows in picker order.
 * @template {{ value: number }} T
 * @param {T[]} rows
 * @param {(row: T) => string} labelOf the text shown for a row
 * @param {{ lang?: string, acceptLanguage?: string|null, geoCountry?: string|null }} hints
 * @returns {T[]}
 */
export function orderCountries(rows, labelOf, hints = {}) {
  const preferred = preferredCountryCodes(hints);
  const rank = (row) => {
    const i = preferred.indexOf(ISO_BY_ID[row.value]);
    return i === -1 ? Infinity : i;
  };
  let collator;
  try {
    collator = new Intl.Collator(hints.lang || undefined);
  } catch {
    collator = new Intl.Collator();
  }
  return rows
    .map((row, index) => ({ row, index, rank: rank(row), label: String(labelOf(row) ?? '').trim() }))
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        (a.rank === Infinity ? collator.compare(a.label, b.label) : a.index - b.index)
    )
    .map(({ row }) => row);
}
