export const RIBBON_VIEWBOX = {
  width: 560,
  height: 620,
} as const;

export const RIBBON_SVG_PATH =
  'M 450 -30 C 420 110, 150 130, 210 275 C 252 376, 420 350, 355 235 C 295 130, 140 215, 195 375 C 245 520, 390 540, 440 650';

export interface RibbonTileConfig {
  id: string;
  photo: string;
  label: string;
  baseTiltDeg: number;
}

export const RIBBON_TILES: RibbonTileConfig[] = [
  { id: 'rt-1', photo: '/photos/p1.jpg', label: 'Golden Balcony', baseTiltDeg: -6 },
  { id: 'rt-2', photo: '/photos/p2.jpg', label: 'Morning Espresso', baseTiltDeg: 5 },
  { id: 'rt-3', photo: '/photos/p3.jpg', label: 'Rooftop Cheers', baseTiltDeg: -4 },
  { id: 'rt-4', photo: '/photos/p4.jpg', label: 'Marigold Blooms', baseTiltDeg: 7 },
  { id: 'rt-5', photo: '/photos/p5.jpg', label: 'Birthday Candles', baseTiltDeg: -5 },
  { id: 'rt-6', photo: '/photos/p6.jpg', label: 'Coastal Walk', baseTiltDeg: 4 },
  { id: 'rt-7', photo: '/photos/p7.jpg', label: 'Warm Portrait', baseTiltDeg: -7 },
  { id: 'rt-8', photo: '/photos/p8.jpg', label: 'Cafe Table', baseTiltDeg: 6 },
  { id: 'rt-9', photo: '/photos/p9.jpg', label: 'Sunset Glow', baseTiltDeg: -4 },
  { id: 'rt-10', photo: '/photos/p10.jpg', label: 'Fresh Cosmos', baseTiltDeg: 5 },
];

export function getNormalizedTileOffset(
  baseProgress: number,
  index: number,
  total: number
): number {
  if (total <= 0) return 0;
  const raw = (baseProgress + index / total) % 1;
  return raw < 0 ? raw + 1 : raw;
}

export function getEdgeFadeOpacity(t: number, margin = 0.08): number {
  if (t <= 0 || t >= 1) return 0;
  if (t < margin) return t / margin;
  if (t > 1 - margin) return (1 - t) / margin;
  return 1;
}

export function clampRotationAngle(dx: number, dy: number, baseTiltDeg = 0): number {
  const pathAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
  // Keep tiles upright-ish while leaning naturally with the curve
  const gentleFollow = Math.max(-18, Math.min(18, Math.sin((pathAngle * Math.PI) / 180) * 16));
  return Math.round((gentleFollow + baseTiltDeg) * 10) / 10;
}

export interface DreamyBubbleConfig {
  id: string;
  leftPercent: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  swayPx: number;
  peakOpacity: number;
  backgroundGradient: string;
  borderColor: string;
  glowShadow: string;
}

const BUBBLE_PALETTES = [
  {
    bg: 'radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.78), rgba(245, 158, 11, 0.2) 62%, rgba(245, 158, 11, 0.05) 100%)',
    border: 'rgba(245, 158, 11, 0.28)',
    glow: '0 0 22px 4px rgba(245, 158, 11, 0.24), 0 0 46px 10px rgba(251, 191, 36, 0.14)',
  },
  {
    bg: 'radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.8), rgba(251, 146, 60, 0.16) 60%, rgba(251, 146, 60, 0.04) 100%)',
    border: 'rgba(251, 146, 60, 0.24)',
    glow: '0 0 20px 4px rgba(251, 146, 60, 0.2), 0 0 42px 8px rgba(253, 186, 116, 0.14)',
  },
  {
    bg: 'radial-gradient(circle at 34% 28%, rgba(255, 255, 255, 0.82), rgba(217, 211, 197, 0.36) 65%, rgba(217, 211, 197, 0.08) 100%)',
    border: 'rgba(245, 158, 11, 0.16)',
    glow: '0 0 20px 3px rgba(255, 251, 235, 0.72), 0 0 38px 8px rgba(245, 158, 11, 0.14)',
  },
  {
    bg: 'radial-gradient(circle at 30% 32%, rgba(255, 255, 255, 0.76), rgba(244, 114, 182, 0.15) 62%, rgba(244, 114, 182, 0.04) 100%)',
    border: 'rgba(244, 114, 182, 0.22)',
    glow: '0 0 22px 4px rgba(244, 114, 182, 0.2), 0 0 44px 10px rgba(251, 207, 232, 0.16)',
  },
] as const;

/**
 * Generates deterministic soft circular bubble parameters for HeroScene's background.
 */
export function createHeroBubbles(count = 14): DreamyBubbleConfig[] {
  const safeCount = Math.max(0, Math.min(28, Math.round(count)));
  return Array.from({ length: safeCount }, (_, idx) => {
    const palette = BUBBLE_PALETTES[idx % BUBBLE_PALETTES.length];
    return {
      id: `hb-${idx + 1}`,
      leftPercent: 4 + ((idx * 17 + 5) % 90),
      sizePx: 24 + ((idx * 13) % 54),
      durationSec: 11 + (idx % 6) * 1.4,
      delaySec: (idx % 5) * 0.9,
      swayPx: (idx % 2 === 0 ? 1 : -1) * (12 + (idx % 4) * 6),
      peakOpacity: Number((0.42 + (idx % 4) * 0.12).toFixed(2)),
      backgroundGradient: palette.bg,
      borderColor: palette.border,
      glowShadow: palette.glow,
    };
  });
}

export interface FloatingHeroPolaroid {
  id: string;
  photo: string;
  title: string;
  caption: string;
  topPercent: number;
  leftPercent: number;
  mobileTopPercent: number;
  mobileLeftPercent: number;
  baseTiltDeg: number;
  driftX: number;
  driftY: number;
  durationSec: number;
  delaySec: number;
}

export const HERO_FLOATING_POLAROIDS: FloatingHeroPolaroid[] = [
  {
    id: 'fp-1',
    photo: '/photos/p1.jpg',
    title: 'Sunlight',
    caption: 'You carry sunlight into every room before you even say a word, Sweety.',
    topPercent: 14,
    leftPercent: 39,
    mobileTopPercent: 14,
    mobileLeftPercent: 71,
    baseTiltDeg: -6,
    driftX: 24,
    driftY: -16,
    durationSec: 13,
    delaySec: 0,
  },
  {
    id: 'fp-2',
    photo: '/photos/p3.jpg',
    title: 'Easy Joy',
    caption: 'Every ordinary afternoon turns into a favorite memory the moment you laugh.',
    topPercent: 42,
    leftPercent: 88,
    mobileTopPercent: 56,
    mobileLeftPercent: 78,
    baseTiltDeg: 5.5,
    driftX: -14,
    driftY: 16,
    durationSec: 15,
    delaySec: 0.7,
  },
  {
    id: 'fp-3',
    photo: '/photos/p4.jpg',
    title: 'Kind Heart',
    caption: 'Your gentle heart notices the small things that make everyone else feel deeply loved.',
    topPercent: 78,
    leftPercent: 44,
    mobileTopPercent: 80,
    mobileLeftPercent: 8,
    baseTiltDeg: -4,
    driftX: 26,
    driftY: -14,
    durationSec: 14,
    delaySec: 1.2,
  },
  {
    id: 'fp-4',
    photo: '/photos/p6.jpg',
    title: 'Golden',
    caption: 'May chapter twenty bring you adventures as bright and fearless as your smile.',
    topPercent: 77,
    leftPercent: 86,
    mobileTopPercent: 81,
    mobileLeftPercent: 74,
    baseTiltDeg: 6.5,
    driftX: -22,
    driftY: -18,
    durationSec: 16,
    delaySec: 0.4,
  },
  {
    id: 'fp-5',
    photo: '/photos/p7.jpg',
    title: 'Always You',
    caption: 'Twenty looks effortless on you—thank you for being wonderfully, endlessly you.',
    topPercent: 52,
    leftPercent: 50,
    mobileTopPercent: 56,
    mobileLeftPercent: 6,
    baseTiltDeg: -5,
    driftX: 20,
    driftY: 16,
    durationSec: 14.5,
    delaySec: 1.6,
  },
];

export function toggleHeroPolaroidSelection(
  currentId: string | null,
  tappedId: string
): string | null {
  return currentId === tappedId ? null : tappedId;
}

export function getHeroPolaroidById(
  id: string | null
): FloatingHeroPolaroid | null {
  if (!id) return null;
  return HERO_FLOATING_POLAROIDS.find((item) => item.id === id) ?? null;
}

