export interface MasonryTile {
  id: string;
  photo: string;
  alt: string;
  objectPosition?: string;
  title: string;
  caption: string;
  date: string;
  aspectClass: string;
}

export const MASONRY_TILES: MasonryTile[] = [
  {
    id: 'm1',
    photo: '/assets/aistudio/806350547_17988345156116111_3074326452183487169_n_e13b62b6.webp',
    alt: 'Three-panel outdoor photo strip of Sweety in pink kameez with bougainvillea flower and an orange-and-white cat on a bench',
    objectPosition: '50% 50%',
    title: 'Cat & Bougainvillea',
    caption: 'Sunny bench afternoon with a curious little companion',
    date: 'Frame 01',
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'm2',
    photo: '/assets/aistudio/801326416_17987870868116111_2767242430005145612_n_055f602c.webp',
    alt: 'Retro portrait of Sweety in crimson red saree with orange flower in hair beside a vintage Bengali cinema poster',
    objectPosition: '50% 28%',
    title: 'Cinema Nostalgia',
    caption: 'Classic crimson saree and timeless vintage charm',
    date: 'Frame 02',
    aspectClass: 'aspect-square',
  },
  {
    id: 'm3',
    photo: '/assets/aistudio/photo_2026-11-08_13-55-27_580c4c3f.jpg',
    alt: 'Couple portrait of Muktadir seated at a keyboard and Sweety standing beside him smiling in pink floral kameez',
    objectPosition: '50% 22%',
    title: 'Side By Side',
    caption: 'My favorite frame because both of us are in it',
    date: 'Frame 03',
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'm4',
    photo: '/assets/aistudio/810449065_122130468470808870_8662417658104766806_n_5e7177fc.jpg',
    alt: 'Sweety in red and gold salwar kameez laughing brightly beside her desk laptop',
    objectPosition: '50% 24%',
    title: 'Desk Day Laughs',
    caption: 'Brightest mid-laugh moment right by the laptop',
    date: 'Frame 04',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'm5',
    photo: '/assets/aistudio/733810519_122119246118808870_4806572910990244745_n_20441cd5.jpg',
    alt: 'Sweety seated outdoors in a red and gold salwar kameez with a red flower in her hair',
    objectPosition: '50% 30%',
    title: 'Crimson & Gold',
    caption: 'Every birthday wish wrapped in sunshine and warmth',
    date: 'Frame 05',
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'm6',
    photo: '/assets/aistudio/797841135_122128396406808870_5593753408357628516_n_f447c8f0.jpg',
    alt: 'Sweety in navy embroidered outfit with pink scrunchie reading a book next to book stacks',
    objectPosition: '50% 24%',
    title: 'Between The Pages',
    caption: 'Quiet bookstore pause surrounded by stories',
    date: 'Frame 06',
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'm7',
    photo: '/assets/aistudio/866027168_17996215575116111_8220254977838833992_n_ab08f039.webp',
    alt: 'Sweety in lilac floral outfit and striped hijab smiling beside a yellow-cheeked cockatiel on a desk',
    objectPosition: '50% 50%',
    title: 'Desk Companion',
    caption: 'Big smiles with your favorite feathered visitor',
    date: 'Frame 07',
    aspectClass: 'aspect-square',
  },
  {
    id: 'm8',
    photo: '/photos/p2.jpg',
    alt: 'Sweety in mustard yellow saree holding white and yellow flowers on a rainy evening',
    objectPosition: '50% 24%',
    title: 'Rainy Night Blooms',
    caption: 'Fresh flowers glowing softly under evening rain',
    date: 'Frame 08',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'm9',
    photo: '/assets/aistudio/photo_2026-12-03_10-45-21_9ae17d7e.jpg',
    alt: 'Sweety in navy blue embroidered dress standing in a sunlit open field beneath clear blue sky',
    objectPosition: '50% 40%',
    title: 'Under Blue Skies',
    caption: 'Open air, sunlit horizon, and effortless poise',
    date: 'Frame 09',
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'm10',
    photo: '/assets/aistudio/864149799_17996215599116111_251950500600360621_n_83a35e4a.webp',
    alt: 'Sweety in striped hijab leaning forward on her desk smiling affectionately at the cockatiel bird',
    objectPosition: '50% 45%',
    title: 'Sweetest Bond',
    caption: 'Pure joy looking down at your little bird buddy',
    date: 'Frame 10',
    aspectClass: 'aspect-square',
  },
  {
    id: 'm11',
    photo: '/assets/aistudio/706437046_122114645288808870_6806523539165364582_n_43411b67.jpg',
    alt: 'Sweety in pink and orange patterned dress tucking a red hibiscus flower behind her ear outdoors',
    objectPosition: '50% 22%',
    title: 'Hibiscus Glow',
    caption: 'Collected sunshine and garden blooms in one frame',
    date: 'Frame 11',
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'm12',
    photo: '/photos/p3.jpg',
    alt: 'Sweety in black embroidered saree sitting by the river terminal at pastel sunset',
    objectPosition: '50% 25%',
    title: 'Sunset Horizon',
    caption: 'Pastel river sky closing out my favorite chapter',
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

