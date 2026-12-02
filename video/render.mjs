/**
 * Render videos (or preview stills) without opening the Studio.
 *
 *   node render.mjs                                   # every video, he+en, vertical+landscape
 *   node render.mjs --lang he --video Survey --format Vertical
 *   node render.mjs --lang all --format all            # every language in ../locales, every format
 *   node render.mjs --stills 60,300,600 --lang he      # PNG frames only, for a quick look
 *
 * Output: out/<lang>/<Video>-<lang>-<Format>.mp4  (stills: out/stills/…png)
 */
import path from 'node:path';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {getCompositions, renderMedia, renderStill} from '@remotion/renderer';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => {
    if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : 'true']);
    return acc;
  }, []),
);
const pick = (v, def) => (v === undefined ? def : v === 'all' ? null : v.split(','));
const langs = pick(args.lang, ['he', 'en']);
const videos = pick(args.video, null);
const formats = pick(args.format, ['Vertical', 'Landscape']);
const stills = args.stills ? args.stills.split(',').map(Number) : null;

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const comps = (await getCompositions(serveUrl)).filter((c) => {
  const [v, l, f] = c.id.split('-');
  return (!videos || videos.includes(v)) && (!langs || langs.includes(l)) && (!formats || formats.includes(f));
});
console.log(`Rendering ${comps.length} composition(s)…`);

for (const c of comps) {
  const lang = c.id.split('-')[1];
  if (stills) {
    fs.mkdirSync('out/stills', {recursive: true});
    for (const frame of stills.filter((f) => f < c.durationInFrames)) {
      const output = `out/stills/${c.id}-${frame}.png`;
      await renderStill({composition: c, serveUrl, output, frame, inputProps: c.props});
      console.log('  ', output);
    }
    continue;
  }
  fs.mkdirSync(`out/${lang}`, {recursive: true});
  const outputLocation = `out/${lang}/${c.id}.mp4`;
  let last = -1;
  await renderMedia({
    composition: c,
    serveUrl,
    codec: 'h264',
    outputLocation,
    inputProps: c.props,
    onProgress: ({progress}) => {
      const p = Math.floor(progress * 10);
      if (p !== last) process.stdout.write(`\r${c.id} ${p * 10}%`), (last = p);
    },
  });
  console.log(`\r✔ ${outputLocation}`);
}
