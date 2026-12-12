export type SceneId =
  | 'intro'
  | 'security'
  | 'hero'
  | 'polaroids'
  | 'quiz'
  | 'magazine'
  | 'collage'
  | 'surprise'
  | 'idcard'
  | 'moon'
  | 'chat';

export const SCENE_ORDER: readonly SceneId[] = [
  'intro',
  'security',
  'hero',
  'polaroids',
  'quiz',
  'magazine',
  'collage',
  'surprise',
  'idcard',
  'moon',
  'chat',
] as const;

export interface SceneMeta {
  id: SceneId;
  chapter: string;
  label: string;
}

export const SCENE_META: Record<SceneId, SceneMeta> = {
  intro: { id: 'intro', chapter: '01', label: 'The Envelope' },
  security: { id: 'security', chapter: '02', label: 'Security Check' },
  hero: { id: 'hero', chapter: '03', label: 'Cover Story' },
  polaroids: { id: 'polaroids', chapter: '04', label: 'Polaroid Deck' },
  quiz: { id: 'quiz', chapter: '05', label: 'Miss Universe Quiz' },
  magazine: { id: 'magazine', chapter: '06', label: 'The Issue' },
  collage: { id: 'collage', chapter: '07', label: 'Scrapbook' },
  surprise: { id: 'surprise', chapter: '08', label: 'Birthday Surprise' },
  idcard: { id: 'idcard', chapter: '09', label: 'VIP Pass' },
  moon: { id: 'moon', chapter: '10', label: 'Case #20' },
  chat: { id: 'chat', chapter: '11', label: 'Birthday Notes' },
};

export function getSceneIndex(scene: SceneId): number {
  return SCENE_ORDER.indexOf(scene);
}

export function getNextScene(current: SceneId): SceneId {
  const index = getSceneIndex(current);
  if (index === -1 || index === SCENE_ORDER.length - 1) {
    return 'intro';
  }
  return SCENE_ORDER[index + 1];
}

export function getPrevScene(current: SceneId): SceneId {
  const index = getSceneIndex(current);
  if (index <= 0) {
    return 'intro';
  }
  return SCENE_ORDER[index - 1];
}

export function canGoBack(current: SceneId): boolean {
  return getSceneIndex(current) > 0;
}

export function getSceneProgress(current: SceneId): number {
  const index = getSceneIndex(current);
  if (index === -1) return 0;
  return (index + 1) / SCENE_ORDER.length;
}

export function isValidScene(value: string | null): value is SceneId {
  if (!value) return false;
  return (SCENE_ORDER as readonly string[]).includes(value);
}

export function resolveInitialScene(search: string): SceneId {
  const params = new URLSearchParams(search);
  const explicitScene = params.get('scene');
  if (isValidScene(explicitScene)) {
    return explicitScene;
  }
  if (params.get('autostart') === '1') {
    return 'hero';
  }
  return 'intro';
}

export interface CandleState {
  id: number;
  lit: boolean;
}

export function createInitialCandles(count = 5): CandleState[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: idx + 1,
    lit: true,
  }));
}

export function extinguishCandle(candles: CandleState[], id: number): CandleState[] {
  return candles.map((candle) =>
    candle.id === id ? { ...candle, lit: false } : candle
  );
}

export function extinguishAllCandles(candles: CandleState[]): CandleState[] {
  return candles.map((candle) => ({ ...candle, lit: false }));
}

export function allCandlesExtinguished(candles: CandleState[]): boolean {
  return candles.length > 0 && candles.every((candle) => !candle.lit);
}

export function buildCountdownSequence(start = 72, end = 20): number[] {
  if (start <= end) return [end];
  const values: number[] = [];
  let current = start;
  while (current > end) {
    values.push(current);
    const remaining = current - end;
    const step = remaining > 24 ? 5 : remaining > 10 ? 3 : remaining > 4 ? 2 : 1;
    current -= step;
  }
  values.push(end);
  return values;
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const INTRO_GREETING_COPY = {
  number: '20',
  eyebrow: 'Happy 20th Birthday',
  title: 'Aysha Siddika',
  subtitle:
    'Twenty years of warmth, laughter, and the quiet magic you bring into every single day.',
} as const;

export type IntroActiveField = 'number' | 'eyebrow' | 'title' | 'subtitle' | null;

export interface IntroTypewriterSnapshot {
  typedNumber: string;
  typedEyebrow: string;
  typedTitle: string;
  typedSubtitle: string;
  activeField: IntroActiveField;
  numberSettled: boolean;
  showPlayerCard: boolean;
  isComplete: boolean;
}

export const INTRO_TOTAL_REVEAL_MS = 4400;

export function computeIntroTypewriterState(elapsedMs: number): IntroTypewriterSnapshot {
  const t = Math.max(0, elapsedMs);

  // 1. Type "20" sequentially (180ms per digit)
  const numberChars = Math.min(
    INTRO_GREETING_COPY.number.length,
    Math.floor((t + 40) / 200) + 1
  );
  const typedNumber = INTRO_GREETING_COPY.number.slice(0, numberChars);

  // Hold "20" briefly before expanding into backdrop at 820ms
  const numberSettled = t >= 820;

  // 2. Type "Happy 20th Birthday" (820ms -> 1542ms)
  const eyebrowElapsed = Math.max(0, t - 820);
  const eyebrowChars = numberSettled
    ? Math.min(INTRO_GREETING_COPY.eyebrow.length, Math.floor(eyebrowElapsed / 38))
    : 0;
  const typedEyebrow = INTRO_GREETING_COPY.eyebrow.slice(0, eyebrowChars);

  // 3. Type "Aysha Siddika" (1680ms -> 2278ms)
  const titleElapsed = Math.max(0, t - 1680);
  const titleChars =
    t >= 1680
      ? Math.min(INTRO_GREETING_COPY.title.length, Math.floor(titleElapsed / 46))
      : 0;
  const typedTitle = INTRO_GREETING_COPY.title.slice(0, titleChars);

  // 4. Type dedication subtitle (2280ms -> 4344ms)
  const subtitleElapsed = Math.max(0, t - 2280);
  const subtitleChars =
    t >= 2280
      ? Math.min(INTRO_GREETING_COPY.subtitle.length, Math.floor(subtitleElapsed / 24))
      : 0;
  const typedSubtitle = INTRO_GREETING_COPY.subtitle.slice(0, subtitleChars);

  const isComplete =
    numberSettled &&
    typedNumber.length === INTRO_GREETING_COPY.number.length &&
    typedEyebrow.length === INTRO_GREETING_COPY.eyebrow.length &&
    typedTitle.length === INTRO_GREETING_COPY.title.length &&
    typedSubtitle.length === INTRO_GREETING_COPY.subtitle.length;

  let activeField: IntroActiveField = null;
  if (!numberSettled) {
    activeField = 'number';
  } else if (typedEyebrow.length < INTRO_GREETING_COPY.eyebrow.length) {
    activeField = 'eyebrow';
  } else if (typedTitle.length < INTRO_GREETING_COPY.title.length) {
    activeField = 'title';
  } else if (!isComplete) {
    activeField = 'subtitle';
  }

  return {
    typedNumber,
    typedEyebrow,
    typedTitle,
    typedSubtitle,
    activeField,
    numberSettled,
    showPlayerCard: t >= 1850,
    isComplete,
  };
}
