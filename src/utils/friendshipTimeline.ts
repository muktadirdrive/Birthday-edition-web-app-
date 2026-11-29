export interface FriendshipMilestone {
  id: string;
  step: number;
  era: string;
  title: string;
  dateLabel: string;
  quote: string;
  photo: string;
}

export const FRIENDSHIP_MILESTONES: readonly FriendshipMilestone[] = [
  {
    id: 'ms-1',
    step: 1,
    era: '01 · THE BEGINNING',
    title: 'The First Hello',
    dateLabel: 'Day One',
    quote: 'I had no idea one simple conversation was about to become my favourite part of every week.',
    photo: '/photos/p3.jpg',
  },
  {
    id: 'ms-2',
    step: 2,
    era: '02 · LATE TALKS',
    title: 'Hours Felt Like Minutes',
    dateLabel: 'First Chapter',
    quote: 'Talking about everything and nothing until the clock quietly slipped past midnight.',
    photo: '/photos/p4.jpg',
  },
  {
    id: 'ms-3',
    step: 3,
    era: '03 · GOLDEN EVENINGS',
    title: 'Flowers & Unplanned Walks',
    dateLabel: 'Core Memory',
    quote: 'Even on the most ordinary evenings, your smile made every street corner feel luminous.',
    photo: '/photos/p2.jpg',
  },
  {
    id: 'ms-4',
    step: 4,
    era: '04 · QUIET STRENGTH',
    title: 'Always In Each Other’s Corner',
    dateLabel: 'Through Everything',
    quote: 'Thank you for staying gentle, patient, and endlessly kind even on the heaviest days.',
    photo: '/photos/p6.jpg',
  },
  {
    id: 'ms-5',
    step: 5,
    era: '05 · TURNING 20',
    title: 'Twenty & Unforgettable',
    dateLabel: 'Today · Chapter 20',
    quote: 'Here is to every dream waiting ahead—knowing I get to cheer for you through all of it.',
    photo: '/photos/p1.jpg',
  },
] as const;

export function clampScrubProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getMilestoneIndexFromProgress(
  progress: number,
  total: number
): number {
  if (total <= 1) return 0;
  const clamped = clampScrubProgress(progress);
  return Math.min(
    total - 1,
    Math.max(0, Math.round((clamped / 100) * (total - 1)))
  );
}

export function getProgressFromMilestoneIndex(
  index: number,
  total: number
): number {
  if (total <= 1) return 0;
  const clampedIdx = Math.max(0, Math.min(total - 1, Math.round(index)));
  return Math.round((clampedIdx / (total - 1)) * 100);
}
