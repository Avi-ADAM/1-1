import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {theme} from '../theme';
import {useCopy, useLang} from '../i18n';
import {AgreeButton, At, Hearts, T, useStage, Wordmark, usePop} from './ui';

/** Shared end card: the video's own headline, then 1💗1, the agree button and the URL. */
export const CTA: React.FC<{headline: string}> = ({headline}) => {
  const frame = useCurrentFrame();
  const {W, H, u, vertical} = useStage();
  const c = useCopy().common;
  const {font} = useLang();
  const mark = usePop(14, 10);
  const line = interpolate(frame, [52, 80], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const gap = vertical ? 1.25 : 1;
  return (
    <AbsoluteFill>
      <Hearts x={W / 2} y={H / 2 - 150 * u * gap} delay={20} count={16} spread={480} seed="cta" />
      <At x={W / 2} y={H / 2 - 330 * u * gap}>
        <T size={84} weight={900} color={theme.ink}>{headline}</T>
      </At>
      <At x={W / 2} y={H / 2 - 150 * u * gap}>
        <div style={{transform: `scale(${mark})`}}>
          <Wordmark size={170} />
        </div>
      </At>
      <At x={W / 2} y={H / 2 + 40 * u * gap}>
        <T size={40} weight={600} color={theme.inkSoft} delay={24}>{c.tagline}</T>
      </At>
      <At x={W / 2} y={H / 2 + 170 * u * gap}>
        <div style={{transform: `scale(${usePop(34, 9)})`}}>
          <AgreeButton label={c.agree_button} size={58} />
        </div>
      </At>
      <At x={W / 2} y={H / 2 + 310 * u * gap}>
        <div dir="ltr" style={{fontFamily: font, fontWeight: 900, fontSize: 74 * u, color: theme.ink, opacity: line > 0 ? 1 : 0}}>
          {c.url}
          <div style={{height: 8 * u, borderRadius: 8 * u, background: theme.turquoise, width: `${line * 100}%`, marginTop: 4 * u}} />
        </div>
      </At>
      <At x={W / 2} y={H / 2 + 420 * u * gap}>
        <T size={36} weight={600} color={theme.inkSoft} delay={70}>
          {c.cta_line} {c.share}
        </T>
      </At>
    </AbsoluteFill>
  );
};
