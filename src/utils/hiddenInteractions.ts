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

export const TOTAL_HIDDEN_SECRETS = 8;

export const HIDDEN_SECRETS: Record<HiddenSecretId, HiddenSecret> = {
  intro: {
    id: 'intro',
    chapterLabel: '01 / 08 · Preview',
    kicker: 'Secret Whisper',
    title: 'You Found the First Secret',
    lines: [
      'Look closely as you wander through these chapters—little hidden notes and secret poems are tucked inside each scene just for you.',
    ],
  },
  hero: {
    id: 'hero',
    chapterLabel: '02 / 08 · Cover Story',
    kicker: 'Hidden Birthday Poem',
    title: 'For Sweety, On Turning Twenty',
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
    chapterLabel: '03 / 08 · Polaroid Deck',
    kicker: 'Between the Frames',
    title: 'Ten Moments, One Bright Spirit',
    lines: [
      'Every snapshot scattered here marks a moment you turned an ordinary afternoon into a memory worth keeping forever.',
    ],
  },
  magazine: {
    id: 'magazine',
    chapterLabel: '04 / 08 · Editorial Issue',
    kicker: "Editor's Margin Note",
    title: 'Forever Our Cover Star',
    lines: [
      'Unofficial Vogue footnote: No matter how many new chapters arrive next, Sweety remains the muse of every single season.',
    ],
  },
  collage: {
    id: 'collage',
    chapterLabel: '05 / 08 · Photo Mosaic',
    kicker: 'Behind the Lens',
    title: 'Unscripted Joy',
    lines: [
      'The best detail in every frame of this mosaic is never the scenery—it is how effortlessly you light up everyone beside you.',
    ],
  },
  surprise: {
    id: 'surprise',
    chapterLabel: '06 / 08 · Birthday Surprise',
    kicker: 'Wrapped With Love',
    title: 'Every Gift Belongs To You',
    lines: [
      'Every ribbon, candle, and handwritten keepsake tucked inside this surprise box is a quiet way of saying how deeply cherished you are.',
    ],
  },
  idcard: {
    id: 'idcard',
    chapterLabel: '07 / 08 · VIP Pass',
    kicker: 'Backstage Perk Unlocked',
    title: 'Lifetime Celebration Privilege',
    lines: [
      'Secret VIP Perk: Unlimited late-night talks, priority first slice of every birthday cake, and zero expiration on being celebrated.',
    ],
  },
  chat: {
    id: 'chat',
    chapterLabel: '08 / 08 · Birthday Notes',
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
