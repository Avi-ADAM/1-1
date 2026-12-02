import datai from '$lib/components/main/data.json';

// Signer counts per country come from 1lev1.com's API, which reads them as the
// service. This page is anonymous, and Strapi does not answer it directly.
const LOVE_MAP_URL = 'https://www.1lev1.com/api/love-map';

/** Strapi country names that differ from the map's names in data.json. */
const ALIASES = {
  'Russian Federation': 'Russia',
  'United States': 'United States of America'
};
/** Country rows in Strapi that are counted as Palestine on the map. */
const PALESTINE_IDS = new Set([167, 246]);

function mapName(country) {
  if (PALESTINE_IDS.has(country.id)) return 'Palestine';
  return ALIASES[country.name] ?? country.name;
}

/** The map's countries with `agrees` filled in, plus `total` on the array. */
function withCounts(countries) {
  const counts = new Map();
  let total = 0;
  for (const c of countries) {
    const name = mapName(c);
    counts.set(name, (counts.get(name) ?? 0) + c.agrees);
    total += c.agrees;
  }
  const data = datai.map((d) =>
    counts.has(d.name) ? { ...d, agrees: counts.get(d.name) } : { ...d }
  );
  data.total = total;
  return data;
}

export const load = async ({ fetch }) => {
  const data = fetch(LOVE_MAP_URL)
    .then((res) => {
      if (!res.ok) throw new Error(`love-map ${res.status}`);
      return res.json();
    })
    .then((body) => withCounts(body.countries ?? []))
    .catch((e) => {
      console.error('[love] signer counts failed:', e);
      return withCounts([]);
    });

  return { streamed: { data } };
};
