export const INTRO_GREETING_TEXT = 'My Girl 😘💐';

export interface GreetingGlyph {
  id: string;
  char: string;
  revealIndex: number;
  delay: number;
  duration: number;
  isEmoji: boolean;
}

export interface GreetingWord {
  id: string;
  glyphs: GreetingGlyph[];
}

export interface GreetingRevealOptions {
  baseDelay?: number;
  stagger?: number;
  emojiExtraDelay?: number;
  duration?: number;
}

const DEFAULT_OPTIONS: Required<GreetingRevealOptions> = {
  baseDelay: 0.24,
  stagger: 0.085,
  emojiExtraDelay: 0.07,
  duration: 0.56,
};

const EMOJI_PATTERN = /\p{Extended_Pictographic}/u;

export function segmentGraphemes(text: string): string[] {
  if (!text) return [];

  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }

  return Array.from(text);
}

export function isEmojiGrapheme(segment: string): boolean {
  return EMOJI_PATTERN.test(segment);
}

export function buildGreetingRevealWords(
  text: string = INTRO_GREETING_TEXT,
  options: GreetingRevealOptions = {}
): GreetingWord[] {
  const { baseDelay, stagger, emojiExtraDelay, duration } = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  const segments = segmentGraphemes(text);
  const words: GreetingWord[] = [];
  let currentGlyphs: GreetingGlyph[] = [];
  let revealIndex = 0;
  let emojiCount = 0;

  const flushWord = () => {
    if (currentGlyphs.length === 0) return;
    words.push({
      id: `word-${words.length}`,
      glyphs: currentGlyphs,
    });
    currentGlyphs = [];
  };

  for (const segment of segments) {
    if (/^\s+$/.test(segment)) {
      flushWord();
      continue;
    }

    const isEmoji = isEmojiGrapheme(segment);
    if (isEmoji) {
      emojiCount += 1;
    }

    const delay = Number(
      (baseDelay + revealIndex * stagger + emojiCount * emojiExtraDelay).toFixed(4)
    );

    currentGlyphs.push({
      id: `glyph-${revealIndex}`,
      char: segment,
      revealIndex,
      delay,
      duration,
      isEmoji,
    });
    revealIndex += 1;
  }

  flushWord();
  return words;
}

export function getGreetingRevealTotalDuration(words: GreetingWord[]): number {
  let maxEnd = 0;
  for (const word of words) {
    for (const glyph of word.glyphs) {
      const end = glyph.delay + glyph.duration;
      if (end > maxEnd) {
        maxEnd = end;
      }
    }
  }
  return Number(maxEnd.toFixed(4));
}
