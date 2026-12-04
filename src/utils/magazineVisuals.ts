export const MAGAZINE_PALETTE = {
  burgundy: '#5a0f1c',
  deepWine: '#3d0a14',
  cream: '#f3e7d3',
  kraft: '#d9c3a0',
  gold: '#c9a24b',
  dustyPink: '#e8b4b8',
  ink: '#231815',
  brownNote: '#4a2c20',
  black: '#111111',
} as const;

export type MagazineSurfaceTone = 'burgundy' | 'cream' | 'kraft' | 'wine' | 'black';

export interface MagazinePageTheme {
  tone: MagazineSurfaceTone;
  bgHex: string;
  textHex: string;
  mutedHex: string;
  accentHex: string;
  isDark: boolean;
  spineSide: 'none' | 'left' | 'right';
}

export interface MagazineAssetPlacement {
  src: string;
  left: number;
  top: number;
  width: number;
  rotate: number;
  page?: 'L' | 'R';
  idleMotion?: 'float' | 'butterfly' | 'spin' | 'pulse' | 'none';
  hideOnMobile?: boolean;
  isCroppedCorner?: boolean;
}

export const FORBIDDEN_STICKER_KEYWORDS = [
  'cat',
  'dog',
  'dachshund',
  'bunnies',
  'doll',
  'cake',
  'cocktail',
  'firework',
  'streamers',
] as const;

/**
 * Resolves the exact surface palette rhythm across all 18 pages:
 * p01: burgundy; p02-05: cream; p06-07: kraft; p08-09: cream;
 * p10-13: kraft; p14-15: deep wine; p16-17: cream; p18: black.
 */
export function getMagazinePageTheme(pageNumber: number): MagazinePageTheme {
  const spineSide: 'none' | 'left' | 'right' =
    pageNumber <= 1 || pageNumber >= 18
      ? 'none'
      : pageNumber % 2 === 0
      ? 'right'
      : 'left';

  if (pageNumber === 1) {
    return {
      tone: 'burgundy',
      bgHex: MAGAZINE_PALETTE.burgundy,
      textHex: MAGAZINE_PALETTE.cream,
      mutedHex: '#e8d5c2',
      accentHex: MAGAZINE_PALETTE.gold,
      isDark: true,
      spineSide,
    };
  }

  if ((pageNumber >= 2 && pageNumber <= 5) || pageNumber === 8 || pageNumber === 9 || pageNumber === 16 || pageNumber === 17) {
    return {
      tone: 'cream',
      bgHex: MAGAZINE_PALETTE.cream,
      textHex: MAGAZINE_PALETTE.ink,
      mutedHex: '#5e493d',
      accentHex: MAGAZINE_PALETTE.burgundy,
      isDark: false,
      spineSide,
    };
  }

  if ((pageNumber >= 6 && pageNumber <= 7) || (pageNumber >= 10 && pageNumber <= 13)) {
    return {
      tone: 'kraft',
      bgHex: MAGAZINE_PALETTE.kraft,
      textHex: MAGAZINE_PALETTE.ink,
      mutedHex: '#4b372c',
      accentHex: MAGAZINE_PALETTE.burgundy,
      isDark: false,
      spineSide,
    };
  }

  if (pageNumber === 14 || pageNumber === 15) {
    return {
      tone: 'wine',
      bgHex: MAGAZINE_PALETTE.deepWine,
      textHex: MAGAZINE_PALETTE.cream,
      mutedHex: '#e4ceb5',
      accentHex: MAGAZINE_PALETTE.gold,
      isDark: true,
      spineSide,
    };
  }

  return {
    tone: 'black',
    bgHex: MAGAZINE_PALETTE.black,
    textHex: MAGAZINE_PALETTE.gold,
    mutedHex: MAGAZINE_PALETTE.cream,
    accentHex: MAGAZINE_PALETTE.gold,
    isDark: true,
    spineSide,
  };
}

/**
 * Ensures only allowed editorial assets from /cover/ or /birthday/ are referenced
 * and forbids cute cartoon stickers (cat, dog, bunnies, doll, cake, cocktail, firework, streamers).
 */
export function isAllowedMagazineAsset(src: string): boolean {
  const normalized = src.trim().toLowerCase();
  if (!normalized.startsWith('/cover/') && !normalized.startsWith('/birthday/')) {
    return false;
  }
  return !FORBIDDEN_STICKER_KEYWORDS.some((kw) => normalized.includes(kw));
}

/**
 * Maps any 1-indexed magazine page to its spread key used by the asset placement object.
 */
export function getSpreadKeyForPage(pageNumber: number): string {
  if (pageNumber <= 1) return 'p01';
  if (pageNumber >= 18) return 'p18';
  const left = pageNumber % 2 === 0 ? pageNumber : pageNumber - 1;
  const right = left + 1;
  return `p${String(left).padStart(2, '0')}-${String(right).padStart(2, '0')}`;
}

/**
 * Computes mobile visibility so the second asset in each spread is hidden below 768px.
 */
export function isAssetVisibleForViewport(
  asset: Pick<MagazineAssetPlacement, 'hideOnMobile'>,
  isMobileViewport: boolean
): boolean {
  if (!isMobileViewport) return true;
  return !asset.hideOnMobile;
}

/**
 * Counts words across an array of lines (ignoring blank spacing lines).
 */
export function countWordsInLines(lines: readonly string[]): number {
  let count = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    count += trimmed.split(/\s+/).length;
  }
  return count;
}

/**
 * Preserves line breaks and paragraph gaps while capping total words across lines to maxWords.
 */
export function truncateLetterLinesToMaxWords(
  lines: readonly string[],
  maxWords = 110
): string[] {
  if (maxWords <= 0) return [];
  let remaining = maxWords;
  const result: string[] = [];

  for (const line of lines) {
    if (remaining <= 0) break;
    const trimmed = line.trim();
    if (!trimmed) {
      if (result.length > 0 && result[result.length - 1] !== '') {
        result.push('');
      }
      continue;
    }
    const words = trimmed.split(/\s+/);
    if (words.length <= remaining) {
      result.push(line);
      remaining -= words.length;
    } else {
      result.push(words.slice(0, remaining).join(' '));
      remaining = 0;
      break;
    }
  }

  while (result.length > 0 && result[result.length - 1] === '') {
    result.pop();
  }
  return result;
}

/**
 * Computes whole days elapsed from an ISO date string (YYYY-MM-DD) to now, clamped >= 0.
 */
export function computeDaysSinceDate(startDateIso: string, now: Date = new Date()): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(startDateIso.trim());
  if (!match) return 0;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const startUtc = Date.UTC(year, month, day);
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  if (!Number.isFinite(startUtc) || !Number.isFinite(todayUtc)) return 0;
  return Math.max(0, Math.floor((todayUtc - startUtc) / 86_400_000));
}

export interface GoldDustParticle {
  id: number;
  leftPct: number;
  startTopPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftX: number;
  opacity: number;
}

/**
 * Generates deterministic subtle gold dust particles for the back cover.
 */
export function createBackCoverGoldDust(count = 20): GoldDustParticle[] {
  const safeCount = Math.max(0, Math.floor(count));
  return Array.from({ length: safeCount }, (_, i) => ({
    id: i,
    leftPct: Number((8 + ((i * 37) % 84)).toFixed(1)),
    startTopPct: Number((36 + ((i * 29) % 54)).toFixed(1)),
    sizePx: Number((1.5 + ((i * 7) % 5) * 0.45).toFixed(2)),
    durationSec: Number((4.5 + ((i * 11) % 6) * 0.65).toFixed(2)),
    delaySec: Number((((i * 13) % 10) * 0.35).toFixed(2)),
    driftX: ((i % 5) - 2) * 5,
    opacity: Number((0.24 + ((i * 3) % 5) * 0.08).toFixed(2)),
  }));
}

export interface HeartPetalBurst {
  id: number;
  kind: 'heart' | 'petal';
  dx: number;
  dy: number;
  rotate: number;
  delay: number;
  scale: number;
  color: string;
}

/**
 * Generates 12–18 tiny upward-bursting hearts and rose petals for the back cover gem heart tap.
 */
export function createHeartPetalBursts(count = 15): HeartPetalBurst[] {
  const clamped = Math.min(18, Math.max(12, Math.round(count)));
  const colors = ['#c9a24b', '#e8b4b8', '#b83248', '#f3e7d3'];
  return Array.from({ length: clamped }, (_, i) => {
    const spread = (i - (clamped - 1) / 2) / ((clamped - 1) / 2);
    return {
      id: i,
      kind: i % 2 === 0 ? 'heart' : 'petal',
      dx: Math.round(spread * 115 + ((i % 3) - 1) * 10),
      dy: -Math.round(68 + ((i * 23) % 92)),
      rotate: Math.round(spread * 42 + (i % 2 === 0 ? -12 : 14)),
      delay: Number(((i % 5) * 0.05).toFixed(2)),
      scale: Number((0.75 + (i % 4) * 0.14).toFixed(2)),
      color: colors[i % colors.length],
    };
  });
}

