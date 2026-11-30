export interface MasonryTile {
  id: string;
  photo: string;
  title: string;
  caption: string;
  date: string;
  aspectClass: string;
}

export const MASONRY_TILES: MasonryTile[] = [
  {
    id: 'm1',
    photo: '/photos/p1.jpg',
    title: 'Golden Balcony',
    caption: 'The smile that starts every good memory',
    date: 'Frame 01',
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'm2',
    photo: '/photos/p2.jpg',
    title: 'Morning Stillness',
    caption: 'Soft sunlight and quiet coffee talks',
    date: 'Frame 02',
    aspectClass: 'aspect-square',
  },
  {
    id: 'm3',
    photo: '/photos/p3.jpg',
    title: 'Rooftop Gold',
    caption: 'Laughing until evening faded to stars',
    date: 'Frame 03',
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'm4',
    photo: '/photos/p4.jpg',
    title: 'Sunday Marigolds',
    caption: 'Brightest bouquet in the whole market',
    date: 'Frame 04',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'm5',
    photo: '/photos/p5.jpg',
    title: 'Candlelit Wishes',
    caption: 'Every birthday wish written in light',
    date: 'Frame 05',
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'm6',
    photo: '/photos/p6.jpg',
    title: 'Coastal Breeze',
    caption: 'Salt air and unhurried afternoons',
    date: 'Frame 06',
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'm7',
    photo: '/photos/p7.jpg',
    title: 'Warm Horizon',
    caption: 'Where every ordinary hour turned luminous',
    date: 'Frame 07',
    aspectClass: 'aspect-square',
  },
  {
    id: 'm8',
    photo: '/photos/p8.jpg',
    title: 'Late Espresso',
    caption: 'Saving one last story for the road',
    date: 'Frame 08',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'm9',
    photo: '/photos/p9.jpg',
    title: 'Sunset Toasts',
    caption: 'Stay golden in every single season',
    date: 'Frame 09',
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'm10',
    photo: '/photos/p10.jpg',
    title: 'Fresh Blooms',
    caption: 'Collected sunshine in human form',
    date: 'Frame 10',
    aspectClass: 'aspect-square',
  },
  {
    id: 'm11',
    photo: '/photos/p11.jpg',
    title: 'Midnight Glow',
    caption: 'Still shining long after the candles',
    date: 'Frame 11',
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'm12',
    photo: '/photos/p12.jpg',
    title: 'By The Coast',
    caption: 'My favourite chapter yet',
    date: 'Frame 12',
    aspectClass: 'aspect-[4/3]',
  },
];

/**
 * Distributes tiles evenly across N masonry columns so every column has varied heights.
 */
export function distributeMasonryColumns(
  tiles: MasonryTile[],
  columnCount: number
): MasonryTile[][] {
  const safeCols = Math.max(1, Math.min(6, Math.round(columnCount)));
  const cols: MasonryTile[][] = Array.from({ length: safeCols }, () => []);
  tiles.forEach((tile, idx) => {
    cols[idx % safeCols].push(tile);
  });
  return cols;
}

/**
 * Splits a multi-word heading into word tokens with global sequential letter indices
 * so letter-by-letter animation never splits a word across lines mid-word.
 */
export interface LetterWordToken {
  word: string;
  letters: { char: string; index: number }[];
}

export function tokenizeHeadlineLetters(text: string): LetterWordToken[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  let cursor = 0;
  return words.map((word) => {
    const letters = Array.from(word).map((char) => {
      const token = { char, index: cursor };
      cursor += 1;
      return token;
    });
    return { word, letters };
  });
}

export const COLLAGE_CROSSFADE_DURATION_SEC = 0.55;

export function stepCollageIndex(
  currentIndex: number,
  delta: 1 | -1,
  total: number = MASONRY_TILES.length
): number {
  if (total <= 0) return 0;
  return (((currentIndex + delta) % total) + total) % total;
}

export interface CollageCrossfadeConfig {
  duration: number;
  initialScale: number;
  exitScale: number;
  ease: readonly [number, number, number, number];
}

export function getCollageCrossfadeConfig(
  reducedMotion: boolean
): CollageCrossfadeConfig {
  if (reducedMotion) {
    return {
      duration: 0.12,
      initialScale: 1,
      exitScale: 1,
      ease: [0.22, 1, 0.36, 1],
    };
  }

  return {
    duration: COLLAGE_CROSSFADE_DURATION_SEC,
    initialScale: 1.03,
    exitScale: 0.985,
    ease: [0.22, 1, 0.36, 1],
  };
}

