export type SurpriseSlideIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type SurpriseSlideName =
  | 'intro'
  | 'candles'
  | 'happyBirthday'
  | 'accept'
  | 'tryAgain'
  | 'chooseGift'
  | 'giftLetter'
  | 'giftFlowers'
  | 'giftJournal';

export type GiftId = 'gift1' | 'gift2' | 'gift3';

export const SURPRISE_SLIDES: readonly {
  index: SurpriseSlideIndex;
  name: SurpriseSlideName;
}[] = [
  { index: 1, name: 'intro' },
  { index: 2, name: 'candles' },
  { index: 3, name: 'happyBirthday' },
  { index: 4, name: 'accept' },
  { index: 5, name: 'tryAgain' },
  { index: 6, name: 'chooseGift' },
  { index: 7, name: 'giftLetter' },
  { index: 8, name: 'giftFlowers' },
  { index: 9, name: 'giftJournal' },
] as const;

export interface SlideArrowRules {
  showLeftArrow: boolean;
  showRightArrow: boolean;
  leftDisabled: boolean;
  rightDisabled: boolean;
}

export function getSlideArrowRules(
  slide: SurpriseSlideIndex,
  candlesBlown: boolean
): SlideArrowRules {
  if (slide === 1) {
    return {
      showLeftArrow: true,
      showRightArrow: true,
      leftDisabled: true,
      rightDisabled: false,
    };
  }
  if (slide === 2) {
    return {
      showLeftArrow: true,
      showRightArrow: true,
      leftDisabled: false,
      rightDisabled: !candlesBlown,
    };
  }
  if (slide === 3) {
    return {
      showLeftArrow: true,
      showRightArrow: true,
      leftDisabled: false,
      rightDisabled: false,
    };
  }
  // Slides 4, 5, 6 hide arrows; Slides 7, 8, 9 use the "Back to gifts" cloud button
  return {
    showLeftArrow: false,
    showRightArrow: false,
    leftDisabled: true,
    rightDisabled: true,
  };
}

export function canClickProgressDot(
  targetSlide: SurpriseSlideIndex,
  currentSlide: SurpriseSlideIndex,
  visitedSlides: ReadonlySet<SurpriseSlideIndex>
): boolean {
  return targetSlide !== currentSlide && visitedSlides.has(targetSlide);
}

export function giftIdToSlide(giftId: GiftId): SurpriseSlideIndex {
  if (giftId === 'gift1') return 7;
  if (giftId === 'gift2') return 8;
  return 9;
}

export function interpolateTemplateLines(
  lines: readonly string[],
  recipientName: string,
  senderName: string
): string[] {
  return lines.map((line) =>
    line
      .replaceAll('{recipientName}', recipientName)
      .replaceAll('{senderName}', senderName)
  );
}

export function computeStageScale(
  containerWidth: number,
  containerHeight: number,
  designWidth = 1600,
  designHeight = 900
): number {
  if (containerWidth <= 0 || containerHeight <= 0) return 1;
  return Math.min(containerWidth / designWidth, containerHeight / designHeight);
}

/**
 * Checks whether an RGBA pixel is close enough to chroma-key magenta (#FF00FF)
 * or chroma-key pure green (#00FF00) to be made transparent.
 * Careful not to eat pastel greens (tulip leaves, mint ribbons) or pale cream/yellow paper.
 */
export function isChromaKeyPixel(
  r: number,
  g: number,
  b: number,
  a: number,
  tolerance = 60
): boolean {
  if (a === 0) return false;

  const distMagenta = Math.hypot(r - 255, g, b - 255);
  if (distMagenta <= tolerance) {
    return true;
  }

  // Catch anti-aliased pure magenta (#FF00FF) border pixels where r ≈ b
  if (r >= 210 && b >= 210 && Math.abs(r - b) <= 30 && Math.min(r, b) - g >= 95) {
    return true;
  }

  const distGreen = Math.hypot(r, g - 255, b);
  if (distGreen <= tolerance) {
    return true;
  }

  // Catch darker pure-green chroma spill on sticker drop-shadows (#00FF00 blended with dark shadow)
  if (
    g >= 80 &&
    r <= 68 &&
    b <= 68 &&
    Math.abs(r - b) <= 22 &&
    g - Math.max(r, b) >= 45
  ) {
    return true;
  }

  // Catch lighter white-green border anti-aliasing (#00FF00 blended with white sticker border)
  if (
    g >= 165 &&
    Math.abs(r - b) <= 24 &&
    g - Math.max(r, b) >= 52
  ) {
    return true;
  }

  return false;
}
