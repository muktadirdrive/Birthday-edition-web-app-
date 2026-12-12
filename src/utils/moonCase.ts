export type MoonCaseStep = 'safety' | 'post' | 'closed';

export interface MoonPhotoItem {
  id: 'moon1' | 'moon2' | 'moon3' | 'moon4';
  src: string;
  alt: string;
  caption: string;
}

export const NASA_LOGO_IMAGE = '/nasa_logo.png';

export const MOON_PHOTOS: readonly MoonPhotoItem[] = [
  {
    id: 'moon1',
    src: '/moon1.jpg',
    alt: 'NASA photograph of a deep copper-red lunar eclipse moon in night sky',
    caption: 'Red Moon over Louisiana',
  },
  {
    id: 'moon2',
    src: '/moon2.jpg',
    alt: 'NASA photograph of a bright full moon showing detailed lunar craters',
    caption: 'Full Moon',
  },
  {
    id: 'moon3',
    src: '/moon3.jpg',
    alt: 'NASA photograph of a waning crescent moon illuminated softly in space',
    caption: 'Waning crescent Moon',
  },
  {
    id: 'moon4',
    src: '/moon4.jpg',
    alt: 'NASA photograph of a glowing Harvest Moon rising against the dark sky',
    caption: 'Harvest Moon rising',
  },
] as const;

export const MOON_COMMENTS: readonly string[] = [
  'Every night I check the moon. It always reminds me of someone.',
  'NASA has thousands of moon photos. I only needed this one.',
  'The moon has craters. You have drama. I like yours better.',
  'The moon only shines at night. Your smile does it all day.',
] as const;

export const MOON_CASE_COPY = {
  safetyLabel: 'CASE #20 · ACCOUNT SAFETY',
  safetyHeading: 'Unusual activity detected',
  safetyBody:
    'Someone is using your photo as their profile picture. Do you know about this?',
  safetyNote: 'Reviewer note: Friendly suspect 😌',
  safetyButtons: ['Yes 👀', 'No idea 😳', 'Who is it?!'] as const,
  postUsername: 'nasa',
  likedText: 'Liked by Aysha and 1 other',
  commentAuthor: '@moon.keeper',
  commentHint: 'Tap for next comment',
  continueButton: 'Continue',
  closedLabel: 'CASE #20 · RESOLVED',
  closedStamp: 'CASE CLOSED',
  closedLines: [
    'Suspect: The Moon 🌙',
    "Crime: Using Aysha's glow as its profile picture",
    'Reported by: Muktadir',
  ] as const,
  footerCredit: 'Moon images: NASA · Fan-made mockup, not affiliated with NASA',
} as const;

export const COMMENT_TYPEWRITER_CHAR_MS = 28;

export interface StarSpec {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  opacity: number;
}

/**
 * Generates very sparse, subtle background stars for the dark social-app canvas.
 */
export function buildNightSkyStars(count = 16): StarSpec[] {
  const clamped = Math.max(0, Math.min(24, Math.floor(count)));
  const stars: StarSpec[] = [];
  for (let i = 0; i < clamped; i += 1) {
    const leftPct = Number((((i * 43 + 9) % 94) + 3).toFixed(1));
    const topPct = Number((((i * 61 + 13) % 90) + 5).toFixed(1));
    const sizePx = i % 4 === 0 ? 2 : 1.5;
    const opacity = Number((0.18 + (i % 4) * 0.08).toFixed(2));
    stars.push({ id: i, leftPct, topPct, sizePx, opacity });
  }
  return stars;
}

/**
 * Wraps or clamps carousel index cleanly across the 4 NASA moon frames.
 */
export function stepCarouselIndex(
  current: number,
  delta: -1 | 1,
  total: number = MOON_PHOTOS.length
): number {
  if (total <= 0) return 0;
  return (current + delta + total) % total;
}

/**
 * Advances the active comment index one comment at a time up to the 4th comment.
 */
export function advanceCommentIndex(
  current: number,
  totalComments: number = MOON_COMMENTS.length
): number {
  if (totalComments <= 0) return 0;
  const maxIndex = totalComments - 1;
  return Math.min(maxIndex, Math.max(0, Math.floor(current)) + 1);
}

export function isLastCommentShown(
  current: number,
  totalComments: number = MOON_COMMENTS.length
): boolean {
  if (totalComments <= 0) return true;
  return current >= totalComments - 1;
}

/**
 * Plays a subtle low-frequency stamp thud sound when CASE CLOSED lands,
 * respecting mute state and browser user activation. Skips silently otherwise.
 */
export function playStampThudSound(isMuted = false): boolean {
  if (isMuted || typeof window === 'undefined') {
    return false;
  }

  const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } })
    .userActivation;
  if (!activation?.hasBeenActive) {
    return false;
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) {
    return false;
  }

  try {
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.close().catch(() => undefined);
      return false;
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);

    window.setTimeout(() => {
      ctx.close().catch(() => undefined);
    }, 300);

    return true;
  } catch {
    return false;
  }
}
