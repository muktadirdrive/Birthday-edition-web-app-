export interface ScatteredPolaroid {
  id: string;
  photo: string;
  alt: string;
  objectPosition?: string;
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
    photo: '/assets/aistudio/photo_2026-12-03_10-45-21_9ae17d7e.jpg',
    alt: 'Sweety in a navy embroidered salwar kameez standing in an open field under clear blue sky',
    objectPosition: '50% 38%',
    caption: 'Queen 👑',
    note: 'Stepping into every space with effortless grace and calm.',
    date: 'Frame 01',
    memoryDate: 'Jan 18 · Open Sky',
    memoryStory:
      'Clear blue skies behind you and that effortless poise—even an ordinary afternoon turns royal when you step into it.',
    rotationDeg: -7.2,
    xPercent: 7,
    yPercent: 8,
    driftX: 7,
    driftY: -5,
    stickerCorner: 'top-right',
  },
  {
    id: 'p2',
    photo: '/assets/aistudio/797841135_122128396406808870_5593753408357628516_n_f447c8f0.jpg',
    alt: 'Sweety in a navy outfit with a pink scrunchie browsing stacks of books in a bookstore',
    objectPosition: '50% 24%',
    caption: 'Dream Girl',
    note: 'Quiet bookstore mornings turning pages like time paused.',
    date: 'Frame 02',
    memoryDate: 'Feb 11 · Corner Bookshop',
    memoryStory:
      'Stacks of paperbacks, quiet curiosity, and the softest smile as you lost track of an hour between shelves.',
    rotationDeg: 5.4,
    xPercent: 26,
    yPercent: 6,
    driftX: -6,
    driftY: 6,
    stickerCorner: 'top-left',
  },
  {
    id: 'p3',
    photo: '/assets/aistudio/810449065_122130468470808870_8662417658104766806_n_5e7177fc.jpg',
    alt: 'Sweety in a crimson and gold salwar kameez laughing brightly in a chair beside a laptop',
    objectPosition: '50% 24%',
    caption: 'Sunshine ☀️',
    note: 'That bright mid-laugh grin that warms up the whole room.',
    date: 'Frame 03',
    memoryDate: 'Mar 24 · Brightest Laugh',
    memoryStory:
      'Caught right in the middle of an unstoppable laugh—this single frame captures your whole radiant spirit.',
    rotationDeg: -3.8,
    xPercent: 45,
    yPercent: 10,
    driftX: 8,
    driftY: 5,
    stickerCorner: 'top-right',
  },
  {
    id: 'p4',
    photo: '/assets/aistudio/706437046_122114645288808870_6806523539165364582_n_43411b67.jpg',
    alt: 'Sweety in a magenta and orange patterned outfit tucking a red hibiscus flower behind her ear outdoors',
    objectPosition: '50% 20%',
    caption: 'My Love 💜',
    note: 'You always find the brightest blooms to tuck behind your ear.',
    date: 'Frame 04',
    memoryDate: 'Apr 09 · Flower Lane',
    memoryStory:
      'Sunlit greenery behind you and a fresh red hibiscus in hand—you turned a simple walk into spring itself.',
    rotationDeg: 7.5,
    xPercent: 64,
    yPercent: 7,
    driftX: -7,
    driftY: -6,
    stickerCorner: 'top-left',
  },
  {
    id: 'p5',
    photo: '/photos/p2.jpg',
    alt: 'Sweety in a mustard yellow saree holding white and yellow flowers in evening rain',
    objectPosition: '50% 25%',
    caption: 'Beautiful 🌸',
    note: 'Raindrops, fresh petals, and a warm glow brighter than streetlamps.',
    date: 'Frame 05',
    memoryDate: 'May 19 · Rainy Evening',
    memoryStory:
      'Soft raindrops in the air, fresh flowers in your arms, and that gentle smile before telling your favorite story.',
    rotationDeg: -5.9,
    xPercent: 80,
    yPercent: 12,
    driftX: 5,
    driftY: 7,
    stickerCorner: 'top-right',
  },
  {
    id: 'p6',
    photo: '/photos/p7.jpg',
    alt: 'Sweety in a black saree smiling for a selfie on a river boat deck near calm water',
    objectPosition: '50% 22%',
    caption: 'Baddie 😎',
    note: 'River breeze on the deck like the whole horizon is yours.',
    date: 'Frame 06',
    memoryDate: 'Jun 28 · River Deck',
    memoryStory:
      'Wind in your hair on the open boat deck, turning an ordinary river crossing into the best reel of the summer.',
    rotationDeg: 6.2,
    xPercent: 11,
    yPercent: 48,
    driftX: -8,
    driftY: 4,
    stickerCorner: 'top-left',
  },
  {
    id: 'p7',
    photo: '/assets/aistudio/photo_2026-11-08_13-55-27_580c4c3f.jpg',
    alt: 'Muktadir in a maroon shirt seated at a desk beside Sweety in pink floral kameez smiling together',
    objectPosition: '50% 20%',
    caption: 'Always You',
    note: 'Every favorite memory from this year feels fuller beside you.',
    date: 'Frame 07',
    memoryDate: 'Jul 15 · Together Frame',
    memoryStory:
      'Side by side even on busy days—somehow every ordinary afternoon with you becomes my favorite keepsake.',
    rotationDeg: -2.6,
    xPercent: 30,
    yPercent: 46,
    driftX: 6,
    driftY: -7,
    stickerCorner: 'top-right',
  },
  {
    id: 'p8',
    photo: '/assets/aistudio/864149799_17996215599116111_251950500600360621_n_83a35e4a.webp',
    alt: 'Sweety in a striped hijab leaning over a desk smiling lovingly at a yellow-cheeked cockatiel bird',
    objectPosition: '50% 42%',
    caption: 'Angel',
    note: 'Tenderness in the way you smile at every little soul.',
    date: 'Frame 08',
    memoryDate: 'Aug 22 · Tiny Friend',
    memoryStory:
      'You lit up with the gentlest excitement leaning down to chat with your feathered desk buddy.',
    rotationDeg: 4.9,
    xPercent: 49,
    yPercent: 50,
    driftX: -5,
    driftY: -6,
    stickerCorner: 'top-left',
  },
  {
    id: 'p9',
    photo: '/photos/p3.jpg',
    alt: 'Sweety in a black embroidered saree sitting by the river terminal against pastel sunset clouds',
    objectPosition: '50% 28%',
    caption: 'Golden Soul ✨',
    note: 'Pastel river sunset and promises for every chapter ahead.',
    date: 'Frame 09',
    memoryDate: 'Sep 30 · Ghat Sunset',
    memoryStory:
      'Soft pink and amber clouds over the water while we talked about everything waiting in your next year.',
    rotationDeg: -6.8,
    xPercent: 67,
    yPercent: 47,
    driftX: 7,
    driftY: 6,
    stickerCorner: 'top-right',
  },
  {
    id: 'p10',
    photo: '/assets/aistudio/733810519_122119246118808870_4806572910990244745_n_20441cd5.jpg',
    alt: 'Sweety seated in a festive red and gold salwar kameez with a red flower in her hair in a sunny courtyard',
    objectPosition: '50% 30%',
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
