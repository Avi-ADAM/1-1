/**
 * The shared base ("live and let live"): what the page at /base asks 1lev1.com.
 * The rules, the counting and the limits are there, in 1.0's
 * docs/inprogress/PLAN_AMANA_BASE.md. Here are only the calls, the first words
 * (shown until the server answers, or when it does not) and how a line is put together.
 */

/**
 * @typedef {'harm' | 'coerce' | 'consent'} Point
 * @typedef {{ t: string, i: Point, w?: string, s?: 'name' }} Part
 * @typedef {{ id: string, kind: 'swap' | 'drop' | 'add' | 'whole', point: Point, part: string | null, words: string, sameMeaning: boolean, draft?: boolean }} Offer
 * @typedef {{ signed: number, no: number, defence: number, points: Record<Point, { no: number, defence: number }> }} Counts
 * @typedef {{
 *   open: true, text: { id: string, lang: string, parts: Part[], number: number }, counts: Counts,
 *   mine: { signed: { name: string } | null, no: Partial<Record<Point, 'defence' | 'other'>> },
 *   offers: Offer[], sayings: { id: string, words: string, no: Point[] }[], ai: boolean
 * }} Base
 * @typedef {{ open: false, why: 'off' | 'down' | 'lang' }} Closed
 */

/** Another address only for a local run (`VITE_AMANA_API=http://localhost:5180/api/amana npm run dev`). */
const API = import.meta.env.VITE_AMANA_API || 'https://www.1lev1.com/api/amana';

/** @type {Point[]} */
export const POINTS = ['harm', 'coerce', 'consent'];
/** Points where "only because of defending the body" is an answer. @type {Point[]} */
export const DEFENCE_POINTS = ['harm', 'coerce'];
/** In a whole line: where the name stands. The same as NAME_SLOT in 1.0's src/lib/amana/base.ts. */
const NAME_SLOT = '{name}';
/** Words that can be put differently but not taken out. */
export const KEPT = ['harm', 'coerce', 'consent'];

/** Version 1 in Hebrew, the same as FIRST_HE in 1.0's src/lib/amana/base.ts. @type {Part[]} */
export const FIRST = [
  ['harm', 'אני, '], ['harm', '', 'name', 's'], ['harm', ', '], ['harm', 'לא רוצה לפגוע', 'harm'], ['harm', ' '], ['harm', 'באף אדם', 'whom'], ['harm', '.'],
  ['coerce', 'שום '], ['coerce', 'סמכות', 'authority'], ['coerce', ', '], ['coerce', 'ערך', 'value'], ['coerce', ', '], ['coerce', 'מטרה', 'goal'], ['coerce', ', '],
  ['coerce', 'אמונה', 'faith'], ['coerce', ', '], ['coerce', 'ממון', 'money'], ['coerce', ' או '], ['coerce', 'אינטרס', 'interest'], ['coerce', ' '],
  ['coerce', 'לא יגרמו לי', 'cause'], ['coerce', ' '], ['coerce', 'לפגוע באדם', 'harm2'], ['coerce', ' או '], ['coerce', 'לכפות עליו', 'coerce'], ['coerce', ' '], ['coerce', 'בכוח', 'force'], ['coerce', '.'],
  ['consent', 'הדרך שלי היא', 'way'], ['consent', ' '], ['consent', 'הסכמה הדדית', 'consent'], ['consent', '.']
].map(([i, t, w, slot]) => /** @type {Part} */ (slot ? { i, t, s: 'name' } : w ? { i, t, w } : { i, t }));

/**
 * What stands before a new wording of a whole line: "I, (name), " in the line with
 * the name, nothing in the others.
 * @param {Part[]} parts @param {Point} point @returns {Part[]}
 */
export function openingOf(parts, point) {
  const line = parts.filter((p) => p.i === point);
  const slot = line.findIndex((p) => p.s);
  // The comma after the name belongs to it.
  return slot < 0 ? [] : line.slice(0, line[slot + 1] && !line[slot + 1].w ? slot + 2 : slot + 1);
}

/** @param {Part[]} parts @param {Point} point @param {string} words @returns {(Part & { mark?: 'new' })[]} */
function wholeLine(parts, point, words) {
  const line = parts.filter((p) => p.i === point);
  const opening = openingOf(parts, point);
  const piece = (/** @type {string} */ t) => ({ i: point, t, mark: /** @type {const} */ ('new') });
  // Something put before the line, which itself stays: only that is new.
  const today = line.map((p) => (p.s ? NAME_SLOT : p.t)).join('');
  if (words.endsWith(today)) return [piece(words.slice(0, -today.length)), ...line].filter((p) => p.t || p.s);
  if (!opening.length) return [piece(words)];
  const at = words.indexOf(NAME_SLOT);
  if (at < 0) return [...opening, piece(words)];
  return [piece(words.slice(0, at)), { i: point, t: '', s: 'name' }, piece(words.slice(at + NAME_SLOT.length))].filter((p) => p.t || p.s);
}

/**
 * One line, as pieces to show. With `offer`, the change stands in its place, marked.
 * @param {Part[]} parts
 * @param {Point} point
 * @param {Pick<Offer, 'kind' | 'part' | 'words'> | null} [offer]
 * @returns {(Part & { mark?: 'new' | 'out' })[]}
 */
export function lineOf(parts, point, offer = null) {
  const line = parts.filter((p) => p.i === point);
  if (!offer) return line;
  if (offer.kind === 'whole') return wholeLine(parts, point, offer.words);
  if (offer.kind === 'swap' || offer.kind === 'drop')
    return line.flatMap((p) => {
      if (!p.w || p.w !== offer.part) return [p];
      if (offer.kind === 'drop') return [{ i: point, t: p.t, mark: 'out' }];
      // Words added after the ones that are there: only they are new.
      const kept = offer.words.startsWith(p.t) && /^[\s,:]/.test(offer.words.slice(p.t.length)) ? /^.[\s]?/.exec(offer.words.slice(p.t.length))[0] : null;
      if (kept === null) return [{ i: point, t: offer.words, mark: 'new' }];
      return [{ i: point, t: p.t + kept }, { i: point, t: offer.words.slice(p.t.length + kept.length), mark: 'new' }];
    });
  // One more reason: after the last one of the list, which stops being the last.
  const last = line.findIndex((p) => p.w === 'interest');
  if (last < 1) return [...line, { i: point, t: ' ' }, { i: point, t: offer.words, mark: 'new' }];
  const or = line[last - 1].t;
  return [...line.slice(0, last - 1), { i: point, t: ', ' }, line[last], { i: point, t: or }, { i: point, t: offer.words, mark: 'new' }, ...line.slice(last + 1)];
}

/** What `error` of the server, or of the way to it, a sentence on the page belongs to. */
export class BaseError extends Error {
  /** @param {string} code */
  constructor(code) {
    super(code);
    this.code = code;
  }
}

/** @param {string} path @param {RequestInit} init @param {number} ms */
async function call(path, init, ms) {
  let res, body;
  try {
    // The answer of this browser is kept under a cookie of www.1lev1.com.
    res = await fetch(API + path, { credentials: 'include', ...init, signal: init.signal ? AbortSignal.any([init.signal, AbortSignal.timeout(ms)]) : AbortSignal.timeout(ms) });
    body = await res.json();
  } catch {
    throw new BaseError('down');
  }
  if (!res.ok) throw new BaseError(typeof body?.error === 'string' ? body.error : 'down');
  return body;
}

/** @returns {Promise<Base | Closed>} */
export const loadBase = (lang = 'he') =>
  call(`/base?lang=${lang}`, {}, 12_000).catch(() => /** @type {Closed} */ ({ open: false, why: 'down' }));

/** @param {string} path @param {Record<string, unknown>} body @param {number} ms @param {AbortSignal} [signal] */
const post = (path, body, ms, signal) =>
  call(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal }, ms);

/** @param {Base} base @param {Record<string, unknown>} body */
export const tellBase = (base, body) => post('/base', { ...body, text: base.text.id, lang: base.text.lang }, 15_000);

/** @param {Base} base @param {string} words @param {AbortSignal} signal */
export const compareWords = (base, words, signal) => post('/compare', { words, text: base.text.id }, 25_000, signal);
