import React from 'react';
import {AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../theme';
import {useLang} from '../i18n';

/** Frame geometry. u = 1 px of the 1080-wide design, scaled to this format. */
export const useStage = () => {
  const {width: W, height: H} = useVideoConfig();
  const u = Math.min(W, H) / 1080;
  return {W, H, u, vertical: H > W * 1.2, landscape: W > H * 1.2, cx: W / 2, cy: H / 2};
};

/** Spring 0→1 starting at `delay`. */
export const usePop = (delay = 0, damping = 12) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping, mass: 0.6}});
};

/** Parchment background with drifting pink / turquoise glows (agreement-site look). */
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const x = 50 + Math.sin(frame / 80) * 18;
  const y = 30 + Math.cos(frame / 95) * 12;
  return (
    <AbsoluteFill style={{background: `linear-gradient(170deg, ${theme.parchment} 0%, ${theme.parchmentDeep} 100%)`}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at ${x}% ${y}%, rgba(255,79,163,0.18), transparent 42%)`}} />
      <AbsoluteFill
        style={{background: `radial-gradient(circle at ${100 - x}% ${100 - y}%, rgba(29,231,216,0.2), transparent 45%)`}}
      />
    </AbsoluteFill>
  );
};

/** Localised text block: direction + font from the locale, pops in at `delay`. */
export const T: React.FC<{
  children: React.ReactNode;
  size: number;
  weight?: number;
  color?: string;
  delay?: number;
  width?: number;
  style?: React.CSSProperties;
  noPop?: boolean;
}> = ({children, size, weight = 800, color = theme.ink, delay = 0, width, style, noPop}) => {
  const {u, landscape} = useStage();
  const w = width ?? (landscape ? 1500 : 940);
  const {font, dir} = useLang();
  const p = usePop(delay, 14);
  const k = noPop ? 1 : p;
  return (
    <div
      dir={dir}
      style={{
        fontFamily: font,
        fontSize: size * u,
        fontWeight: weight,
        color,
        lineHeight: 1.22,
        textAlign: 'center',
        width: w * u,
        opacity: Math.min(1, k * 1.4),
        transform: `translateY(${(1 - k) * 30 * u}px) scale(${0.85 + 0.15 * k})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Places children with their center at (x, y) in frame px. */
export const At: React.FC<{x: number; y: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  x,
  y,
  children,
  style,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: 'translate(-50%, -50%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      ...style,
    }}
  >
    {children}
  </div>
);

/** Speech bubble whose tail tip is at (x, y). */
export const Bubble: React.FC<{
  x: number;
  y: number;
  text: string;
  delay?: number;
  until?: number;
  size?: number;
  maxWidth?: number;
  tail?: 'left' | 'right' | 'center';
  bg?: string;
  color?: string;
}> = ({x, y, text, delay = 0, until, size = 46, maxWidth = 560, tail = 'center', bg = theme.white, color = theme.ink}) => {
  const frame = useCurrentFrame();
  const {u} = useStage();
  const {font, dir} = useLang();
  const p = usePop(delay, 10);
  const out = until !== undefined ? interpolate(frame, [until, until + 6], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const s = p * out;
  if (s <= 0.001) return null;
  const shift = tail === 'left' ? '-12%' : tail === 'right' ? '-88%' : '-50%';
  const tailLeft = tail === 'left' ? '12%' : tail === 'right' ? '88%' : '50%';
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${shift}, calc(-100% - ${22 * u}px)) scale(${s})`,
        transformOrigin: `${tailLeft} 100%`,
      }}
    >
      <div
        dir={dir}
        style={{
          fontFamily: font,
          fontSize: size * u,
          fontWeight: 700,
          color,
          background: bg,
          padding: `${18 * u}px ${30 * u}px`,
          borderRadius: 34 * u,
          boxShadow: `0 ${10 * u}px ${30 * u}px rgba(26,9,0,0.16)`,
          border: `${4 * u}px solid ${theme.ink}`,
          maxWidth: maxWidth * u,
          width: 'max-content',
          textAlign: 'center',
          lineHeight: 1.2,
        }}
      >
        {text}
      </div>
      <div
        style={{
          position: 'absolute',
          left: tailLeft,
          bottom: -20 * u,
          width: 0,
          height: 0,
          transform: 'translateX(-50%)',
          borderLeft: `${16 * u}px solid transparent`,
          borderRight: `${16 * u}px solid transparent`,
          borderTop: `${24 * u}px solid ${theme.ink}`,
        }}
      />
    </div>
  );
};

/** The 1💗1 mark with a beating heart. */
export const Wordmark: React.FC<{size: number; color?: string}> = ({size, color = theme.ink}) => {
  const frame = useCurrentFrame();
  const {u} = useStage();
  const beat = 1 + Math.max(0, Math.sin((frame / 30) * Math.PI * 2.2)) * 0.16;
  return (
    <div dir="ltr" style={{display: 'flex', alignItems: 'center', gap: size * u * 0.06, fontFamily: 'Rubik, sans-serif', fontWeight: 900, fontSize: size * u, lineHeight: 1, color}}>
      <span>1</span>
      <span style={{display: 'inline-block', transform: `scale(${beat})`, filter: 'drop-shadow(0 0 14px rgba(255,79,163,0.55))'}}>💗</span>
      <span>1</span>
    </div>
  );
};

/** Small brand mark in the corner, through the whole video. */
export const Corner: React.FC = () => {
  const {u} = useStage();
  const {dir} = useLang();
  return (
    <div style={{position: 'absolute', top: 40 * u, [dir === 'rtl' ? 'left' : 'right']: 44 * u, opacity: 0.85}}>
      <Wordmark size={46} />
    </div>
  );
};

/** Burst of hearts from (x, y), starting at `delay`. Deterministic. */
export const Hearts: React.FC<{x: number; y: number; delay: number; count?: number; spread?: number; seed?: string}> = ({
  x,
  y,
  delay,
  count = 18,
  spread = 420,
  seed = 'h',
}) => {
  const frame = useCurrentFrame();
  const {u} = useStage();
  const t = frame - delay;
  if (t < 0) return null;
  return (
    <>
      {Array.from({length: count}).map((_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2;
        const d = (0.4 + random(`${seed}d${i}`) * 0.6) * spread * u;
        const k = Math.min(1, t / 40);
        const ease = 1 - Math.pow(1 - k, 3);
        const op = interpolate(t, [0, 8, 50, 70], [0, 1, 1, 0], {extrapolateRight: 'clamp'});
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x + Math.cos(a) * d * ease,
              top: y + Math.sin(a) * d * ease - t * 1.2 * u,
              fontSize: (30 + random(`${seed}s${i}`) * 34) * u,
              opacity: op,
              transform: 'translate(-50%,-50%)',
            }}
          >
            {['💗', '💖', '💞', '✨'][i % 4]}
          </div>
        );
      })}
    </>
  );
};

/** Pill button styled like the site's agree button. */
export const AgreeButton: React.FC<{label: string; press?: number; size?: number}> = ({label, press = 0, size = 52}) => {
  const frame = useCurrentFrame();
  const {u} = useStage();
  const {font, dir} = useLang();
  const pulse = 1 + Math.sin(frame / 7) * 0.025;
  return (
    <div
      dir={dir}
      style={{
        fontFamily: font,
        fontWeight: 900,
        fontSize: size * u,
        color: theme.white,
        background: `linear-gradient(120deg, ${theme.pink}, #ff7cc0)`,
        padding: `${22 * u}px ${64 * u}px`,
        borderRadius: 999,
        boxShadow: `0 ${12 * u * (1 - press)}px ${36 * u}px rgba(255,79,163,0.45)`,
        transform: `scale(${pulse * (1 - press * 0.08)})`,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </div>
  );
};
