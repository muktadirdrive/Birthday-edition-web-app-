import { SceneId } from '../state/sceneMachine';

export type HiddenSecretId = SceneId;

export interface HiddenSecret {
  id: HiddenSecretId;
  chapterLabel: string;
  kicker: string;
  title: string;
  lines: string[];
  isPoem?: boolean;
}

export const TOTAL_HIDDEN_SECRETS = 11;

export const HIDDEN_SECRETS: Record<HiddenSecretId, HiddenSecret> = {
  intro: {
    id: 'intro',
    chapterLabel: '01 / 11 · Preview',
    kicker: 'Secret Whisper',
    title: 'You Found the First Secret',
    lines: [
      'Look closely as you wander through these chapters—little hidden notes and secret poems are tucked inside each scene just for you.',
    ],
  },
  security: {
    id: 'security',
    chapterLabel: '02 / 11 · Security Check',
    kicker: 'Royal Clearance',
    title: 'Certified Birthday Queen',
    lines: [
      'Even before the scanner finished checking, the whole universe already knew no passcode could ever keep this celebration locked from you.',
    ],
  },
  hero: {
    id: 'hero',
    chapterLabel: '03 / 11 · Cover Story',
    kicker: 'Hidden Birthday Poem',
    title: 'For Aysha, On Turning Twenty',
    isPoem: true,
    lines: [
      'Twenty candles could never outshine the warmth you carry,',
      'In quiet mornings, loud laughter, and kindness you never boast about.',
      'May this new year hold you gently and surprise you endlessly,',
      'Bringing back every ounce of light you give away each day.',
    ],
  },
  polaroids: {
    id: 'polaroids',
    chapterLabel: '04 / 11 · Polaroid Deck',
    kicker: 'Between the Frames',
    title: 'Ten Moments, One Bright Spirit',
    lines: [
      'Every snapshot scattered here marks a moment you turned an ordinary afternoon into a memory worth keeping forever.',
    ],
  },
  quiz: {
    id: 'quiz',
    chapterLabel: '05 / 11 · Miss Universe Quiz',
    kicker: 'Crown Verdict',
    title: 'The Uncontested Winner',
    lines: [
      'Zero judges needed: every room you walk into already knows who wears the crown effortlessly.',
    ],
  },
  magazine: {
    id: 'magazine',
    chapterLabel: '06 / 11 · Editorial Issue',
    kicker: "Editor's Margin Note",
    title: 'Forever Our Cover Star',
    lines: [
      'Unofficial Vogue footnote: No matter how many new chapters arrive next, Aysha remains the muse of every single season.',
    ],
  },
  collage: {
    id: 'collage',
    chapterLabel: '07 / 11 · Photo Mosaic',
    kicker: 'Behind the Lens',
    title: 'Unscripted Joy',
    lines: [
      'The best detail in every frame of this mosaic is never the scenery—it is how effortlessly you light up everyone beside you.',
    ],
  },
  surprise: {
    id: 'surprise',
    chapterLabel: '08 / 11 · Birthday Surprise',
    kicker: 'Wrapped With Love',
    title: 'Every Gift Belongs To You',
    lines: [
      'Every ribbon, candle, and handwritten keepsake tucked inside this surprise box is a quiet way of saying how deeply cherished you are.',
    ],
  },
  idcard: {
    id: 'idcard',
    chapterLabel: '09 / 11 · VIP Pass',
    kicker: 'Backstage Perk Unlocked',
    title: 'Lifetime Celebration Privilege',
    lines: [
      'Secret VIP Perk: Unlimited late-night talks, priority first slice of every birthday cake, and zero expiration on being celebrated.',
    ],
  },
  moon: {
    id: 'moon',
    chapterLabel: '10 / 11 · Case #20',
    kicker: 'Lunar Case File',
    title: 'One Face Under Every Moon',
    lines: [
      'Case closed: Even with a whole sky full of stars and NASA archives, every night sky still leads straight back to your smile.',
    ],
  },
  chat: {
    id: 'chat',
    chapterLabel: '11 / 11 · Birthday Notes',
    kicker: 'Final Postscript',
    title: 'One Last Little Truth',
    lines: [
      'No matter how busy or loud life gets this year, you will always have someone in your corner cheering the loudest for you.',
    ],
  },
};

export function getHiddenSecret(id: HiddenSecretId): HiddenSecret {
  return HIDDEN_SECRETS[id];
}

export function recordDiscoveredSecret(
  discovered: readonly HiddenSecretId[],
  id: HiddenSecretId
): HiddenSecretId[] {
  if (discovered.includes(id)) {
    return [...discovered];
  }
  return [...discovered, id];
}

export function getSecretProgressLabel(
  discoveredCount: number,
  total: number = TOTAL_HIDDEN_SECRETS
): string {
  const safeCount = Math.max(0, Math.min(total, Math.floor(discoveredCount)));
  return `${safeCount} of ${total} hidden notes discovered`;
}
