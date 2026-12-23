#!/usr/bin/env node
/**
 * Builds the land of the agreement page's heart globe: where each small heart
 * sits and which country it belongs to.
 *
 *   node scripts/heart-globe.js
 *
 * The page would otherwise have to download the 1.4 MB world map
 * (countries110m.json) and test thousands of points against it on the
 * visitor's phone. Run it again only if the map file changes.
 *
 * Writes src/lib/components/agreement/heartLand.json:
 *   countries  [name, iso3, lon, lat] — name as in the map file, which is what
 *              toCounts() in $lib/func/loveMap.js keys signers by
 *   points     flat [lon, lat, country index] triplets, degrees × 10
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { feature } from 'topojson-client';
import { geoArea, geoBounds, geoCentroid, geoContains } from 'd3-geo';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const world = JSON.parse(
  readFileSync(join(root, 'src/lib/components/main/countries110m.json'), 'utf8')
);
const LATTICE = 5200; // points on the whole sphere; about a quarter fall on land

const features = feature(world, world.objects.units).features.filter(
  (f) => f.geometry?.coordinates?.length && f.properties.iso3 !== 'ATA'
);

/** Centre of a country's largest landmass. */
function mainCentroid(f) {
  if (f.geometry.type !== 'MultiPolygon') return geoCentroid(f);
  const polys = f.geometry.coordinates.map((coordinates) => ({ type: 'Polygon', coordinates }));
  return geoCentroid(polys.reduce((a, b) => (geoArea(a) > geoArea(b) ? a : b)));
}

const countries = features.map((f) => ({ f, c: mainCentroid(f), b: geoBounds(f), hearts: 0 }));
const inBounds = ([[w, s], [e, n]], [lon, lat]) =>
  lat >= s && lat <= n && (w <= e ? lon >= w && lon <= e : lon >= w || lon <= e);

const points = [];
const golden = Math.PI * (3 - Math.sqrt(5));
for (let i = 0; i < LATTICE; i++) {
  const lat = (Math.asin(1 - (2 * (i + 0.5)) / LATTICE) * 180) / Math.PI;
  const lon = (((i * golden * 180) / Math.PI + 180) % 360) - 180;
  const at = countries.findIndex((c) => inBounds(c.b, [lon, lat]) && geoContains(c.f, [lon, lat]));
  if (at < 0) continue;
  countries[at].hearts++;
  points.push(Math.round(lon * 10), Math.round(lat * 10), at);
}
// A country too small for the lattice still gets its own heart.
countries.forEach((c, at) => {
  if (!c.hearts) points.push(Math.round(c.c[0] * 10), Math.round(c.c[1] * 10), at);
});

const out = join(root, 'src/lib/components/agreement/heartLand.json');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(
  out,
  JSON.stringify({
    countries: countries.map(({ f, c }) => [
      f.properties.name,
      f.properties.iso3,
      Math.round(c[0] * 10) / 10,
      Math.round(c[1] * 10) / 10
    ]),
    points
  }) + '\n'
);
console.log(`${points.length / 3} hearts, ${countries.length} countries → ${out}`);
