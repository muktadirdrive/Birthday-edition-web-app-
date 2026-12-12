import { type MouseEvent, type ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { EditorialReveal, useEditorialPageActive } from './EditorialReveal';
import { MAGAZINE_TOC_ENTRIES } from '../utils/magazineBook';
import {
  MAGAZINE_PALETTE,
  MagazineAssetPlacement,
  createBackCoverGoldDust,
  createHeartPetalBursts,
  getMagazinePageTheme,
  isAllowedMagazineAsset,
  truncateLetterLinesToMaxWords,
} from '../utils/magazineVisuals';
import { buildTypewriterTimeline, evaluateTypewriterAt } from '../utils/coverLetter';

/* ============================================================================
 * CONFIG — Edit any magazine text, photo paths, or back-of-polaroid notes here
 * ========================================================================== */
export const MAGAZINE_CONFIG = {
  verticalEdgeLabel: 'THE AYSHA ISSUE · 20',
  cover: {
    photo: '/photos/p1.jpg',
    alt: 'Aysha wearing a pink saree and jasmine flowers on The Aysha Issue magazine cover',
    objectPosition: '50% 47%',
    eyebrow: 'BIRTHDAY EDITION · VOL. 20',
    mastheadLead: 'The ',
    mastheadScript: 'Aysha',
    mastheadTail: ' Issue',
    handwrittenLine: 'inside: 20 years of you',
    featureLabel: 'Collector’s Edition',
    featureCopy: 'Featuring the girl who owns my heart',
    pageTag: 'PAGE 01',
  },
  toc: {
    eyebrow: 'INSIDE THIS ISSUE',
    titleLead: 'TABLE OF ',
    titleScript: 'Contents',
    rightTitleLead: 'Visual ',
    rightTitleScript: 'Index',
    rightTag: 'VOL. 20 · ARCHIVE',
    pullQuote: 'Every page keeps a piece of your twentieth year.',
    marginNote: 'pick any chapter to flip right there',
    items: MAGAZINE_TOC_ENTRIES.map((entry) => ({
      ...entry,
      title:
        entry.page === 14
          ? 'A Letter To You'
          : entry.page === 18
          ? 'This Is Our Story'
          : entry.title,
    })),
    visualGrid: [
      {
        src: '/photos/p2.jpg',
        alt: 'Aysha in a mustard saree holding fresh white and yellow flowers in evening rain',
        objectPosition: '50% 25%',
        caption: '01 · Soft Glow',
        backNote: 'Golden hour looks like it was invented for you.',
      },
      {
        src: '/assets/aistudio/810449065_122130468470808870_8662417658104766806_n_5e7177fc.jpg',
        alt: 'Aysha in red and gold salwar kameez laughing brightly beside her laptop',
        objectPosition: '50% 24%',
        caption: '02 · Brightest Laugh',
        backNote: 'The smile that fixes every slow day.',
      },
      {
        src: '/assets/aistudio/photo_2026-12-09_13-37-13_bbc44a97.jpg',
        alt: 'Aysha in a shimmering pink saree, black sequined blouse, gold choker, and floral wrist gajra smiling under evening lights',
        objectPosition: '50% 35%',
        caption: '03 · Little Princess',
        backNote: 'My forever birthday girl.',
      },
      {
        src: '/assets/aistudio/photo_2026-11-29_10-34-56_c9e85f22.jpg',
        alt: 'Aysha in a black floral kameez and crimson dupatta smiling beside a brick wall and calm pond under tall green trees',
        objectPosition: '50% 62%',
        caption: '04 · Endless Joy',
        backNote: 'Still my favourite candid frame.',
      },
    ],
  },
  whosThatGirl: {
    eyebrow: 'CHAPTER 01 · COVER FEATURE',
    titleLead: 'WHO’S THAT ',
    titleScript: 'Girl?',
    spotlightPhoto: {
      src: '/assets/aistudio/801326416_17987870868116111_2767242430005145612_n_055f602c.webp',
      alt: 'Retro portrait of Aysha in a deep red saree with an orange flower in her hair beside a Bengali cinema poster',
      objectPosition: '50% 25%',
      caption: 'Spotlight · Chapter 20',
      backNote: 'That quiet glow before you started laughing.',
    },
    featurePhoto: {
      src: '/assets/aistudio/797841135_122128396406808870_5593753408357628516_n_f447c8f0.jpg',
      alt: 'Candid bookstore portrait of Aysha in a navy dress smiling softly while browsing stacks of books',
      objectPosition: '50% 24%',
      caption: 'Editorial Feature',
      backNote: 'Unfiltered grace, always.',
    },
    paragraph:
      'She walks into a quiet room and the whole atmosphere changes without her even trying. Aysha carries warmth in the smallest gestures—the way her eyes light up mid-story and the kindness she hands out effortlessly.',
    highlightPhrase: 'the way her eyes light up mid-story',
    pullQuote: 'Effortless grace, wild laughter, and quiet magic.',
    marginNoteLeft: 'always the brightest light in the room',
    marginNoteRight: 'tap photo for a note',
    meta: [
      { label: 'SIGNATURE VIBE', value: 'Warmth, humor & quiet magic' },
      { label: 'CHAPTER 20 WISH', value: 'Every dream catching up to her' },
    ],
  },
  fiveReasons: {
    eyebrow: 'CHAPTER 02 · LOVE NOTES',
    titleLead: '5 reasons you own ',
    titleScript: 'my heart…',
    reasons: [
      'Your laugh turns even the slowest days into my favourite memory.',
      'You notice the tiny details nobody else pauses long enough to see.',
      'Being beside you feels calm, exciting, and safe all at once.',
      'Your kindness comes naturally, without ever asking for applause.',
      'Simply put: life got infinitely brighter the day you arrived.',
    ],
    highlightIndex: 0,
    highlightPhrase: 'my favourite memory',
    polaroid: {
      eyebrow: 'SPECIAL SNAPSHOT',
      src: '/assets/aistudio/WhatsApp_Image_2026-12-09_at_1.36.29_PM_f6edd769.jpeg',
      alt: 'Aysha in a grey and blue floral saree holding a yellow book while smiling outdoors',
      objectPosition: '50% 42%',
      caption: 'Meet my birthday princess',
      backNote: 'Twenty looks impossibly lovely on you.',
    },
    pullQuote: 'Life got infinitely brighter the day you arrived.',
    marginNote: 'tap the polaroid to flip it over',
  },
  favouriteMemory: {
    eyebrow: 'CHAPTER 03 · SOUNDTRACK',
    titleLead: 'Favourite Memory ',
    titleScript: 'Of Us',
    description:
      'The music playing softly, city lights blurring past the window, and neither of us wanting the night to end.',
    highlightPhrase: 'neither of us wanting the night to end',
    track: {
      eyebrow: 'OUR SONG · ON REPEAT',
      title: 'Aysha Song',
      subtitle: 'Midnight Drive Mix',
      cover: '/assets/aistudio/864149799_17996215599116111_251950500600360621_n_83a35e4a.webp',
      coverAlt: 'Aysha leaning over her desk smiling lovingly at a cockatiel bird',
      coverObjectPosition: '50% 42%',
      duration: '03:18',
    },
    rightTitleLead: 'Frames I never ',
    rightTitleScript: 'want to lose',
    frames: [
      {
        src: '/assets/aistudio/photo_2026-11-08_13-55-27_580c4c3f.jpg',
        alt: 'Muktadir and Aysha smiling side by side at a desk indoors',
        objectPosition: '50% 22%',
        caption: 'Side by side with you',
        backNote: 'Still my favourite frame of the two of us.',
      },
      {
        src: '/photos/p6.jpg',
        alt: 'Aysha in pink saree seated on sunny green grass leaning her chin on her hand',
        objectPosition: '50% 25%',
        caption: 'Sunlit afternoon smiles',
        backNote: 'Warm sun & your brightest grin.',
      },
      {
        src: '/photos/p7.jpg',
        alt: 'Aysha in black saree taking a sunlit selfie on a river boat deck',
        objectPosition: '50% 22%',
        caption: 'Breeze on the river',
        backNote: 'Hours felt like five minutes here.',
      },
      {
        src: '/photos/p3.jpg',
        alt: 'Aysha in black embroidered saree sitting by the river terminal at pastel sunset',
        objectPosition: '50% 26%',
        caption: 'Our favourite evening',
        backNote: 'Wish I could replay this night.',
      },
    ],
    pullQuote: 'City lights, quiet song, your hand in mine.',
    marginNote: 'press play on our midnight track',
  },
  photoDump1: {
    eyebrow: 'CHAPTER 04 · SCRAPBOOK PART I',
    titleLead: 'PHOTO ',
    titleScript: 'Dump',
    mainPhoto: {
      src: '/assets/aistudio/photo_2026-12-09_13-37-05_fe420e43.jpg',
      alt: 'Aysha in a shimmering pink saree, black sequined blouse, and gold choker smiling beside a painted evening wall',
      objectPosition: '50% 42%',
      caption: 'Caught mid-laugh ♡',
      backNote: 'Zero bad angles, honestly unfair.',
    },
    quoteLine: '“zero bad angles, ever.”',
    rightPhotos: [
      {
        src: '/photos/p5.jpg',
        alt: 'Close-up portrait of Aysha in pink saree and gold jhumkas smiling by a stone arch',
        objectPosition: '50% 24%',
        caption: 'Sunshine',
        backNote: 'Pure morning warmth.',
      },
      {
        src: '/assets/aistudio/photo_2026-12-03_10-45-21_9ae17d7e.jpg',
        alt: 'Aysha in navy embroidered salwar kameez standing in an open field under clear blue sky',
        objectPosition: '50% 38%',
        caption: 'Main character',
        backNote: 'Always stealing the whole frame.',
      },
    ],
    noteBanner: 'Note to self: save every single photo like this forever ✨',
    pullQuote: 'Every candid frame beats a posed portrait.',
    marginNote: 'caught mid-laugh—my favourite sound',
  },
  photoDump2: {
    eyebrow: 'CHAPTER 04 · SCRAPBOOK PART II',
    titleLead: 'PHOTO DUMP ',
    titleScript: 'II',
    mainPhoto: {
      src: '/assets/aistudio/706437046_122114645288808870_6806523539165364582_n_43411b67.jpg',
      alt: 'Aysha outdoors in a patterned magenta kameez tucking a red hibiscus behind her ear',
      objectPosition: '50% 20%',
      caption: 'My favourite view',
      backNote: 'Looking at you never gets old.',
    },
    doodleNote: 'always radiant ☀️',
    rightPhotos: [
      {
        src: '/assets/aistudio/866027168_17996215575116111_8220254977838833992_n_ab08f039.webp',
        alt: 'Aysha in lilac attire and striped hijab smiling beside a yellow-cheeked cockatiel',
        objectPosition: '50% 48%',
        caption: 'Pure joy',
        backNote: 'Your eyes glow when you smile.',
      },
      {
        src: '/assets/aistudio/801326416_17987870868116111_2767242430005145612_n_055f602c.webp',
        alt: 'Vintage aesthetic portrait of Aysha in crimson saree with an orange flower in her hair',
        objectPosition: '50% 28%',
        caption: 'Iconic ✨',
        backNote: 'Saved in my camera roll forever.',
      },
    ],
    footerLine: 'Endlessly grateful for every chaotic, sweet frame with you.',
    pullQuote: 'Twenty years of being effortlessly unforgettable.',
    marginNote: 'still my favourite view in the world',
  },
  letterSpread: {
    eyebrow: 'CHAPTER 05 · FROM THE HEART',
    titleLead: 'A ',
    titleScript: 'Letter',
    titleTail: ' TO YOU',
    letterLines: [
      'Dearest Aysha,',
      '',
      'Every single year you grow into someone even kinder, braver, and brighter than before. Watching you smile over the smallest things is honestly my favourite sight in the entire world.',
      '',
      'Thank you for making ordinary afternoons feel like something worth remembering forever, and for bringing warmth into every space you step into.',
    ],
    psLine: 'P.S. Keep shining like you always do—you deserve the happiest year.',
    signature: '– Muktadir',
    rightEyebrow: 'FILMSTRIP MEMORIES',
    rightTitleLead: 'Caught on ',
    rightTitleScript: '35mm',
    filmPhotos: [
      {
        src: '/assets/aistudio/photo_2026-11-08_13-55-27_580c4c3f.jpg',
        alt: '35mm filmstrip frame of Muktadir and Aysha smiling side by side',
        objectPosition: '50% 22%',
        code: '01A',
        backNote: 'Twenty looks effortless on you.',
      },
      {
        src: '/assets/aistudio/810449065_122130468470808870_8662417658104766806_n_5e7177fc.jpg',
        alt: '35mm filmstrip frame of Aysha laughing brightly beside her desk laptop',
        objectPosition: '50% 22%',
        code: '02A',
        backNote: 'Golden hour & your brightest grin.',
      },
      {
        src: '/assets/aistudio/797841135_122128396406808870_5593753408357628516_n_f447c8f0.jpg',
        alt: '35mm filmstrip frame of Aysha reading quietly beside stacks of books',
        objectPosition: '50% 24%',
        code: '03A',
        backNote: 'An evening I never want to fade.',
      },
    ],
    pullQuote: 'Every ordinary afternoon turns golden beside you.',
    marginNote: '35mm keepsakes from our favourite days',
  },
  beyond: {
    eyebrow: 'CHAPTER 06 · FOR AYSHA',
    titleLead: 'Chapter 20 & ',
    titleScript: 'Beyond',
    leftParagraphs: [
      'Whenever life moves too fast, I hope you always look back at these pages and remember how deeply cherished you are—not just on your birthday, but on every quiet Tuesday in between.',
      'May this new chapter hand you loud laughter, gentle mornings, bold adventures, and every single wish you whisper before blowing out the candles.',
    ],
    highlightPhrase: 'not just on your birthday, but on every quiet Tuesday in between',
    rightEyebrow: 'THE PROMISE',
    rightParagraph:
      'I’m endlessly proud of the girl you are, and even luckier to cheer for you through every page still unwritten. Happy Birthday, my favourite person.',
    pullQuote: 'Every page still unwritten belongs to your joy.',
    marginNote: 'to many more chapters side by side',
    signoffLead: 'Always yours,',
    signoffName: 'Superman❌ Batman❌ Salman ✔️',
  },
  backCover: {
    eyebrow: 'THE AYSHA ISSUE · FINALE',
    titleLead: 'This is Your ',
    titleScript: 'story',
    subtitle: 'CRAFTED WITH LOVE FOR AYSHA',
    daysLabel: 'DAYS WITH YOU',
    daysCount: 244,
    signoff: 'to be continued…',
    readAgainLabel: 'Read again',
    tapHint: 'tap me',
    secretMessage: 'Happy 20th, Aysha. Thank you for being my favourite person.',
    pageTag: 'PAGE 18 / 18',
  },
} as const;

/* ============================================================================
 * ASSET_PLACEMENT — page -> asset -> { left, top, width, rotate } (% of page)
 * ========================================================================== */
export const ASSET_PLACEMENT: Record<string, Record<string, MagazineAssetPlacement>> = {
  p01: {
    flowerBr: {
      src: '/cover/flower-br.png',
      left: 86.5,
      top: 84,
      width: 18,
      rotate: 12,
      idleMotion: 'float',
      isCroppedCorner: true,
    },
    babysBreath: {
      src: '/cover/babys-breath.png',
      left: 83,
      top: 81.5,
      width: 9,
      rotate: -20,
      idleMotion: 'float',
      hideOnMobile: true,
    },
    heartClip: {
      src: '/cover/heart-clip.png',
      left: 46.5,
      top: 2.2,
      width: 7,
      rotate: -4,
      idleMotion: 'none',
    },
  },
  'p02-03': {
    paperclip: {
      src: '/birthday/paperclip.png',
      page: 'L',
      left: 86,
      top: 10.5,
      width: 7,
      rotate: 8,
      idleMotion: 'none',
    },
    pearlBow: {
      src: '/birthday/pearl-bow.png',
      page: 'R',
      left: 86,
      top: 86,
      width: 10,
      rotate: -6,
      idleMotion: 'none',
      hideOnMobile: true,
    },
  },
  'p04-05': {
    flowerTl: {
      src: '/cover/flower-tl.png',
      page: 'L',
      left: -6.5,
      top: -6,
      width: 14.5,
      rotate: -8,
      idleMotion: 'float',
      isCroppedCorner: true,
    },
    heartClip: {
      src: '/cover/heart-clip.png',
      page: 'R',
      left: 46.5,
      top: 2.5,
      width: 7,
      rotate: 4,
      idleMotion: 'none',
      hideOnMobile: true,
    },
  },
  'p06-07': {
    daisies: {
      src: '/birthday/daisies.png',
      page: 'L',
      left: 2.5,
      top: 85,
      width: 10,
      rotate: -6,
      idleMotion: 'float',
    },
    stampHeart: {
      src: '/birthday/stamp-heart.png',
      page: 'R',
      left: 86,
      top: 3.5,
      width: 9,
      rotate: 7,
      idleMotion: 'none',
      hideOnMobile: true,
    },
  },
  'p08-09': {
    vinylHeart: {
      src: '/birthday/vinyl-heart.png',
      page: 'L',
      left: 79,
      top: 47,
      width: 12,
      rotate: 0,
      idleMotion: 'spin',
    },
    starGold: {
      src: '/birthday/star-gold.png',
      page: 'L',
      left: 88,
      top: 5,
      width: 5,
      rotate: 8,
      idleMotion: 'none',
      hideOnMobile: true,
    },
  },
  'p10-11': {
    stickerHappyBirthday: {
      src: '/birthday/sticker-happy-birthday.png',
      page: 'L',
      left: 3,
      top: 83,
      width: 12,
      rotate: -6,
      idleMotion: 'none',
    },
    tapeBirthdayGirl: {
      src: '/birthday/tape-birthday-girl.png',
      page: 'R',
      left: 81,
      top: 2.5,
      width: 14,
      rotate: -4,
      idleMotion: 'none',
      hideOnMobile: true,
    },
  },
  'p12-13': {
    glassFlowers: {
      src: '/birthday/glass-flowers.png',
      page: 'L',
      left: 2,
      top: 1.5,
      width: 8.5,
      rotate: -6,
      idleMotion: 'float',
    },
    butterfly: {
      src: '/birthday/butterfly.png',
      page: 'R',
      left: 88,
      top: 82,
      width: 7.5,
      rotate: -6,
      idleMotion: 'butterfly',
      hideOnMobile: true,
    },
  },
  'p14-15': {
    tornPaperTr: {
      src: '/cover/torn-paper-tr.png',
      page: 'L',
      left: -6,
      top: -5.5,
      width: 13.5,
      rotate: -7,
      idleMotion: 'none',
      isCroppedCorner: true,
    },
    heartClip: {
      src: '/cover/heart-clip.png',
      page: 'L',
      left: 46.5,
      top: 20.5,
      width: 6.5,
      rotate: -3,
      idleMotion: 'none',
      hideOnMobile: true,
    },
    flowerBr: {
      src: '/cover/flower-br.png',
      page: 'R',
      left: 85.5,
      top: 83.5,
      width: 19,
      rotate: 8,
      idleMotion: 'float',
      isCroppedCorner: true,
      hideOnMobile: true,
    },
    babysBreath: {
      src: '/cover/babys-breath.png',
      page: 'R',
      left: 82,
      top: 81,
      width: 9.5,
      rotate: -14,
      idleMotion: 'float',
      hideOnMobile: true,
    },
  },
  'p16-17': {
    tornPaperBl: {
      src: '/cover/torn-paper-bl.png',
      page: 'L',
      left: -4,
      top: 80,
      width: 20,
      rotate: 6,
      idleMotion: 'none',
      isCroppedCorner: true,
    },
    starGold: {
      src: '/birthday/star-gold.png',
      page: 'R',
      left: 88,
      top: 4.5,
      width: 4,
      rotate: 7,
      idleMotion: 'none',
      hideOnMobile: true,
    },
  },
  p18: {
    gemHeart: {
      src: '/birthday/gem-heart.png',
      left: 43,
      top: 14,
      width: 14,
      rotate: 0,
      idleMotion: 'pulse',
    },
    starGold: {
      src: '/birthday/star-gold.png',
      left: 59,
      top: 14.5,
      width: 5,
      rotate: 12,
      idleMotion: 'none',
      hideOnMobile: true,
    },
  },
};

/* ============================================================================
 * Shared Typographic & Visual Primitives
 * ========================================================================== */

const FONT_PLAYFAIR = '"Playfair Display", Georgia, serif';
const FONT_SCRIPT = '"Dancing Script", cursive';
const FONT_TYPEWRITER = '"Special Elite", "Courier Prime", monospace';
const FONT_CAVEAT = '"Caveat", cursive';
const FONT_HOMEMADE = '"Homemade Apple", cursive';

interface MagazinePageProps {
  pageNumber: number;
  isPlayingTrack: boolean;
  onToggleTrack: () => void;
  onJumpToPage: (page: number) => void;
}

function PaperGrainOverlay({ pageNumber, isDark }: { pageNumber: number; isDark: boolean }) {
  const filterId = `mag-paper-grain-${pageNumber}`;
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full z-[4] opacity-[0.12] ${
        isDark ? 'mix-blend-screen' : 'mix-blend-multiply'
      }`}
    >
      <filter id={filterId}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.82"
          numOctaves="3"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${filterId})`} />
    </svg>
  );
}

function SpineCurlShadow({ side }: { side: 'none' | 'left' | 'right' }) {
  if (side === 'none') return null;
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 w-6 z-[6] ${
        side === 'right'
          ? 'right-0 bg-gradient-to-l from-[#1a0906]/10 via-[#1a0906]/03 to-transparent'
          : 'left-0 bg-gradient-to-r from-[#1a0906]/10 via-[#1a0906]/03 to-transparent'
      }`}
    />
  );
}

function VerticalEdgeLabel({
  side = 'left',
  dark = false,
}: {
  side?: 'left' | 'right';
  dark?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        fontFamily: FONT_TYPEWRITER,
        writingMode: 'vertical-rl',
      }}
      className={`pointer-events-none hidden md:flex items-center justify-center absolute top-1/2 -translate-y-1/2 z-[15] text-[10px] tracking-[0.3em] uppercase whitespace-nowrap ${
        dark ? 'text-[#f3e7d3]/40' : 'text-[#5a0f1c]/40'
      } ${side === 'left' ? 'left-2 rotate-180' : 'right-2'}`}
    >
      {MAGAZINE_CONFIG.verticalEdgeLabel}
    </div>
  );
}

function OutlinedBgNumeral({
  value,
  dark = false,
  className = '',
}: {
  value: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={{
        fontFamily: FONT_PLAYFAIR,
        WebkitTextStroke: dark
          ? '1.5px rgba(201, 162, 75, 0.9)'
          : '1.5px rgba(90, 15, 28, 0.85)',
        color: 'transparent',
      }}
      className={`pointer-events-none select-none absolute font-bold leading-none opacity-[0.08] z-[2] ${className}`}
    >
      {value}
    </span>
  );
}

function SpacedGoldLabel({
  children,
  light = false,
}: {
  children: string;
  light?: boolean;
}) {
  return (
    <p
      style={{
        fontFamily: FONT_TYPEWRITER,
        color: light ? MAGAZINE_PALETTE.gold : '#8d6718',
      }}
      className="text-[11px] sm:text-[12px] tracking-[0.3em] uppercase font-bold"
    >
      {children}
    </p>
  );
}

function SpreadHeadline({
  lead,
  scriptWord,
  tail = '',
  light = false,
  scriptColor,
}: {
  lead: string;
  scriptWord: string;
  tail?: string;
  light?: boolean;
  scriptColor?: string;
}) {
  const accent = scriptColor ?? (light ? MAGAZINE_PALETTE.gold : MAGAZINE_PALETTE.burgundy);
  return (
    <h3
      style={{
        fontFamily: FONT_PLAYFAIR,
        fontSize: 'clamp(40px, 3.1vw, 52px)',
        lineHeight: 0.95,
      }}
      className={`font-bold tracking-tight break-words ${
        light ? 'text-[#f3e7d3]' : 'text-[#231815]'
      }`}
    >
      {lead}
      <span
        style={{
          fontFamily: FONT_SCRIPT,
          fontSize: '1.26em',
          color: accent,
          lineHeight: 0.88,
        }}
        className="inline-block font-bold"
      >
        {scriptWord}
      </span>
      {tail}
    </h3>
  );
}

function HandwrittenHighlight({
  children,
  isActive,
  delay = 0.25,
  variant = 'marker',
}: {
  children: string;
  isActive: boolean;
  delay?: number;
  variant?: 'marker' | 'underline';
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const immediate = prefersReducedMotion;

  if (variant === 'underline') {
    return (
      <span className="relative inline-block whitespace-normal">
        <span className="relative z-10">{children}</span>
        <motion.svg
          viewBox="0 0 180 12"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute left-0 -bottom-0.5 w-full h-2.5 overflow-visible"
        >
          <motion.path
            d="M2 7 C46 10, 128 3, 178 7"
            fill="none"
            stroke="#e8b4b8"
            strokeWidth="4"
            strokeLinecap="round"
            initial={immediate ? { pathLength: 1, opacity: 0.65 } : { pathLength: 0, opacity: 0 }}
            animate={
              isActive || immediate
                ? { pathLength: 1, opacity: 0.65 }
                : { pathLength: 0, opacity: 0 }
            }
            transition={
              immediate
                ? { duration: 0.01 }
                : { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }
            }
          />
        </motion.svg>
      </span>
    );
  }

  return (
    <motion.span
      initial={
        immediate
          ? { backgroundSize: '100% 100%' }
          : { backgroundSize: '0% 100%' }
      }
      animate={
        isActive || immediate
          ? { backgroundSize: '100% 100%' }
          : { backgroundSize: '0% 100%' }
      }
      transition={
        immediate
          ? { duration: 0.01 }
          : { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }
      }
      style={{
        backgroundImage:
          'linear-gradient(rgba(232, 180, 184, 0.42), rgba(232, 180, 184, 0.42))',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'left center',
      }}
      className="box-decoration-clone px-1 py-0.5 rounded-[2px]"
    >
      {children}
    </motion.span>
  );
}

function PullQuote({
  text,
  light = false,
}: {
  text: string;
  light?: boolean;
}) {
  const quoteMarkColor = light ? MAGAZINE_PALETTE.gold : '#9c731d';
  return (
    <blockquote
      className={`relative pl-5 pr-2 py-1.5 border-l-2 ${
        light ? 'border-[#c9a24b]/65 text-[#f3e7d3]' : 'border-[#8d6718]/55 text-[#231815]'
      }`}
    >
      <span
        aria-hidden="true"
        style={{ fontFamily: FONT_PLAYFAIR, color: quoteMarkColor }}
        className="absolute -top-2 left-1 text-3xl sm:text-4xl leading-none select-none"
      >
        “
      </span>
      <p
        style={{ fontFamily: FONT_PLAYFAIR }}
        className="italic text-[18px] sm:text-[20px] leading-snug font-medium"
      >
        {text}
        <span
          aria-hidden="true"
          style={{ color: quoteMarkColor }}
          className="not-italic text-2xl leading-none ml-1 align-bottom"
        >
          ”
        </span>
      </p>
    </blockquote>
  );
}

function MarginNote({
  text,
  isActive,
  delay = 0.35,
  rotate = -2,
  arrowDirection = 'right',
  light = false,
  className = '',
  textSizeClass = 'text-[18px] sm:text-[19px]',
}: {
  text: string;
  isActive: boolean;
  delay?: number;
  rotate?: number;
  arrowDirection?: 'left' | 'right' | 'up' | 'down';
  light?: boolean;
  className?: string;
  textSizeClass?: string;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const immediate = prefersReducedMotion;

  const arrowPath =
    arrowDirection === 'up'
      ? 'M18 26 C14 16, 16 10, 20 4 M14 9 L20 3 L25 10'
      : arrowDirection === 'down'
      ? 'M14 4 C18 14, 16 20, 12 26 M7 21 L12 27 L18 21'
      : arrowDirection === 'left'
      ? 'M30 14 C20 8, 12 10, 4 14 M9 8 L3 14 L10 19'
      : 'M4 14 C14 8, 22 10, 30 14 M24 8 L31 14 L24 19';

  return (
    <motion.div
      aria-hidden="true"
      initial={
        immediate
          ? { clipPath: 'inset(0 0% 0 0)', opacity: 1 }
          : { clipPath: 'inset(0 100% 0 0)', opacity: 0.2 }
      }
      animate={
        isActive || immediate
          ? { clipPath: 'inset(0 0% 0 0)', opacity: 1 }
          : { clipPath: 'inset(0 100% 0 0)', opacity: 0.2 }
      }
      transition={
        immediate
          ? { duration: 0.01 }
          : { duration: 0.78, delay, ease: [0.22, 1, 0.36, 1] }
      }
      style={{
        fontFamily: FONT_CAVEAT,
        transform: `rotate(${rotate}deg)`,
        color: light ? '#f3e7d3' : MAGAZINE_PALETTE.brownNote,
      }}
      className={`inline-flex items-center gap-1.5 ${textSizeClass} leading-none font-semibold select-none ${className}`}
    >
      {arrowDirection === 'left' && (
        <svg viewBox="0 0 34 30" className="w-7 h-5 shrink-0 opacity-85" fill="none">
          <path
            d={arrowPath}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      <span>{text}</span>
      {arrowDirection !== 'left' && (
        <svg viewBox="0 0 34 30" className="w-7 h-5 shrink-0 opacity-85" fill="none">
          <path
            d={arrowPath}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </motion.div>
  );
}

function SilentAsset({
  placement,
  isActive,
  staggerIndex = 0,
}: {
  placement: MagazineAssetPlacement;
  isActive: boolean;
  staggerIndex?: number;
}) {
  const [hidden, setHidden] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  if (hidden || !isAllowedMagazineAsset(placement.src)) {
    return null;
  }

  const immediate = prefersReducedMotion;
  const delay = staggerIndex * 0.12;
  const idle = placement.idleMotion ?? 'none';

  const getAnimatePose = () => {
    if (!isActive && !immediate) {
      return { opacity: 0, scale: 0.78, rotate: placement.rotate - 4 };
    }
    if (immediate || idle === 'none') {
      return { opacity: 1, scale: 1, rotate: placement.rotate };
    }
    if (idle === 'spin') {
      return { opacity: 1, scale: 1, rotate: [placement.rotate, placement.rotate + 360] };
    }
    if (idle === 'butterfly') {
      return {
        opacity: 1,
        scale: [1, 1.03, 1],
        y: [0, -2.5, 0],
        rotate: [placement.rotate, placement.rotate + 3, placement.rotate],
      };
    }
    if (idle === 'pulse') {
      return {
        opacity: 1,
        scale: [1, 1.06, 1],
        rotate: placement.rotate,
      };
    }
    return {
      opacity: 1,
      scale: 1,
      y: [0, -2.5, 0],
      rotate: placement.rotate,
    };
  };

  const getTransition = () => {
    if (immediate) return { duration: 0.01 };
    const springIn = {
      type: 'spring' as const,
      stiffness: 240,
      damping: 18,
      delay,
    };

    if (idle === 'spin') {
      return {
        opacity: { duration: 0.35, delay },
        scale: springIn,
        rotate: {
          duration: 20,
          repeat: Infinity,
          ease: 'linear' as const,
        },
      };
    }

    if (idle === 'butterfly') {
      return {
        opacity: { duration: 0.35, delay },
        scale: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' as const, delay },
        y: { duration: 6, repeat: Infinity, ease: 'easeInOut' as const, delay },
        rotate: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' as const, delay },
      };
    }

    if (idle === 'pulse') {
      return {
        opacity: { duration: 0.4, delay },
        scale: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' as const, delay },
      };
    }

    if (idle === 'float') {
      return {
        opacity: { duration: 0.35, delay },
        scale: springIn,
        rotate: springIn,
        y: { duration: 6, repeat: Infinity, ease: 'easeInOut' as const, delay: delay + 0.3 },
      };
    }

    return springIn;
  };

  return (
    <motion.div
      aria-hidden="true"
      initial={
        immediate
          ? { opacity: 1, scale: 1, rotate: placement.rotate }
          : { opacity: 0, scale: 0.78, rotate: placement.rotate - 4 }
      }
      animate={getAnimatePose()}
      transition={getTransition()}
      style={{
        left: `${placement.left}%`,
        top: `${placement.top}%`,
        width: `${placement.width}%`,
      }}
      className={`pointer-events-none absolute z-[18] select-none ${
        placement.hideOnMobile ? 'hidden md:block' : 'block'
      }`}
    >
      {idle === 'pulse' && !immediate && (
        <span
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle, rgba(201,162,75,0.52) 0%, rgba(201,162,75,0) 70%)',
          }}
          className="pointer-events-none absolute -inset-4 rounded-full blur-md"
        />
      )}
      <img
        src={placement.src}
        alt=""
        loading="eager"
        draggable={false}
        onError={() => setHidden(true)}
        className="relative w-full h-auto object-contain drop-shadow-[0_6px_12px_rgba(24,10,8,0.28)]"
      />
    </motion.div>
  );
}

function SilentPhoto({
  src,
  alt,
  label,
  loading = 'lazy',
  sizes = '(max-width: 767px) 85vw, 42vw',
  objectPosition,
  className = '',
  imgClassName = '',
}: {
  src: string;
  alt: string;
  label?: string;
  loading?: 'lazy' | 'eager';
  sizes?: string;
  objectPosition?: string;
  className?: string;
  imgClassName?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`w-full h-full flex items-center justify-center bg-[#d9c3a0]/45 border border-dashed border-[#5a0f1c]/35 text-[#5a0f1c]/75 p-2 text-center ${className}`}
      >
        <span style={{ fontFamily: FONT_TYPEWRITER }} className="text-[11px]">
          {label || src}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      sizes={sizes}
      draggable={false}
      onError={() => setFailed(true)}
      style={objectPosition ? { objectPosition } : undefined}
      className={`w-full h-full object-cover ${imgClassName}`}
    />
  );
}

function FlippablePhotoCard({
  src,
  alt,
  caption,
  backNote,
  objectPosition,
  sizes,
  aspectClass = 'aspect-[4/3]',
  tiltDeg = 0,
  frameTone = 'cream',
  className = '',
  showTapCue = false,
  compactFrame = false,
}: {
  src: string;
  alt: string;
  caption?: string;
  backNote: string;
  objectPosition?: string;
  sizes?: string;
  aspectClass?: string;
  tiltDeg?: number;
  frameTone?: 'cream' | 'white';
  className?: string;
  showTapCue?: boolean;
  compactFrame?: boolean;
}) {
  const [flipped, setFlipped] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const bg = frameTone === 'cream' ? '#faf5ea' : '#FAF9F6';

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setFlipped((prev) => !prev);
      }}
      aria-pressed={flipped}
      aria-label={`${alt} — ${flipped ? 'tap to show photo' : 'tap to flip for handwritten note'}`}
      style={{ transform: `rotate(${tiltDeg}deg)` }}
      className={`group/polaroid relative block text-left perspective-1000 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9a24b] ${className}`}
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={
          prefersReducedMotion
            ? { duration: 0.01 }
            : { type: 'spring', stiffness: 220, damping: 22 }
        }
        className="relative w-full h-full preserve-3d"
      >
        {/* Front Face */}
        <div
          style={{ backgroundColor: bg }}
          className={`relative w-full h-full backface-hidden rounded-[3px] border border-[#231815]/15 shadow-[0_8px_18px_rgba(24,10,8,0.16)] flex flex-col ${
            compactFrame ? 'p-1.5 pb-1.5' : 'p-2 pb-2.5'
          }`}
        >
          <div className={`w-full ${aspectClass} overflow-hidden bg-[#d9c3a0]/40 flex-1 min-h-0`}>
            <SilentPhoto
              src={src}
              alt={alt}
              label={caption}
              objectPosition={objectPosition}
              sizes={sizes}
              imgClassName="transition-transform duration-300 group-hover/polaroid:scale-[1.03]"
            />
          </div>
          {caption && (
            <div className={`${compactFrame ? 'mt-1' : 'mt-1.5'} flex items-center justify-between gap-1 shrink-0`}>
              <p
                style={{ fontFamily: FONT_TYPEWRITER }}
                className="text-[11px] sm:text-[12px] text-[#231815]/85 truncate"
              >
                {caption}
              </p>
              {showTapCue && (
                <span
                  style={{ fontFamily: FONT_CAVEAT }}
                  className="text-[14px] text-[#5a0f1c]/70 shrink-0"
                >
                  tap ↻
                </span>
              )}
            </div>
          )}
        </div>

        {/* Back Face (handwritten note) */}
        <div
          style={{ backgroundColor: bg }}
          className="absolute inset-0 backface-hidden rotate-y-180 p-3.5 rounded-[3px] border border-[#c9a24b]/50 shadow-[0_8px_18px_rgba(24,10,8,0.18)] flex flex-col items-center justify-center text-center"
        >
          <span
            style={{ fontFamily: FONT_TYPEWRITER }}
            className="text-[10px] tracking-[0.26em] uppercase text-[#c9a24b] mb-2"
          >
            MEMORY NOTE
          </span>
          <p
            style={{ fontFamily: FONT_CAVEAT }}
            className="text-[21px] sm:text-[23px] leading-snug text-[#4a2c20]"
          >
            {backNote}
          </p>
          <span
            style={{ fontFamily: FONT_CAVEAT }}
            className="mt-2.5 text-[14px] text-[#5a0f1c]/70"
          >
            tap to flip back ↺
          </span>
        </div>
      </motion.div>
    </button>
  );
}

function EditorialBarcode({ light = false }: { light?: boolean }) {
  const stroke = light ? '#f3e7d3' : '#231815';
  const bars = [
    { x: 0, w: 2 },
    { x: 4, w: 1 },
    { x: 7, w: 3 },
    { x: 12, w: 1.5 },
    { x: 15, w: 2.5 },
    { x: 20, w: 1 },
    { x: 23, w: 2 },
    { x: 27, w: 3.5 },
    { x: 32, w: 1 },
    { x: 35, w: 2 },
    { x: 39, w: 1.5 },
    { x: 43, w: 3 },
    { x: 48, w: 1 },
    { x: 51, w: 2.5 },
    { x: 56, w: 1.5 },
    { x: 60, w: 2 },
  ];

  return (
    <div className="inline-flex flex-col items-start select-none" aria-hidden="true">
      <svg viewBox="0 0 64 22" className="w-16 h-5">
        {bars.map((bar, idx) => (
          <rect key={idx} x={bar.x} y={0} width={bar.w} height={20} fill={stroke} />
        ))}
      </svg>
      <span
        style={{ fontFamily: FONT_TYPEWRITER }}
        className={`text-[9px] tracking-[0.18em] leading-none mt-0.5 ${
          light ? 'text-[#f3e7d3]/75' : 'text-[#231815]/75'
        }`}
      >
        9 772026 020018
      </span>
    </div>
  );
}

function PageFolio({ pageNumber, isDark = false }: { pageNumber: number; isDark?: boolean }) {
  const isLeft = pageNumber % 2 === 0;
  return (
    <div
      style={{ fontFamily: FONT_TYPEWRITER }}
      className={`relative z-10 w-full mt-auto pt-2.5 flex items-center justify-between text-[10px] tracking-[0.22em] uppercase shrink-0 ${
        isDark ? 'text-[#f3e7d3]/65' : 'text-[#231815]/50'
      }`}
    >
      <span>{isLeft ? String(pageNumber).padStart(2, '0') : 'THE AYSHA ISSUE'}</span>
      <span>{isLeft ? 'VOL. 20 · EDITION' : String(pageNumber).padStart(2, '0')}</span>
    </div>
  );
}

function LetterHandHeartSvg({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 30" fill="none" aria-hidden="true" className={className}>
      <path
        d="M16 26.2C11.4 22.3 3.8 16.9 3.2 10.4C2.8 5.9 6.5 2.8 10.6 3.4C13.4 3.8 15.1 5.9 16 8.2C17.2 5.7 19.3 3.6 22.1 3.4C26.4 3.1 29.3 6.7 28.6 11C27.6 17.1 20.5 22.4 16 26.2Z"
        stroke="#5a0f1c"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MagazineLetterPage({ isActive }: { isActive: boolean }) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [skipped, setSkipped] = useState(false);
  const [clipFailed, setClipFailed] = useState(false);
  const [fittedFontPx, setFittedFontPx] = useState(17);
  const scrollViewportRef = useRef<HTMLDivElement | null>(null);
  const measureLayerRef = useRef<HTMLDivElement | null>(null);
  const immediate = prefersReducedMotion || skipped;

  const cappedLines = useMemo(
    () => truncateLetterLinesToMaxWords(MAGAZINE_CONFIG.letterSpread.letterLines, 110),
    []
  );

  const timeline = useMemo(
    () => buildTypewriterTimeline(cappedLines, 40, 140, 220),
    [cappedLines]
  );

  const [elapsedMs, setElapsedMs] = useState(() =>
    immediate ? timeline.totalDurationMs : 0
  );

  useEffect(() => {
    if (immediate) {
      setElapsedMs(timeline.totalDurationMs);
      return;
    }
    if (!isActive) return;

    let rafId = 0;
    const startDelay = window.setTimeout(() => {
      const startTime = performance.now();
      const tick = (now: number) => {
        const diff = now - startTime;
        if (diff >= timeline.totalDurationMs) {
          setElapsedMs(timeline.totalDurationMs);
          return;
        }
        setElapsedMs(diff);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }, 320);

    return () => {
      window.clearTimeout(startDelay);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isActive, immediate, timeline.totalDurationMs]);

  useLayoutEffect(() => {
    const scrollBox = scrollViewportRef.current;
    const ghost = measureLayerRef.current;
    if (!scrollBox || !ghost) return;

    const computeFit = () => {
      const availHeight = scrollBox.clientHeight;
      if (availHeight <= 20) return;

      const bodyNode = ghost.querySelector<HTMLElement>('[data-letter-measure-body]');
      const psNode = ghost.querySelector<HTMLElement>('[data-letter-measure-ps]');
      const sigNode = ghost.querySelector<HTMLElement>('[data-letter-measure-sig]');

      let chosen = 14;
      for (let size = 19; size >= 14; size -= 0.5) {
        if (bodyNode) bodyNode.style.fontSize = `${size}px`;
        if (psNode) psNode.style.fontSize = `${Math.max(15, Math.round(size * 1.1))}px`;
        if (sigNode) sigNode.style.fontSize = `${Math.max(20, Math.round(size * 1.48))}px`;

        if (ghost.scrollHeight <= availHeight + 1) {
          chosen = size;
          break;
        }
      }

      if (bodyNode) bodyNode.style.fontSize = `${chosen}px`;
      if (psNode) psNode.style.fontSize = `${Math.max(15, Math.round(chosen * 1.1))}px`;
      if (sigNode) sigNode.style.fontSize = `${Math.max(20, Math.round(chosen * 1.48))}px`;

      setFittedFontPx(chosen);
    };

    computeFit();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(computeFit);
    ro.observe(scrollBox);
    return () => ro.disconnect();
  }, [cappedLines, isActive]);

  const snapshot = useMemo(() => {
    if (immediate) {
      return evaluateTypewriterAt(timeline, timeline.totalDurationMs, 40);
    }
    if (!isActive && elapsedMs === 0) {
      return {
        visibleLines: cappedLines.map(() => ''),
        activeLineIndex: null,
        isComplete: false,
      };
    }
    return evaluateTypewriterAt(timeline, elapsedMs, 40);
  }, [immediate, isActive, elapsedMs, timeline, cappedLines]);

  const isComplete = immediate || snapshot.isComplete;
  const psFontPx = Math.max(15, Math.round(fittedFontPx * 1.1));
  const sigFontPx = Math.max(20, Math.round(fittedFontPx * 1.48));
  const clipAsset = ASSET_PLACEMENT['p14-15'].heartClip;

  return (
    <div className="relative z-10 w-full h-full flex flex-col justify-between px-[6%] pt-[3%] pb-[3%]">
      {/* Header block with side clearance from torn paper & Skip */}
      <div className="relative z-20 shrink-0">
        <div className="flex items-center justify-between gap-2 pl-[10%] sm:pl-[9%]">
          <SpacedGoldLabel light>{MAGAZINE_CONFIG.letterSpread.eyebrow}</SpacedGoldLabel>
          {!isComplete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSkipped(true);
                setElapsedMs(timeline.totalDurationMs);
              }}
              style={{ fontFamily: FONT_TYPEWRITER }}
              className="relative z-20 px-2.5 py-0.5 rounded-full border border-[#c9a24b]/60 text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-[#f3e7d3] hover:bg-[#c9a24b] hover:text-[#111111] transition-colors shrink-0"
            >
              Skip
            </button>
          )}
        </div>
        <div className="mt-0.5 mx-[8%] text-center sm:text-left">
          <h3
            style={{
              fontFamily: FONT_PLAYFAIR,
              fontSize: 'clamp(22px, min(2.45vw, 4.1vh), 37px)',
              lineHeight: 1.0,
            }}
            className="font-bold tracking-tight text-[#f3e7d3] whitespace-nowrap"
          >
            {MAGAZINE_CONFIG.letterSpread.titleLead}
            <span
              style={{
                fontFamily: FONT_SCRIPT,
                fontSize: '1.2em',
                color: MAGAZINE_PALETTE.gold,
                lineHeight: 0.9,
              }}
              className="inline-block font-bold"
            >
              {MAGAZINE_CONFIG.letterSpread.titleScript}
            </span>
            {MAGAZINE_CONFIG.letterSpread.titleTail}
          </h3>
        </div>
      </div>

      {/* Cream Letter Sheet pinned on Deep Wine: max-height 76%, >= 6% total empty space beneath */}
      <div className="relative z-10 w-full flex-1 min-h-0 max-h-[76%] mt-[4%] mb-[3%] flex items-center justify-center">
        <div
          style={{ backgroundColor: MAGAZINE_PALETTE.cream }}
          className="relative w-full h-full max-h-full rounded-[3px] px-4 pt-4 pb-3 sm:px-6 sm:pt-5 sm:pb-3.5 shadow-[0_16px_32px_rgba(12,2,5,0.45)] border border-[#c9a24b]/35 flex flex-col"
        >
          {/* Heart clip pinning top-center edge of the cream paper */}
          {!clipFailed && isAllowedMagazineAsset(clipAsset.src) && (
            <img
              src={clipAsset.src}
              alt=""
              aria-hidden="true"
              draggable={false}
              onError={() => setClipFailed(true)}
              style={{
                width: `${clipAsset.width}%`,
                transform: `translateX(-50%) rotate(${clipAsset.rotate}deg)`,
              }}
              className="hidden md:block pointer-events-none select-none absolute left-1/2 -top-[3.4%] min-w-[24px] max-w-[34px] h-auto z-20 drop-shadow-[0_4px_8px_rgba(12,2,5,0.35)]"
            />
          )}

          {/* Subtle aged paper shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 shadow-[inset_0_0_24px_rgba(90,15,28,0.1)]"
          />

          {/* Scroll-fallback viewport for auto-fitted letter */}
          <div
            ref={scrollViewportRef}
            className="relative z-10 flex-1 min-h-0 overflow-y-auto pr-1 [scrollbar-width:thin] [scrollbar-color:#c9a24b_transparent]"
          >
            <div className="relative grid">
              {/* Complete invisible letter rendered first for stable size & auto-fit measurement */}
              <div
                ref={measureLayerRef}
                aria-hidden="true"
                className="col-start-1 row-start-1 opacity-0 select-none pointer-events-none"
              >
                <div
                  data-letter-measure-body=""
                  style={{
                    fontFamily: FONT_TYPEWRITER,
                    fontSize: `${fittedFontPx}px`,
                    lineHeight: 1.6,
                  }}
                  className="text-[#231815]"
                >
                  {cappedLines.map((line, i) =>
                    line === '' ? (
                      <div key={`g-gap-${i}`} className="h-[0.45em]" />
                    ) : (
                      <p key={`g-line-${i}`} className="m-0">
                        {line}
                      </p>
                    )
                  )}
                </div>
                <p
                  data-letter-measure-ps=""
                  style={{ fontFamily: FONT_CAVEAT, fontSize: `${psFontPx}px` }}
                  className="mt-2 text-[#5a0f1c] leading-snug"
                >
                  {MAGAZINE_CONFIG.letterSpread.psLine}
                </p>
                <div className="mt-1 flex items-center justify-end gap-2">
                  <span
                    data-letter-measure-sig=""
                    style={{ fontFamily: FONT_SCRIPT, fontSize: `${sigFontPx}px` }}
                    className="text-[#5a0f1c] leading-none"
                  >
                    {MAGAZINE_CONFIG.letterSpread.signature}
                  </span>
                  <LetterHandHeartSvg className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>

              {/* Live typewriter overlay */}
              <div className="col-start-1 row-start-1 flex flex-col justify-between">
                <div
                  data-testid="magazine-letter-body"
                  style={{
                    fontFamily: FONT_TYPEWRITER,
                    fontSize: `${fittedFontPx}px`,
                    lineHeight: 1.6,
                  }}
                  className="text-[#231815]"
                >
                  {cappedLines.map((sourceLine, idx) => {
                    if (sourceLine === '') {
                      return <div key={`gap-${idx}`} className="h-[0.45em]" />;
                    }
                    const visible = snapshot.visibleLines[idx] ?? '';
                    const showCursor = !isComplete && snapshot.activeLineIndex === idx;
                    return (
                      <p key={`line-${idx}`} className="m-0 min-h-[1.6em]">
                        <span>{visible}</span>
                        {showCursor && (
                          <motion.span
                            aria-hidden="true"
                            animate={{ opacity: [1, 0, 1] }}
                            transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }}
                            className="inline-block w-[2px] h-[1em] ml-0.5 align-middle bg-[#5a0f1c]"
                          />
                        )}
                      </p>
                    );
                  })}
                </div>

                <motion.div
                  initial={immediate ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
                  animate={isComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
                  transition={
                    immediate ? { duration: 0.01 } : { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
                  }
                >
                  <p
                    style={{ fontFamily: FONT_CAVEAT, fontSize: `${psFontPx}px` }}
                    className="mt-2 text-[#5a0f1c] leading-snug"
                  >
                    {MAGAZINE_CONFIG.letterSpread.psLine}
                  </p>
                  <div className="mt-1 flex items-center justify-end gap-2">
                    <span
                      style={{ fontFamily: FONT_SCRIPT, fontSize: `${sigFontPx}px` }}
                      className="text-[#5a0f1c] leading-none"
                    >
                      {MAGAZINE_CONFIG.letterSpread.signature}
                    </span>
                    <LetterHandHeartSvg className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <PageFolio pageNumber={14} isDark />
    </div>
  );
}

function FlippableFilmFrame({
  src,
  alt,
  objectPosition = '50% 24%',
  code,
  backNote,
}: {
  src: string;
  alt: string;
  objectPosition?: string;
  code: string;
  backNote: string;
}) {
  const [flipped, setFlipped] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setFlipped((prev) => !prev);
      }}
      aria-pressed={flipped}
      aria-label={`${alt} (${code}) — ${flipped ? 'tap to show photo' : 'tap for memory note'}`}
      className="relative block cursor-pointer h-full max-w-full aspect-[4/3] mx-auto perspective-1000 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#c9a24b]"
    >
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={
          prefersReducedMotion
            ? { duration: 0.01 }
            : { type: 'spring', stiffness: 220, damping: 22 }
        }
        className="relative w-full h-full preserve-3d"
      >
        <div className="relative w-full h-full backface-hidden overflow-hidden border border-[#f3e7d3]/30 rounded-[1px] bg-[#1b1412]">
          <SilentPhoto
            src={src}
            alt={alt}
            label={code}
            sizes="(max-width: 767px) 55vw, 22vw"
            objectPosition={objectPosition}
            imgClassName="object-cover contrast-[1.05]"
          />
          <span
            style={{ fontFamily: FONT_TYPEWRITER }}
            className="pointer-events-none absolute bottom-1 right-1.5 text-[9px] tracking-[0.16em] text-[#c9a24b]/85 bg-[#120d0c]/70 px-1 rounded-[1px]"
          >
            {code}
          </span>
        </div>

        <div className="absolute inset-0 backface-hidden rotate-y-180 bg-[#f3e7d3] border border-[#c9a24b]/60 rounded-[1px] px-1.5 py-1 overflow-hidden flex flex-col items-center justify-center text-center">
          <span
            style={{ fontFamily: FONT_TYPEWRITER }}
            className="text-[7px] sm:text-[8px] tracking-[0.18em] uppercase text-[#8d6718] leading-none mb-0.5 shrink-0"
          >
            {code}
          </span>
          <p
            style={{ fontFamily: FONT_CAVEAT, fontSize: 'clamp(11px, 1.85vh, 16px)' }}
            className="leading-[1.1] text-[#4a2c20] max-w-full"
          >
            {backNote}
          </p>
        </div>
      </motion.div>
    </button>
  );
}

function MagazineBackCoverPage({
  isActive,
  onJumpToPage,
  renderSurfaceChrome,
}: {
  isActive: boolean;
  onJumpToPage: (page: number) => void;
  renderSurfaceChrome: () => ReactNode;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [hasTappedHeart, setHasTappedHeart] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [heartFailed, setHeartFailed] = useState(false);

  const targetDays = MAGAZINE_CONFIG.backCover.daysCount;
  const [displayDays, setDisplayDays] = useState(() =>
    prefersReducedMotion ? targetDays : 0
  );

  const goldDust = useMemo(() => createBackCoverGoldDust(20), []);
  const burstParticles = useMemo(() => createHeartPetalBursts(15), []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayDays(targetDays);
      return;
    }
    if (!isActive) return;

    let rafId = 0;
    const durationMs = 1800;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayDays(Math.round(targetDays * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isActive, prefersReducedMotion, targetDays]);

  const handleGemHeartClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setHasTappedHeart(true);
    setBurstKey((k) => k + 1);
    setNoteOpen(true);
  };

  const gemPlacement = ASSET_PLACEMENT.p18.gemHeart;

  return (
    <div
      data-magazine-page="18"
      style={{ backgroundColor: MAGAZINE_PALETTE.black, color: MAGAZINE_PALETTE.gold }}
      className="relative w-full h-full overflow-hidden"
    >
      {renderSurfaceChrome()}

      {/* Thin gold double-line frame inset 3% from edges (opacity 0.35) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[3%] z-[8] opacity-[0.35] border border-[#c9a24b]"
      >
        <div className="absolute inset-[4px] border border-[#c9a24b]" />
      </div>

      {/* ~20 subtle gold dust particles drifting upward */}
      {!prefersReducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[7] overflow-hidden">
          {goldDust.map((p) => (
            <motion.span
              key={p.id}
              initial={{ opacity: 0, y: 0, x: 0 }}
              animate={
                isActive
                  ? {
                      opacity: [0, p.opacity, p.opacity * 0.85, 0],
                      y: [0, -85],
                      x: [0, p.driftX],
                    }
                  : { opacity: 0 }
              }
              transition={{
                duration: p.durationSec,
                delay: p.delaySec,
                repeat: Infinity,
                ease: 'easeOut',
              }}
              style={{
                left: `${p.leftPct}%`,
                top: `${p.startTopPct}%`,
                width: `${p.sizePx}px`,
                height: `${p.sizePx}px`,
                backgroundColor: MAGAZINE_PALETTE.gold,
              }}
              className="absolute rounded-full"
            />
          ))}
        </div>
      )}

      {/* Optional subtle gold star near gem heart */}
      <SilentAsset
        placement={ASSET_PLACEMENT.p18.starGold}
        isActive={isActive}
        staggerIndex={1}
      />

      {/* 5–9%: Eyebrow */}
      <div className="absolute top-[5%] h-[4%] inset-x-[6%] z-10 flex items-center justify-center text-center">
        <SpacedGoldLabel light>{MAGAZINE_CONFIG.backCover.eyebrow}</SpacedGoldLabel>
      </div>

      {/* 14–26%: Interactive Gem Heart + Heartbeat glow + burst container */}
      <div className="absolute top-[14%] h-[12%] inset-x-0 z-20 flex items-center justify-center">
        <div className="relative h-full flex items-center justify-center" style={{ width: `${gemPlacement.width}%` }}>
          {/* Bursting hearts and rose petals on tap */}
          <AnimatePresence>
            {burstKey > 0 && !prefersReducedMotion && (
              <div
                key={burstKey}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible z-30"
              >
                {burstParticles.map((item) => (
                  <motion.span
                    key={item.id}
                    initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                    animate={{
                      opacity: [1, 0.95, 0],
                      x: item.dx,
                      y: item.dy,
                      scale: [0.4, item.scale, item.scale * 0.85],
                      rotate: item.rotate,
                    }}
                    transition={{
                      duration: 1.5,
                      delay: item.delay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ color: item.color }}
                    className="absolute"
                  >
                    {item.kind === 'heart' ? (
                      <svg viewBox="0 0 16 16" className="w-3 h-3 fill-current">
                        <path d="M8 14s-5.5-3.6-6.7-7.1C.4 4.2 2.4 2 4.8 2c1.4 0 2.6.8 3.2 2 .6-1.2 1.8-2 3.2-2 2.4 0 4.4 2.2 3.5 4.9C13.5 10.4 8 14 8 14z" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 14 14" className="w-2.5 h-2.5 fill-current">
                        <path d="M7 1C10 3.5 12 7 9.5 11.2C7.8 13.3 4.2 12.8 3.2 10.4C2 7.5 4 3.5 7 1Z" />
                      </svg>
                    )}
                  </motion.span>
                ))}
              </div>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            data-testid="back-cover-gem-heart"
            onClick={handleGemHeartClick}
            aria-label="Tap gem heart for a hidden birthday note"
            animate={
              prefersReducedMotion || !isActive
                ? { scale: 1 }
                : { scale: [1, 1.06, 1] }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 2, repeat: Infinity, ease: 'easeInOut' }
            }
            className="relative h-full w-full flex items-center justify-center rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c9a24b]"
          >
            {!prefersReducedMotion && (
              <span
                aria-hidden="true"
                style={{
                  background:
                    'radial-gradient(circle, rgba(201,162,75,0.52) 0%, rgba(201,162,75,0) 70%)',
                }}
                className="pointer-events-none absolute -inset-3 rounded-full blur-md"
              />
            )}
            {!heartFailed && isAllowedMagazineAsset(gemPlacement.src) && (
              <img
                src={gemPlacement.src}
                alt="Gold gem heart"
                draggable={false}
                onError={() => setHeartFailed(true)}
                className="relative max-h-full max-w-full w-auto h-auto object-contain drop-shadow-[0_6px_14px_rgba(201,162,75,0.35)]"
              />
            )}
          </motion.button>
        </div>
      </div>

      {/* Tap me hint (hides permanently after first tap) */}
      {!hasTappedHeart && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[26.8%] inset-x-0 z-10 flex justify-center"
        >
          <span
            style={{ fontFamily: FONT_CAVEAT }}
            className="text-[14px] sm:text-[15px] text-[#f3e7d3]/70 leading-none"
          >
            {MAGAZINE_CONFIG.backCover.tapHint}
          </span>
        </div>
      )}

      {/* 36–50%: Headline ("This is our story") */}
      <div className="absolute top-[36%] h-[14%] inset-x-[6%] z-10 flex items-center justify-center text-center">
        <h3
          style={{
            fontFamily: FONT_PLAYFAIR,
            fontSize: 'clamp(26px, min(3.1vw, 5.4vh), 48px)',
            lineHeight: 0.96,
          }}
          className="italic font-semibold text-[#c9a24b]"
        >
          {MAGAZINE_CONFIG.backCover.titleLead}
          <span
            style={{ fontFamily: FONT_SCRIPT, fontSize: '1.24em' }}
            className="not-italic text-[#f3e7d3] px-1"
          >
            {MAGAZINE_CONFIG.backCover.titleScript}
          </span>
        </h3>
      </div>

      {/* 52–56%: Subtitle */}
      <div className="absolute top-[52%] h-[4%] inset-x-[6%] z-10 flex items-center justify-center text-center">
        <p
          style={{ fontFamily: FONT_TYPEWRITER }}
          className="text-[10px] sm:text-[12px] tracking-[0.26em] text-[#f3e7d3]/80 uppercase"
        >
          {MAGAZINE_CONFIG.backCover.subtitle}
        </p>
      </div>

      {/* 60–68%: DAYS WITH YOU counter */}
      <div className="absolute top-[58%] h-[10%] inset-x-[6%] z-10 flex flex-col items-center justify-center text-center">
        <span
          style={{ fontFamily: FONT_TYPEWRITER, color: MAGAZINE_PALETTE.gold }}
          className="text-[9px] sm:text-[10px] tracking-[0.3em] uppercase"
        >
          {MAGAZINE_CONFIG.backCover.daysLabel}
        </span>
        <span
          data-testid="back-cover-days-count"
          style={{
            fontFamily: FONT_PLAYFAIR,
            fontSize: 'clamp(24px, min(3.8vw, 5.6vh), 52px)',
            lineHeight: 1.0,
          }}
          className="font-bold text-[#f3e7d3] tabular-nums"
        >
          {displayDays}
        </span>
      </div>

      {/* 72–80%: Homemade Apple sign-off + Read again button */}
      <div className="absolute top-[71.5%] h-[11%] inset-x-[6%] z-20 flex flex-col items-center justify-center gap-1 text-center">
        <div className="inline-flex items-center gap-1.5 -rotate-2">
          <span
            style={{ fontFamily: FONT_HOMEMADE, color: MAGAZINE_PALETTE.gold }}
            className="text-[13px] sm:text-[16px] leading-none"
          >
            {MAGAZINE_CONFIG.backCover.signoff}
          </span>
          <svg
            viewBox="0 0 28 16"
            fill="none"
            aria-hidden="true"
            className="w-5 h-3.5 text-[#c9a24b] shrink-0"
          >
            <path
              d="M2 8C2 4.8 5.2 3.2 8.2 5.4C10.8 7.3 13.2 10.6 15.8 10.6C18.8 10.6 21 8.8 21 6.2C21 3.8 18.2 2.8 16 4.4C13.6 6.2 11.4 10.6 8.2 10.6C5 10.6 2 11.2 2 8Z"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onJumpToPage(1);
          }}
          style={{ fontFamily: FONT_TYPEWRITER }}
          className="px-3 py-0.5 rounded-full border border-[#c9a24b]/65 text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-[#c9a24b] hover:bg-[#c9a24b] hover:text-[#111111] transition-colors cursor-pointer"
        >
          {MAGAZINE_CONFIG.backCover.readAgainLabel}
        </button>
      </div>

      {/* 82–86%: Thin gold divider line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[84%] inset-x-[6%] h-px z-10 bg-[#c9a24b]/30"
      />

      {/* 88–96%: Footer row */}
      <div className="absolute top-[87.5%] bottom-[3.5%] inset-x-[6%] z-10 flex items-end justify-between">
        <EditorialBarcode light />
        <span
          style={{ fontFamily: FONT_TYPEWRITER }}
          className="text-[10px] sm:text-[11px] tracking-[0.2em] text-[#c9a24b]/85"
        >
          {MAGAZINE_CONFIG.backCover.pageTag}
        </span>
      </div>

      {/* Secret Cream Torn-Paper Note (lower middle, tap outside to close) */}
      <AnimatePresence>
        {noteOpen && (
          <>
            <button
              type="button"
              data-testid="back-cover-secret-backdrop"
              aria-label="Close secret note"
              onClick={(e) => {
                e.stopPropagation();
                setNoteOpen(false);
              }}
              className="absolute inset-0 z-[35] bg-[#090807]/68 backdrop-blur-[1.5px] cursor-default"
            />
            <motion.div
              role="dialog"
              aria-label="Secret birthday note"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute top-[55.5%] bottom-[12%] inset-x-[10%] z-[36] flex items-center justify-center"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  backgroundColor: MAGAZINE_PALETTE.cream,
                  clipPath:
                    'polygon(1% 3%, 8% 0%, 17% 2%, 28% 0%, 42% 3%, 55% 0%, 68% 2%, 82% 0%, 93% 3%, 99% 1%, 98% 24%, 100% 52%, 98% 79%, 99% 97%, 90% 100%, 76% 97%, 62% 100%, 48% 97%, 31% 100%, 16% 97%, 3% 100%, 0% 82%, 2% 54%, 0% 26%)',
                }}
                className="pointer-events-auto relative max-w-[320px] px-5 py-4 shadow-[0_18px_40px_rgba(0,0,0,0.68)] border border-[#c9a24b]/45 -rotate-1 text-center"
              >
                <p
                  data-testid="back-cover-secret-text"
                  style={{
                    fontFamily: FONT_TYPEWRITER,
                    fontSize: 'clamp(15px, min(1.5vw, 2.8vh), 18px)',
                    lineHeight: 1.5,
                  }}
                  className="text-[#231815]"
                >
                  {MAGAZINE_CONFIG.backCover.secretMessage}
                </p>
                <span
                  style={{ fontFamily: FONT_CAVEAT }}
                  className="block mt-1.5 text-[13px] text-[#5a0f1c]/75"
                >
                  tap outside to close
                </span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
 * Main Magazine Page Renderer (18 Pages)
 * ========================================================================== */
export function MagazinePageContent({
  pageNumber,
  isPlayingTrack,
  onToggleTrack,
  onJumpToPage,
}: MagazinePageProps) {
  const isActive = useEditorialPageActive();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const theme = getMagazinePageTheme(pageNumber);

  const renderSurfaceChrome = () => (
    <>
      <PaperGrainOverlay pageNumber={pageNumber} isDark={theme.isDark} />
      <SpineCurlShadow side={theme.spineSide} />
    </>
  );

  switch (pageNumber) {
    /* ------------------------------------------------------------------------
     * PAGE 01: FRONT COVER (3 strict non-overlapping zones: A 4-26%, B 27-70%, C 72-96%)
     * ---------------------------------------------------------------------- */
    case 1:
      return (
        <div
          data-magazine-page="1"
          style={{ backgroundColor: theme.bgHex, color: theme.textHex }}
          className="relative w-full h-full overflow-hidden"
        >
          {/* Hero photo: centered on face (50% 47%), ~0.9 brightness, no blur, no full burgundy wash */}
          <div className="absolute inset-0 z-0">
            <SilentPhoto
              src={MAGAZINE_CONFIG.cover.photo}
              alt={MAGAZINE_CONFIG.cover.alt}
              label="Cover Portrait"
              loading="eager"
              sizes="(max-width: 767px) 92vw, 480px"
              objectPosition={MAGAZINE_CONFIG.cover.objectPosition}
              imgClassName="object-cover brightness-[0.9]"
            />
          </div>

          {/* Only two edge gradients (top 0-26%, bottom 66-100%) + soft vignette <= 0.25 */}
          <div
            aria-hidden="true"
            style={{
              background:
                'linear-gradient(180deg, rgba(90,15,28,0.85) 0%, rgba(90,15,28,0) 100%)',
            }}
            className="pointer-events-none absolute top-0 left-0 right-0 h-[26%] z-[1]"
          />
          <div
            aria-hidden="true"
            style={{
              background:
                'linear-gradient(0deg, rgba(61,10,20,0.92) 0%, rgba(61,10,20,0) 100%)',
            }}
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-[34%] z-[1]"
          />
          <div
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(ellipse at 50% 47%, rgba(0,0,0,0) 54%, rgba(24,4,8,0.24) 100%)',
            }}
            className="pointer-events-none absolute inset-0 z-[1]"
          />

          {renderSurfaceChrome()}

          {/* Assets: heart-clip on Zone A badge, babys-breath tucked behind flower-br in bottom-right */}
          <SilentAsset placement={ASSET_PLACEMENT.p01.heartClip} isActive={isActive} staggerIndex={0} />
          <SilentAsset placement={ASSET_PLACEMENT.p01.babysBreath} isActive={isActive} staggerIndex={1} />
          <SilentAsset placement={ASSET_PLACEMENT.p01.flowerBr} isActive={isActive} staggerIndex={2} />

          {/* ZONE A (4–26%): Badge (5–11%) + Single-line Masthead (13–25%) */}
          <EditorialReveal
            variant="text"
            delayMs={40}
            className="absolute top-[5%] h-[6%] inset-x-[5%] z-10 flex items-center justify-center"
          >
            <div className="inline-block border-t border-b border-[#c9a24b]/55 px-3 sm:px-4 py-0.5 bg-[#3d0a14]/35">
              <p
                style={{ fontFamily: FONT_TYPEWRITER, color: MAGAZINE_PALETTE.gold }}
                className="text-[9px] sm:text-[11px] tracking-[0.28em] uppercase font-bold whitespace-nowrap"
              >
                {MAGAZINE_CONFIG.cover.eyebrow}
              </p>
            </div>
          </EditorialReveal>

          <EditorialReveal
            variant="text"
            delayMs={60}
            className="absolute top-[13%] h-[12%] inset-x-[5%] z-10 flex items-center justify-center text-center"
          >
            <h2
              style={{
                fontFamily: FONT_PLAYFAIR,
                fontSize: 'clamp(26px, min(3.2vw, 6.2vh), 44px)',
                lineHeight: 0.95,
              }}
              className="max-w-full font-bold tracking-tight text-[#f3e7d3] whitespace-nowrap drop-shadow-[0_4px_16px_rgba(12,2,4,0.6)]"
            >
              {MAGAZINE_CONFIG.cover.mastheadLead}
              <span
                style={{
                  fontFamily: FONT_SCRIPT,
                  fontSize: '1.25em',
                  color: MAGAZINE_PALETTE.gold,
                }}
                className="inline-block font-bold px-1"
              >
                {MAGAZINE_CONFIG.cover.mastheadScript}
              </span>
              {MAGAZINE_CONFIG.cover.mastheadTail}
            </h2>
          </EditorialReveal>

          {/* ZONE B (27–70%): COMPLETELY CLEAR OF TEXT AND ASSETS */}

          {/* ZONE C (72–96%): Handwritten line (73–80%), gold rule (85%), footer row (88–96%) */}
          <EditorialReveal
            variant="text"
            delayMs={110}
            className="absolute top-[73%] h-[7%] left-[6%] right-[24%] z-10 flex items-center"
          >
            <p
              style={{
                fontFamily: FONT_CAVEAT,
                transform: 'rotate(-3deg)',
                fontSize: 'clamp(19px, min(2.1vw, 3.6vh), 28px)',
              }}
              className="text-[#e8b4b8] leading-none whitespace-nowrap drop-shadow-[0_2px_8px_rgba(12,2,4,0.65)]"
            >
              {MAGAZINE_CONFIG.cover.handwrittenLine}
            </p>
          </EditorialReveal>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[85%] left-[6%] right-[6%] h-px z-10 bg-[#f3e7d3]/30"
          />

          <EditorialReveal
            variant="text"
            delayMs={130}
            className="absolute top-[87.5%] bottom-[3.5%] left-[6%] right-[6%] pr-[24%] z-10 flex items-end justify-between gap-2"
          >
            <div className="bg-[#f3e7d3] text-[#231815] px-1.5 py-1 rounded-[2px] shadow-md shrink-0">
              <EditorialBarcode />
            </div>

            <div className="text-right min-w-0">
              <p
                style={{ fontFamily: FONT_PLAYFAIR }}
                className="italic text-[13px] sm:text-[16px] text-[#c9a24b] leading-tight whitespace-nowrap"
              >
                {MAGAZINE_CONFIG.cover.featureLabel}
              </p>
              <p
                style={{ fontFamily: FONT_TYPEWRITER }}
                className="text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-[#f3e7d3]/90 leading-tight whitespace-nowrap"
              >
                {MAGAZINE_CONFIG.cover.pageTag}
              </p>
            </div>
          </EditorialReveal>
        </div>
      );

    /* ------------------------------------------------------------------------
     * PAGE 02: TABLE OF CONTENTS (Cream #f3e7d3)
     * ---------------------------------------------------------------------- */
    case 2:
      return (
        <div
          data-magazine-page="2"
          style={{ backgroundColor: theme.bgHex, color: theme.textHex }}
          className="relative w-full h-full overflow-x-hidden overflow-y-auto md:overflow-hidden p-5 sm:p-7 flex flex-col justify-between"
        >
          {renderSurfaceChrome()}
          <SilentAsset
            placement={ASSET_PLACEMENT['p02-03'].paperclip}
            isActive={isActive}
            staggerIndex={0}
          />

          <div className="relative z-10">
            <EditorialReveal
              variant="text"
              delayMs={40}
              className="border-b border-[#5a0f1c]/20 pb-3 mb-3"
            >
              <SpacedGoldLabel>{MAGAZINE_CONFIG.toc.eyebrow}</SpacedGoldLabel>
              <div className="mt-1">
                <SpreadHeadline
                  lead={MAGAZINE_CONFIG.toc.titleLead}
                  scriptWord={MAGAZINE_CONFIG.toc.titleScript}
                />
              </div>
            </EditorialReveal>

            <EditorialReveal
              variant="text"
              delayMs={100}
              className="flex flex-col divide-y divide-[#5a0f1c]/12"
            >
              {MAGAZINE_CONFIG.toc.items.map((entry) => (
                <button
                  key={entry.num}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onJumpToPage(entry.page);
                  }}
                  className="group py-2.5 text-left flex items-baseline justify-between gap-2 hover:bg-[#5a0f1c]/06 px-1.5 -mx-1.5 rounded-sm transition-colors"
                >
                  <div className="min-w-0 flex items-baseline gap-2.5">
                    <span
                      style={{ fontFamily: FONT_TYPEWRITER }}
                      className="text-[12px] font-bold text-[#8d6718] shrink-0"
                    >
                      {entry.num}
                    </span>
                    <span
                      style={{ fontFamily: FONT_PLAYFAIR, lineHeight: 1.5 }}
                      className="font-semibold text-[16px] md:text-[17px] text-[#231815] group-hover:text-[#5a0f1c] group-hover:underline truncate"
                    >
                      {entry.title}
                    </span>
                  </div>
                  <span
                    style={{ fontFamily: FONT_TYPEWRITER }}
                    className="text-[12px] text-[#5a0f1c]/75 shrink-0"
                  >
                    p.{String(entry.page).padStart(2, '0')}
                  </span>
                </button>
              ))}
            </EditorialReveal>

            <div className="mt-3 pt-2">
              <PullQuote text={MAGAZINE_CONFIG.toc.pullQuote} />
            </div>
          </div>

          <PageFolio pageNumber={2} />
        </div>
      );

    /* ------------------------------------------------------------------------
     * PAGE 03: VISUAL INDEX (Cream #f3e7d3)
     * ---------------------------------------------------------------------- */
    case 3:
      return (
        <div
          data-magazine-page="3"
          style={{ backgroundColor: theme.bgHex, color: theme.textHex }}
          className="relative w-full h-full overflow-x-hidden overflow-y-auto md:overflow-hidden p-5 sm:p-7 flex flex-col justify-between"
        >
          {renderSurfaceChrome()}
          <SilentAsset
            placement={ASSET_PLACEMENT['p02-03'].pearlBow}
            isActive={isActive}
            staggerIndex={1}
          />

          <div className="relative z-10 flex-1 min-h-0 flex flex-col">
            <EditorialReveal
              variant="text"
              delayMs={40}
              className="flex items-end justify-between border-b border-[#5a0f1c]/20 pb-2.5 mb-3 shrink-0"
            >
              <SpreadHeadline
                lead={MAGAZINE_CONFIG.toc.rightTitleLead}
                scriptWord={MAGAZINE_CONFIG.toc.rightTitleScript}
              />
              <span
                style={{ fontFamily: FONT_TYPEWRITER }}
                className="text-[11px] tracking-[0.22em] text-[#5a0f1c]/65 pb-1 shrink-0"
              >
                {MAGAZINE_CONFIG.toc.rightTag}
              </span>
            </EditorialReveal>

            <div className="grid grid-cols-2 grid-rows-2 gap-3 flex-1 min-h-0">
              {MAGAZINE_CONFIG.toc.visualGrid.map((item, idx) => (
                <EditorialReveal
                  key={item.caption}
                  variant="photo"
                  delayMs={60 + idx * 50}
                  className="min-h-0 h-full"
                >
                  <FlippablePhotoCard
                    src={item.src}
                    alt={item.alt}
                    objectPosition={item.objectPosition}
                    sizes="(max-width: 767px) 42vw, 220px"
                    caption={item.caption}
                    backNote={item.backNote}
                    tiltDeg={idx % 2 === 0 ? -1.5 : 1.5}
                    className="w-full h-full"
                    aspectClass="aspect-auto h-full"
                  />
                </EditorialReveal>
              ))}
            </div>

            <div className="mt-2.5 shrink-0">
              <MarginNote
                text={MAGAZINE_CONFIG.toc.marginNote}
                isActive={isActive}
                rotate={-1.5}
                arrowDirection="up"
              />
            </div>
          </div>

          <PageFolio pageNumber={3} />
        </div>
      );

    /* ------------------------------------------------------------------------
     * PAGE 04: WHO'S THAT GIRL? (LEFT - Cream #f3e7d3, fixed proportional heights)
     * ---------------------------------------------------------------------- */
    case 4:
      return (
        <div
          data-magazine-page="4"
          style={{ backgroundColor: theme.bgHex, color: theme.textHex }}
          className="relative w-full h-full overflow-x-hidden overflow-y-auto md:overflow-hidden px-[6%] pt-[4%] pb-[6%] flex flex-col justify-between"
        >
          {renderSurfaceChrome()}
          <VerticalEdgeLabel side="left" />
          <SilentAsset
            placement={ASSET_PLACEMENT['p04-05'].flowerTl}
            isActive={isActive}
            staggerIndex={0}
          />

          <div className="relative z-10 flex-1 min-h-0 flex flex-col justify-between">
            {/* 5% Chapter label */}
            <EditorialReveal
              variant="text"
              delayMs={40}
              className="h-[5%] min-h-[18px] shrink-0 flex items-center pl-[7%] sm:pl-[8%]"
            >
              <SpacedGoldLabel>{MAGAZINE_CONFIG.whosThatGirl.eyebrow}</SpacedGoldLabel>
            </EditorialReveal>

            {/* 22% Headline (~15% smaller so both lines fit cleanly) */}
            <EditorialReveal
              variant="text"
              delayMs={60}
              className="h-[22%] shrink-0 flex items-center"
            >
              <h3
                style={{
                  fontFamily: FONT_PLAYFAIR,
                  fontSize: 'clamp(28px, min(2.6vw, 4.9vh), 44px)',
                  lineHeight: 0.94,
                }}
                className="font-bold tracking-tight text-[#231815]"
              >
                {MAGAZINE_CONFIG.whosThatGirl.titleLead}
                <span
                  style={{
                    fontFamily: FONT_SCRIPT,
                    fontSize: '1.22em',
                    color: MAGAZINE_PALETTE.burgundy,
                    lineHeight: 0.88,
                  }}
                  className="inline-block font-bold"
                >
                  {MAGAZINE_CONFIG.whosThatGirl.titleScript}
                </span>
              </h3>
            </EditorialReveal>

            {/* max 36% Photo polaroid (thinner frame, keep tilt + caption + tap cue) */}
            <EditorialReveal
              variant="photo"
              delayMs={90}
              className="h-[35%] max-h-[36%] shrink-0 w-full flex items-center justify-center"
            >
              <FlippablePhotoCard
                src={MAGAZINE_CONFIG.whosThatGirl.spotlightPhoto.src}
                alt={MAGAZINE_CONFIG.whosThatGirl.spotlightPhoto.alt}
                objectPosition={MAGAZINE_CONFIG.whosThatGirl.spotlightPhoto.objectPosition}
                sizes="(max-width: 767px) 78vw, 380px"
                caption={MAGAZINE_CONFIG.whosThatGirl.spotlightPhoto.caption}
                backNote={MAGAZINE_CONFIG.whosThatGirl.spotlightPhoto.backNote}
                aspectClass="aspect-auto h-full"
                tiltDeg={-1}
                showTapCue
                compactFrame
                className="w-[86%] mx-auto h-full"
              />
            </EditorialReveal>

            {/* 27% Body paragraph + >= 3% empty space below it */}
            <EditorialReveal
              variant="text"
              delayMs={130}
              className="h-[30%] shrink-0 pt-[1.5%] pb-[3.5%] overflow-hidden"
            >
              <p
                style={{
                  fontFamily: FONT_PLAYFAIR,
                  fontSize: 'clamp(15px, min(1.3vw, 2.5vh), 17px)',
                  lineHeight: 1.6,
                }}
                className="text-[#231815]/90 line-clamp-4"
              >
                <span
                  style={{ fontFamily: FONT_PLAYFAIR, color: MAGAZINE_PALETTE.burgundy }}
                  className="float-left font-bold text-[2.45em] leading-[0.82] pr-2 pt-0.5"
                >
                  S
                </span>
                he walks into a quiet room and the whole atmosphere changes without her even
                trying. Aysha carries warmth in the smallest gestures—
                <HandwrittenHighlight isActive={isActive} delay={0.3} variant="marker">
                  {MAGAZINE_CONFIG.whosThatGirl.highlightPhrase}
                </HandwrittenHighlight>{' '}
                and the kindness she hands out effortlessly.
              </p>
            </EditorialReveal>

            {/* 5% Footer */}
            <div className="h-[5%] shrink-0 flex items-end">
              <PageFolio pageNumber={4} />
            </div>
          </div>
        </div>
      );

    /* ------------------------------------------------------------------------
     * PAGE 05: WHO'S THAT GIRL? (RIGHT - Cream #f3e7d3)
     * ---------------------------------------------------------------------- */
    case 5:
      return (
        <div
          data-magazine-page="5"
          style={{ backgroundColor: theme.bgHex, color: theme.textHex }}
          className="relative w-full h-full overflow-x-hidden overflow-y-auto md:overflow-hidden p-5 sm:p-7 flex flex-col justify-between"
        >
          {renderSurfaceChrome()}
          <SilentAsset
            placement={ASSET_PLACEMENT['p04-05'].heartClip}
            isActive={isActive}
            staggerIndex={1}
          />

          <div className="relative z-10 flex-1 min-h-0 flex flex-col justify-between gap-2.5 pt-2">
            <EditorialReveal variant="photo" delayMs={60} className="flex-1 min-h-0 flex">
              <FlippablePhotoCard
                src={MAGAZINE_CONFIG.whosThatGirl.featurePhoto.src}
                alt={MAGAZINE_CONFIG.whosThatGirl.featurePhoto.alt}
                objectPosition={MAGAZINE_CONFIG.whosThatGirl.featurePhoto.objectPosition}
                sizes="(max-width: 767px) 85vw, 440px"
                caption={MAGAZINE_CONFIG.whosThatGirl.featurePhoto.caption}
                backNote={MAGAZINE_CONFIG.whosThatGirl.featurePhoto.backNote}
                aspectClass="aspect-auto h-full"
                tiltDeg={1.2}
                showTapCue
                className="w-full h-full"
              />
            </EditorialReveal>

            <EditorialReveal variant="text" delayMs={120} className="shrink-0">
              <PullQuote text={MAGAZINE_CONFIG.whosThatGirl.pullQuote} />
            </EditorialReveal>

            <div className="shrink-0 flex items-end justify-between gap-3 pb-1">
              <div className="grid grid-cols-2 gap-3 flex-1 min-w-0">
                {MAGAZINE_CONFIG.whosThatGirl.meta.map((item) => (
                  <div key={item.label} className="min-w-0">
                    <p
                      style={{ fontFamily: FONT_TYPEWRITER }}
                      className="text-[10px] sm:text-[11px] tracking-[0.2em] text-[#8d6718] uppercase"
                    >
                      {item.label}
                    </p>
                    <p
                      style={{ fontFamily: FONT_PLAYFAIR, lineHeight: 1.4 }}
                      className="text-[14px] sm:text-[15px] text-[#231815]/85 mt-0.5"
                    >
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
              <MarginNote
                text={MAGAZINE_CONFIG.whosThatGirl.marginNoteRight}
                isActive={isActive}
                rotate={2}
                arrowDirection="up"
                className="hidden sm:inline-flex shrink-0"
              />
            </div>
          </div>

          <PageFolio pageNumber={5} />
        </div>
      );

    /* ------------------------------------------------------------------------
     * PAGE 06: 5 REASONS YOU OWN MY HEART (LEFT - Kraft #d9c3a0)
     * ---------------------------------------------------------------------- */
    case 6:
      return (
        <div
          data-magazine-page="6"
          style={{ backgroundColor: theme.bgHex, color: theme.textHex }}
          className="relative w-full h-full overflow-x-hidden overflow-y-auto md:overflow-hidden p-5 sm:p-7 flex flex-col justify-between"
        >
          {renderSurfaceChrome()}
          <OutlinedBgNumeral value="20" className="text-[180px] sm:text-[220px] -top-4 right-2" />
          <SilentAsset
            placement={ASSET_PLACEMENT['p06-07'].daisies}
            isActive={isActive}
            staggerIndex={0}
          />

          <div className="relative z-10 flex-1 flex flex-col justify-between gap-3">
            <EditorialReveal variant="text" delayMs={40}>
              <SpacedGoldLabel>{MAGAZINE_CONFIG.fiveReasons.eyebrow}</SpacedGoldLabel>
              <div className="mt-1">
                <SpreadHeadline
                  lead={MAGAZINE_CONFIG.fiveReasons.titleLead}
                  scriptWord={MAGAZINE_CONFIG.fiveReasons.titleScript}
                />
              </div>
            </EditorialReveal>

            <ol className="flex-1 flex flex-col justify-center space-y-2.5">
              {MAGAZINE_CONFIG.fiveReasons.reasons.map((reason, idx) => (
                <li key={idx}>
                  <EditorialReveal
                    variant="text"
                    delayMs={70 + idx * 40}
                    className="flex items-baseline gap-2.5"
                  >
                    <span
                      style={{ fontFamily: FONT_PLAYFAIR, color: MAGAZINE_PALETTE.burgundy }}
                      className="italic font-bold text-[20px] shrink-0"
                    >
                      0{idx + 1}
                    </span>
                    <p
                      style={{ fontFamily: FONT_PLAYFAIR, lineHeight: 1.7 }}
                      className="text-[16px] md:text-[17px] text-[#231815]/90"
                    >
                      {idx === MAGAZINE_CONFIG.fiveReasons.highlightIndex ? (
                        <>
                          Your laugh turns even the slowest days into{' '}
                          <HandwrittenHighlight isActive={isActive} delay={0.35} variant="underline">
                            {MAGAZINE_CONFIG.fiveReasons.highlightPhrase}
                          </HandwrittenHighlight>
                          .
                        </>
                      ) : (
                        reason
                      )}
                    </p>
                  </EditorialReveal>
                </li>
              ))}
            </ol>
          </div>

          <PageFolio pageNumber={6} />
        </div>
      );

    /* ------------------------------------------------------------------------
     * PAGE 07: POLAROID "Meet my birthday princess" (RIGHT - Kraft #d9c3a0)
     * ---------------------------------------------------------------------- */
    case 7:
      return (
        <div
          data-magazine-page="7"
          style={{ backgroundColor: theme.bgHex, color: theme.textHex }}
          className="relative w-full h-full overflow-x-hidden overflow-y-auto md:overflow-hidden p-5 sm:p-7 flex flex-col items-center justify-between"
        >
          {renderSurfaceChrome()}
          <SilentAsset
            placement={ASSET_PLACEMENT['p06-07'].stampHeart}
            isActive={isActive}
            staggerIndex={1}
          />

          <EditorialReveal variant="text" delayMs={40} className="relative z-10 w-full">
            <SpacedGoldLabel>{MAGAZINE_CONFIG.fiveReasons.polaroid.eyebrow}</SpacedGoldLabel>
          </EditorialReveal>

          <div className="relative z-10 w-full flex flex-col items-center gap-3 my-auto">
            <EditorialReveal variant="photo" delayMs={90} className="w-[82%] max-w-[260px]">
              <FlippablePhotoCard
                src={MAGAZINE_CONFIG.fiveReasons.polaroid.src}
                alt={MAGAZINE_CONFIG.fiveReasons.polaroid.alt}
                objectPosition={MAGAZINE_CONFIG.fiveReasons.polaroid.objectPosition}
                sizes="(max-width: 767px) 75vw, 260px"
                caption={MAGAZINE_CONFIG.fiveReasons.polaroid.caption}
                backNote={MAGAZINE_CONFIG.fiveReasons.polaroid.backNote}
                aspectClass="aspect-square"
                tiltDeg={-2}
                showTapCue
                className="w-full"
              />
            </EditorialReveal>

            <MarginNote
              text={MAGAZINE_CONFIG.fiveReasons.marginNote}
              isActive={isActive}
              rotate={2}
              arrowDirection="up"
            />
          </div>

          <div className="relative z-10 w-full">
            <PullQuote text={MAGAZINE_CONFIG.fiveReasons.pullQuote} />
            <PageFolio pageNumber={7} />
          </div>
        </div>
      );

    /* ------------------------------------------------------------------------
     * PAGE 08: FAVOURITE MEMORY OF US + MUSIC PLAYER (LEFT - Cream #f3e7d3)
     * ---------------------------------------------------------------------- */
    case 8:
      return (
        <div
          data-magazine-page="8"
          style={{ backgroundColor: theme.bgHex, color: theme.textHex }}
          className="relative w-full h-full overflow-x-hidden overflow-y-auto md:overflow-hidden p-5 sm:p-7 flex flex-col justify-between"
        >
          {renderSurfaceChrome()}
          <SilentAsset
            placement={ASSET_PLACEMENT['p08-09'].starGold}
            isActive={isActive}
            staggerIndex={1}
          />
          <SilentAsset
            placement={ASSET_PLACEMENT['p08-09'].vinylHeart}
            isActive={isActive}
            staggerIndex={0}
          />

          <EditorialReveal variant="text" delayMs={40} className="relative z-10">
            <SpacedGoldLabel>{MAGAZINE_CONFIG.favouriteMemory.eyebrow}</SpacedGoldLabel>
            <div className="mt-1">
              <SpreadHeadline
                lead={MAGAZINE_CONFIG.favouriteMemory.titleLead}
                scriptWord={MAGAZINE_CONFIG.favouriteMemory.titleScript}
              />
            </div>
            <p
              style={{ fontFamily: FONT_PLAYFAIR, lineHeight: 1.7 }}
              className="text-[16px] md:text-[17px] text-[#231815]/90 mt-2.5"
            >
              The music playing softly, city lights blurring past the window, and{' '}
              <HandwrittenHighlight isActive={isActive} delay={0.3} variant="marker">
                {MAGAZINE_CONFIG.favouriteMemory.highlightPhrase}
              </HandwrittenHighlight>
              .
            </p>
          </EditorialReveal>

          {/* Dripping-style Music Player Card (keeps original onToggleTrack logic) */}
          <div className="relative z-10 my-2 w-[90%] max-w-[330px]">
            <div className="bg-[#3d0a14] text-[#f3e7d3] rounded-t-2xl rounded-b-lg p-3.5 shadow-lg relative z-10 border border-[#c9a24b]/25">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#f3e7d3]/25 shrink-0">
                  <SilentPhoto
                    src={MAGAZINE_CONFIG.favouriteMemory.track.cover}
                    alt={MAGAZINE_CONFIG.favouriteMemory.track.coverAlt}
                    objectPosition={MAGAZINE_CONFIG.favouriteMemory.track.coverObjectPosition}
                    sizes="48px"
                    label="Track Art"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    style={{ fontFamily: FONT_TYPEWRITER }}
                    className="text-[10px] tracking-[0.2em] text-[#c9a24b] uppercase truncate"
                  >
                    {MAGAZINE_CONFIG.favouriteMemory.track.eyebrow}
                  </p>
                  <p style={{ fontFamily: FONT_PLAYFAIR }} className="font-semibold text-base truncate">
                    {MAGAZINE_CONFIG.favouriteMemory.track.title}
                  </p>
                  <p style={{ fontFamily: FONT_CAVEAT }} className="text-[16px] text-[#e8b4b8] leading-none truncate">
                    {MAGAZINE_CONFIG.favouriteMemory.track.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleTrack();
                  }}
                  aria-label={isPlayingTrack ? 'Pause Aysha Song' : 'Play Aysha Song'}
                  className="w-9 h-9 rounded-full bg-[#c9a24b] text-[#231815] flex items-center justify-center hover:bg-[#f3e7d3] transition-colors shrink-0"
                >
                  {isPlayingTrack ? (
                    <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="mt-3">
                <div className="h-1.5 w-full rounded-full bg-[#f3e7d3]/15 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-[#c9a24b] transition-all duration-700 ${
                      isPlayingTrack ? 'w-[76%]' : 'w-[42%]'
                    }`}
                  />
                </div>
                <div
                  style={{ fontFamily: FONT_TYPEWRITER }}
                  className="flex justify-between text-[10px] text-[#f3e7d3]/65 mt-1"
                >
                  <span>{isPlayingTrack ? '02:14' : '01:28'}</span>
                  <span>{MAGAZINE_CONFIG.favouriteMemory.track.duration}</span>
                </div>
              </div>
            </div>

            <svg
              viewBox="0 0 260 28"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="w-full h-5 -mt-1 text-[#3d0a14] block"
            >
              <path
                d="M0,0 L260,0 L260,6 C248,6 244,20 236,20 C228,20 226,5 216,5 C204,5 202,25 191,25 C180,25 178,6 165,6 C153,6 150,17 139,17 C128,17 125,4 112,4 C99,4 96,24 84,24 C72,24 70,6 57,6 C44,6 42,19 30,19 C18,19 15,6 0,6 Z"
                fill="currentColor"
              />
            </svg>
          </div>

          <div className="relative z-10">
            <MarginNote
              text={MAGAZINE_CONFIG.favouriteMemory.marginNote}
              isActive={isActive}
              rotate={-2}
              arrowDirection="up"
            />
            <PageFolio pageNumber={8} />
          </div>
        </div>
      );

    /* ------------------------------------------------------------------------
     * PAGE 09: FAVOURITE MEMORY PHOTO GRID (RIGHT - Cream #f3e7d3)
     * ---------------------------------------------------------------------- */
    case 9:
      return (
        <div
          data-magazine-page="9"
          style={{ backgroundColor: theme.bgHex, color: theme.textHex }}
          className="relative w-full h-full overflow-x-hidden overflow-y-auto md:overflow-hidden p-5 sm:p-7 flex flex-col justify-between"
        >
          {renderSurfaceChrome()}

          <div className="relative z-10 flex-1 min-h-0 flex flex-col gap-2.5">
            <EditorialReveal variant="text" delayMs={40} className="shrink-0">
              <SpreadHeadline
                lead={MAGAZINE_CONFIG.favouriteMemory.rightTitleLead}
                scriptWord={MAGAZINE_CONFIG.favouriteMemory.rightTitleScript}
              />
            </EditorialReveal>

            <div className="grid grid-cols-2 grid-rows-2 gap-2.5 flex-1 min-h-0">
              {MAGAZINE_CONFIG.favouriteMemory.frames.map((item, idx) => (
                <EditorialReveal
                  key={item.caption}
                  variant="photo"
                  delayMs={60 + idx * 50}
                  className="min-h-0 h-full"
                >
                  <FlippablePhotoCard
                    src={item.src}
                    alt={item.alt}
                    objectPosition={item.objectPosition}
                    sizes="(max-width: 767px) 42vw, 220px"
                    caption={item.caption}
                    backNote={item.backNote}
                    tiltDeg={idx % 2 === 0 ? -1.5 : 1.5}
                    className="w-full h-full"
                    aspectClass="aspect-auto h-full"
                  />
                </EditorialReveal>
              ))}
            </div>

            <div className="shrink-0 pt-1">
              <PullQuote text={MAGAZINE_CONFIG.favouriteMemory.pullQuote} />
            </div>
          </div>

          <PageFolio pageNumber={9} />
        </div>
      );

    /* ------------------------------------------------------------------------
     * PAGE 10: PHOTO DUMP PART I (LEFT - Kraft #d9c3a0)
     * ---------------------------------------------------------------------- */
    case 10:
      return (
        <div
          data-magazine-page="10"
          style={{ backgroundColor: theme.bgHex, color: theme.textHex }}
          className="relative w-full h-full overflow-x-hidden overflow-y-auto md:overflow-hidden p-5 sm:p-7 flex flex-col justify-between"
        >
          {renderSurfaceChrome()}
          <OutlinedBgNumeral value="01" className="text-[180px] sm:text-[220px] bottom-10 right-2" />
          <SilentAsset
            placement={ASSET_PLACEMENT['p10-11'].stickerHappyBirthday}
            isActive={isActive}
            staggerIndex={0}
          />

          <EditorialReveal variant="text" delayMs={40} className="relative z-10">
            <SpacedGoldLabel>{MAGAZINE_CONFIG.photoDump1.eyebrow}</SpacedGoldLabel>
            <div className="mt-1">
              <SpreadHeadline
                lead={MAGAZINE_CONFIG.photoDump1.titleLead}
                scriptWord={MAGAZINE_CONFIG.photoDump1.titleScript}
              />
            </div>
          </EditorialReveal>

          <div className="relative z-10 flex-1 my-2 flex flex-col items-center justify-center gap-2.5">
            <EditorialReveal variant="photo" delayMs={90} className="w-[82%] max-w-[310px]">
              <FlippablePhotoCard
                src={MAGAZINE_CONFIG.photoDump1.mainPhoto.src}
                alt={MAGAZINE_CONFIG.photoDump1.mainPhoto.alt}
                objectPosition={MAGAZINE_CONFIG.photoDump1.mainPhoto.objectPosition}
                sizes="(max-width: 767px) 75vw, 310px"
                caption={MAGAZINE_CONFIG.photoDump1.mainPhoto.caption}
                backNote={MAGAZINE_CONFIG.photoDump1.mainPhoto.backNote}
                aspectClass="aspect-[4/3]"
                tiltDeg={-2.5}
                showTapCue
                className="w-full"
              />
            </EditorialReveal>

            <div className="flex flex-col items-center gap-1">
              <p
                style={{ fontFamily: FONT_CAVEAT, transform: 'rotate(2deg)' }}
                className="text-[22px] text-[#5a0f1c] font-semibold"
              >
                <HandwrittenHighlight isActive={isActive} delay={0.3} variant="underline">
                  {MAGAZINE_CONFIG.photoDump1.quoteLine}
                </HandwrittenHighlight>
              </p>
              <MarginNote
                text={MAGAZINE_CONFIG.photoDump1.marginNote}
                isActive={isActive}
                rotate={-2}
                arrowDirection="up"
              />
            </div>
          </div>

          <PageFolio pageNumber={10} />
        </div>
      );

    /* ------------------------------------------------------------------------
     * PAGE 11: PHOTO DUMP PART I (RIGHT - Kraft #d9c3a0)
     * ---------------------------------------------------------------------- */
    case 11:
      return (
        <div
          data-magazine-page="11"
          style={{ backgroundColor: theme.bgHex, color: theme.textHex }}
          className="relative w-full h-full overflow-x-hidden overflow-y-auto md:overflow-hidden p-5 sm:p-7 flex flex-col justify-between"
        >
          {renderSurfaceChrome()}
          <SilentAsset
            placement={ASSET_PLACEMENT['p10-11'].tapeBirthdayGirl}
            isActive={isActive}
            staggerIndex={1}
          />

          <div className="relative z-10 grid grid-cols-2 gap-3.5 flex-1 items-center pt-5">
            <EditorialReveal variant="photo" delayMs={60}>
              <FlippablePhotoCard
                src={MAGAZINE_CONFIG.photoDump1.rightPhotos[0].src}
                alt={MAGAZINE_CONFIG.photoDump1.rightPhotos[0].alt}
                objectPosition={MAGAZINE_CONFIG.photoDump1.rightPhotos[0].objectPosition}
                sizes="(max-width: 767px) 42vw, 220px"
                caption={MAGAZINE_CONFIG.photoDump1.rightPhotos[0].caption}
                backNote={MAGAZINE_CONFIG.photoDump1.rightPhotos[0].backNote}
                aspectClass="aspect-square"
                tiltDeg={2}
                showTapCue
                className="w-full"
              />
            </EditorialReveal>

            <EditorialReveal variant="photo" delayMs={120} className="translate-y-4">
              <FlippablePhotoCard
                src={MAGAZINE_CONFIG.photoDump1.rightPhotos[1].src}
                alt={MAGAZINE_CONFIG.photoDump1.rightPhotos[1].alt}
                objectPosition={MAGAZINE_CONFIG.photoDump1.rightPhotos[1].objectPosition}
                sizes="(max-width: 767px) 42vw, 220px"
                caption={MAGAZINE_CONFIG.photoDump1.rightPhotos[1].caption}
                backNote={MAGAZINE_CONFIG.photoDump1.rightPhotos[1].backNote}
                aspectClass="aspect-square"
                tiltDeg={-3}
                showTapCue
                className="w-full"
              />
            </EditorialReveal>
          </div>

          <div className="relative z-10 space-y-2.5 my-2">
            <EditorialReveal
              variant="text"
              delayMs={160}
              className="bg-[#f3e7d3]/90 border border-dashed border-[#5a0f1c]/35 rounded-sm px-3.5 py-2.5 text-center"
            >
              <p
                style={{ fontFamily: FONT_CAVEAT }}
                className="text-[21px] sm:text-[23px] leading-snug text-[#4a2c20]"
              >
                {MAGAZINE_CONFIG.photoDump1.noteBanner}
              </p>
            </EditorialReveal>

            <PullQuote text={MAGAZINE_CONFIG.photoDump1.pullQuote} />
          </div>

          <PageFolio pageNumber={11} />
        </div>
      );

    /* ------------------------------------------------------------------------
     * PAGE 12: PHOTO DUMP - II (LEFT - Kraft #d9c3a0)
     * ---------------------------------------------------------------------- */
    case 12:
      return (
        <div
          data-magazine-page="12"
          style={{ backgroundColor: theme.bgHex, color: theme.textHex }}
          className="relative w-full h-full overflow-x-hidden overflow-y-auto md:overflow-hidden p-5 sm:p-7 flex flex-col justify-between"
        >
          {renderSurfaceChrome()}
          <SilentAsset
            placement={ASSET_PLACEMENT['p12-13'].glassFlowers}
            isActive={isActive}
            staggerIndex={0}
          />

          <EditorialReveal variant="text" delayMs={40} className="relative z-10 pl-12 sm:pl-14">
            <SpacedGoldLabel>{MAGAZINE_CONFIG.photoDump2.eyebrow}</SpacedGoldLabel>
            <div className="mt-1">
              <SpreadHeadline
                lead={MAGAZINE_CONFIG.photoDump2.titleLead}
                scriptWord={MAGAZINE_CONFIG.photoDump2.titleScript}
              />
            </div>
          </EditorialReveal>

          <div className="relative z-10 flex-1 flex flex-col justify-center gap-3 my-2">
            <EditorialReveal variant="photo" delayMs={100} className="w-full flex justify-end">
              <FlippablePhotoCard
                src={MAGAZINE_CONFIG.photoDump2.mainPhoto.src}
                alt={MAGAZINE_CONFIG.photoDump2.mainPhoto.alt}
                objectPosition={MAGAZINE_CONFIG.photoDump2.mainPhoto.objectPosition}
                sizes="(max-width: 767px) 80vw, 400px"
                caption={MAGAZINE_CONFIG.photoDump2.mainPhoto.caption}
                backNote={MAGAZINE_CONFIG.photoDump2.mainPhoto.backNote}
                aspectClass="aspect-[16/10]"
                tiltDeg={2}
                showTapCue
                className="w-[88%]"
              />
            </EditorialReveal>

            <div className="flex items-center justify-between gap-2">
              <p
                style={{ fontFamily: FONT_CAVEAT, transform: 'rotate(-2deg)' }}
                className="text-[22px] text-[#5a0f1c] font-semibold pl-1"
              >
                <HandwrittenHighlight isActive={isActive} delay={0.3} variant="marker">
                  {MAGAZINE_CONFIG.photoDump2.doodleNote}
                </HandwrittenHighlight>
              </p>
              <MarginNote
                text={MAGAZINE_CONFIG.photoDump2.marginNote}
                isActive={isActive}
                rotate={1.5}
                arrowDirection="up"
              />
            </div>
          </div>

          <PageFolio pageNumber={12} />
        </div>
      );

    /* ------------------------------------------------------------------------
     * PAGE 13: PHOTO DUMP - II (RIGHT - Kraft #d9c3a0)
     * ---------------------------------------------------------------------- */
    case 13:
      return (
        <div
          data-magazine-page="13"
          style={{ backgroundColor: theme.bgHex, color: theme.textHex }}
          className="relative w-full h-full overflow-x-hidden overflow-y-auto md:overflow-hidden p-5 sm:p-7 flex flex-col justify-between"
        >
          {renderSurfaceChrome()}
          <VerticalEdgeLabel side="right" />
          <SilentAsset
            placement={ASSET_PLACEMENT['p12-13'].butterfly}
            isActive={isActive}
            staggerIndex={1}
          />

          <div className="relative z-10 flex-1 grid grid-cols-2 gap-3.5 content-center pr-6">
            <EditorialReveal variant="photo" delayMs={60}>
              <FlippablePhotoCard
                src={MAGAZINE_CONFIG.photoDump2.rightPhotos[0].src}
                alt={MAGAZINE_CONFIG.photoDump2.rightPhotos[0].alt}
                objectPosition={MAGAZINE_CONFIG.photoDump2.rightPhotos[0].objectPosition}
                sizes="(max-width: 767px) 42vw, 220px"
                caption={MAGAZINE_CONFIG.photoDump2.rightPhotos[0].caption}
                backNote={MAGAZINE_CONFIG.photoDump2.rightPhotos[0].backNote}
                aspectClass="aspect-square"
                tiltDeg={-2}
                showTapCue
                className="w-full"
              />
            </EditorialReveal>

            <EditorialReveal variant="photo" delayMs={120} className="translate-y-3">
              <FlippablePhotoCard
                src={MAGAZINE_CONFIG.photoDump2.rightPhotos[1].src}
                alt={MAGAZINE_CONFIG.photoDump2.rightPhotos[1].alt}
                objectPosition={MAGAZINE_CONFIG.photoDump2.rightPhotos[1].objectPosition}
                sizes="(max-width: 767px) 42vw, 220px"
                caption={MAGAZINE_CONFIG.photoDump2.rightPhotos[1].caption}
                backNote={MAGAZINE_CONFIG.photoDump2.rightPhotos[1].backNote}
                aspectClass="aspect-square"
                tiltDeg={3}
                showTapCue
                className="w-full"
              />
            </EditorialReveal>
          </div>

          <div className="relative z-10 space-y-2.5 my-2 pr-6">
            <EditorialReveal variant="text" delayMs={160}>
              <p
                style={{ fontFamily: FONT_CAVEAT }}
                className="text-[22px] sm:text-[24px] leading-snug text-[#4a2c20] text-center"
              >
                {MAGAZINE_CONFIG.photoDump2.footerLine}
              </p>
            </EditorialReveal>
            <PullQuote text={MAGAZINE_CONFIG.photoDump2.pullQuote} />
          </div>

          <PageFolio pageNumber={13} />
        </div>
      );

    /* ------------------------------------------------------------------------
     * PAGE 14: A LETTER TO YOU (LEFT - Deep Wine #3d0a14 + Cream Sheet)
     * ---------------------------------------------------------------------- */
    case 14:
      return (
        <div
          data-magazine-page="14"
          style={{ backgroundColor: theme.bgHex, color: theme.textHex }}
          className="relative w-full h-full overflow-x-hidden overflow-y-auto md:overflow-hidden flex flex-col"
        >
          {renderSurfaceChrome()}
          <SilentAsset
            placement={ASSET_PLACEMENT['p14-15'].tornPaperTr}
            isActive={isActive}
            staggerIndex={0}
          />
          <MagazineLetterPage isActive={isActive} />
        </div>
      );

    /* ------------------------------------------------------------------------
     * PAGE 15: FILMSTRIP MEMORIES (RIGHT - Deep Wine #3d0a14, 3 frames)
     * ---------------------------------------------------------------------- */
    case 15:
      return (
        <div
          data-magazine-page="15"
          style={{ backgroundColor: theme.bgHex, color: theme.textHex }}
          className="relative w-full h-full overflow-x-hidden overflow-y-auto md:overflow-hidden px-[6%] py-[4.5%] flex flex-col justify-between items-center"
        >
          {renderSurfaceChrome()}
          <SilentAsset
            placement={ASSET_PLACEMENT['p14-15'].babysBreath}
            isActive={isActive}
            staggerIndex={2}
          />
          <SilentAsset
            placement={ASSET_PLACEMENT['p14-15'].flowerBr}
            isActive={isActive}
            staggerIndex={3}
          />

          <EditorialReveal variant="text" delayMs={40} className="relative z-10 w-full shrink-0">
            <SpacedGoldLabel light>{MAGAZINE_CONFIG.letterSpread.rightEyebrow}</SpacedGoldLabel>
            <div className="mt-1">
              <h3
                style={{
                  fontFamily: FONT_PLAYFAIR,
                  fontSize: 'clamp(28px, min(2.7vw, 4.8vh), 44px)',
                  lineHeight: 0.96,
                }}
                className="font-bold tracking-tight text-[#f3e7d3] whitespace-nowrap"
              >
                {MAGAZINE_CONFIG.letterSpread.rightTitleLead}
                <span
                  style={{
                    fontFamily: FONT_SCRIPT,
                    fontSize: '1.22em',
                    color: MAGAZINE_PALETTE.gold,
                    lineHeight: 0.88,
                  }}
                  className="inline-block font-bold"
                >
                  {MAGAZINE_CONFIG.letterSpread.rightTitleScript}
                </span>
              </h3>
            </div>
          </EditorialReveal>

          {/* 35mm 3-Frame Filmstrip: >= 4% gap above and below */}
          <EditorialReveal
            variant="photo"
            delayMs={90}
            className="relative z-10 w-full flex-1 min-h-0 py-[4%] flex items-center justify-center"
          >
            <motion.div
              initial={{ rotate: -2, y: 0 }}
              animate={
                isActive && !prefersReducedMotion
                  ? { rotate: -2, y: [0, -3, 0] }
                  : { rotate: -2, y: 0 }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: 5.8, repeat: Infinity, ease: 'easeInOut' }
              }
              className="w-fit max-w-[64%] mx-auto h-full max-h-full bg-[#120d0c] rounded-[3px] px-3 sm:px-3.5 py-2.5 shadow-[0_18px_36px_rgba(8,1,3,0.6)] border border-[#c9a24b]/25"
            >
              <div className="grid grid-rows-3 gap-2 sm:gap-2.5 h-full min-h-0">
                {MAGAZINE_CONFIG.letterSpread.filmPhotos.map((frame) => (
                  <div
                    key={frame.code}
                    className="relative min-h-0 flex items-center justify-center gap-2.5"
                  >
                    {/* Left sprocket holes */}
                    <div aria-hidden="true" className="h-full flex flex-col justify-around py-1 shrink-0">
                      <span className="w-1.5 h-2 rounded-[1px] bg-[#f3e7d3]/85 block" />
                      <span className="w-1.5 h-2 rounded-[1px] bg-[#f3e7d3]/85 block" />
                    </div>

                    <div className="h-full min-h-0 flex items-center justify-center">
                      <FlippableFilmFrame
                        src={frame.src}
                        alt={frame.alt}
                        objectPosition={frame.objectPosition}
                        code={frame.code}
                        backNote={frame.backNote}
                      />
                    </div>

                    {/* Right sprocket holes */}
                    <div aria-hidden="true" className="h-full flex flex-col justify-around py-1 shrink-0">
                      <span className="w-1.5 h-2 rounded-[1px] bg-[#f3e7d3]/85 block" />
                      <span className="w-1.5 h-2 rounded-[1px] bg-[#f3e7d3]/85 block" />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </EditorialReveal>

          <div className="relative z-10 w-full shrink-0 space-y-1 pr-0 md:pr-[20%]">
            <MarginNote
              text={MAGAZINE_CONFIG.letterSpread.marginNote}
              isActive={isActive}
              rotate={-1.5}
              arrowDirection="up"
              light
            />
            <PageFolio pageNumber={15} isDark />
          </div>
        </div>
      );

    /* ------------------------------------------------------------------------
     * PAGE 16: BEYOND CHAPTER (LEFT - Cream #f3e7d3)
     * ---------------------------------------------------------------------- */
    case 16:
      return (
        <div
          data-magazine-page="16"
          style={{ backgroundColor: theme.bgHex, color: theme.textHex }}
          className="relative w-full h-full overflow-x-hidden overflow-y-auto md:overflow-hidden p-5 sm:p-7 flex flex-col justify-between"
        >
          {renderSurfaceChrome()}
          <OutlinedBgNumeral value="20" className="text-[180px] sm:text-[220px] top-6 right-2" />
          <SilentAsset
            placement={ASSET_PLACEMENT['p16-17'].tornPaperBl}
            isActive={isActive}
            staggerIndex={0}
          />

          <div className="relative z-10 flex-1 flex flex-col justify-between gap-4 my-auto py-2">
            <EditorialReveal variant="text" delayMs={40}>
              <SpacedGoldLabel>{MAGAZINE_CONFIG.beyond.eyebrow}</SpacedGoldLabel>
              <div className="mt-1">
                <SpreadHeadline
                  lead={MAGAZINE_CONFIG.beyond.titleLead}
                  scriptWord={MAGAZINE_CONFIG.beyond.titleScript}
                />
              </div>
            </EditorialReveal>

            <EditorialReveal variant="text" delayMs={100} className="space-y-4">
              <p
                style={{ fontFamily: FONT_PLAYFAIR, lineHeight: 1.7 }}
                className="text-[16px] md:text-[17px] text-[#231815]/90"
              >
                <span
                  style={{ fontFamily: FONT_PLAYFAIR, color: MAGAZINE_PALETTE.burgundy }}
                  className="float-left font-bold text-[44px] leading-[0.8] pr-2.5 pt-1"
                >
                  W
                </span>
                henever life moves too fast, I hope you always look back at these pages and
                remember how deeply cherished you are—
                <HandwrittenHighlight isActive={isActive} delay={0.3} variant="marker">
                  {MAGAZINE_CONFIG.beyond.highlightPhrase}
                </HandwrittenHighlight>
                .
              </p>

              <p
                style={{ fontFamily: FONT_PLAYFAIR, lineHeight: 1.7 }}
                className="text-[16px] md:text-[17px] text-[#231815]/90"
              >
                {MAGAZINE_CONFIG.beyond.leftParagraphs[1]}
              </p>
            </EditorialReveal>

            <div className="pb-4" />
          </div>

          <PageFolio pageNumber={16} />
        </div>
      );

    /* ------------------------------------------------------------------------
     * PAGE 17: BEYOND CHAPTER SIGN-OFF (RIGHT - Cream #f3e7d3)
     * ---------------------------------------------------------------------- */
    case 17:
      return (
        <div
          data-magazine-page="17"
          style={{ backgroundColor: theme.bgHex, color: theme.textHex }}
          className="relative w-full h-full overflow-x-hidden overflow-y-auto md:overflow-hidden p-5 sm:p-7 flex flex-col justify-between"
        >
          {renderSurfaceChrome()}
          <SilentAsset
            placement={ASSET_PLACEMENT['p16-17'].starGold}
            isActive={isActive}
            staggerIndex={1}
          />

          <div className="relative z-10 my-auto space-y-5">
            <EditorialReveal variant="text" delayMs={40}>
              <SpacedGoldLabel>{MAGAZINE_CONFIG.beyond.rightEyebrow}</SpacedGoldLabel>
            </EditorialReveal>

            <EditorialReveal variant="text" delayMs={80}>
              <p
                style={{ fontFamily: FONT_PLAYFAIR, lineHeight: 1.7 }}
                className="text-[16px] md:text-[17px] text-[#231815]/90"
              >
                {MAGAZINE_CONFIG.beyond.rightParagraph}
              </p>
            </EditorialReveal>

            <EditorialReveal variant="text" delayMs={120}>
              <PullQuote text={MAGAZINE_CONFIG.beyond.pullQuote} />
            </EditorialReveal>

            <EditorialReveal
              variant="text"
              delayMs={160}
              className="pt-4 border-t border-[#5a0f1c]/20 flex flex-col gap-2.5"
            >
              <div className="min-w-0">
                <p
                  style={{ fontFamily: FONT_PLAYFAIR }}
                  className="italic text-[16px] text-[#5e493d]"
                >
                  {MAGAZINE_CONFIG.beyond.signoffLead}
                </p>
                <p
                  style={{ fontFamily: FONT_SCRIPT, color: MAGAZINE_PALETTE.burgundy }}
                  className="text-[20px] sm:text-[24px] leading-snug mt-0.5"
                >
                  {MAGAZINE_CONFIG.beyond.signoffName}
                </p>
              </div>
              <div className="self-end max-w-full pr-1">
                <MarginNote
                  text={MAGAZINE_CONFIG.beyond.marginNote}
                  isActive={isActive}
                  rotate={-2}
                  arrowDirection="left"
                  textSizeClass="text-[15px] sm:text-[19px]"
                />
              </div>
            </EditorialReveal>
          </div>

          <PageFolio pageNumber={17} />
        </div>
      );

    /* ------------------------------------------------------------------------
     * PAGE 18: BACK COVER ("This is our story" - Black with Gold text)
     * ---------------------------------------------------------------------- */
    case 18:
    default:
      return (
        <MagazineBackCoverPage
          isActive={isActive}
          onJumpToPage={onJumpToPage}
          renderSurfaceChrome={renderSurfaceChrome}
        />
      );
  }
}
