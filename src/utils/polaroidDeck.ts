export interface ScatteredPolaroid {
  id: string;
  photo: string;
  caption: string;
  note: string;
  date: string;
  memoryDate: string;
  memoryStory: string;
  rotationDeg: number;
  xPercent: number;
  yPercent: number;
  driftX: number;
  driftY: number;
  stickerCorner: 'top-left' | 'top-right';
}

export const LONG_PRESS_DURATION_MS = 480;
export const LONG_PRESS_HOLD_FEEDBACK_DELAY_MS = 120;
export const LONG_PRESS_MOVE_THRESHOLD_PX = 8;

export const SCATTERED_POLAROIDS: ScatteredPolaroid[] = [
  {
    id: 'p1',
    photo: '/photos/p1.jpg',
    caption: 'Queen 👑',
    note: 'Stepping into every room with effortless grace and warmth.',
    date: 'Frame 01',
    memoryDate: 'Jan 18 · Rooftop Dusk',
    memoryStory:
      'You walked in laughing before anyone even finished setting the table, and the whole evening instantly felt lighter.',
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
    memoryDate: 'Feb 11 · Corner Café',
    memoryStory:
      'Two iced coffees, half a croissant, and three straight hours of talking like time had completely paused.',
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
    memoryDate: 'Mar 24 · 5:45 PM Glow',
    memoryStory:
      'The sun hit right across your face mid-laugh—everyone agreed this single frame captured your whole spirit.',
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
    memoryDate: 'Apr 09 · Flower Lane',
    memoryStory:
      'You stopped at every single stall just to pick out petals that matched the sky—and insisted on sharing them.',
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
    memoryDate: 'May 19 · Late Dinner',
    memoryStory:
      'Quiet music, warm amber lamps, and that soft smile you make right before telling your favorite story.',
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
    memoryDate: 'Jun 28 · Sea Breeze Walk',
    memoryStory:
      'Wind in your hair, sunglasses on, turning an ordinary afternoon walk into the best reel of the summer.',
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
    memoryDate: 'Jul 15 · Monsoon Drive',
    memoryStory:
      'Rain tapping on the window while your playlist echoed through the car—no destination needed at all.',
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
    memoryDate: 'Aug 22 · Midnight Call',
    memoryStory:
      'You remembered the smallest detail from weeks earlier and turned an exhausting week around in five minutes.',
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
    memoryDate: 'Sep 30 · Sparkler Night',
    memoryStory:
      'Under string lights and quiet laughter, we made a pact to keep celebrating every tiny milestone together.',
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
    memoryDate: 'Chapter 20 · Today',
    memoryStory:
      'Twenty looks radiant on you, Sweety—here is to every bright chapter waiting just ahead of this frame.',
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

export function hasExceededDragThreshold(
  start: { x: number; y: number },
  current: { x: number; y: number },
  thresholdPx: number = LONG_PRESS_MOVE_THRESHOLD_PX
): boolean {
  const dx = current.x - start.x;
  const dy = current.y - start.y;
  return Math.hypot(dx, dy) > thresholdPx;
}

export function getPolaroidMemoryById(
  id: string | null
): ScatteredPolaroid | null {
  if (!id) return null;
  return SCATTERED_POLAROIDS.find((card) => card.id === id) ?? null;
}
