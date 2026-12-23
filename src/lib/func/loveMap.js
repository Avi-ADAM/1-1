// Signer counts per country, shared by the /love page and the "movement"
// strip shown on other pages. The numbers come from 1lev1.com's API, which
// reads them from Strapi as the service; this site proxies it at
// /api/love-map so the browser never needs a cross-origin request.

export const UPSTREAM_LOVE_MAP_URL = 'https://www.1lev1.com/api/love-map';
export const UPSTREAM_SIGNERS_URL = 'https://www.1lev1.com/api/chezin';
export const LOVE_MAP_URL = '/api/love-map';

/** Everyone alive: the size of "all of humanity" in the movement's goal. */
export const HUMANITY = 8_100_000_000;

/** Strapi country names that differ from the map's names (countries110m.json). */
const ALIASES = {
  'Russian Federation': 'Russia',
  'United States': 'United States of America',
  'Åland Islands': 'Åland'
};
/** Country rows in Strapi that are counted as Palestine on the map. */
const PALESTINE_IDS = new Set([167, 246]);

/** The name the map files use for a Strapi country row. @param {{ id: number, name: string }} country */
export function mapName(country) {
  if (PALESTINE_IDS.has(country.id)) return 'Palestine';
  return ALIASES[country.name] ?? country.name;
}

/**
 * @typedef {Object} LoveCounts
 * @property {Map<string, number>} byName signers per map country name
 * @property {number} total how many people signed
 * @property {number} countries countries with at least one signer
 * @property {{ name: string, agrees: number }[]} ranked countries, most signers first
 */

/**
 * Someone who signed for two countries counts in both, so the countries add up
 * to more than the people: `signers` is the number of people, and the sum only
 * stands in for it when it is not known.
 *
 * @param {{ id: number, name: string, agrees: number }[]} [rows]
 * @param {number | null} [signers]
 * @returns {LoveCounts}
 */
export function toCounts(rows = [], signers = null) {
  const byName = new Map();
  let sum = 0;
  for (const row of rows) {
    if (!row?.agrees) continue;
    const name = mapName(row);
    byName.set(name, (byName.get(name) ?? 0) + row.agrees);
    sum += row.agrees;
  }
  const ranked = [...byName]
    .map(([name, agrees]) => ({ name, agrees }))
    .sort((a, b) => b.agrees - a.agrees);
  return { byName, total: signers || sum, countries: ranked.length, ranked };
}

/** Loads the counts; never throws — an outage shows an empty map, not an error page. */
export async function loadCounts(fetchFn = fetch) {
  try {
    const res = await fetchFn(LOVE_MAP_URL);
    if (!res.ok) throw new Error(`love-map ${res.status}`);
    const body = await res.json();
    return toCounts(body.countries ?? [], body.signers);
  } catch (e) {
    console.error('[love] signer counts failed:', e);
    return toCounts([]);
  }
}

/** The next round number worth reaching, e.g. 235 -> 250, 260 -> 500. */
export function nextMilestone(total) {
  const steps = [1, 2.5, 5];
  for (let mag = 10; mag < HUMANITY * 10; mag *= 10) {
    for (const s of steps) {
      const goal = s * mag;
      if (goal > total) return goal;
    }
  }
  return HUMANITY;
}

/** The milestone before `nextMilestone(total)`, for the progress bar's start. */
export function prevMilestone(total) {
  let prev = 0;
  const steps = [1, 2.5, 5];
  for (let mag = 10; mag < HUMANITY * 10; mag *= 10) {
    for (const s of steps) {
      const goal = s * mag;
      if (goal > total) return prev;
      prev = goal;
    }
  }
  return prev;
}

/** How many "everyone brings two" rounds until all of humanity has agreed. */
export function roundsToHumanity(total) {
  if (total < 1) return 0;
  return Math.max(0, Math.ceil(Math.log(HUMANITY / total) / Math.log(3)));
}
