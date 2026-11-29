export interface ScatteredPolaroid {
  id: string;
  photo: string;
  caption: string;
  note: string;
  date: string;
  rotationDeg: number;
  xPercent: number;
  yPercent: number;
  driftX: number;
  driftY: number;
  stickerCorner: 'top-left' | 'top-right';
}

export const SCATTERED_POLAROIDS: ScatteredPolaroid[] = [
  {
    id: 'p1',
    photo: '/photos/p1.jpg',
    caption: 'Queen 👑',
    note: 'Stepping into every room with effortless grace and warmth.',
    date: 'Frame 01',
    rotationDeg: -7.2,
    xPercent: 7,
    yPercent: 8,
    driftX: 7,
    driftY: -5,
    stickerCorner: 'top-right',
  },
  {
    id: 'p2',
    photo: '/photos/p2.jpg',
    caption: 'Dream Girl',
    note: 'Slow coffee mornings that always feel like a mini holiday.',
    date: 'Frame 02',
    rotationDeg: 5.4,
    xPercent: 26,
    yPercent: 6,
    driftX: -6,
    driftY: 6,
    stickerCorner: 'top-left',
  },
  {
    id: 'p3',
    photo: '/photos/p3.jpg',
    caption: 'Sunshine ☀️',
    note: 'Golden hour toasts and laughter that lasted all evening.',
    date: 'Frame 03',
    rotationDeg: -3.8,
    xPercent: 45,
    yPercent: 10,
    driftX: 8,
    driftY: 5,
    stickerCorner: 'top-right',
  },
  {
    id: 'p4',
    photo: '/photos/p4.jpg',
    caption: 'My Love 💜',
    note: 'You always find the brightest blooms in the whole market.',
    date: 'Frame 04',
    rotationDeg: 7.5,
    xPercent: 64,
    yPercent: 7,
    driftX: -7,
    driftY: -6,
    stickerCorner: 'top-left',
  },
  {
    id: 'p5',
    photo: '/photos/p5.jpg',
    caption: 'Beautiful 🌸',
    note: 'Candlelight glowing warmer than any room could hold.',
    date: 'Frame 05',
    rotationDeg: -5.9,
    xPercent: 80,
    yPercent: 12,
    driftX: 5,
    driftY: 7,
    stickerCorner: 'top-right',
  },
  {
    id: 'p6',
    photo: '/photos/p6.jpg',
    caption: 'Baddie 😎',
    note: 'Walking the sunlit coast like the whole afternoon is yours.',
    date: 'Frame 06',
    rotationDeg: 6.2,
    xPercent: 11,
    yPercent: 48,
    driftX: -8,
    driftY: 4,
    stickerCorner: 'top-left',
  },
  {
    id: 'p7',
    photo: '/photos/p7.jpg',
    caption: 'Always You',
    note: 'Every favorite memory from this year has your smile in it.',
    date: 'Frame 07',
    rotationDeg: -2.6,
    xPercent: 30,
    yPercent: 46,
    driftX: 6,
    driftY: -7,
    stickerCorner: 'top-right',
  },
  {
    id: 'p8',
    photo: '/photos/p8.jpg',
    caption: 'Angel',
    note: 'Kindness in every tiny detail nobody else remembers.',
    date: 'Frame 08',
    rotationDeg: 4.9,
    xPercent: 49,
    yPercent: 50,
    driftX: -5,
    driftY: -6,
    stickerCorner: 'top-left',
  },
  {
    id: 'p9',
    photo: '/photos/p9.jpg',
    caption: 'Golden Soul ✨',
    note: 'Cheers to a brand-new chapter brighter than the last.',
    date: 'Frame 09',
    rotationDeg: -6.8,
    xPercent: 67,
    yPercent: 47,
    driftX: 7,
    driftY: 6,
    stickerCorner: 'top-right',
  },
  {
    id: 'p10',
    photo: '/photos/p10.jpg',
    caption: 'Pure Magic 🦋',
    note: 'May every quiet wish this year bloom right on time.',
    date: 'Frame 10',
    rotationDeg: 3.4,
    xPercent: 81,
    yPercent: 51,
    driftX: -6,
    driftY: 5,
    stickerCorner: 'top-left',
  },
];

export function computeRotatedCardAngle(
  baseAngle: number,
  rotateStep: number
): number {
  const delta = rotateStep % 2 === 0 ? 0 : baseAngle > 0 ? -4.5 : 4.5;
  const next = baseAngle + delta;
  return Math.max(-8, Math.min(8, Number(next.toFixed(1))));
}

export function getNextAutoFlipIndex(currentIndex: number, total: number): number {
  if (total <= 0) return 0;
  return (currentIndex + 1) % total;
}
