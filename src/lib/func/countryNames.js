// The names the declaration form's country picker (agreement/CountryPicker.svelte) shows, in
// the reader's language: the curated Hebrew names in the country rows, the
// curated Arabic file, and for every other language the browser's own CLDR
// names (Intl.DisplayNames). Rows CLDR has no name for — the two Palestine
// rows, Kurdistan, Tibet — get theirs from EXTRA below, English when a
// language is missing there.

import AR from '$lib/translations/ar/countries.json';
import { ISO_BY_ID } from './countryOrder.js';

/**
 * Qualifiers for the rows CLDR does not name. `js` and `gaza` follow the
 * Palestine name (`<Palestine> – <js>`), as the site's own rows split it.
 * @type {Record<string, { js?: string, gaza?: string, kurdistan?: string, tibet?: string }>}
 */
const EXTRA = {
  en: { js: 'Judea and Samaria', gaza: 'Gaza Strip', kurdistan: 'Kurdistan', tibet: 'Tibet' },
  es: { js: 'Judea y Samaria', gaza: 'Franja de Gaza', kurdistan: 'Kurdistán', tibet: 'Tíbet' },
  fr: { js: 'Judée-Samarie', gaza: 'Bande de Gaza', kurdistan: 'Kurdistan', tibet: 'Tibet' },
  de: { js: 'Judäa und Samaria', gaza: 'Gazastreifen', kurdistan: 'Kurdistan', tibet: 'Tibet' },
  it: { js: 'Giudea e Samaria', gaza: 'Striscia di Gaza', kurdistan: 'Kurdistan', tibet: 'Tibet' },
  pt: { js: 'Judeia e Samaria', gaza: 'Faixa de Gaza', kurdistan: 'Curdistão', tibet: 'Tibete' },
  nl: { js: 'Judea en Samaria', gaza: 'Gazastrook', kurdistan: 'Koerdistan', tibet: 'Tibet' },
  ro: { js: 'Iudeea și Samaria', gaza: 'Fâșia Gaza', kurdistan: 'Kurdistan', tibet: 'Tibet' },
  ru: { js: 'Иудея и Самария', gaza: 'Сектор Газа', kurdistan: 'Курдистан', tibet: 'Тибет' },
  uk: { js: 'Юдея і Самарія', gaza: 'Сектор Гази', kurdistan: 'Курдистан', tibet: 'Тибет' },
  be: { js: 'Юдэя і Самарыя', gaza: 'Сектар Газа', kurdistan: 'Курдыстан', tibet: 'Тыбет' },
  bg: { js: 'Юдея и Самария', gaza: 'Ивицата Газа', kurdistan: 'Кюрдистан', tibet: 'Тибет' },
  sr: { js: 'Јудеја и Самарија', gaza: 'Појас Газе', kurdistan: 'Курдистан', tibet: 'Тибет' },
  hr: { js: 'Judeja i Samarija', gaza: 'Pojas Gaze', kurdistan: 'Kurdistan', tibet: 'Tibet' },
  pl: { js: 'Judea i Samaria', gaza: 'Strefa Gazy', kurdistan: 'Kurdystan', tibet: 'Tybet' },
  cs: { js: 'Judsko a Samaří', gaza: 'Pásmo Gazy', kurdistan: 'Kurdistán', tibet: 'Tibet' },
  sk: { js: 'Judsko a Samária', gaza: 'Pásmo Gazy', kurdistan: 'Kurdistan', tibet: 'Tibet' },
  hu: { js: 'Júdea és Szamária', gaza: 'Gázai övezet', kurdistan: 'Kurdisztán', tibet: 'Tibet' },
  sv: { js: 'Judeen och Samarien', gaza: 'Gazaremsan', kurdistan: 'Kurdistan', tibet: 'Tibet' },
  da: { js: 'Judæa og Samaria', gaza: 'Gazastriben', kurdistan: 'Kurdistan', tibet: 'Tibet' },
  no: { js: 'Judea og Samaria', gaza: 'Gazastripen', kurdistan: 'Kurdistan', tibet: 'Tibet' },
  fi: { js: 'Juudea ja Samaria', gaza: 'Gazan alue', kurdistan: 'Kurdistan', tibet: 'Tiibet' },
  el: { js: 'Ιουδαία και Σαμάρεια', gaza: 'Λωρίδα της Γάζας', kurdistan: 'Κουρδιστάν', tibet: 'Θιβέτ' },
  tr: { js: 'Yahudiye ve Samiriye', gaza: 'Gazze Şeridi', kurdistan: 'Kürdistan', tibet: 'Tibet' },
  fa: { js: 'یهودیه و سامره', gaza: 'نوار غزه', kurdistan: 'کردستان', tibet: 'تبت' },
  ar: { js: 'يهودا والسامرة', gaza: 'قطاع غزة', kurdistan: 'كردستان', tibet: 'التبت' },
  ur: { js: 'یہودیہ و سامریہ', gaza: 'غزہ کی پٹی', kurdistan: 'کردستان', tibet: 'تبت' },
  hi: { js: 'यहूदिया और सामरिया', gaza: 'गाज़ा पट्टी', kurdistan: 'कुर्दिस्तान', tibet: 'तिब्बत' },
  zh: { js: '犹太和撒马利亚', gaza: '加沙地带', kurdistan: '库尔德斯坦', tibet: '西藏' },
  ja: { js: 'ユダヤ・サマリア', gaza: 'ガザ地区', kurdistan: 'クルディスタン', tibet: 'チベット' },
  ko: { js: '유대와 사마리아', gaza: '가자 지구', kurdistan: '쿠르디스탄', tibet: '티베트' },
  id: { js: 'Yudea dan Samaria', gaza: 'Jalur Gaza', kurdistan: 'Kurdistan', tibet: 'Tibet' },
  ms: { js: 'Yudea dan Samaria', gaza: 'Semenanjung Gaza', kurdistan: 'Kurdistan', tibet: 'Tibet' },
  vi: { js: 'Judea và Samaria', gaza: 'Dải Gaza', kurdistan: 'Kurdistan', tibet: 'Tây Tạng' },
  th: { js: 'ยูเดียและสะมาเรีย', gaza: 'ฉนวนกาซา', kurdistan: 'เคอร์ดิสถาน', tibet: 'ทิเบต' },
  ku: { js: 'Cihûdiye û Samiriye', gaza: 'Kerta Xezeyê', kurdistan: 'Kurdistan', tibet: 'Tîbet' },
  ckb: { js: 'یەهودیا و سامیرە', gaza: 'کەرتی غەززە', kurdistan: 'کوردستان', tibet: 'تەبەت' },
  sw: { js: 'Yudea na Samaria', gaza: 'Ukanda wa Gaza', kurdistan: 'Kurdistan', tibet: 'Tibet' },
  fil: { js: 'Judea at Samaria', gaza: 'Gaza Strip', kurdistan: 'Kurdistan', tibet: 'Tibet' }
};

const ROW_KEY = { 167: 'js', 246: 'gaza', 254: 'kurdistan', 259: 'tibet' };

const displayNames = new Map();
function regionNames(lang) {
  if (!displayNames.has(lang)) {
    let names = null;
    try {
      names = new Intl.DisplayNames([lang, 'en'], { type: 'region', fallback: 'none' });
    } catch {
      names = null;
    }
    displayNames.set(lang, names);
  }
  return displayNames.get(lang);
}

/** CLDR's name for a two-letter code in this language, or null. */
function cldrName(iso, lang) {
  if (!/^[A-Z]{2}$/.test(iso ?? '')) return null;
  try {
    const name = regionNames(lang)?.of(iso);
    return name && name !== iso ? name : null;
  } catch {
    return null;
  }
}

/**
 * The name one country row shows in this language.
 * @param {{ value: number, label: string, heb: string }} row
 * @param {string} lang
 */
export function countryLabel(row, lang) {
  if (lang === 'he') return row.heb.trim();
  if (lang === 'ar' && AR[row.label]) return AR[row.label];

  const key = ROW_KEY[row.value];
  if (key) {
    const word = EXTRA[lang]?.[key] ?? EXTRA.en[key];
    if (key === 'js' || key === 'gaza') {
      const palestine = cldrName('PS', lang) ?? 'Palestine';
      return `${palestine} – ${word}`;
    }
    return word;
  }
  return cldrName(ISO_BY_ID[row.value], lang) ?? row.label.trim();
}

/**
 * Every row's name in this language, made unique (the picker selects by
 * name, so two rows may not share one): a clash gets its English name added.
 * @param {{ value: number, label: string, heb: string }[]} rows
 * @param {string} lang
 * @returns {Map<number, string>} name by row id
 */
export function countryLabels(rows, lang) {
  const byId = new Map(rows.map((row) => [row.value, countryLabel(row, lang)]));
  const seen = new Map();
  for (const [id, name] of byId) seen.set(name, (seen.get(name) ?? 0) + 1);
  for (const row of rows) {
    const name = byId.get(row.value);
    if (seen.get(name) > 1) byId.set(row.value, `${name} (${row.label.trim()})`);
  }
  return byId;
}
