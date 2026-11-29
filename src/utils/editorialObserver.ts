import { TOTAL_MAGAZINE_PAGES, TOTAL_MAGAZINE_SHEETS } from './magazineBook';

export type EditorialRevealVariant = 'text' | 'photo';

export interface EditorialSpreadGroup {
  spreadIndex: number;
  pages: number[];
}

export function buildEditorialSpreadGroups(
  singlePageMode: boolean
): EditorialSpreadGroup[] {
  if (singlePageMode) {
    return Array.from({ length: TOTAL_MAGAZINE_PAGES }, (_, idx) => ({
      spreadIndex: idx,
      pages: [idx + 1],
    }));
  }

  const groups: EditorialSpreadGroup[] = [{ spreadIndex: 0, pages: [1] }];
  for (let sheet = 1; sheet < TOTAL_MAGAZINE_SHEETS; sheet += 1) {
    const left = sheet * 2;
    groups.push({
      spreadIndex: sheet,
      pages: [left, left + 1],
    });
  }
  groups.push({
    spreadIndex: TOTAL_MAGAZINE_SHEETS,
    pages: [TOTAL_MAGAZINE_PAGES],
  });
  return groups;
}

export function resolveActiveSpreadFromRatios(
  ratios: Record<number, number>,
  fallbackIndex = 0
): number {
  let bestIndex = fallbackIndex;
  let bestRatio = -1;

  for (const [key, ratio] of Object.entries(ratios)) {
    const idx = Number(key);
    if (!Number.isFinite(idx) || ratio <= 0) continue;
    if (ratio > bestRatio) {
      bestRatio = ratio;
      bestIndex = idx;
    }
  }

  return bestIndex;
}

export function computeNextSpreadIndex(
  currentIndex: number,
  delta: 1 | -1,
  totalGroups: number
): number {
  const maxIndex = Math.max(0, totalGroups - 1);
  return Math.max(0, Math.min(maxIndex, currentIndex + delta));
}

export function getEditorialRevealTransition(
  isVisible: boolean,
  variant: EditorialRevealVariant,
  delayMs = 0,
  prefersReducedMotion = false
): {
  opacity: number;
  transform: string;
  transition: string;
} {
  if (prefersReducedMotion) {
    return {
      opacity: 1,
      transform: 'translate3d(0, 0, 0) scale(1)',
      transition: 'none',
    };
  }

  const clampedDelay = Math.max(0, Math.min(600, Math.round(delayMs)));
  const durationMs = variant === 'photo' ? 720 : 580;
  const hiddenTransform =
    variant === 'photo'
      ? 'translate3d(0, 22px, 0) scale(0.965)'
      : 'translate3d(0, 16px, 0) scale(1)';

  return {
    opacity: isVisible ? 1 : 0,
    transform: isVisible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
    transition: `opacity ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1) ${clampedDelay}ms, transform ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1) ${clampedDelay}ms`,
  };
}
