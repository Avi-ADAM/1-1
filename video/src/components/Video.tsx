import React from 'react';
import {AbsoluteFill} from 'remotion';
import {linearTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {LangProvider} from '../i18n';
import {FADE} from '../theme';
import {Background, Corner} from './ui';

export type Scene = {frames: number; render: () => React.ReactNode};

export const totalFrames = (scenes: Scene[]) =>
  scenes.reduce((a, s) => a + s.frames, 0) - (scenes.length - 1) * FADE;

/** Background + brand corner + scenes cross-faded, all inside the language context. */
export const Video: React.FC<{lang: string; scenes: Scene[]}> = ({lang, scenes}) => (
  <LangProvider lang={lang}>
    <AbsoluteFill>
      <Background />
      <TransitionSeries>
        {scenes.flatMap((s, i) => {
          const seq = (
            <TransitionSeries.Sequence key={`s${i}`} durationInFrames={s.frames}>
              {s.render()}
            </TransitionSeries.Sequence>
          );
          return i === scenes.length - 1
            ? [seq]
            : [seq, <TransitionSeries.Transition key={`t${i}`} presentation={fade()} timing={linearTiming({durationInFrames: FADE})} />];
        })}
      </TransitionSeries>
      <Corner />
    </AbsoluteFill>
  </LangProvider>
);
