/**
 * Buddy — a round, friendly blob character drawn in SVG. All the humor of the
 * videos is acted by these: mood, blinking, raised arms, a growing beard,
 * trembling, head shakes. No text, so it is the same in every language.
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {theme} from '../theme';

export type Mood = 'smile' | 'grin' | 'o' | 'frown' | 'flat' | 'angry' | 'smug';
export type Kind = 'person' | 'grandma' | 'cat' | 'baby' | 'suit' | 'surveyor';

export type BuddyProps = {
  kind?: Kind;
  color: string;
  mood?: Mood;
  /** 0 = arms down, 1 = arms raised above the head */
  armsUp?: number;
  /** 0..1 — a white beard that grows (the "Year 3,000" gag) */
  beard?: number;
  /** px of jitter (tired arms) */
  tremble?: number;
  /** degrees of head-shake oscillation amplitude */
  shake?: number;
  /** -1..1 where the pupils look */
  look?: number;
  wideEyes?: boolean;
  glassesOnHead?: boolean;
  holdClipboard?: boolean;
  holdPhone?: boolean;
  blinkSeed?: number;
  /** rendered height in px */
  size: number;
  /** Anything drawn in the 200×260 viewBox above the hands (e.g. a bucket) */
  overhead?: React.ReactNode;
  style?: React.CSSProperties;
};

const MOUTHS: Record<Mood, React.ReactNode> = {
  smile: <path d="M78 168 Q100 190 122 168" stroke={theme.ink} strokeWidth={6} fill="none" strokeLinecap="round" />,
  grin: (
    <g>
      <path d="M72 162 Q100 205 128 162 Z" fill={theme.ink} />
      <path d="M86 182 Q100 194 114 182 Q100 176 86 182 Z" fill={theme.pink} />
    </g>
  ),
  o: <ellipse cx={100} cy={176} rx={11} ry={14} fill={theme.ink} />,
  frown: <path d="M80 184 Q100 164 120 184" stroke={theme.ink} strokeWidth={6} fill="none" strokeLinecap="round" />,
  flat: <path d="M84 176 L116 176" stroke={theme.ink} strokeWidth={6} strokeLinecap="round" />,
  angry: <path d="M80 184 Q100 168 120 184" stroke={theme.ink} strokeWidth={7} fill="none" strokeLinecap="round" />,
  smug: <path d="M82 172 Q104 186 122 166" stroke={theme.ink} strokeWidth={6} fill="none" strokeLinecap="round" />,
};

export const Buddy: React.FC<BuddyProps> = ({
  kind = 'person',
  color,
  mood = 'smile',
  armsUp = 0,
  beard = 0,
  tremble = 0,
  shake = 0,
  look = 0,
  wideEyes = false,
  glassesOnHead = false,
  holdClipboard = false,
  holdPhone = false,
  blinkSeed = 0,
  size,
  overhead,
  style,
}) => {
  const frame = useCurrentFrame();
  const blinkPhase = (frame + blinkSeed * 37) % 96;
  const eyeScale = blinkPhase < 4 ? 0.12 : 1;
  const bob = Math.sin((frame + blinkSeed * 11) / 9) * 2.5;
  const jx = tremble ? Math.sin(frame * 2.7) * tremble : 0;
  const jy = tremble ? Math.cos(frame * 3.3) * tremble * 0.6 : 0;
  const rot = shake ? Math.sin(frame / 2.2) * shake : 0;

  const isCat = kind === 'cat';
  const isBaby = kind === 'baby';
  const eyeR = wideEyes ? 17 : 14;
  const pupilR = wideEyes ? 6 : 7.5;
  const px = look * 5;

  // Hands: down at the sides → up above the head.
  const lerp = (a: number, b: number) => a + (b - a) * armsUp;
  const lh = {x: lerp(22, 64) + jx, y: lerp(214, 26) + jy};
  const rh = {x: lerp(178, 136) + jx, y: lerp(214, 26) + jy};

  return (
    <svg
      viewBox="0 0 200 260"
      width={(size * 200) / 260}
      height={size}
      style={{overflow: 'visible', ...style}}
    >
      <g transform={`translate(0 ${bob}) rotate(${rot} 100 150)`}>
        {/* cat tail */}
        {isCat && (
          <path
            d={`M160 230 Q205 ${200 + Math.sin(frame / 8) * 15} 185 150`}
            stroke={color}
            strokeWidth={16}
            fill="none"
            strokeLinecap="round"
          />
        )}
        {/* arms (behind body) */}
        {!isCat && (
          <g stroke={color} strokeWidth={15} strokeLinecap="round" fill="none" style={{filter: 'brightness(0.88)'}}>
            <path d={`M48 170 Q${lerp(20, 30)} ${lerp(195, 110)} ${lh.x} ${lh.y}`} />
            <path d={`M152 170 Q${lerp(180, 170)} ${lerp(195, 110)} ${rh.x} ${rh.y}`} />
          </g>
        )}
        {/* cat ears */}
        {isCat && (
          <g fill={color}>
            <path d="M42 92 L56 30 L92 70 Z" />
            <path d="M158 92 L144 30 L108 70 Z" />
            <path d="M56 78 L60 48 L80 70 Z" fill={theme.pinkSoft} />
            <path d="M144 78 L140 48 L120 70 Z" fill={theme.pinkSoft} />
          </g>
        )}
        {/* grandma bun */}
        {kind === 'grandma' && <circle cx={100} cy={48} r={26} fill="#d9d4cf" />}
        {/* body */}
        <rect
          x={isBaby ? 46 : 30}
          y={isBaby ? 92 : 60}
          width={isBaby ? 108 : 140}
          height={isBaby ? 160 : 192}
          rx={isBaby ? 54 : 70}
          fill={color}
        />
        {kind === 'grandma' && <path d="M34 112 Q100 52 166 112 L166 96 Q100 40 34 96 Z" fill="#d9d4cf" />}
        {/* belly highlight */}
        <ellipse cx={100} cy={isBaby ? 210 : 214} rx={isBaby ? 34 : 46} ry={isBaby ? 26 : 30} fill="white" opacity={0.18} />
        {/* suit */}
        {kind === 'suit' && (
          <g>
            <path d="M70 200 L100 215 L130 200 L130 252 L70 252 Z" fill="#2b3a55" />
            <path d="M92 204 L108 204 L104 214 L110 244 L100 252 L90 244 L96 214 Z" fill={theme.pink} />
          </g>
        )}
        {/* surveyor cap */}
        {kind === 'surveyor' && (
          <g>
            <path d="M38 92 Q100 30 162 92 Z" fill={theme.turquoiseDeep} />
            <rect x={120} y={82} width={64} height={12} rx={6} fill={theme.turquoiseDeep} />
          </g>
        )}
        {/* baby tuft */}
        {isBaby && <path d="M98 94 Q90 70 108 72 Q100 80 106 92" stroke={theme.ink} strokeWidth={4} fill="none" />}

        {/* eyes */}
        {(() => {
          const ey = isBaby ? 150 : 128;
          const ex = isBaby ? 20 : 26;
          return (
            <g>
              {[-1, 1].map((s) => (
                <g key={s} transform={`translate(${100 + s * ex} ${ey}) scale(1 ${eyeScale})`}>
                  <circle r={eyeR} fill="white" />
                  <circle cx={px} cy={1} r={pupilR} fill={theme.ink} />
                  <circle cx={px + 2.5} cy={-2} r={2.2} fill="white" />
                </g>
              ))}
              {mood === 'angry' && (
                <g stroke={theme.ink} strokeWidth={7} strokeLinecap="round">
                  <path d={`M${100 - ex - 14} ${ey - 26} L${100 - ex + 12} ${ey - 16}`} />
                  <path d={`M${100 + ex + 14} ${ey - 26} L${100 + ex - 12} ${ey - 16}`} />
                </g>
              )}
              {wideEyes && (
                <g stroke={theme.ink} strokeWidth={5} strokeLinecap="round">
                  <path d={`M${100 - ex - 12} ${ey - 30} Q${100 - ex} ${ey - 38} ${100 - ex + 12} ${ey - 30}`} fill="none" />
                  <path d={`M${100 + ex - 12} ${ey - 30} Q${100 + ex} ${ey - 38} ${100 + ex + 12} ${ey - 30}`} fill="none" />
                </g>
              )}
              {kind === 'grandma' && (
                <g stroke={theme.ink} strokeWidth={4} fill="none">
                  <circle cx={100 - ex} cy={ey} r={21} />
                  <circle cx={100 + ex} cy={ey} r={21} />
                  <path d={`M${100 - ex + 21} ${ey} L${100 + ex - 21} ${ey}`} />
                </g>
              )}
              {glassesOnHead && (
                <g stroke={theme.ink} strokeWidth={5} fill="rgba(255,255,255,0.35)">
                  <circle cx={78} cy={78} r={17} />
                  <circle cx={122} cy={78} r={17} />
                  <path d="M95 78 L105 78" />
                </g>
              )}
            </g>
          );
        })()}
        {/* cheeks */}
        <circle cx={58} cy={isBaby ? 178 : 160} r={10} fill={theme.pink} opacity={0.35} />
        <circle cx={142} cy={isBaby ? 178 : 160} r={10} fill={theme.pink} opacity={0.35} />
        {/* mouth */}
        <g transform={isBaby ? 'translate(0 16) scale(1)' : undefined}>
          {isCat && mood !== 'smug' ? (
            <path d="M86 168 Q93 178 100 168 Q107 178 114 168" stroke={theme.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
          ) : (
            MOUTHS[mood]
          )}
        </g>
        {/* cat whiskers */}
        {isCat && (
          <g stroke={theme.ink} strokeWidth={3} strokeLinecap="round" opacity={0.7}>
            <path d="M48 160 L14 152" />
            <path d="M48 170 L14 174" />
            <path d="M152 160 L186 152" />
            <path d="M152 170 L186 174" />
          </g>
        )}
        {/* beard */}
        {beard > 0 && (
          <path
            d={`M58 190 Q100 ${190 + 120 * beard} 142 190 Q100 ${206 + 10 * beard} 58 190 Z`}
            fill="#f4f1ec"
            stroke="#d8d2c8"
            strokeWidth={2}
          />
        )}
        {/* hands */}
        {!isCat && (
          <g fill={color} stroke="rgba(0,0,0,0.12)" strokeWidth={2}>
            <circle cx={lh.x} cy={lh.y} r={13} />
            <circle cx={rh.x} cy={rh.y} r={13} />
          </g>
        )}
        {holdClipboard && (
          <g transform="translate(150 150) rotate(-8)">
            <rect x={0} y={0} width={56} height={74} rx={6} fill="#c98b4b" />
            <rect x={6} y={10} width={44} height={58} rx={3} fill="white" />
            <rect x={18} y={-6} width={20} height={12} rx={3} fill="#888" />
            {[22, 34, 46, 58].map((y) => (
              <path key={y} d={`M12 ${y} L44 ${y}`} stroke="#bbb" strokeWidth={3} />
            ))}
          </g>
        )}
        {holdPhone && (
          <g transform="translate(150 140) rotate(-12)">
            <rect x={0} y={0} width={34} height={60} rx={7} fill={theme.ink} />
            <rect x={4} y={6} width={26} height={46} rx={3} fill={theme.turquoise} />
          </g>
        )}
        {overhead}
      </g>
    </svg>
  );
};
