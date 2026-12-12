import confetti, { type Options as ConfettiOptions } from 'canvas-confetti';
import { HERO_PHOTO, HERO_PHOTO_ALT } from '../data/birthdayData';

export type QuizStep =
  | 'q1'
  | 'yes-message'
  | 'no-message'
  | 'q2-yes'
  | 'q2-no'
  | 'reveal';

export const QUIZ_CROWN_IMAGE = '/quiz/pageant-crown.png';
export const QUIZ_SPARKLES_IMAGE = '/quiz/gold-sparkles.png';
export const QUIZ_CURTAIN_LEFT_IMAGE = '/quiz/curtain-left.png';
export const QUIZ_CURTAIN_RIGHT_IMAGE = '/quiz/curtain-right.png';
export const QUIZ_AYSHA_PHOTO = HERO_PHOTO;
export const QUIZ_AYSHA_PHOTO_ALT = HERO_PHOTO_ALT;

/** Optional applause audio asset path; null means no file is bundled and playback skips silently. */
export const QUIZ_APPLAUSE_AUDIO: string | null = null;

export const YES_MESSAGE_DURATION_MS = 1500;
export const YES_MESSAGE_DURATION_REDUCED_MS = 700;
export const NO_MESSAGE_DURATION_MS = 3000;
export const NO_MESSAGE_DURATION_REDUCED_MS = 1100;

export const TYPEWRITER_CHAR_MS = 36;
export const NO_BUTTON_SCALE_STEP = 0.08;
export const NO_BUTTON_MAX_SCALE = 1.48;

export const QUIZ_COPY = {
  title: 'Miss Universe Quiz',
  liveBadge: 'LIVE',
  broadcastTag: 'GRAND FINALE • 2026',
  lowerThird: 'MISS UNIVERSE 2026 • FINAL ROUND',
  q1Progress: 'QUESTION 1 OF 2',
  q1Prompt: 'Do you know who is Miss Universe 2026?',
  yesMessage: 'Wow, impressive 😏',
  noMessage:
    "No worries! It's Jennifer Barreto from Puerto Rico, crowned Miss Universe 2026 on November 24, 2026.",
  q2Progress: 'QUESTION 2 OF 2',
  q2YesPrompt: 'Do you know why Jennifer Barreto became Miss Universe 2026?',
  q2NoPrompt: 'Do you know why she became Miss Universe 2026?',
  yesLabel: 'Yes',
  noLabel: 'No',
  correctBadge: 'Correct!',
  revealTypewriter: "Because Aysha wasn't there. 😌",
  sashText: 'Miss Universe · Aysha Siddika',
  magazinePrompt: "Let's go check the Miss Universe magazine 📖",
  openMagazineLabel: 'Open Magazine →',
} as const;

export const QUIZ_CONFETTI_COLORS: string[] = [
  '#F6D98B',
  '#D9A441',
  '#E8A598',
  '#B91C1C',
  '#881337',
  '#FFF4E0',
];

export interface QuizRevealTimelineState {
  checkmarkVisible: boolean;
  typedCount: number;
  typewriterDone: boolean;
  portraitVisible: boolean;
  crownDropped: boolean;
  confettiActive: boolean;
  ctaVisible: boolean;
}

export function evaluateQuizRevealTimeline(
  elapsedMs: number,
  fullTextLength = QUIZ_COPY.revealTypewriter.length,
  prefersReducedMotion = false
): QuizRevealTimelineState {
  const safeLength = Math.max(0, fullTextLength);
  if (prefersReducedMotion) {
    return {
      checkmarkVisible: true,
      typedCount: safeLength,
      typewriterDone: true,
      portraitVisible: true,
      crownDropped: true,
      confettiActive: false,
      ctaVisible: true,
    };
  }

  const t = Math.max(0, Number.isFinite(elapsedMs) ? elapsedMs : 0);
  const typewriterStartMs = 360;
  const typingElapsed = Math.max(0, t - typewriterStartMs);
  const typedCount = Math.min(safeLength, Math.floor(typingElapsed / TYPEWRITER_CHAR_MS));
  const typewriterDone = typedCount >= safeLength;
  const typewriterDoneAt = typewriterStartMs + safeLength * TYPEWRITER_CHAR_MS;

  const portraitAt = typewriterDoneAt + 420;
  const crownAt = portraitAt + 340;
  const confettiAt = crownAt + 320;
  const ctaAt = portraitAt + 780;

  return {
    checkmarkVisible: true,
    typedCount,
    typewriterDone,
    portraitVisible: t >= portraitAt,
    crownDropped: t >= crownAt,
    confettiActive: t >= confettiAt,
    ctaVisible: t >= ctaAt,
  };
}

export function computeNoButtonScale(dodgeAttempts: number): number {
  const safeAttempts = Math.max(0, Math.floor(Number.isFinite(dodgeAttempts) ? dodgeAttempts : 0));
  return Math.min(
    NO_BUTTON_MAX_SCALE,
    Number((1 + safeAttempts * NO_BUTTON_SCALE_STEP).toFixed(2))
  );
}

export interface Point2D {
  x: number;
  y: number;
}

export interface BoundsRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Picks a playful runaway position strictly clamped inside the visible card arena,
 * staying away from the pointer/current coordinate and avoiding overlap with the No button when possible.
 */
export function computeRunawayPosition(
  arenaWidth: number,
  arenaHeight: number,
  btnWidth: number,
  btnHeight: number,
  currentPos: Point2D,
  avoidPoint?: Point2D,
  blockedRect?: BoundsRect,
  rand: () => number = Math.random
): Point2D {
  const pad = 8;
  const minX = pad;
  const minY = pad;
  const maxX = Math.max(minX, Math.floor(arenaWidth - btnWidth - pad));
  const maxY = Math.max(minY, Math.floor(arenaHeight - btnHeight - pad));

  const clampX = (val: number) => Math.max(minX, Math.min(maxX, Math.round(val)));
  const clampY = (val: number) => Math.max(minY, Math.min(maxY, Math.round(val)));

  let bestCandidate: Point2D = { x: minX, y: minY };
  let bestScore = -Infinity;

  for (let i = 0; i < 32; i += 1) {
    const cx = clampX(minX + rand() * (maxX - minX));
    const cy = clampY(minY + rand() * (maxY - minY));

    const distFromCurrent = Math.hypot(cx - currentPos.x, cy - currentPos.y);
    const distFromPointer = avoidPoint
      ? Math.hypot(cx + btnWidth / 2 - avoidPoint.x, cy + btnHeight / 2 - avoidPoint.y)
      : distFromCurrent;

    let overlapPenalty = 0;
    if (blockedRect) {
      const overlapsX =
        cx < blockedRect.x + blockedRect.width + 10 &&
        cx + btnWidth + 10 > blockedRect.x;
      const overlapsY =
        cy < blockedRect.y + blockedRect.height + 10 &&
        cy + btnHeight + 10 > blockedRect.y;
      if (overlapsX && overlapsY) {
        overlapPenalty = 1400;
      }
    }

    const score = distFromPointer + distFromCurrent * 0.45 - overlapPenalty;
    if (score > bestScore) {
      bestScore = score;
      bestCandidate = { x: cx, y: cy };
    }
  }

  return bestCandidate;
}

export interface GoldDustParticle {
  id: number;
  leftPct: number;
  sizePx: number;
  opacity: number;
  durationSec: number;
  delaySec: number;
  driftPx: number;
}

export function buildGoldDustParticles(count = 32): GoldDustParticle[] {
  const clamped = Math.max(1, Math.min(40, Math.floor(count)));
  const particles: GoldDustParticle[] = [];
  for (let i = 0; i < clamped; i += 1) {
    const leftPct = Number((((i * 29 + 7) % 94) + 3).toFixed(1));
    const sizePx = 2 + (i % 3);
    const opacity = Number((0.18 + (i % 5) * 0.08).toFixed(2));
    const durationSec = Number((7.5 + (i % 6) * 1.4).toFixed(1));
    const delaySec = Number(((i % 8) * 0.85).toFixed(2));
    const driftPx = (i % 2 === 0 ? 1 : -1) * (8 + (i % 4) * 5);
    particles.push({
      id: i,
      leftPct,
      sizePx,
      opacity,
      durationSec,
      delaySec,
      driftPx,
    });
  }
  return particles;
}

export function buildQuizConfettiBursts(
  prefersReducedMotion = false
): ConfettiOptions[] {
  if (prefersReducedMotion) return [];
  return [
    {
      particleCount: 55,
      angle: 62,
      spread: 60,
      startVelocity: 40,
      origin: { x: 0.2, y: 0.65 },
      colors: QUIZ_CONFETTI_COLORS,
      ticks: 220,
      scalar: 0.95,
      disableForReducedMotion: true,
    },
    {
      particleCount: 55,
      angle: 118,
      spread: 60,
      startVelocity: 40,
      origin: { x: 0.8, y: 0.65 },
      colors: QUIZ_CONFETTI_COLORS,
      ticks: 220,
      scalar: 0.95,
      disableForReducedMotion: true,
    },
  ];
}

export function triggerQuizConfetti(
  prefersReducedMotion = false,
  confettiRunner: (options: ConfettiOptions) => unknown = confetti
): number {
  const bursts = buildQuizConfettiBursts(prefersReducedMotion);
  bursts.forEach((burst) => {
    confettiRunner(burst);
  });
  return bursts.length;
}

/**
 * Plays a soft applause sound file ONLY when explicitly triggered on crown tap,
 * unmuted, and when a real applause asset exists. Skips silently otherwise.
 */
export function playApplauseSound(
  isMuted = false,
  applauseSrc: string | null = QUIZ_APPLAUSE_AUDIO
): boolean {
  if (isMuted || !applauseSrc || typeof window === 'undefined' || typeof Audio === 'undefined') {
    return false;
  }

  try {
    const audio = new Audio(applauseSrc);
    audio.volume = 0.45;
    const result = audio.play();
    if (result && typeof result.catch === 'function') {
      result.catch(() => undefined);
    }
    return true;
  } catch {
    return false;
  }
}
