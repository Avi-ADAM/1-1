/**
 * Video 2 — "Who goes first?" (~29s)
 * Two neighbours on either side of a fence, each holding a bucket of water over
 * their head: "You put it down first!" "No, YOU first!" Day 1… Day 400… Year 3,000 —
 * beards, trembling arms, still nobody. The agreement's answer: nobody goes first,
 * everyone at the same moment. 3-2-1 — both buckets go down, splash, laughter.
 */
import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {theme} from '../theme';
import {useCopy, useLang} from '../i18n';
import {At, Bubble, Hearts, T, usePop, useStage} from '../components/ui';
import {Buddy} from '../components/Buddy';
import {CTA} from '../components/CTA';
import {Scene, totalFrames, Video} from '../components/Video';

/** A bucket drawn in the Buddy's 200×260 viewBox, held above the head. */
const Bucket: React.FC<{armsUp: number; tilt?: number}> = ({armsUp, tilt = 0}) => {
  const y = 26 + (1 - armsUp) * 188;
  return (
    <g transform={`translate(100 ${y - 34}) rotate(${tilt})`}>
      <path d="M-58 -40 L58 -40 L44 38 L-44 38 Z" fill="#8fa3b8" stroke={theme.ink} strokeWidth={5} />
      <path d="M-56 -32 L56 -32" stroke={theme.water} strokeWidth={10} />
      <path d="M-50 -40 Q0 -100 50 -40" stroke={theme.ink} strokeWidth={4} fill="none" />
    </g>
  );
};

const Fence: React.FC<{x: number; y: number; h: number}> = ({x, y, h}) => {
  const {u} = useStage();
  return (
    <div style={{position: 'absolute', left: x - 70 * u, top: y - h, width: 140 * u, height: h, display: 'flex', gap: 10 * u}}>
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          style={{
            flex: 1,
            background: '#c98b4b',
            border: `${4 * u}px solid ${theme.ink}`,
            borderRadius: `${14 * u}px ${14 * u}px 0 0`,
          }}
        />
      ))}
      <div style={{position: 'absolute', left: -10 * u, right: -10 * u, top: h * 0.3, height: 22 * u, background: '#b57a3c', border: `${4 * u}px solid ${theme.ink}`}} />
    </div>
  );
};

/** Shared layout for the two neighbours. `first` speaks first = reading-start side. */
const useNeighbours = () => {
  const {W, H, u, vertical} = useStage();
  const {dir} = useLang();
  const s = dir === 'rtl' ? -1 : 1;
  const off = (vertical ? 270 : 330) * u;
  return {
    firstX: W / 2 - s * off,
    secondX: W / 2 + s * off,
    y: H / 2 + (vertical ? 260 : 180) * u,
    size: (vertical ? 480 : 360) * u,
    s,
    u,
    W,
    H,
    vertical,
  };
};

const Neighbours: React.FC<{
  armsUp: number;
  beard?: number;
  tremble?: number;
  mood?: 'angry' | 'flat' | 'grin' | 'o';
  tilt?: number;
}> = ({armsUp, beard = 0, tremble = 0, mood = 'angry', tilt = 0}) => {
  const {firstX, secondX, y, size, s} = useNeighbours();
  return (
    <>
      <Fence x={(firstX + secondX) / 2} y={y + size * 0.5} h={size * 0.62} />
      <At x={firstX} y={y}>
        <Buddy color={theme.buddies.left} size={size} armsUp={armsUp} beard={beard} tremble={tremble} mood={mood} look={s} overhead={<Bucket armsUp={armsUp} tilt={tilt * s} />} />
      </At>
      <At x={secondX} y={y}>
        <Buddy color={theme.buddies.right} size={size} armsUp={armsUp} beard={beard} tremble={tremble} mood={mood} look={-s} blinkSeed={3} overhead={<Bucket armsUp={armsUp} tilt={-tilt * s} />} />
      </At>
    </>
  );
};

const Title: React.FC = () => {
  const c = useCopy().first;
  const {W, H, u} = useStage();
  const p = usePop(4, 8);
  return (
    <AbsoluteFill>
      <At x={W / 2} y={H / 2 - 60 * u}>
        <div style={{whiteSpace: 'nowrap', fontSize: 200 * u, transform: `scale(${p}) rotate(${(1 - p) * 30}deg)`}}>🪣 🤨 🪣</div>
      </At>
      <At x={W / 2} y={H / 2 + 160 * u}>
        <T size={120} weight={900} delay={12}>{c.title}</T>
      </At>
    </AbsoluteFill>
  );
};

const Standoff: React.FC = () => {
  const c = useCopy().first;
  const {firstX, secondX, y, size, s, u, vertical} = useNeighbours();
  const head = y - size * 0.86;
  return (
    <AbsoluteFill>
      <Neighbours armsUp={1} />
      <Bubble x={firstX} y={head - (vertical ? 150 : 0) * u} text={c.left} delay={10} size={50} maxWidth={480} tail={s === 1 ? 'left' : 'right'} />
      <Bubble x={secondX} y={head} text={c.right} delay={55} size={50} maxWidth={480} tail={s === 1 ? 'right' : 'left'} />
    </AbsoluteFill>
  );
};

/** Time flies: sun/moon, day counter, beards grow, arms tremble. */
const TimePasses: React.FC = () => {
  const c = useCopy().first;
  const frame = useCurrentFrame();
  const {font, dir} = useLang();
  const {firstX, secondX, y, size, s, u, W, H, vertical} = useNeighbours();
  const label = frame < 45 ? c.day_1 : frame < 90 ? c.day_2 : c.day_3;
  const labelKey = frame < 45 ? 0 : frame < 90 ? 45 : 90;
  const pop = usePop(labelKey, 9);
  const beard = interpolate(frame, [30, 110], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tremble = interpolate(frame, [20, 110], [0, 4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const night = (Math.sin(frame / 4) + 1) / 2;
  const orbit = frame / 4;
  const head = y - size * 0.86;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `rgba(30,33,69,${night * 0.35 * (frame < 110 ? 1 : 0)})`}} />
      {frame < 110 && (
        <div style={{position: 'absolute', left: W / 2 + Math.cos(orbit) * 420 * u, top: H * 0.28 - Math.abs(Math.sin(orbit)) * 120 * u, fontSize: 90 * u, transform: 'translate(-50%,-50%)'}}>
          {Math.sin(orbit) > 0 ? '☀️' : '🌙'}
        </div>
      )}
      <At x={W / 2} y={H / 2 - (vertical ? 560 : 400) * u}>
        <div dir={dir} style={{fontFamily: font, fontWeight: 900, fontSize: 110 * u, whiteSpace: 'nowrap', color: theme.ink, transform: `scale(${0.6 + 0.4 * pop})`, background: theme.white, padding: `${8 * u}px ${44 * u}px`, borderRadius: 24 * u, border: `${5 * u}px solid ${theme.ink}`}}>
          ⏳ {label}
        </div>
      </At>
      <Neighbours armsUp={1} beard={beard} tremble={tremble} mood="flat" />
      <Bubble x={firstX} y={head - (vertical ? 120 : 0) * u} text={c.old_left} delay={112} size={48} tail={s === 1 ? 'left' : 'right'} />
      <Bubble x={secondX} y={head} text={c.old_right} delay={132} size={48} tail={s === 1 ? 'right' : 'left'} />
    </AbsoluteFill>
  );
};

const Truth: React.FC = () => {
  const c = useCopy().first;
  const {W, H, u} = useStage();
  return (
    <AbsoluteFill>
      <At x={W / 2} y={H / 2 - 90 * u}>
        <T size={70} weight={800}>{c.truth_1}</T>
      </At>
      <At x={W / 2} y={H / 2 + 110 * u}>
        <T size={92} weight={900} color={theme.pink} delay={40}>{c.truth_2}</T>
      </At>
    </AbsoluteFill>
  );
};

const Steps: React.FC = () => {
  const c = useCopy().first;
  const {font, dir} = useLang();
  const {W, H, u, vertical} = useStage();
  const steps = [
    {icon: '🙋', text: c.step_1, color: theme.turquoise},
    {icon: '🏡', text: c.step_2, color: theme.gold},
    {icon: '🌍', text: c.step_3, color: theme.pink},
  ];
  return (
    <AbsoluteFill>
      <At x={W / 2} y={H / 2 - (vertical ? 480 : 360) * u}>
        <T size={66} weight={900}>{c.solution}</T>
      </At>
      <At x={W / 2} y={H / 2 + (vertical ? 80 : 90) * u}>
        <div dir={dir} style={{display: 'flex', flexDirection: 'column', gap: (vertical ? 40 : 26) * u, alignItems: 'stretch'}}>
          {steps.map((st, i) => {
            const p = usePop(30 + i * 28, 12);
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 26 * u,
                  width: 900 * u,
                  marginInlineStart: i * 40 * u,
                  padding: `${22 * u}px ${32 * u}px`,
                  background: theme.white,
                  borderRadius: 30 * u,
                  border: `${5 * u}px solid ${st.color}`,
                  boxShadow: `0 ${12 * u}px ${30 * u}px rgba(26,9,0,0.12)`,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 60 * u}px)`,
                  fontFamily: font,
                  fontWeight: 800,
                  fontSize: 44 * u,
                  color: theme.ink,
                }}
              >
                <span style={{fontSize: 70 * u}}>{st.icon}</span>
                <span>{st.text}</span>
              </div>
            );
          })}
        </div>
      </At>
    </AbsoluteFill>
  );
};

/** 3-2-1, both buckets down at the same moment, splash. */
const Together: React.FC = () => {
  const c = useCopy().first;
  const frame = useCurrentFrame();
  const {font, dir} = useLang();
  const {firstX, secondX, y, size, u, W, H, vertical} = useNeighbours();
  const DROP = 84;
  const count = frame < 24 ? '3' : frame < 48 ? '2' : frame < 72 ? '1' : c.countdown_go;
  const key = frame < 24 ? 0 : frame < 48 ? 24 : frame < 72 ? 48 : 72;
  const pop = usePop(key, 8);
  const down = interpolate(frame, [DROP, DROP + 10], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tilt = interpolate(frame, [DROP, DROP + 10], [0, 70], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const t = frame - DROP - 6;
  return (
    <AbsoluteFill>
      <At x={W / 2} y={H / 2 - (vertical ? 560 : 400) * u}>
        {frame < DROP + 20 ? (
          <div dir={dir} style={{fontFamily: font, fontWeight: 900, fontSize: 170 * u, color: frame >= 72 ? theme.pink : theme.ink, transform: `scale(${pop})`}}>
            {count}
          </div>
        ) : (
          <T size={84} weight={900} color={theme.pink}>{c.together}</T>
        )}
      </At>
      <Neighbours armsUp={down} beard={1} mood={frame > DROP ? 'grin' : 'o'} tilt={tilt} />
      {t > 0 &&
        Array.from({length: 40}).map((_, i) => {
          const side = i % 2 === 0 ? firstX : secondX;
          const vx = (random(`wx${i}`) - 0.5) * 22 * u;
          const vy = -(8 + random(`wy${i}`) * 14) * u;
          const g = 0.9 * u;
          const op = interpolate(t, [0, 30, 45], [1, 1, 0], {extrapolateRight: 'clamp'});
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: side + vx * t,
                top: y + size * 0.42 + vy * t + 0.5 * g * t * t,
                width: 18 * u,
                height: 24 * u,
                borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
                background: theme.water,
                opacity: op,
              }}
            />
          );
        })}
      <Hearts x={W / 2} y={y - size * 0.3} delay={DROP + 14} count={26} spread={560} seed="together" />
    </AbsoluteFill>
  );
};

const FirstCTA = () => <CTA headline={useCopy().first.cta} />;

const scenes = (): Scene[] => [
  {frames: 70, render: () => <Title />},
  {frames: 130, render: () => <Standoff />},
  {frames: 165, render: () => <TimePasses />},
  {frames: 110, render: () => <Truth />},
  {frames: 160, render: () => <Steps />},
  {frames: 150, render: () => <Together />},
  {frames: 150, render: () => <FirstCTA />},
];

export const WHO_FIRST_FRAMES = totalFrames(scenes());
export const WhoFirst: React.FC<{lang: string}> = ({lang}) => <Video lang={lang} scenes={scenes()} />;
