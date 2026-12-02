/**
 * Palette of the agreement site (agreement.1lev1.com): parchment background,
 * ink text, Barbie-pink and turquoise accents. Same tokens as docs/video-agent-guide.md.
 */
export const theme = {
  parchment: '#fef3d0',
  parchmentDeep: '#f5d98b',
  ink: '#1a0900',
  inkSoft: 'rgba(26,9,0,0.72)',
  pink: '#ff4fa3',
  pinkSoft: '#ffd1e6',
  turquoise: '#1de7d8',
  turquoiseDeep: '#0fb3a8',
  gold: '#e0a526',
  navy: '#1e2145',
  white: '#ffffff',
  water: '#4fb6ff',
  // Buddy body colors — friendly, distinct, readable on parchment.
  buddies: {
    surveyor: '#7c6cf0',
    grandma: '#ff9f7a',
    cat: '#f2b134',
    suit: '#5aa9e6',
    baby: '#ff8fc4',
    left: '#36c9a7',
    right: '#ff7b6b',
    maya: '#b98cff',
  },
} as const;

export const FPS = 30;
export const FADE = 10; // frames of cross-fade between scenes
