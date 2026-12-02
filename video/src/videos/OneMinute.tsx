/**
 * Video 3 — "One Minute" (~27s)
 * Things that take one minute: reheating pizza, finding the glasses on your head,
 * losing an argument with a cat. Things that take longer: world peace — a journey
 * of 8 billion steps. But your step takes exactly one minute: type your name, the
 * declaration becomes yours, a heart lights up on the map. Less time than the pizza.
 */
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {theme} from '../theme';
import {useCopy, useLang} from '../i18n';
import {AgreeButton, At, Hearts, T, usePop, useStage} from '../components/ui';
import {Buddy} from '../components/Buddy';
import {CTA} from '../components/CTA';
import {Scene, totalFrames, Video} from '../components/Video';

/** A stopwatch whose hand sweeps one full turn over `frames`. */
const Stopwatch: React.FC<{size: number; frames: number; start?: number}> = ({size, frames, start = 0}) => {
  const frame = useCurrentFrame();
  const a = Math.max(0, Math.min(1, (frame - start) / frames)) * 360;
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 200 230">
      <rect x={86} y={0} width={28} height={26} rx={6} fill={theme.ink} />
      <circle cx={100} cy={130} r={92} fill={theme.white} stroke={theme.ink} strokeWidth={10} />
      <path d={`M100 130 L100 46 A84 84 0 ${a > 180 ? 1 : 0} 1 ${100 + 84 * Math.sin((a * Math.PI) / 180)} ${130 - 84 * Math.cos((a * Math.PI) / 180)} Z`} fill={theme.pinkSoft} />
      <line x1={100} y1={130} x2={100 + 76 * Math.sin((a * Math.PI) / 180)} y2={130 - 76 * Math.cos((a * Math.PI) / 180)} stroke={theme.pink} strokeWidth={8} strokeLinecap="round" />
      <circle cx={100} cy={130} r={9} fill={theme.ink} />
    </svg>
  );
};

const Title: React.FC = () => {
  const c = useCopy().minute;
  const {W, H, u} = useStage();
  return (
    <AbsoluteFill>
      <At x={W / 2} y={H / 2 - 220 * u}>
        <T size={88} weight={900}>{c.title}</T>
      </At>
      <At x={W / 2} y={H / 2 + 150 * u}>
        <div style={{transform: `scale(${usePop(8, 9)})`}}>
          <Stopwatch size={330 * u} frames={60} start={8} />
        </div>
      </At>
    </AbsoluteFill>
  );
};

const Microwave: React.FC = () => {
  const frame = useCurrentFrame();
  const {u} = useStage();
  const left = Math.max(0, 60 - Math.floor(frame / 1.1));
  return (
    <div style={{width: 520 * u, height: 320 * u, background: '#e8e2d6', border: `${6 * u}px solid ${theme.ink}`, borderRadius: 28 * u, display: 'flex', alignItems: 'center', padding: 24 * u, gap: 24 * u}}>
      <div style={{flex: 1, height: '100%', background: '#3a3324', borderRadius: 16 * u, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'inset 0 0 40px rgba(255,200,80,0.5)'}}>
        <div style={{fontSize: 120 * u, transform: `rotate(${frame * 6}deg)`}}>🍕</div>
      </div>
      <div dir="ltr" style={{width: 120 * u, fontFamily: 'monospace', fontWeight: 900, fontSize: 46 * u, color: theme.pink, background: theme.ink, borderRadius: 10 * u, padding: `${8 * u}px 0`, textAlign: 'center'}}>
        0:{String(left).padStart(2, '0')}
      </div>
    </div>
  );
};

/** One "thing that takes a minute": illustration, caption, mini stopwatch. */
const Thing: React.FC<{caption: string; art: React.ReactNode}> = ({caption, art}) => {
  const {W, H, u, vertical} = useStage();
  const {dir} = useLang();
  const s = dir === 'rtl' ? -1 : 1;
  return (
    <AbsoluteFill>
      <At x={W / 2} y={H / 2 - (vertical ? 120 : 90) * u}>
        <div style={{transform: `scale(${usePop(0, 11)})`}}>{art}</div>
      </At>
      <At x={W / 2} y={H / 2 + (vertical ? 280 : 300) * u}>
        <T size={66} weight={900} delay={8}>{caption}</T>
      </At>
      <At x={W / 2 + s * (vertical ? 380 : 700) * u} y={H / 2 + (vertical ? -520 : -330) * u}>
        <Stopwatch size={140 * u} frames={66} />
      </At>
    </AbsoluteFill>
  );
};

const Pizza = () => <Thing caption={useCopy().minute.thing_1} art={<Microwave />} />;
const Glasses = () => {
  const frame = useCurrentFrame();
  const {u} = useStage();
  return (
    <Thing
      caption={useCopy().minute.thing_2}
      art={<Buddy color={theme.buddies.maya} size={520 * u} glassesOnHead look={Math.sin(frame / 7)} mood="o" />}
    />
  );
};
const Cat = () => {
  const frame = useCurrentFrame();
  const {u} = useStage();
  return (
    <Thing
      caption={useCopy().minute.thing_3}
      art={
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 30 * u}}>
          <Buddy color={theme.buddies.left} size={360 * u} mood={frame > 30 ? 'frown' : 'o'} armsUp={0.25} />
          <Buddy kind="cat" color={theme.buddies.cat} size={260 * u} mood="smug" />
        </div>
      }
    />
  );
};

const Longer: React.FC = () => {
  const c = useCopy().minute;
  const frame = useCurrentFrame();
  const {W, H, u, vertical} = useStage();
  const R = 210 * u;
  const gy = H / 2 + (vertical ? 120 : 110) * u;
  return (
    <AbsoluteFill>
      <At x={W / 2} y={H / 2 - (vertical ? 470 : 380) * u}>
        <T size={56} weight={700} color={theme.inkSoft}>{c.longer}</T>
        <T size={110} weight={900} color={theme.pink} delay={22}>{c.peace}</T>
      </At>
      <At x={W / 2} y={gy}>
        <div style={{fontSize: 300 * u, transform: `scale(${usePop(30, 10)}) rotate(${frame * 0.6}deg)`}}>🌍</div>
      </At>
      {/* footsteps marching around the globe */}
      {Array.from({length: 16}).map((_, i) => {
        const a = (i / 16) * Math.PI * 2 + frame / 40;
        const on = frame > 40 + i * 2;
        return (
          <div key={i} style={{position: 'absolute', left: W / 2 + Math.cos(a) * R * 1.35, top: gy + Math.sin(a) * R * 1.35, fontSize: 40 * u, opacity: on ? 0.85 : 0, transform: `translate(-50%,-50%) rotate(${(a * 180) / Math.PI + 90}deg)`}}>
            👣
          </div>
        );
      })}
      <At x={W / 2} y={gy + R + (vertical ? 200 : 140) * u}>
        <T size={58} weight={800} delay={50}>{c.steps}</T>
      </At>
    </AbsoluteFill>
  );
};

/** The live-personalised declaration, as on the site: type a name, it becomes yours. */
const YourStep: React.FC = () => {
  const c = useCopy().minute;
  const common = useCopy().common;
  const frame = useCurrentFrame();
  const {font, dir} = useLang();
  const {W, H, u, vertical} = useStage();
  const TYPE_AT = 40;
  const chars = Array.from(c.demo_name);
  const typed = chars.slice(0, Math.max(0, Math.floor((frame - TYPE_AT) / 5))).join('');
  const caret = frame > TYPE_AT - 10 && frame < 150 && Math.floor(frame / 8) % 2 === 0;
  const [before, after] = c.declaration.split('{{name}}');
  const PRESS = 130;
  const press = interpolate(frame, [PRESS, PRESS + 5, PRESS + 10], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const card = usePop(10, 12);
  const pinPop = usePop(PRESS + 16, 9);
  const cardY = H / 2 + (vertical ? 60 : 70) * u;
  return (
    <AbsoluteFill>
      <At x={W / 2} y={H / 2 - (vertical ? 560 : 410) * u}>
        <T size={66} weight={900}>{c.your_step}</T>
      </At>
      <At x={W / 2} y={cardY}>
        <div
          dir={dir}
          style={{
            width: 860 * u,
            padding: `${40 * u}px ${48 * u}px`,
            background: '#fffaf0',
            border: `${5 * u}px solid ${theme.gold}`,
            borderRadius: 36 * u,
            boxShadow: `0 ${20 * u}px ${60 * u}px rgba(26,9,0,0.18)`,
            fontFamily: font,
            color: theme.ink,
            transform: `scale(${card})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 28 * u,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 18 * u, fontSize: 44 * u, fontWeight: 800}}>
            <span>{c.name_label}</span>
            <span style={{minWidth: 260 * u, borderBottom: `${4 * u}px solid ${theme.turquoise}`, color: theme.pink, fontWeight: 900, textAlign: 'center'}}>
              {typed}
              <span style={{opacity: caret ? 1 : 0}}>|</span>
            </span>
          </div>
          <div style={{fontSize: 46 * u, fontWeight: 600, lineHeight: 1.4, textAlign: 'center'}}>
            {before}
            <span style={{color: theme.pink, fontWeight: 900, background: typed ? 'rgba(255,79,163,0.12)' : 'transparent', borderRadius: 8 * u, padding: `0 ${6 * u}px`}}>
              {typed || '____'}
            </span>
            {after}
          </div>
          <AgreeButton label={common.agree_button} press={press} size={50} />
        </div>
      </At>
      <At x={W / 2} y={cardY + (vertical ? 470 : 400) * u}>
        <div style={{display: 'flex', alignItems: 'center', gap: 20 * u, opacity: pinPop, transform: `scale(${pinPop})`}}>
          <span style={{fontSize: 90 * u}}>🗺️</span>
          <span dir={dir} style={{fontFamily: font, fontWeight: 900, fontSize: 54 * u, color: theme.pink}}>{c.plus_one}</span>
        </div>
      </At>
      <Hearts x={W / 2} y={cardY + 160 * u} delay={PRESS + 4} count={24} seed="step" />
    </AbsoluteFill>
  );
};

const Callback: React.FC = () => {
  const c = useCopy().minute;
  const frame = useCurrentFrame();
  const {W, H, u} = useStage();
  return (
    <AbsoluteFill>
      <At x={W / 2} y={H / 2 - 80 * u}>
        <div style={{whiteSpace: 'nowrap', fontSize: 260 * u, transform: `scale(${usePop(0, 8)}) rotate(${Math.sin(frame / 5) * 8}deg)`}}>🍕😉</div>
      </At>
      <At x={W / 2} y={H / 2 + 190 * u}>
        <T size={88} weight={900} delay={10}>{c.callback}</T>
      </At>
    </AbsoluteFill>
  );
};

const MinuteCTA = () => <CTA headline={useCopy().minute.cta} />;

const scenes = (): Scene[] => [
  {frames: 70, render: () => <Title />},
  {frames: 80, render: () => <Pizza />},
  {frames: 80, render: () => <Glasses />},
  {frames: 85, render: () => <Cat />},
  {frames: 120, render: () => <Longer />},
  {frames: 200, render: () => <YourStep />},
  {frames: 80, render: () => <Callback />},
  {frames: 150, render: () => <MinuteCTA />},
];

export const ONE_MINUTE_FRAMES = totalFrames(scenes());
export const OneMinute: React.FC<{lang: string}> = ({lang}) => <Video lang={lang} scenes={scenes()} />;
