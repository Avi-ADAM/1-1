/**
 * Rubik (the 1💗1 display font) covers Latin, Hebrew, Arabic/Persian and Cyrillic.
 * CJK languages get Noto Sans, loaded only when a composition in that language
 * renders (they are large).
 */
import {loadFont as loadRubik} from '@remotion/google-fonts/Rubik';
import {loadFont as loadSC} from '@remotion/google-fonts/NotoSansSC';
import {loadFont as loadJP} from '@remotion/google-fonts/NotoSansJP';

const rubik = loadRubik('normal', {
  weights: ['400', '500', '700', '800', '900'],
  subsets: ['latin', 'latin-ext', 'hebrew', 'arabic', 'cyrillic'],
  ignoreTooManyRequestsWarning: true,
});

const lazy: Record<string, () => string> = {
  zh: () => loadSC('normal', {weights: ['400', '700', '900']}).fontFamily,
  ja: () => loadJP('normal', {weights: ['400', '700', '900']}).fontFamily,
};

const cache: Record<string, string> = {};

export const fontFor = (lang: string): string => {
  if (!cache[lang]) {
    const extra = lazy[lang]?.();
    cache[lang] = [extra, rubik.fontFamily, 'system-ui', 'sans-serif'].filter(Boolean).join(', ');
  }
  return cache[lang];
};
