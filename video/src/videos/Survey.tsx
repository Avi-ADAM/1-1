/**
 * Video 1 — "The Street Survey" (~29s)
 * A surveyor asks passers-by one question: "would you like to get hurt today?"
 * Grandma, a cat, a busy suit and a baby all say no. The results board: Yes 0,
 * No — everyone. Punchline: we all already agree, nobody ever counted us.
 */
import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {theme} from '../theme';
import {useCopy, useLang} from '../i18n';
import {At, Bubble, Hearts, T, usePop, useStage} from '../components/ui';
import {Buddy, BuddyProps} from '../components/Buddy';
import {CTA} from '../components/CTA';
import {Scene, totalFrames, Video} from '../components/Video';

/** Surveyor on the reading-start side, guest on the other. */
const useSides = () => {
  const {W, H, u, vertical} = useStage();
  const {dir} = useLang();
  const s = dir === 'rtl' ? -1 : 1;
  const off = (vertical ? 270 : 330) * u;
  return {
    sx: W / 2 - s * off,
    gx: W / 2 + s * off,
    y: H / 2 + (vertical ? 220 : 150) * u,
    size: (vertical ? 520 : 380) * u,
    s,
    u,
    W,
  };
};

const Title: React.FC = () => {
  const c = useCopy().survey;
  const {W, H, u} = useStage();
  const frame = useCurrentFrame();
  const walk = interpolate(frame, [10, 40], [-500, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <At x={W / 2} y={H / 2 - 300 * u}>
        <T size={96} weight={900}>{c.title}</T>
        <T size={50} weight={600} color={theme.pink} delay={10}>{c.title_sub}</T>
      </At>
      <At x={W / 2 + walk * u} y={H / 2 + 180 * u}>
        <Buddy kind="surveyor" color={theme.buddies.surveyor} size={420 * u} holdClipboard mood="grin" />
      </At>
    </AbsoluteFill>
  );
};

/** One interview: surveyor asks (full question or just "?"), the guest answers. */
const Interview: React.FC<{
  guest: Omit<BuddyProps, 'size'>;
  answer: string;
  footnote?: string;
  fullQuestion?: boolean;
  answerAt: number;
}> = ({guest, answer, footnote, fullQuestion, answerAt}) => {
  const c = useCopy().survey;
  const frame = useCurrentFrame();
  const {sx, gx, y, size, s, u, W} = useSides();
  const enter = interpolate(frame, [0, 14], [1, 0], {extrapolateRight: 'clamp'});
  const guestX = gx + s * enter * W * 0.6;
  const reacted = frame >= answerAt;
  const headY = y - size * 0.48;
  return (
    <AbsoluteFill>
      <At x={sx} y={y}>
        <Buddy kind="surveyor" color={theme.buddies.surveyor} size={size} holdClipboard mood={reacted ? 'o' : 'smile'} look={s} />
      </At>
      <At x={guestX} y={y + (guest.kind === 'cat' || guest.kind === 'baby' ? 50 * u : 0)}>
        <Buddy size={guest.kind === 'cat' || guest.kind === 'baby' ? size * 0.72 : size} {...guest} look={-s} />
      </At>
      <Bubble
        x={sx}
        y={headY}
        text={fullQuestion ? c.question : '?'}
        delay={8}
        until={answerAt + 4}
        size={fullQuestion ? 44 : 70}
        maxWidth={fullQuestion ? 620 : 200}
        tail={s === 1 ? 'left' : 'right'}
      />
      <Bubble x={gx} y={headY + 40 * u} text={answer} delay={answerAt} size={50} tail={s === 1 ? 'right' : 'left'} />
      {footnote && (
        <At x={gx} y={y + size * 0.55}>
          <T size={34} weight={600} color={theme.inkSoft} delay={answerAt + 14} width={520}>
            {footnote}
          </T>
        </At>
      )}
    </AbsoluteFill>
  );
};

const Results: React.FC = () => {
  const c = useCopy().survey;
  const {font, dir} = useLang();
  const {W, H, u} = useStage();
  const frame = useCurrentFrame();
  const fill = interpolate(frame, [24, 70], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const board = usePop(0, 13);
  const row = (label: string, value: string, pct: number, color: string, d: number) => (
    <div style={{display: 'flex', alignItems: 'center', gap: 24 * u, marginTop: 34 * u, opacity: usePop(d)}}>
      <div style={{width: 150 * u, fontSize: 52 * u, fontWeight: 800}}>{label}</div>
      <div style={{flex: 1, height: 74 * u, background: 'rgba(26,9,0,0.08)', borderRadius: 40 * u, overflow: 'hidden'}}>
        <div style={{width: `${pct * 100}%`, height: '100%', background: color, borderRadius: 40 * u}} />
      </div>
      <div style={{width: 230 * u, fontSize: 52 * u, fontWeight: 900, color}}>{value}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <At x={W / 2} y={H / 2}>
        <div
          dir={dir}
          style={{
            fontFamily: font,
            color: theme.ink,
            width: 900 * u,
            padding: `${50 * u}px ${56 * u}px`,
            background: theme.white,
            borderRadius: 40 * u,
            border: `${5 * u}px solid ${theme.ink}`,
            boxShadow: `0 ${20 * u}px ${60 * u}px rgba(26,9,0,0.18)`,
            transform: `scale(${board}) rotate(${(1 - board) * -6}deg)`,
          }}
        >
          <div style={{fontSize: 64 * u, fontWeight: 900, textAlign: 'center'}}>📋 {c.results_title}</div>
          {row(c.results_yes, '0', 0.004, theme.inkSoft, 10)}
          {row(c.results_no, c.results_no_value, fill, theme.pink, 18)}
        </div>
      </At>
    </AbsoluteFill>
  );
};

const Realize: React.FC = () => {
  const c = useCopy().survey;
  const {W, H, u, vertical} = useStage();
  const frame = useCurrentFrame();
  const y = H / 2 + (vertical ? 260 : 200) * u;
  const crowd: Omit<BuddyProps, 'size'>[] = [
    {kind: 'grandma', color: theme.buddies.grandma},
    {kind: 'suit', color: theme.buddies.suit},
    {kind: 'surveyor', color: theme.buddies.surveyor, holdClipboard: true},
    {kind: 'baby', color: theme.buddies.baby},
    {kind: 'cat', color: theme.buddies.cat},
  ];
  const spacing = (vertical ? 200 : 250) * u;
  return (
    <AbsoluteFill>
      {crowd.map((b, i) => {
        const isMain = b.kind === 'surveyor';
        const appear = isMain ? 1 : usePop(40 + i * 5, 10);
        const jump = frame > 60 ? Math.abs(Math.sin((frame - 60 + i * 4) / 6)) * 40 * u : 0;
        const small = b.kind === 'cat' || b.kind === 'baby';
        return (
          <At key={i} x={W / 2 + (i - 2) * spacing} y={y - jump + (small ? 45 * u : 0)} style={{opacity: appear}}>
            <Buddy
              {...b}
              size={(small ? 230 : 320) * u}
              mood={isMain && frame < 40 ? 'o' : 'grin'}
              wideEyes={isMain && frame < 40}
              blinkSeed={i}
            />
          </At>
        );
      })}
      <Bubble x={W / 2} y={y - 190 * u} text={c.surveyor_realizes} delay={4} size={54} maxWidth={760} />
      <Hearts x={W / 2} y={y - 100 * u} delay={60} count={24} spread={520} seed="realize" />
    </AbsoluteFill>
  );
};

/** A night globe whose lights switch on one by one, under the punchline. */
const Truth: React.FC = () => {
  const c = useCopy().survey;
  const {W, H, u, vertical} = useStage();
  const frame = useCurrentFrame();
  const R = (vertical ? 330 : 270) * u;
  const gy = H / 2 + (vertical ? 180 : 140) * u;
  return (
    <AbsoluteFill>
      <At x={W / 2} y={H / 2 - (vertical ? 470 : 380) * u}>
        <T size={56} weight={800} width={960}>{c.truth_1}</T>
      </At>
      <div
        style={{
          position: 'absolute',
          left: W / 2 - R,
          top: gy - R,
          width: R * 2,
          height: R * 2,
          borderRadius: '50%',
          background: `radial-gradient(circle at 35% 30%, #34407a, ${theme.navy} 60%, #0d0f22)`,
          boxShadow: `0 0 ${80 * u}px rgba(29,231,216,0.35)`,
          overflow: 'hidden',
        }}
      >
        {Array.from({length: 140}).map((_, i) => {
          const a = random(`ga${i}`) * Math.PI * 2;
          const r = Math.sqrt(random(`gr${i}`)) * R * 0.92;
          const on = frame > 6 + random(`gt${i}`) * 70;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: R + Math.cos(a) * r,
                top: R + Math.sin(a) * r,
                fontSize: (14 + random(`gs${i}`) * 14) * u,
                opacity: on ? 1 : 0,
                transform: `translate(-50%,-50%) scale(${on ? 1 : 0})`,
                filter: 'drop-shadow(0 0 6px rgba(255,79,163,0.9))',
              }}
            >
              💗
            </div>
          );
        })}
      </div>
      <At x={W / 2} y={gy + R + (vertical ? 150 : 90) * u}>
        <T size={64} weight={900} color={theme.pink} delay={70}>{c.truth_2}</T>
      </At>
    </AbsoluteFill>
  );
};

const scenes = (): Scene[] => [
  {frames: 75, render: () => <Title />},
  {frames: 140, render: () => <GrandmaInterview />},
  {frames: 100, render: () => <CatInterview />},
  {frames: 95, render: () => <SuitInterview />},
  {frames: 75, render: () => <BabyInterview />},
  {frames: 110, render: () => <Results />},
  {frames: 120, render: () => <Realize />},
  {frames: 150, render: () => <Truth />},
  {frames: 150, render: () => <SurveyCTA />},
];

const GrandmaInterview = () => {
  const c = useCopy().survey;
  return <Interview fullQuestion answerAt={62} answer={c.grandma} guest={{kind: 'grandma', color: theme.buddies.grandma, mood: 'flat'}} />;
};
const CatInterview = () => {
  const c = useCopy().survey;
  return <Interview answerAt={26} answer={c.cat} footnote={c.cat_translation} guest={{kind: 'cat', color: theme.buddies.cat, mood: 'smug'}} />;
};
const SuitInterview = () => {
  const c = useCopy().survey;
  return <Interview answerAt={24} answer={c.suit} guest={{kind: 'suit', color: theme.buddies.suit, mood: 'flat', holdPhone: true}} />;
};
const BabyInterview = () => {
  const c = useCopy().survey;
  const frame = useCurrentFrame();
  return <Interview answerAt={20} answer={c.baby} guest={{kind: 'baby', color: theme.buddies.baby, mood: 'frown', shake: frame > 20 && frame < 60 ? 12 : 0}} />;
};
const SurveyCTA = () => <CTA headline={useCopy().survey.cta} />;

export const SURVEY_FRAMES = totalFrames(scenes());
export const Survey: React.FC<{lang: string}> = ({lang}) => <Video lang={lang} scenes={scenes()} />;
