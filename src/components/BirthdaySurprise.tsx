import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  SURPRISE_SLIDES,
  type GiftId,
  type SurpriseSlideIndex,
  canClickProgressDot,
  computeStageScale,
  getSlideArrowRules,
  giftIdToSlide,
  interpolateTemplateLines,
  isChromaKeyPixel,
} from '../utils/birthdaySurpriseLogic';

// ============================================================================
// 1. EDITABLE CONFIG (customize names, photos, messages & optional music here)
// ============================================================================
export const CONFIG = {
  recipientName: 'My Girl Ayshaaa',
  senderName: 'Your Salman Muktadir',
  letterText: [
    'My Dearest Ayshaaa',
    "I've been trying to find the right words to tell you how much you mean to me, and I keep coming back to the simplest truth: you make my ordinary days feel extraordinary.",
    "I love the way you laugh at your own jokes before you even finish telling them. I love how you always know exactly what to say when I'm having a rough day. I love that even after all this time, I still get a little thrill when I see your name pop up on my phone.",
    "Thank you for being my favorite person to talk to, my favorite person to be quiet with, and my favorite person to build a life alongside. Every day with you feels like a gift I didn't know I needed until I had it.",
    "I can't wait to see what we create together - more memories, more inside jokes, more quiet Sunday mornings and loud, happy nights.",
    'Forever yours,',
    '{senderName}',
  ],
  journalWishText: [
    'My Birthday girl!!!',
    "On your birthday, I just want you to know how much you're appreciated. Your kindness, your strength, and your beautiful heart make the world better. I hope this year brings you everything you've been hoping for, and that you feel as loved as you make everyone around you feel.",
  ],
  noteLinedText: "The world is a little brighter because you're in it.",
  noteYellowText: 'You have a way of making ordinary moments feel special.',
  photos: {
    intro: '/assets/aistudio/photo_2026-12-09_13-37-13_bbc44a97.jpg',
    letter1: '/assets/aistudio/photo_2026-11-08_13-55-27_580c4c3f.jpg',
    letter2: '/assets/aistudio/801326416_17987870868116111_2767242430005145612_n_055f602c.webp',
    film1: '/assets/aistudio/706437046_122114645288808870_6806523539165364582_n_43411b67.jpg',
    film2: '/assets/aistudio/797841135_122128396406808870_5593753408357628516_n_f447c8f0.jpg',
    film3: '/photos/p2.jpg',
    journalStar: '/assets/aistudio/866027168_17996215575116111_8220254977838833992_n_ab08f039.webp',
    journalTama: '/assets/aistudio/864149799_17996215599116111_251950500600360621_n_83a35e4a.webp',
  },
  photoAlts: {
    intro: 'Aysha in a sparkling pink and black saree with a gold choker and wrist flowers outdoors at night',
    letter1: 'Muktadir and Aysha smiling side by side indoors beside the keyboard',
    letter2: 'Vintage portrait of Aysha in a deep red saree with an orange flower in her hair',
    film1: 'Aysha in magenta kameez tucking a red hibiscus flower behind her ear in a sunlit garden',
    film2: 'Aysha in navy outfit browsing stacks of books in a cozy bookstore',
    film3: 'Aysha in mustard saree holding white and yellow flowers on a rainy evening',
    journalStar: 'Aysha in lilac attire and striped hijab smiling beside a yellow-cheeked cockatiel bird',
    journalTama: 'Aysha leaning lovingly over her desk smiling down at the cockatiel bird',
  },
  bgm: 'bgm.mp3', // optional in /public/birthday/ — mute button hides automatically if missing
} as const;

// ============================================================================
// 2. EDITABLE PLACEMENT (% of 1600x900 stage; x,y = center; w = width%)
// ============================================================================
export interface PlacementSpec {
  x: number;
  y: number;
  w: number;
  rotate?: number;
  flipX?: boolean;
  delay?: number;
  duration?: number;
  z?: number;
}

export interface PhotoWindowPlacement {
  left: string;
  top: string;
  width: string;
  height: string;
  rotate?: number;
  scale?: number;
  borderRadius?: string;
  clipPath?: string;
  objectPosition?: string;
}

export const PLACEMENT = {
  intro: {
    stripePanelWidthPct: 43,
    frameStamp: { x: 22, y: 52, w: 32, rotate: -1, delay: 0.08 } as PlacementSpec,
    starLeopard: { x: 6.5, y: 9, w: 12, rotate: -12, delay: 0.18 } as PlacementSpec,
    starGold: { x: 4.5, y: 16, w: 6.5, rotate: -8, delay: 0.24 } as PlacementSpec,
    starPink: { x: 11.5, y: 16.5, w: 8, rotate: 6, delay: 0.28 } as PlacementSpec,
    tapeBirthdayGirl: { x: 30, y: 20.5, w: 20, rotate: 11, delay: 0.34 } as PlacementSpec,
    vinylHeart: { x: 36, y: 84, w: 9, rotate: -4, delay: 0.4 } as PlacementSpec,
    stickerHappyBirthday: { x: 72, y: 49, w: 43, rotate: 0, delay: 0.22 } as PlacementSpec,
    streamerLeft: { x: 52, y: 12, w: 11, rotate: 0, delay: 0.14 } as PlacementSpec,
    streamerRight: { x: 95, y: 12, w: 10, flipX: true, delay: 0.2 } as PlacementSpec,
  },
  candles: {
    title: { x: 50, y: 12.5 },
    cake: { x: 50, y: 54, w: 23, rotate: 0, delay: 0.1 } as PlacementSpec,
    dogsLeft: { x: 16, y: 76, w: 28, delay: 0.2 } as PlacementSpec,
    dogsRight: { x: 84, y: 76, w: 28, flipX: true, delay: 0.26 } as PlacementSpec,
    streamerLeft: { x: 8, y: 17, w: 13, delay: 0.12 } as PlacementSpec,
    streamerRight: { x: 92, y: 17, w: 13, flipX: true, delay: 0.16 } as PlacementSpec,
    fireworkLeft: { x: 26, y: 22, w: 11, delay: 0.3 } as PlacementSpec,
    fireworkRight: { x: 74, y: 14, w: 11, delay: 0.35 } as PlacementSpec,
    caption: { x: 50, y: 92 },
  },
  accept: {
    title: { x: 50, y: 13 },
    cat: { x: 50, y: 50, w: 24, delay: 0.12 } as PlacementSpec,
    yes: { x: 31, y: 83, w: 17 },
    no: { x: 69, y: 83, w: 17 },
  },
  tryAgain: {
    title: { x: 50, y: 13 },
    cat: { x: 50, y: 50, w: 24, delay: 0.1 } as PlacementSpec,
    okay: { x: 50, y: 84, w: 17 },
  },
  chooseGift: {
    title: { x: 50, y: 13 },
    cocktail: { x: 25.5, y: 13, w: 7, rotate: -6, delay: 0.12 } as PlacementSpec,
    butterfly: { x: 74, y: 11, w: 8, rotate: 8, delay: 0.18 } as PlacementSpec,
    gift1: { x: 20, y: 50, w: 23, delay: 0.16 } as PlacementSpec,
    gift2: { x: 50, y: 50, w: 21, delay: 0.26 } as PlacementSpec,
    gift3: { x: 80, y: 50, w: 23, delay: 0.36 } as PlacementSpec,
    labelY: 79,
  },
  giftLetter: {
    letterPaper: { x: 25, y: 52, w: 36, delay: 0.08 } as PlacementSpec,
    clampClip: { x: 25, y: 7.5, w: 8.5, delay: 0.24 } as PlacementSpec,
    butterfly: { x: 41, y: 11, w: 9.5, rotate: 10, delay: 0.3 } as PlacementSpec,
    fireworkTopLeft: { x: 10, y: 11, w: 11, delay: 0.2 } as PlacementSpec,
    cakeSmall: { x: 11, y: 87, w: 10, delay: 0.38 } as PlacementSpec,
    bunnies: { x: 41.5, y: 86, w: 13.5, delay: 0.42 } as PlacementSpec,
    rococoTop: { x: 73, y: 31, w: 28, rotate: -13, delay: 0.18 } as PlacementSpec,
    rococoBottom: { x: 68, y: 71, w: 28, rotate: 8, delay: 0.48 } as PlacementSpec,
    princess: { x: 59, y: 17, w: 16, rotate: -14, delay: 0.36 } as PlacementSpec,
    starPink: { x: 83, y: 11, w: 7, rotate: 8, delay: 0.42 } as PlacementSpec,
    fireworkMidRight: { x: 83, y: 63, w: 12, delay: 0.52 } as PlacementSpec,
    fireworkBottomCenter: { x: 56.5, y: 82.5, w: 12, delay: 0.56 } as PlacementSpec,
    dachshund: { x: 90, y: 88, w: 15, delay: 0.6 } as PlacementSpec,
  },
  giftFlowers: {
    title: { x: 64.5, y: 14 },
    filmstrip: { x: 25, y: 50, w: 39, rotate: -17, delay: 0.08 } as PlacementSpec,
    clampClip: { x: 29, y: 4.5, w: 9, rotate: -12, delay: 0.14 } as PlacementSpec,
    paperclip: { x: 42.5, y: 23, w: 8, rotate: 10, delay: 0.18 } as PlacementSpec,
    pearlBow: { x: 6.5, y: 78, w: 10, rotate: -12, delay: 0.22 } as PlacementSpec,
    cocktail: { x: 35.5, y: 88.5, w: 7.8, rotate: 8, delay: 0.26 } as PlacementSpec,
    vinylHeart: { x: 12.5, y: 51, w: 6, rotate: -6, delay: 0.2 } as PlacementSpec,
    quiltedStar: { x: 10, y: 14.5, w: 15.5, rotate: -10, delay: 0.12 } as PlacementSpec,
    catRoses: { x: 62.5, y: 60.5, w: 27.5, delay: 0.16 } as PlacementSpec,
    swirl: { x: 87.5, y: 77, w: 22, delay: 0.24 } as PlacementSpec,
  },
  giftJournal: {
    diary: { x: 50, y: 50, w: 78, delay: 0.02 } as PlacementSpec,
    frameStar: { x: 20, y: 27, w: 14.5, rotate: -8, delay: 0.08 } as PlacementSpec,
    paperclip: { x: 34, y: 9, w: 5, rotate: -8, delay: 0.12 } as PlacementSpec,
    noteLined: { x: 37, y: 21, w: 17.5, rotate: 15, delay: 0.16 } as PlacementSpec,
    stampHeart: { x: 45.8, y: 18, w: 5, rotate: 12, delay: 0.2 } as PlacementSpec,
    daisies: { x: 28, y: 36, w: 8, rotate: -4, delay: 0.22 } as PlacementSpec,
    mainCharacter: { x: 22, y: 51, w: 11.5, rotate: -3, delay: 0.26 } as PlacementSpec,
    frameTamagotchi: { x: 39, y: 47, w: 14, rotate: 6, delay: 0.3 } as PlacementSpec,
    charmHeart: { x: 31, y: 60, w: 7, rotate: -6, delay: 0.34 } as PlacementSpec,
    ginghamBurst: { x: 17, y: 71, w: 11, rotate: -4, delay: 0.36 } as PlacementSpec,
    buttonBlack: { x: 23.5, y: 67, w: 3, delay: 0.38 } as PlacementSpec,
    noteYellow: { x: 33, y: 76.5, w: 20.5, rotate: 0, delay: 0.4 } as PlacementSpec,
    doll: { x: 18, y: 85, w: 8, delay: 0.44 } as PlacementSpec,
    scallopedNote: { x: 63.5, y: 47, w: 22, h: 52 },
    glassFlowers: { x: 76.5, y: 20, w: 8, rotate: 6, delay: 0.46 } as PlacementSpec,
    starPink: { x: 54.5, y: 19, w: 5.5, rotate: -8, delay: 0.48 } as PlacementSpec,
    butterfly: { x: 50, y: 49, w: 8, rotate: -10, delay: 0.5 } as PlacementSpec,
    gemHeart: { x: 78.5, y: 47, w: 4.5, rotate: 8, delay: 0.52 } as PlacementSpec,
    glassStar: { x: 54, y: 75, w: 6, rotate: 4, delay: 0.54 } as PlacementSpec,
    catSiamese: { x: 80.5, y: 76.5, w: 12, delay: 0.56 } as PlacementSpec,
  },
  photoWindows: {
    introStamp: {
      left: '11%',
      top: '10%',
      width: '78%',
      height: '80%',
      objectPosition: '55% 40%',
    } as PhotoWindowPlacement,
    letterRococoTop: {
      left: '17%',
      top: '25.5%',
      width: '66%',
      height: '52%',
      objectPosition: '50% 22%',
    } as PhotoWindowPlacement,
    letterRococoBottom: {
      left: '17%',
      top: '25.5%',
      width: '66%',
      height: '52%',
      objectPosition: '50% 26%',
    } as PhotoWindowPlacement,
    film1: {
      left: '29%',
      top: '8%',
      width: '54%',
      height: '26%',
      rotate: 4,
      objectPosition: '50% 20%',
    } as PhotoWindowPlacement,
    film2: {
      left: '24%',
      top: '36%',
      width: '54%',
      height: '26%',
      rotate: 4,
      objectPosition: '50% 24%',
    } as PhotoWindowPlacement,
    film3: {
      left: '19%',
      top: '64%',
      width: '54%',
      height: '26%',
      rotate: 4,
      objectPosition: '50% 25%',
    } as PhotoWindowPlacement,
    journalStar: {
      left: '16%',
      top: '17.5%',
      width: '68%',
      height: '66%',
      clipPath:
        'polygon(50% 0%, 63% 35%, 99% 38%, 71% 61%, 80% 96%, 50% 76%, 20% 96%, 29% 61%, 1% 38%, 37% 35%)',
      objectPosition: '50% 45%',
    } as PhotoWindowPlacement,
    journalTama: {
      left: '24.5%',
      top: '43.5%',
      width: '51%',
      height: '32.5%',
      borderRadius: '10%',
      objectPosition: '50% 42%',
    } as PhotoWindowPlacement,
  },
} as const;

export const BIRTHDAY_ASSET_BASE = '/birthday/';

const CHROMA_KEY_ASSETS = [
  'bunnies.png',
  'butterfly.png',
  'button-black.png',
  'cake-lit.png',
  'cake-out.png',
  'cake-small.png',
  'cat-happy.png',
  'cat-roses.png',
  'cat-sad.png',
  'cat-siamese-gifts.png',
  'charm-heart.png',
  'clamp-clip.png',
  'cocktail.png',
  'dachshund.png',
  'daisies.png',
  'diary.png',
  'dogs.png',
  'doll.png',
  'filmstrip.png',
  'firework.png',
  'frame-rococo.png',
  'frame-stamp.png',
  'frame-star.png',
  'frame-tamagotchi.png',
  'gem-heart.png',
  'gift-bouquet.png',
  'gift-boxes.png',
  'gift-letters.png',
  'gingham-burst.png',
  'glass-flowers.png',
  'glass-star.png',
  'letter-paper.png',
  'note-lined.png',
  'note-yellow.png',
  'paperclip.png',
  'pearl-bow.png',
  'quilted-star.png',
  'stamp-heart.png',
  'star-blue.png',
  'star-gold.png',
  'star-leopard.png',
  'star-pink.png',
  'sticker-happy-birthday.png',
  'sticker-main-character.png',
  'sticker-princess.png',
  'streamers.png',
  'swirl.png',
  'tape-birthday-girl.png',
  'vinyl-heart.png',
] as const;

const RAW_ASSETS = ['bg-main.png'] as const;

const SLIDE_1_ASSETS = new Set<string>([
  'frame-stamp.png',
  'star-leopard.png',
  'star-gold.png',
  'star-pink.png',
  'tape-birthday-girl.png',
  'vinyl-heart.png',
  'streamers.png',
  'sticker-happy-birthday.png',
]);

// In-memory processed data URL cache (no localStorage/sessionStorage used)
const processedAssetCache = new Map<string, string>();
const failedAssetSet = new Set<string>();

function resolveBirthdayUrl(filename: string): string {
  if (filename.startsWith('/') || filename.startsWith('http')) {
    return filename;
  }
  return `${BIRTHDAY_ASSET_BASE}${filename}`;
}

function processImageWithChromaKey(filename: string): Promise<void> {
  const url = resolveBirthdayUrl(filename);
  if (processedAssetCache.has(url) || failedAssetSet.has(url)) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx || canvas.width === 0 || canvas.height === 0) {
          processedAssetCache.set(url, url);
          resolve();
          return;
        }
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        let modified = false;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (isChromaKeyPixel(r, g, b, a, 60)) {
            data[i + 3] = 0;
            modified = true;
          }
        }

        if (modified) {
          ctx.putImageData(imageData, 0, 0);
          processedAssetCache.set(url, canvas.toDataURL('image/png'));
        } else {
          processedAssetCache.set(url, url);
        }
      } catch {
        processedAssetCache.set(url, url);
      }
      resolve();
    };
    img.onerror = () => {
      failedAssetSet.add(url);
      resolve();
    };
    img.src = url;
  });
}

function preloadRawImage(filename: string): Promise<void> {
  const url = resolveBirthdayUrl(filename);
  if (processedAssetCache.has(url) || failedAssetSet.has(url)) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      processedAssetCache.set(url, url);
      resolve();
    };
    img.onerror = () => {
      failedAssetSet.add(url);
      resolve();
    };
    img.src = url;
  });
}

// ============================================================================
// 3. SYNTHESIZED WEBAUDIO EFFECTS (click, pop, blow — zero external files)
// ============================================================================
function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  return new Ctx();
}

function playSynthSound(kind: 'click' | 'pop' | 'blow') {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (kind === 'click') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (kind === 'pop') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.09);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } else {
      // Soft breathy candle blow (filtered white noise) + cheerful pop chord
      const bufferSize = Math.floor(ctx.sampleRate * 0.45);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        output[i] = Math.random() * 2 - 1;
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(750, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + 0.42);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      whiteNoise.start(now);
      whiteNoise.stop(now + 0.45);
    }

    window.setTimeout(() => {
      ctx.close().catch(() => undefined);
    }, 650);
  } catch {
    // Ignore audio context errors when blocked
  }
}

// ============================================================================
// 4. HELPERS: <Asset />, <Sticker />, <CloudButton />, <AutoFitText />
// ============================================================================
interface AssetProps {
  name: string;
  alt: string;
  chromaKey?: boolean;
  className?: string;
  style?: React.CSSProperties;
  draggable?: boolean;
}

function Asset({
  name,
  alt,
  chromaKey = true,
  className = '',
  style,
  draggable = false,
}: AssetProps) {
  const url = resolveBirthdayUrl(name);
  const [failed, setFailed] = useState(() => failedAssetSet.has(url));
  const [src, setSrc] = useState<string>(() => processedAssetCache.get(url) ?? url);

  useEffect(() => {
    let mounted = true;
    const cached = processedAssetCache.get(url);
    if (cached) {
      setSrc(cached);
      setFailed(false);
      return;
    }
    if (failedAssetSet.has(url)) {
      setFailed(true);
      return;
    }

    const job = chromaKey ? processImageWithChromaKey(name) : preloadRawImage(name);
    job.then(() => {
      if (!mounted) return;
      if (failedAssetSet.has(url)) {
        setFailed(true);
      } else {
        setSrc(processedAssetCache.get(url) ?? url);
      }
    });

    return () => {
      mounted = false;
    };
  }, [name, url, chromaKey]);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt || name}
        className={`flex items-center justify-center rounded-xl border-2 border-dashed border-[#F48FB1] bg-[#FFF0F5]/85 text-[#8E1F5E] text-[11px] font-medium p-2 text-center select-none ${className}`}
        style={style}
      >
        {name}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={!chromaKey ? 'lazy' : undefined}
      decoding={!chromaKey ? 'async' : undefined}
      sizes={!chromaKey ? '(max-width: 767px) 60vw, 28vw' : undefined}
      draggable={draggable}
      onError={() => {
        failedAssetSet.add(url);
        setFailed(true);
      }}
      className={className}
      style={style}
    />
  );
}

interface StickerProps {
  name: string;
  alt: string;
  spec: PlacementSpec;
  reducedMotion: boolean;
  idleMode?: 'float' | 'none' | 'bob' | 'fastBob' | 'twinkle' | 'tremble';
  idlePhase?: number;
  zIndex?: number;
  className?: string;
  dropShadow?: boolean;
}

function Sticker({
  name,
  alt,
  spec,
  reducedMotion,
  idleMode = 'float',
  idlePhase = 0,
  zIndex = 20,
  className = '',
  dropShadow = true,
}: StickerProps) {
  const baseRotate = spec.rotate ?? 0;
  const scaleX = spec.flipX ? -1 : 1;
  const delay = spec.delay ?? 0;

  const getIdleAnimate = () => {
    if (reducedMotion || idleMode === 'none') {
      return { y: 0, rotate: baseRotate, scale: 1, opacity: 1 };
    }
    if (idleMode === 'bob') {
      return {
        y: [0, -6, 0, 6, 0],
        rotate: baseRotate,
        scale: 1,
        opacity: 1,
      };
    }
    if (idleMode === 'fastBob') {
      return {
        y: [0, -9, 0, 7, 0],
        rotate: baseRotate,
        scale: 1,
        opacity: 1,
      };
    }
    if (idleMode === 'twinkle') {
      return {
        y: 0,
        rotate: baseRotate,
        scale: [0.95, 1.05, 0.95],
        opacity: [0.65, 1, 0.65],
      };
    }
    if (idleMode === 'tremble') {
      return {
        y: 0,
        rotate: [baseRotate - 1.5, baseRotate + 1.5, baseRotate - 1.5],
        scale: 1,
        opacity: 1,
      };
    }
    return {
      y: [-5, 5, -5],
      rotate: baseRotate,
      scale: 1,
      opacity: 1,
    };
  };

  const getIdleTransition = () => {
    if (reducedMotion || idleMode === 'none') {
      return { duration: 0.3, delay };
    }
    const loopDuration =
      idleMode === 'bob'
        ? 1.6
        : idleMode === 'fastBob'
          ? 1.1
          : idleMode === 'twinkle'
            ? 2.0
            : idleMode === 'tremble'
              ? 0.4
              : 3.6 + (idlePhase % 3) * 0.55;

    return {
      y:
        idleMode === 'float' || idleMode === 'bob' || idleMode === 'fastBob'
          ? {
              repeat: Infinity,
              duration: loopDuration,
              ease: 'easeInOut' as const,
              delay: delay + idlePhase * 0.3,
            }
          : { duration: 0.45, delay },
      rotate:
        idleMode === 'tremble'
          ? {
              repeat: Infinity,
              duration: 0.4,
              ease: 'easeInOut' as const,
              delay,
            }
          : { type: 'spring' as const, stiffness: 260, damping: 18, delay },
      scale:
        idleMode === 'twinkle'
          ? {
              repeat: Infinity,
              duration: 2.0,
              ease: 'easeInOut' as const,
              delay: delay + idlePhase * 0.25,
            }
          : { type: 'spring' as const, stiffness: 280, damping: 18, delay },
      opacity:
        idleMode === 'twinkle'
          ? {
              repeat: Infinity,
              duration: 2.0,
              ease: 'easeInOut' as const,
              delay: delay + idlePhase * 0.25,
            }
          : { duration: 0.35, delay },
    };
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: `${spec.x}%`,
        top: `${spec.y}%`,
        width: `${spec.w}%`,
        transform: 'translate(-50%, -50%)',
        zIndex,
        pointerEvents: 'none',
      }}
    >
      <motion.div
        initial={
          reducedMotion
            ? { opacity: 0, scale: 1, y: 0, rotate: baseRotate }
            : { opacity: 0, scale: 0.6, y: 20, rotate: baseRotate - 6 }
        }
        animate={getIdleAnimate()}
        transition={getIdleTransition()}
        style={{ transformOrigin: 'center center' }}
      >
        <div style={{ transform: scaleX === -1 ? 'scaleX(-1)' : undefined }}>
          <Asset
            name={name}
            alt={alt}
            className={`w-full h-auto block ${className}`}
            style={
              dropShadow
                ? { filter: 'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.18))' }
                : undefined
            }
          />
        </div>
      </motion.div>
    </div>
  );
}

interface CloudButtonProps {
  label: string;
  ariaLabel: string;
  onClick: () => void;
  x: number;
  y: number;
  w?: number;
  zIndex?: number;
  shakeTrigger?: number;
  sizeVariant?: 'normal' | 'small';
}

function CloudButton({
  label,
  ariaLabel,
  onClick,
  x,
  y,
  w = 17,
  zIndex = 40,
  shakeTrigger = 0,
  sizeVariant = 'normal',
}: CloudButtonProps) {
  return (
    <div
      style={{
        position: 'absolute',
        left: `${x}%`,
        top: `${y}%`,
        width: `${w}%`,
        transform: 'translate(-50%, -50%)',
        zIndex,
      }}
    >
      <motion.button
        type="button"
        aria-label={ariaLabel}
        onClick={onClick}
        animate={
          shakeTrigger > 0
            ? { x: [0, -14, 14, -10, 10, -5, 0], rotate: [0, -4, 4, -2, 2, 0] }
            : { x: 0, rotate: 0 }
        }
        whileHover={{
          scale: 1.06,
          rotate: [0, -2, 2, 0],
          transition: { duration: 0.35, ease: 'easeInOut' },
        }}
        whileTap={{ scale: 0.95, transition: { duration: 0.1 } }}
        transition={{ duration: 0.35 }}
        className="relative w-full aspect-[2.15/1] flex items-center justify-center bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#EC407A] rounded-full"
        style={{ filter: 'drop-shadow(0 8px 12px rgba(142, 31, 94, 0.22))' }}
      >
        <svg
          viewBox="0 0 260 124"
          className="absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          <path
            d="M42 96 C20 96 10 80 16 63 C10 46 25 28 46 31 C56 14 82 10 99 22 C114 7 146 7 161 22 C178 10 205 14 214 31 C236 28 251 46 244 63 C251 80 240 96 218 96 C207 110 183 114 166 103 C149 116 111 116 94 103 C77 114 53 110 42 96 Z"
            fill="#F48FB1"
          />
        </svg>
        <span
          className="relative z-10 text-[#111111] tracking-wide select-none leading-none"
          style={{
            fontFamily: '"Chewy", "Gaegu", cursive',
            fontSize: sizeVariant === 'small' ? '26px' : '44px',
          }}
        >
          {label}
        </span>
      </motion.button>
    </div>
  );
}

interface AutoFitTextProps {
  lines: readonly string[];
  maxFontSizePx: number;
  minFontSizePx?: number;
  lineHeight?: number;
  className?: string;
  staggerLines?: boolean;
  staggerStartDelay?: number;
  reducedMotion?: boolean;
}

function AutoFitText({
  lines,
  maxFontSizePx,
  minFontSizePx = 12,
  lineHeight = 1.35,
  className = '',
  staggerLines = false,
  staggerStartDelay = 0.2,
  reducedMotion = false,
}: AutoFitTextProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [fontSize, setFontSize] = useState(maxFontSizePx);

  useEffect(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) return;

    let current = maxFontSizePx;
    content.style.fontSize = `${current}px`;

    while (
      current > minFontSizePx &&
      (content.scrollHeight > container.clientHeight + 1 ||
        content.scrollWidth > container.clientWidth + 1)
    ) {
      current -= 0.75;
      content.style.fontSize = `${current}px`;
    }
    setFontSize(current);
  }, [lines, maxFontSizePx, minFontSizePx]);

  return (
    <div
      ref={containerRef}
      className={`w-full h-full overflow-hidden flex items-center justify-center ${className}`}
    >
      <div
        ref={contentRef}
        className="w-full text-center italic"
        style={{
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: `${fontSize}px`,
          lineHeight,
          color: '#2b2b2b',
        }}
      >
        {lines.map((line, idx) =>
          staggerLines ? (
            <motion.p
              key={`${idx}-${line.slice(0, 12)}`}
              initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reducedMotion ? 0.01 : 0.45,
                delay: reducedMotion ? 0 : staggerStartDelay + idx * 0.12,
              }}
              className={idx < lines.length - 1 ? 'mb-[0.35em]' : ''}
            >
              {line}
            </motion.p>
          ) : (
            <p
              key={`${idx}-${line.slice(0, 12)}`}
              className={idx < lines.length - 1 ? 'mb-[0.35em]' : ''}
            >
              {line}
            </p>
          )
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 5. PHOTO + FRAME LAYER HELPER
// ============================================================================
interface FramedPhotoProps {
  frameName: string;
  frameAlt: string;
  photoName: string;
  photoAlt: string;
  frameSpec: PlacementSpec;
  windowPlacement: PhotoWindowPlacement;
  reducedMotion: boolean;
  dropFromAbove?: boolean;
  zoomPhoto?: boolean;
  zIndex?: number;
}

function FramedPhoto({
  frameName,
  frameAlt,
  photoName,
  photoAlt,
  frameSpec,
  windowPlacement,
  reducedMotion,
  dropFromAbove = false,
  zoomPhoto = false,
  zIndex = 12,
}: FramedPhotoProps) {
  const rotate = frameSpec.rotate ?? 0;
  const delay = frameSpec.delay ?? 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: `${frameSpec.x}%`,
        top: `${frameSpec.y}%`,
        width: `${frameSpec.w}%`,
        transform: 'translate(-50%, -50%)',
        zIndex,
        pointerEvents: 'none',
      }}
    >
      <motion.div
        initial={
          reducedMotion
            ? { opacity: 0, y: 0, scale: 1, rotate }
            : dropFromAbove
              ? { opacity: 0, y: -120, scale: 0.92, rotate: rotate - 5 }
              : { opacity: 0, scale: 0.85, y: 18, rotate: rotate - 3 }
        }
        animate={{ opacity: 1, y: 0, scale: 1, rotate }}
        transition={
          reducedMotion
            ? { duration: 0.25, delay }
            : {
                type: 'spring',
                stiffness: dropFromAbove ? 190 : 240,
                damping: dropFromAbove ? 16 : 20,
                delay,
              }
        }
        className="relative w-full"
      >
        {/* Photo sits UNDER frame inside the transparent aperture */}
        <div
          style={{
            position: 'absolute',
            left: windowPlacement.left,
            top: windowPlacement.top,
            width: windowPlacement.width,
            height: windowPlacement.height,
            borderRadius: windowPlacement.borderRadius,
            clipPath: windowPlacement.clipPath,
            transform: windowPlacement.rotate
              ? `rotate(${windowPlacement.rotate}deg)`
              : undefined,
            overflow: 'hidden',
            zIndex: 1,
          }}
        >
          <motion.div
            className="w-full h-full"
            initial={
              reducedMotion
                ? { opacity: 1, scale: 1 }
                : dropFromAbove
                  ? { opacity: 0, scale: 1.04 }
                  : zoomPhoto
                    ? { opacity: 0, scale: 1.08 }
                    : { opacity: 0, scale: 1.02 }
            }
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: zoomPhoto ? 1.2 : 0.6,
              delay: dropFromAbove ? delay + 0.32 : delay + 0.12,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <Asset
              name={photoName}
              alt={photoAlt}
              chromaKey={false}
              className="w-full h-full object-cover"
              style={{
                objectPosition: windowPlacement.objectPosition ?? '50% 30%',
              }}
            />
          </motion.div>
        </div>

        {/* Frame overlays photo */}
        <Asset
          name={frameName}
          alt={frameAlt}
          className="relative z-10 w-full h-auto block"
          style={{ filter: 'drop-shadow(0 8px 14px rgba(0, 0, 0, 0.2))' }}
        />
      </motion.div>
    </div>
  );
}

// ============================================================================
// 6. MAIN <BirthdaySurprise /> COMPONENT (DEFAULT EXPORT, ZERO REQUIRED PROPS)
// ============================================================================
export interface BirthdaySurpriseProps {
  onExitNext?: () => void;
}

export default function BirthdaySurprise({
  onExitNext,
}: BirthdaySurpriseProps = {}) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const stageWrapperRef = useRef<HTMLDivElement | null>(null);
  const [stageScale, setStageScale] = useState(1);
  const [isPortraitPhone, setIsPortraitPhone] = useState(false);

  // Loading state for all assets + chroma-key processing
  const [assetsReady, setAssetsReady] = useState(false);

  // Slide state machine (1..9, React state only)
  const [slide, setSlide] = useState<SurpriseSlideIndex>(1);
  const [visitedSlides, setVisitedSlides] = useState<Set<SurpriseSlideIndex>>(
    () => new Set<SurpriseSlideIndex>([1])
  );
  const [candlesBlown, setCandlesBlown] = useState(false);
  const [openedGifts, setOpenedGifts] = useState<Set<GiftId>>(() => new Set());
  const [noShakeCount, setNoShakeCount] = useState(0);
  const [giftBurstId, setGiftBurstId] = useState<GiftId | null>(null);

  // Optional background music (hidden automatically if bgm file doesn't exist)
  const [bgmAvailable, setBgmAvailable] = useState(false);
  const [bgmMuted, setBgmMuted] = useState(false);
  const bgmAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgmStartedRef = useRef(false);

  // Inject Google Fonts cleanly if hosted standalone without index.html entries
  useEffect(() => {
    const id = 'birthday-surprise-google-fonts';
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Chewy&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,600&family=Kaushan+Script&family=Sue+Ellen+Francisco&display=swap';
    document.head.appendChild(link);
  }, []);

  // Preload all images fast & chroma-key Slide 1 immediately, then remaining stickers in background chunks
  useEffect(() => {
    let active = true;
    const photoFiles = Object.values(CONFIG.photos);
    const slide1Chroma = CHROMA_KEY_ASSETS.filter((name) => SLIDE_1_ASSETS.has(name));
    const remainingChroma = CHROMA_KEY_ASSETS.filter(
      (name) => !SLIDE_1_ASSETS.has(name)
    );

    const priorityJobs: Promise<void>[] = [
      ...slide1Chroma.map((name) => processImageWithChromaKey(name)),
      ...RAW_ASSETS.map((name) => preloadRawImage(name)),
      ...photoFiles.map((name) => preloadRawImage(name)),
    ];

    // Warm raw HTTP cache for remaining assets without blocking first paint
    remainingChroma.forEach((name) => {
      const url = resolveBirthdayUrl(name);
      const img = new Image();
      img.src = url;
    });

    const safetyTimeout = window.setTimeout(() => {
      if (active) setAssetsReady(true);
    }, 1800);

    Promise.all(priorityJobs).then(async () => {
      window.clearTimeout(safetyTimeout);
      if (!active) return;
      setAssetsReady(true);

      // Process remaining stickers in tiny batches so animations stay 60fps
      for (let i = 0; i < remainingChroma.length; i += 2) {
        if (!active) break;
        await Promise.all(
          remainingChroma.slice(i, i + 2).map((name) => processImageWithChromaKey(name))
        );
        await new Promise((r) => window.setTimeout(r, 16));
      }
    });

    return () => {
      active = false;
      window.clearTimeout(safetyTimeout);
    };
  }, []);

  // Check optional CONFIG.bgm existence without console noise
  useEffect(() => {
    if (!CONFIG.bgm) return;
    let active = true;
    const bgmUrl = resolveBirthdayUrl(CONFIG.bgm);
    fetch(bgmUrl, { method: 'HEAD' })
      .then((res) => {
        if (!active) return;
        const ct = res.headers.get('content-type') || '';
        if (res.ok && !ct.includes('text/html')) {
          const audio = new Audio(bgmUrl);
          audio.loop = true;
          audio.volume = 0.35;
          bgmAudioRef.current = audio;
          setBgmAvailable(true);
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
      bgmAudioRef.current?.pause();
      bgmAudioRef.current = null;
    };
  }, []);

  const ensureBgmStarted = useCallback(() => {
    if (!bgmAvailable || bgmStartedRef.current || !bgmAudioRef.current) return;
    bgmStartedRef.current = true;
    bgmAudioRef.current.muted = bgmMuted;
    bgmAudioRef.current.play().catch(() => undefined);
  }, [bgmAvailable, bgmMuted]);

  const toggleBgmMute = () => {
    ensureBgmStarted();
    setBgmMuted((prev) => {
      const next = !prev;
      if (bgmAudioRef.current) {
        bgmAudioRef.current.muted = next;
      }
      return next;
    });
  };

  // Scale 1600x900 stage cleanly to fit viewport with ResizeObserver
  useEffect(() => {
    const el = stageWrapperRef.current;
    if (!el) return;

    const updateSize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      setStageScale(computeStageScale(w, h, 1600, 900));
      setIsPortraitPhone(w < 640 && h > w);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    window.addEventListener('resize', updateSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, [assetsReady]);

  const goToSlide = useCallback((target: SurpriseSlideIndex) => {
    setSlide(target);
    setVisitedSlides((prev) => {
      if (prev.has(target)) return prev;
      const next = new Set(prev);
      next.add(target);
      return next;
    });
  }, []);

  // Confetti burst helper using canvas-confetti
  const fireCelebrationConfetti = useCallback(
    (particleCount = 120) => {
      if (prefersReducedMotion) return;
      try {
        confetti({
          particleCount,
          spread: 85,
          origin: { x: 0.5, y: 0.54 },
          colors: ['#F48FB1', '#FFD54F', '#A7F3D0', '#DDD6FE', '#FF80AB'],
          ticks: 180,
          gravity: 0.85,
        });
      } catch {
        // Ignore in headless/non-canvas environments
      }
    },
    [prefersReducedMotion]
  );

  // Slide 3 auto-advance (after 3s -> Slide 4)
  useEffect(() => {
    if (!assetsReady || slide !== 3) return;
    fireCelebrationConfetti(105);
    const timer = window.setTimeout(() => {
      goToSlide(4);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [assetsReady, slide, goToSlide, fireCelebrationConfetti]);

  const arrowRules = getSlideArrowRules(slide, candlesBlown);

  const handleNextArrow = useCallback(() => {
    if (!arrowRules.showRightArrow || arrowRules.rightDisabled) return;
    ensureBgmStarted();
    playSynthSound('click');
    if (slide === 1) goToSlide(2);
    else if (slide === 2 && candlesBlown) goToSlide(3);
    else if (slide === 3) goToSlide(4);
  }, [arrowRules, ensureBgmStarted, slide, candlesBlown, goToSlide]);

  const handlePrevArrow = useCallback(() => {
    if (!arrowRules.showLeftArrow || arrowRules.leftDisabled) return;
    ensureBgmStarted();
    playSynthSound('click');
    if (slide === 2) goToSlide(1);
    else if (slide === 3) goToSlide(2);
  }, [arrowRules, ensureBgmStarted, slide, goToSlide]);

  // Keyboard support: ArrowLeft / ArrowRight respecting slide rules
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        handleNextArrow();
      } else if (e.key === 'ArrowLeft') {
        handlePrevArrow();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNextArrow, handlePrevArrow]);

  const handleCakeClick = () => {
    if (candlesBlown) return;
    ensureBgmStarted();
    setCandlesBlown(true);
    playSynthSound('blow');
    fireCelebrationConfetti(120);
    window.setTimeout(() => {
      goToSlide(3);
    }, 1800);
  };

  const handleChooseYes = () => {
    ensureBgmStarted();
    playSynthSound('pop');
    goToSlide(6);
  };

  const handleChooseNo = () => {
    ensureBgmStarted();
    playSynthSound('click');
    setNoShakeCount((c) => c + 1);
    window.setTimeout(() => {
      goToSlide(5);
    }, 360);
  };

  const handleTryAgainOkay = () => {
    ensureBgmStarted();
    playSynthSound('click');
    goToSlide(4);
  };

  const handleOpenGift = (giftId: GiftId) => {
    ensureBgmStarted();
    playSynthSound('pop');
    setGiftBurstId(giftId);
    setOpenedGifts((prev) => {
      const next = new Set(prev);
      next.add(giftId);
      return next;
    });
    if (!prefersReducedMotion) {
      const xOrigin = giftId === 'gift1' ? 0.2 : giftId === 'gift2' ? 0.5 : 0.8;
      try {
        confetti({
          particleCount: 45,
          spread: 55,
          origin: { x: xOrigin, y: 0.52 },
          colors: ['#F48FB1', '#FFD54F', '#FCE4EC', '#F06292'],
        });
      } catch {
        // Ignore
      }
    }
    window.setTimeout(() => {
      setGiftBurstId(null);
      goToSlide(giftIdToSlide(giftId));
    }, 180);
  };

  const handleBackToGifts = () => {
    ensureBgmStarted();
    playSynthSound('click');
    goToSlide(6);
  };

  const interpolatedLetterLines = useMemo(
    () =>
      interpolateTemplateLines(
        CONFIG.letterText,
        CONFIG.recipientName,
        CONFIG.senderName
      ),
    []
  );

  const interpolatedJournalLines = useMemo(
    () =>
      interpolateTemplateLines(
        CONFIG.journalWishText,
        CONFIG.recipientName,
        CONFIG.senderName
      ),
    []
  );

  // ============================================================================
  // RENDER
  // ============================================================================
  if (!assetsReady) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center bg-[#F8F4D8] text-[#8E1F5E] select-none"
        role="status"
        aria-label="Loading your surprise"
        style={{
          backgroundImage: 'radial-gradient(#F7B6C8 14%, transparent 15%)',
          backgroundSize: '42px 42px',
        }}
      >
        <motion.div
          animate={prefersReducedMotion ? undefined : { scale: [1, 1.18, 1] }}
          transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut' }}
          className="text-5xl mb-3"
          aria-hidden="true"
        >
          🩷
        </motion.div>
        <p
          className="text-2xl tracking-wide"
          style={{ fontFamily: '"Kaushan Script", cursive' }}
        >
          Loading your surprise...
        </p>
      </div>
    );
  }

  return (
    <div
      ref={stageWrapperRef}
      data-surprise-slide={slide}
      className="relative w-full h-full overflow-hidden select-none"
      style={{
        backgroundColor: '#F8F4D8',
        backgroundImage: 'radial-gradient(rgba(244, 143, 177, 0.35) 5px, transparent 5px)',
        backgroundSize: '48px 48px',
      }}
    >
      {/* Portrait Phone Friendly Rotate Hint */}
      {isPortraitPhone && (
        <div
          className="absolute top-2 left-1/2 -translate-x-1/2 z-50 px-3 py-1 rounded-full bg-[#FFF0F5]/95 border border-[#F48FB1] text-[#8E1F5E] text-[11px] font-medium shadow-sm whitespace-nowrap pointer-events-none"
          aria-live="polite"
        >
          Rotate your phone for the best experience
        </div>
      )}

      {/* Scaled 1600x900 16:9 Stage (never crops, centered & letterboxed in cream) */}
      <div
        className="absolute left-1/2 top-1/2 overflow-hidden shadow-2xl"
        style={{
          width: 1600,
          height: 900,
          transform: `translate(-50%, -50%) scale(${stageScale})`,
          transformOrigin: 'center center',
          backgroundColor: '#F8F4D8',
          backgroundImage:
            'radial-gradient(rgba(244, 143, 177, 0.52) 13px, transparent 14px)',
          backgroundSize: '86px 86px',
        }}
      >
        {/* Base full-bleed background (bg-main.png over cream polka dots) */}
        <Asset
          name="bg-main.png"
          alt="Pastel pink polka dot and disco ball scrapbook background"
          chromaKey={false}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          style={{ zIndex: 1 }}
        />

        {/* Subtle diagonal soft-light shimmer over background */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            animate={{ x: ['-35%', '35%', '-35%'], opacity: [0.12, 0.26, 0.12] }}
            transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
            className="absolute inset-0 pointer-events-none"
            style={{
              zIndex: 2,
              background:
                'linear-gradient(125deg, transparent 30%, rgba(255,255,255,0.45) 50%, transparent 70%)',
            }}
          />
        )}

        {/* Optional BGM Mute/Unmute Toggle (top-right, hidden if bgm missing) */}
        {bgmAvailable && (
          <button
            type="button"
            onClick={toggleBgmMute}
            aria-label={bgmMuted ? 'Unmute surprise music' : 'Mute surprise music'}
            className="absolute top-6 right-7 z-50 w-12 h-12 rounded-full bg-[#FFF0F5]/90 border-2 border-[#F48FB1] text-[#8E1F5E] shadow-md flex items-center justify-center hover:scale-105 transition-transform focus-visible:outline-4 focus-visible:outline-[#EC407A]"
          >
            <span aria-hidden="true" className="text-xl">
              {bgmMuted ? '🔇' : '🎵'}
            </span>
          </button>
        )}

        {/* SLIDE STAGE CONTENT (AnimatePresence crossfade + subtle scale) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={slide}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.01 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
            style={{ zIndex: 10 }}
          >
            {/* ---------------- SLIDE 1: INTRO ---------------- */}
            {slide === 1 && (
              <div className="relative w-full h-full">
                {/* Left Vertical Stripes Panel (#D81B60 & #F4A6C0, 28px stripes + woven texture) */}
                <div
                  aria-hidden="true"
                  className="absolute top-0 bottom-0 left-0"
                  style={{
                    width: `${PLACEMENT.intro.stripePanelWidthPct}%`,
                    zIndex: 5,
                    backgroundImage: `
                      repeating-linear-gradient(
                        90deg,
                        #D81B60 0px,
                        #D81B60 28px,
                        #F4A6C0 28px,
                        #F4A6C0 56px
                      ),
                      repeating-linear-gradient(
                        0deg,
                        rgba(255,255,255,0.08) 0px,
                        rgba(255,255,255,0.08) 2px,
                        rgba(0,0,0,0.04) 2px,
                        rgba(0,0,0,0.04) 4px
                      )
                    `,
                    backgroundBlendMode: 'overlay',
                    boxShadow: '6px 0 24px rgba(0, 0, 0, 0.08)',
                  }}
                />

                {/* Stamp Frame with photos.intro */}
                <FramedPhoto
                  frameName="frame-stamp.png"
                  frameAlt="Scalloped stamp photo frame"
                  photoName={CONFIG.photos.intro}
                  photoAlt={CONFIG.photoAlts.intro}
                  frameSpec={PLACEMENT.intro.frameStamp}
                  windowPlacement={PLACEMENT.photoWindows.introStamp}
                  reducedMotion={prefersReducedMotion}
                  zoomPhoto
                  zIndex={15}
                />

                <Sticker
                  name="star-leopard.png"
                  alt="Leopard print star sticker"
                  spec={PLACEMENT.intro.starLeopard}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={1}
                  zIndex={26}
                />
                <Sticker
                  name="star-gold.png"
                  alt="Gold glitter star sticker"
                  spec={PLACEMENT.intro.starGold}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={2}
                  zIndex={25}
                />
                <Sticker
                  name="star-pink.png"
                  alt="Pink glitter star sticker"
                  spec={PLACEMENT.intro.starPink}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={3}
                  zIndex={27}
                />
                <Sticker
                  name="tape-birthday-girl.png"
                  alt="Birthday Girl tape sticker"
                  spec={PLACEMENT.intro.tapeBirthdayGirl}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={4}
                  zIndex={28}
                />
                <Sticker
                  name="vinyl-heart.png"
                  alt="Heart shaped vinyl record sticker"
                  spec={PLACEMENT.intro.vinylHeart}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={5}
                  zIndex={28}
                />

                <Sticker
                  name="streamers.png"
                  alt="Hanging party streamers"
                  spec={PLACEMENT.intro.streamerLeft}
                  reducedMotion={prefersReducedMotion}
                  idleMode="none"
                  zIndex={22}
                />
                <Sticker
                  name="streamers.png"
                  alt="Hanging party streamers right"
                  spec={PLACEMENT.intro.streamerRight}
                  reducedMotion={prefersReducedMotion}
                  idleMode="none"
                  zIndex={22}
                />
                <Sticker
                  name="sticker-happy-birthday.png"
                  alt="Happy Birthday magazine collage sticker"
                  spec={PLACEMENT.intro.stickerHappyBirthday}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={2}
                  zIndex={25}
                />
              </div>
            )}

            {/* ---------------- SLIDE 2: CANDLES ---------------- */}
            {slide === 2 && (
              <div className="relative w-full h-full">
                {/* Title */}
                <h2
                  className="absolute text-center whitespace-nowrap"
                  style={{
                    left: `${PLACEMENT.candles.title.x}%`,
                    top: `${PLACEMENT.candles.title.y}%`,
                    transform: 'translate(-50%, -50%)',
                    fontFamily: '"Kaushan Script", cursive',
                    fontSize: '108px',
                    color: '#1a1a1a',
                    textShadow:
                      '3px 3px 0 #FFFFFF, -2px -2px 0 #FFFFFF, 0 8px 16px rgba(0,0,0,0.08)',
                    zIndex: 35,
                  }}
                >
                  Blow out the Candles !!!
                </h2>

                <Sticker
                  name="streamers.png"
                  alt="Party streamers left"
                  spec={PLACEMENT.candles.streamerLeft}
                  reducedMotion={prefersReducedMotion}
                  idleMode="none"
                  zIndex={20}
                />
                <Sticker
                  name="streamers.png"
                  alt="Party streamers right"
                  spec={PLACEMENT.candles.streamerRight}
                  reducedMotion={prefersReducedMotion}
                  idleMode="none"
                  zIndex={20}
                />

                <Sticker
                  name="firework.png"
                  alt="Sparkling firework left"
                  spec={PLACEMENT.candles.fireworkLeft}
                  reducedMotion={prefersReducedMotion}
                  idleMode="twinkle"
                  idlePhase={0}
                  zIndex={22}
                />
                <Sticker
                  name="firework.png"
                  alt="Sparkling firework right"
                  spec={PLACEMENT.candles.fireworkRight}
                  reducedMotion={prefersReducedMotion}
                  idleMode="twinkle"
                  idlePhase={2}
                  zIndex={22}
                />

                <Sticker
                  name="dogs.png"
                  alt="Celebration puppies dancing left"
                  spec={PLACEMENT.candles.dogsLeft}
                  reducedMotion={prefersReducedMotion}
                  idleMode="bob"
                  idlePhase={0}
                  zIndex={25}
                />
                <Sticker
                  name="dogs.png"
                  alt="Celebration puppies dancing right"
                  spec={PLACEMENT.candles.dogsRight}
                  reducedMotion={prefersReducedMotion}
                  idleMode="bob"
                  idlePhase={1.5}
                  zIndex={25}
                />

                {/* Clickable Cake (lit -> out crossfade + warm flame glow) */}
                <div
                  style={{
                    position: 'absolute',
                    left: `${PLACEMENT.candles.cake.x}%`,
                    top: `${PLACEMENT.candles.cake.y}%`,
                    width: `${PLACEMENT.candles.cake.w}%`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: 30,
                  }}
                >
                  <motion.button
                    type="button"
                    aria-label={
                      candlesBlown
                        ? 'Candles blown out'
                        : 'Click on the cake to blow out the candles'
                    }
                    disabled={candlesBlown}
                    onClick={handleCakeClick}
                    whileHover={
                      candlesBlown
                        ? undefined
                        : {
                            scale: 1.04,
                            rotate: [0, -2, 2, 0],
                            transition: { duration: 0.35, ease: 'easeInOut' },
                          }
                    }
                    whileTap={
                      candlesBlown
                        ? undefined
                        : { scale: 0.96, transition: { duration: 0.1 } }
                    }
                    className={`relative w-full bg-transparent border-0 p-0 focus-visible:outline-4 focus-visible:outline-[#EC407A] rounded-3xl ${
                      candlesBlown ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    {/* Soft flickering flame aura behind/over candle tips */}
                    {!candlesBlown && !prefersReducedMotion && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-[18%] top-[2%] h-[28%] pointer-events-none flex justify-between items-center px-2"
                        style={{ zIndex: 2 }}
                      >
                        {[0, 1, 2, 3, 4].map((idx) => (
                          <motion.span
                            key={idx}
                            animate={{
                              scale: [0.9, 1.18, 0.95],
                              opacity: [0.55, 0.95, 0.6],
                            }}
                            transition={{
                              repeat: Infinity,
                              duration: 0.35 + (idx % 3) * 0.12,
                              ease: 'easeInOut',
                            }}
                            className="w-7 h-10 rounded-full"
                            style={{
                              background:
                                'radial-gradient(circle, rgba(255,241,118,0.85) 0%, rgba(255,167,38,0.45) 55%, transparent 75%)',
                              filter: 'blur(3px)',
                            }}
                          />
                        ))}
                      </div>
                    )}

                    <motion.div
                      animate={{ opacity: candlesBlown ? 0 : 1 }}
                      transition={{ duration: 0.3 }}
                      className="relative"
                    >
                      <Asset
                        name="cake-lit.png"
                        alt="Birthday cake with lit candles"
                        className="w-full h-auto block"
                        style={{
                          filter: 'drop-shadow(0 12px 18px rgba(0, 0, 0, 0.2))',
                        }}
                      />
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: candlesBlown ? 1 : 0 }}
                      transition={{ duration: 0.3 }}
                      className="absolute inset-0"
                    >
                      <Asset
                        name="cake-out.png"
                        alt="Birthday cake with candles blown out"
                        className="w-full h-auto block"
                        style={{
                          filter: 'drop-shadow(0 12px 18px rgba(0, 0, 0, 0.2))',
                        }}
                      />
                    </motion.div>
                  </motion.button>
                </div>

                {/* Pulsing caption wrapped so Framer Motion preserves centering */}
                <div
                  className="absolute pointer-events-none"
                  style={{
                    left: `${PLACEMENT.candles.caption.x}%`,
                    top: `${PLACEMENT.candles.caption.y}%`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: 35,
                  }}
                >
                  <motion.p
                    animate={
                      prefersReducedMotion
                        ? { opacity: candlesBlown ? 0 : 1 }
                        : candlesBlown
                          ? { opacity: 0 }
                          : { opacity: [0.65, 1, 0.65], scale: [0.98, 1.03, 0.98] }
                    }
                    transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                    className="whitespace-nowrap"
                    style={{
                      fontFamily: '"Kaushan Script", cursive',
                      fontSize: '40px',
                      color: '#1a1a1a',
                    }}
                  >
                    Click on the cake
                  </motion.p>
                </div>
              </div>
            )}

            {/* ---------------- SLIDE 3: HAPPY BIRTHDAY ---------------- */}
            {slide === 3 && (
              <div className="relative w-full h-full">
                {/* Bouncy letter-by-letter title */}
                <h2
                  aria-label="Yay!! Happy Birthdayyy"
                  className="absolute text-center whitespace-nowrap flex items-center justify-center"
                  style={{
                    left: `${PLACEMENT.candles.title.x}%`,
                    top: `${PLACEMENT.candles.title.y}%`,
                    transform: 'translate(-50%, -50%)',
                    fontFamily: '"Kaushan Script", cursive',
                    fontSize: '108px',
                    color: '#1a1a1a',
                    textShadow:
                      '3px 3px 0 #FFFFFF, -2px -2px 0 #FFFFFF, 0 8px 16px rgba(0,0,0,0.08)',
                    zIndex: 35,
                  }}
                >
                  {Array.from('Yay!! Happy Birthdayyy').map((ch, idx) => (
                    <motion.span
                      key={`${idx}-${ch}`}
                      aria-hidden="true"
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1, y: 0 }
                          : { opacity: 0, y: 26, scale: 0.7 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 16,
                        delay: prefersReducedMotion ? 0 : idx * 0.032,
                      }}
                      className="inline-block"
                      style={{ minWidth: ch === ' ' ? '0.28em' : undefined }}
                    >
                      {ch}
                    </motion.span>
                  ))}
                </h2>

                <Sticker
                  name="streamers.png"
                  alt="Party streamers left"
                  spec={PLACEMENT.candles.streamerLeft}
                  reducedMotion={prefersReducedMotion}
                  idleMode="none"
                  zIndex={20}
                />
                <Sticker
                  name="streamers.png"
                  alt="Party streamers right"
                  spec={PLACEMENT.candles.streamerRight}
                  reducedMotion={prefersReducedMotion}
                  idleMode="none"
                  zIndex={20}
                />

                <Sticker
                  name="firework.png"
                  alt="Sparkling firework left"
                  spec={PLACEMENT.candles.fireworkLeft}
                  reducedMotion={prefersReducedMotion}
                  idleMode="twinkle"
                  idlePhase={0}
                  zIndex={22}
                />
                <Sticker
                  name="firework.png"
                  alt="Sparkling firework right"
                  spec={PLACEMENT.candles.fireworkRight}
                  reducedMotion={prefersReducedMotion}
                  idleMode="twinkle"
                  idlePhase={2}
                  zIndex={22}
                />

                {/* Dogs dancing faster */}
                <Sticker
                  name="dogs.png"
                  alt="Puppies cheering left"
                  spec={PLACEMENT.candles.dogsLeft}
                  reducedMotion={prefersReducedMotion}
                  idleMode="fastBob"
                  idlePhase={0}
                  zIndex={25}
                />
                <Sticker
                  name="dogs.png"
                  alt="Puppies cheering right"
                  spec={PLACEMENT.candles.dogsRight}
                  reducedMotion={prefersReducedMotion}
                  idleMode="fastBob"
                  idlePhase={1}
                  zIndex={25}
                />

                {/* Cake out + subtle rising smoke puffs */}
                <div
                  style={{
                    position: 'absolute',
                    left: `${PLACEMENT.candles.cake.x}%`,
                    top: `${PLACEMENT.candles.cake.y}%`,
                    width: `${PLACEMENT.candles.cake.w}%`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: 30,
                  }}
                >
                  {!prefersReducedMotion && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-[22%] top-[-12%] h-[28%] pointer-events-none flex justify-around"
                    >
                      {[0, 1, 2].map((i) => (
                        <motion.div
                          key={i}
                          animate={{
                            y: [0, -45, -75],
                            x: [0, i === 1 ? 8 : -8, i === 1 ? -4 : 6],
                            opacity: [0.45, 0.25, 0],
                            scale: [0.8, 1.3, 1.7],
                          }}
                          transition={{
                            repeat: Infinity,
                            duration: 2.2,
                            delay: i * 0.65,
                            ease: 'easeOut',
                          }}
                          className="w-7 h-7 rounded-full bg-gray-400/50 blur-[6px]"
                        />
                      ))}
                    </div>
                  )}
                  <Asset
                    name="cake-out.png"
                    alt="Celebration birthday cake with blown candles"
                    className="w-full h-auto block"
                    style={{
                      filter: 'drop-shadow(0 12px 18px rgba(0, 0, 0, 0.2))',
                    }}
                  />
                </div>
              </div>
            )}

            {/* ---------------- SLIDE 4: ACCEPT GIFTS ---------------- */}
            {slide === 4 && (
              <div className="relative w-full h-full">
                <h2
                  className="absolute text-center whitespace-nowrap"
                  style={{
                    left: `${PLACEMENT.accept.title.x}%`,
                    top: `${PLACEMENT.accept.title.y}%`,
                    transform: 'translate(-50%, -50%)',
                    fontFamily: '"Sue Ellen Francisco", cursive',
                    fontSize: '112px',
                    color: '#111111',
                    zIndex: 35,
                  }}
                >
                  Accept your gifts?
                </h2>

                <Sticker
                  name="cat-happy.png"
                  alt="Cute orange kitten holding cake and pink tulips"
                  spec={PLACEMENT.accept.cat}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={0}
                  zIndex={25}
                />

                <CloudButton
                  label="YES"
                  ariaLabel="Accept your gifts — Yes"
                  x={PLACEMENT.accept.yes.x}
                  y={PLACEMENT.accept.yes.y}
                  w={PLACEMENT.accept.yes.w}
                  onClick={handleChooseYes}
                />
                <CloudButton
                  label="NO"
                  ariaLabel="Decline gifts — No"
                  x={PLACEMENT.accept.no.x}
                  y={PLACEMENT.accept.no.y}
                  w={PLACEMENT.accept.no.w}
                  shakeTrigger={noShakeCount}
                  onClick={handleChooseNo}
                />
              </div>
            )}

            {/* ---------------- SLIDE 5: TRY AGAIN ---------------- */}
            {slide === 5 && (
              <div className="relative w-full h-full">
                <h2
                  className="absolute text-center whitespace-nowrap"
                  style={{
                    left: `${PLACEMENT.tryAgain.title.x}%`,
                    top: `${PLACEMENT.tryAgain.title.y}%`,
                    transform: 'translate(-50%, -50%)',
                    fontFamily: '"Sue Ellen Francisco", cursive',
                    fontSize: '112px',
                    color: '#111111',
                    zIndex: 35,
                  }}
                >
                  Please try again
                </h2>

                <Sticker
                  name="cat-sad.png"
                  alt="Sad teary kitten holding cake and tulips"
                  spec={PLACEMENT.tryAgain.cat}
                  reducedMotion={prefersReducedMotion}
                  idleMode="tremble"
                  zIndex={25}
                />

                {/* Animated blue-white tear droplets dripping from eyes */}
                {!prefersReducedMotion && (
                  <div
                    aria-hidden="true"
                    className="absolute pointer-events-none"
                    style={{
                      left: '50%',
                      top: '46%',
                      width: '12%',
                      height: '12%',
                      transform: 'translate(-50%, -50%)',
                      zIndex: 30,
                    }}
                  >
                    {[24, 72].map((leftPct, idx) => (
                      <motion.span
                        key={leftPct}
                        animate={{
                          y: [0, 38],
                          opacity: [0, 0.9, 0],
                          scale: [0.7, 1, 0.8],
                        }}
                        transition={{
                          repeat: Infinity,
                          duration: 1.35,
                          delay: idx * 0.55,
                          ease: 'easeIn',
                        }}
                        className="absolute top-0 w-3 h-4 rounded-full"
                        style={{
                          left: `${leftPct}%`,
                          background:
                            'linear-gradient(180deg, #E3F2FD 0%, #64B5F6 100%)',
                          boxShadow: '0 0 6px rgba(100,181,246,0.6)',
                        }}
                      />
                    ))}
                  </div>
                )}

                <CloudButton
                  label="OKAY"
                  ariaLabel="Okay, go back to accept gifts"
                  x={PLACEMENT.tryAgain.okay.x}
                  y={PLACEMENT.tryAgain.okay.y}
                  w={PLACEMENT.tryAgain.okay.w}
                  onClick={handleTryAgainOkay}
                />
              </div>
            )}

            {/* ---------------- SLIDE 6: CHOOSE GIFT ---------------- */}
            {slide === 6 && (
              <div className="relative w-full h-full">
                <h2
                  className="absolute text-center whitespace-nowrap"
                  style={{
                    left: `${PLACEMENT.chooseGift.title.x}%`,
                    top: `${PLACEMENT.chooseGift.title.y}%`,
                    transform: 'translate(-50%, -50%)',
                    fontFamily: '"Kaushan Script", cursive',
                    fontSize: '104px',
                    color: '#1a1a1a',
                    textShadow:
                      '3px 3px 0 #FFFFFF, -2px -2px 0 #FFFFFF, 0 8px 16px rgba(0,0,0,0.08)',
                    zIndex: 35,
                  }}
                >
                  Yay! Choose your gift
                </h2>

                <Sticker
                  name="cocktail.png"
                  alt="Sparkling pink cocktail sticker"
                  spec={PLACEMENT.chooseGift.cocktail}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={1}
                  zIndex={26}
                />
                <Sticker
                  name="butterfly.png"
                  alt="Pink and gold butterfly sticker"
                  spec={PLACEMENT.chooseGift.butterfly}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={3}
                  zIndex={26}
                />

                {(
                  [
                    {
                      id: 'gift1' as GiftId,
                      label: 'Gift 1',
                      aria: 'Open Gift 1 — Love Letter',
                      asset: 'gift-letters.png',
                      spec: PLACEMENT.chooseGift.gift1,
                    },
                    {
                      id: 'gift2' as GiftId,
                      label: 'Gift 2',
                      aria: 'Open Gift 2 — Flowers',
                      asset: 'gift-bouquet.png',
                      spec: PLACEMENT.chooseGift.gift2,
                    },
                    {
                      id: 'gift3' as GiftId,
                      label: 'Gift 3',
                      aria: 'Open Gift 3 — Memory Journal',
                      asset: 'gift-boxes.png',
                      spec: PLACEMENT.chooseGift.gift3,
                    },
                  ] as const
                ).map((gift, idx) => {
                  const isOpened = openedGifts.has(gift.id);
                  const isBursting = giftBurstId === gift.id;
                  return (
                    <React.Fragment key={gift.id}>
                      <div
                        style={{
                          position: 'absolute',
                          left: `${gift.spec.x}%`,
                          top: `${gift.spec.y}%`,
                          width: `${gift.spec.w}%`,
                          transform: 'translate(-50%, -50%)',
                          zIndex: 30,
                        }}
                      >
                        <motion.button
                          type="button"
                          aria-label={gift.aria}
                          onClick={() => handleOpenGift(gift.id)}
                          initial={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, scale: 0.65, y: 24 }
                          }
                          animate={
                            isBursting
                              ? { opacity: 0.2, scale: 1.18, y: -18 }
                              : { opacity: 1, scale: 1, y: 0 }
                          }
                          whileHover={{
                            y: -12,
                            rotate: [0, -3, 3, 0],
                            filter:
                              'drop-shadow(0 16px 24px rgba(236, 64, 122, 0.3))',
                            transition: { duration: 0.36, ease: 'easeInOut' },
                          }}
                          whileTap={{
                            scale: 0.95,
                            transition: { duration: 0.1 },
                          }}
                          transition={{
                            type: 'spring',
                            stiffness: 260,
                            damping: 18,
                            delay: idx * 0.1,
                          }}
                          className="relative w-full bg-transparent border-0 p-0 cursor-pointer rounded-3xl focus-visible:outline-4 focus-visible:outline-[#EC407A]"
                        >
                          <Asset
                            name={gift.asset}
                            alt={gift.label}
                            className="w-full h-auto block"
                            style={{
                              filter:
                                'drop-shadow(0 10px 14px rgba(0, 0, 0, 0.18))',
                            }}
                          />

                          {/* Opened gift sparkle badge */}
                          {isOpened && (
                            <motion.div
                              initial={{ scale: 0, rotate: -20 }}
                              animate={{ scale: 1, rotate: 8 }}
                              className="absolute -top-3 -right-2 w-12 h-12 pointer-events-none"
                            >
                              <Asset
                                name="gem-heart.png"
                                alt="Opened gift gem heart"
                                className="w-full h-auto block"
                                style={{
                                  filter:
                                    'drop-shadow(0 4px 8px rgba(0,0,0,0.2))',
                                }}
                              />
                            </motion.div>
                          )}
                        </motion.button>
                      </div>

                      {/* Pink Ribbon Banner Label */}
                      <button
                        type="button"
                        aria-label={gift.aria}
                        onClick={() => handleOpenGift(gift.id)}
                        className="absolute flex items-center justify-center bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-4 focus-visible:outline-[#EC407A] rounded"
                        style={{
                          left: `${gift.spec.x}%`,
                          top: `${PLACEMENT.chooseGift.labelY}%`,
                          width: '210px',
                          height: '58px',
                          transform: 'translate(-50%, -50%)',
                          zIndex: 32,
                        }}
                      >
                        <svg
                          viewBox="0 0 210 58"
                          className="absolute inset-0 w-full h-full"
                          aria-hidden="true"
                        >
                          <polygon
                            points="0,4 210,4 192,29 210,54 0,54 18,29"
                            fill="#F7B6C8"
                          />
                        </svg>
                        <span
                          className="relative z-10 text-[#111111]"
                          style={{
                            fontFamily: '"Kaushan Script", cursive',
                            fontSize: '34px',
                          }}
                        >
                          {gift.label}
                        </span>
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
            )}

            {/* ---------------- SLIDE 7: GIFT 1 (LETTER + ROCOCO FRAMES) ---------------- */}
            {slide === 7 && (
              <div className="relative w-full h-full">
                {/* Letter Paper Container (left side, sits above bg-main left strip) */}
                <div
                  style={{
                    position: 'absolute',
                    left: `${PLACEMENT.giftLetter.letterPaper.x}%`,
                    top: `${PLACEMENT.giftLetter.letterPaper.y}%`,
                    width: `${PLACEMENT.giftLetter.letterPaper.w}%`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: 18,
                  }}
                >
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 18, scale: 0.96 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.45 }}
                    className="relative w-full"
                  >
                    <Asset
                      name="letter-paper.png"
                      alt="Scalloped pink parchment letter paper"
                      className="w-full h-auto block"
                      style={{
                        filter: 'drop-shadow(0 12px 20px rgba(0, 0, 0, 0.18))',
                      }}
                    />

                    {/* Auto-fitted italic letter text inside paper margins */}
                    <div
                      className="absolute"
                      style={{
                        left: '17%',
                        right: '17.5%',
                        top: '20.5%',
                        bottom: '13.5%',
                        zIndex: 20,
                      }}
                    >
                      <AutoFitText
                        lines={interpolatedLetterLines}
                        maxFontSizePx={22}
                        minFontSizePx={13}
                        lineHeight={1.32}
                        staggerLines
                        staggerStartDelay={0.22}
                        reducedMotion={prefersReducedMotion}
                      />
                    </div>
                  </motion.div>
                </div>

                {/* Decorative Stickers on Left Half */}
                <Sticker
                  name="clamp-clip.png"
                  alt="Pink polka dot binder clip"
                  spec={PLACEMENT.giftLetter.clampClip}
                  reducedMotion={prefersReducedMotion}
                  idleMode="none"
                  zIndex={26}
                />
                <Sticker
                  name="butterfly.png"
                  alt="Pink butterfly sticker"
                  spec={PLACEMENT.giftLetter.butterfly}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={1}
                  zIndex={27}
                />
                <Sticker
                  name="firework.png"
                  alt="Firework sparkle top left"
                  spec={PLACEMENT.giftLetter.fireworkTopLeft}
                  reducedMotion={prefersReducedMotion}
                  idleMode="twinkle"
                  idlePhase={0}
                  zIndex={26}
                />
                <Sticker
                  name="cake-small.png"
                  alt="Mini birthday cake sticker"
                  spec={PLACEMENT.giftLetter.cakeSmall}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={2}
                  zIndex={27}
                />
                <Sticker
                  name="bunnies.png"
                  alt="Hugging pink bunnies sticker"
                  spec={PLACEMENT.giftLetter.bunnies}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={3}
                  zIndex={28}
                />

                {/* Right Side: Two Rococo Frames dropping in with spring */}
                <FramedPhoto
                  frameName="frame-rococo.png"
                  frameAlt="Pink rococo frame top"
                  photoName={CONFIG.photos.letter1}
                  photoAlt={CONFIG.photoAlts.letter1}
                  frameSpec={PLACEMENT.giftLetter.rococoTop}
                  windowPlacement={PLACEMENT.photoWindows.letterRococoTop}
                  reducedMotion={prefersReducedMotion}
                  dropFromAbove
                  zIndex={20}
                />
                <FramedPhoto
                  frameName="frame-rococo.png"
                  frameAlt="Pink rococo frame bottom"
                  photoName={CONFIG.photos.letter2}
                  photoAlt={CONFIG.photoAlts.letter2}
                  frameSpec={PLACEMENT.giftLetter.rococoBottom}
                  windowPlacement={PLACEMENT.photoWindows.letterRococoBottom}
                  reducedMotion={prefersReducedMotion}
                  dropFromAbove
                  zIndex={21}
                />

                <Sticker
                  name="sticker-princess.png"
                  alt="Princess glitter sticker"
                  spec={PLACEMENT.giftLetter.princess}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={2}
                  zIndex={28}
                />
                <Sticker
                  name="star-pink.png"
                  alt="Pink star sticker"
                  spec={PLACEMENT.giftLetter.starPink}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={4}
                  zIndex={28}
                />
                <Sticker
                  name="firework.png"
                  alt="Firework sparkle mid right"
                  spec={PLACEMENT.giftLetter.fireworkMidRight}
                  reducedMotion={prefersReducedMotion}
                  idleMode="twinkle"
                  idlePhase={1}
                  zIndex={27}
                />
                <Sticker
                  name="firework.png"
                  alt="Firework sparkle bottom center"
                  spec={PLACEMENT.giftLetter.fireworkBottomCenter}
                  reducedMotion={prefersReducedMotion}
                  idleMode="twinkle"
                  idlePhase={3}
                  zIndex={27}
                />
                <Sticker
                  name="dachshund.png"
                  alt="Birthday dachshund puppy sticker"
                  spec={PLACEMENT.giftLetter.dachshund}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={5}
                  zIndex={29}
                />

                <CloudButton
                  label="Back to gifts"
                  ariaLabel="Back to gifts"
                  x={50}
                  y={91.5}
                  w={14}
                  sizeVariant="small"
                  onClick={handleBackToGifts}
                />
              </div>
            )}

            {/* ---------------- SLIDE 8: GIFT 2 (FLOWERS + FILMSTRIP) ---------------- */}
            {slide === 8 && (
              <div className="relative w-full h-full">
                {/* Plum Script Title */}
                <h2
                  className="absolute text-center whitespace-nowrap"
                  style={{
                    left: `${PLACEMENT.giftFlowers.title.x}%`,
                    top: `${PLACEMENT.giftFlowers.title.y}%`,
                    transform: 'translate(-50%, -50%)',
                    fontFamily: '"Kaushan Script", cursive',
                    fontSize: '82px',
                    color: '#8E1F5E',
                    textShadow:
                      '3px 3px 0 #FFFFFF, -2px -2px 0 #FFFFFF, 0 6px 14px rgba(0,0,0,0.08)',
                    zIndex: 34,
                  }}
                >
                  Some flowers for you!!
                </h2>

                {/* Filmstrip rotated left, bleeding off top & bottom, with 3 photos UNDER windows */}
                <div
                  style={{
                    position: 'absolute',
                    left: `${PLACEMENT.giftFlowers.filmstrip.x}%`,
                    top: `${PLACEMENT.giftFlowers.filmstrip.y}%`,
                    width: `${PLACEMENT.giftFlowers.filmstrip.w}%`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: 14,
                    pointerEvents: 'none',
                  }}
                >
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0, rotate: PLACEMENT.giftFlowers.filmstrip.rotate }
                        : {
                            opacity: 0,
                            y: -40,
                            rotate: (PLACEMENT.giftFlowers.filmstrip.rotate ?? 0) - 4,
                          }
                    }
                    animate={{
                      opacity: 1,
                      y: 0,
                      rotate: PLACEMENT.giftFlowers.filmstrip.rotate ?? 0,
                    }}
                    transition={{ type: 'spring', stiffness: 190, damping: 20 }}
                    className="relative w-full"
                  >
                    {(
                      [
                        {
                          photo: CONFIG.photos.film1,
                          win: PLACEMENT.photoWindows.film1,
                          alt: CONFIG.photoAlts.film1,
                        },
                        {
                          photo: CONFIG.photos.film2,
                          win: PLACEMENT.photoWindows.film2,
                          alt: CONFIG.photoAlts.film2,
                        },
                        {
                          photo: CONFIG.photos.film3,
                          win: PLACEMENT.photoWindows.film3,
                          alt: CONFIG.photoAlts.film3,
                        },
                      ] as const
                    ).map((slot, i) => (
                      <div
                        key={i}
                        style={{
                          position: 'absolute',
                          left: slot.win.left,
                          top: slot.win.top,
                          width: slot.win.width,
                          height: slot.win.height,
                          transform: slot.win.rotate
                            ? `rotate(${slot.win.rotate}deg)`
                            : undefined,
                          overflow: 'hidden',
                          zIndex: 1,
                        }}
                      >
                        <Asset
                          name={slot.photo}
                          alt={slot.alt}
                          chromaKey={false}
                          className="w-full h-full object-cover"
                          style={{
                            objectPosition: slot.win.objectPosition ?? '50% 25%',
                          }}
                        />
                      </div>
                    ))}

                    <Asset
                      name="filmstrip.png"
                      alt="Pink scalloped filmstrip frame"
                      className="relative z-10 w-full h-auto block"
                      style={{
                        filter: 'drop-shadow(0 10px 18px rgba(0, 0, 0, 0.22))',
                      }}
                    />
                  </motion.div>
                </div>

                {/* Surrounding Stickers */}
                <Sticker
                  name="quilted-star.png"
                  alt="Quilted yellow star and pink mirror sticker"
                  spec={PLACEMENT.giftFlowers.quiltedStar}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={0}
                  zIndex={24}
                />
                <Sticker
                  name="clamp-clip.png"
                  alt="Top binder clip holding filmstrip"
                  spec={PLACEMENT.giftFlowers.clampClip}
                  reducedMotion={prefersReducedMotion}
                  idleMode="none"
                  zIndex={26}
                />
                <Sticker
                  name="paperclip.png"
                  alt="Silver bow paperclip"
                  spec={PLACEMENT.giftFlowers.paperclip}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={2}
                  zIndex={26}
                />
                <Sticker
                  name="vinyl-heart.png"
                  alt="Mini heart vinyl sticker"
                  spec={PLACEMENT.giftFlowers.vinylHeart}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={3}
                  zIndex={26}
                />
                <Sticker
                  name="pearl-bow.png"
                  alt="Pearl satin bow sticker"
                  spec={PLACEMENT.giftFlowers.pearlBow}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={4}
                  zIndex={26}
                />
                <Sticker
                  name="cocktail.png"
                  alt="Pink cocktail sticker"
                  spec={PLACEMENT.giftFlowers.cocktail}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={5}
                  zIndex={26}
                />

                {/* Cat holding roses bouncing up from bottom */}
                <div
                  style={{
                    position: 'absolute',
                    left: `${PLACEMENT.giftFlowers.catRoses.x}%`,
                    top: `${PLACEMENT.giftFlowers.catRoses.y}%`,
                    width: `${PLACEMENT.giftFlowers.catRoses.w}%`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: 25,
                    pointerEvents: 'none',
                  }}
                >
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 180, scale: 0.85 }
                    }
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1, y: 0, scale: 1 }
                        : {
                            opacity: 1,
                            y: [0, -6, 0],
                            scale: 1,
                          }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.3 }
                        : {
                            opacity: { duration: 0.35, delay: 0.2 },
                            scale: {
                              type: 'spring',
                              stiffness: 220,
                              damping: 16,
                              delay: 0.2,
                            },
                            y: {
                              repeat: Infinity,
                              duration: 3.8,
                              ease: 'easeInOut',
                              delay: 0.4,
                            },
                          }
                    }
                  >
                    <Asset
                      name="cat-roses.png"
                      alt="Happy ginger kitten holding pink roses bouquet"
                      className="w-full h-auto block"
                      style={{
                        filter: 'drop-shadow(0 12px 18px rgba(0, 0, 0, 0.2))',
                      }}
                    />
                  </motion.div>

                  {/* 5 Floating Pink Hearts rising from bouquet */}
                  {!prefersReducedMotion &&
                    [0, 1, 2, 3, 4].map((hIdx) => (
                      <motion.span
                        key={hIdx}
                        aria-hidden="true"
                        animate={{
                          y: [0, -140],
                          x: [(hIdx - 2) * 14, (hIdx - 2) * 28],
                          opacity: [0, 0.85, 0],
                          scale: [0.6, 1.1, 0.85],
                        }}
                        transition={{
                          repeat: Infinity,
                          duration: 2.8 + hIdx * 0.35,
                          delay: hIdx * 0.55,
                          ease: 'easeOut',
                        }}
                        className="absolute text-[#EC407A] pointer-events-none"
                        style={{
                          left: `${32 + hIdx * 9}%`,
                          top: '44%',
                          fontSize: `${18 + (hIdx % 2) * 6}px`,
                        }}
                      >
                        ♥
                      </motion.span>
                    ))}
                </div>

                {/* Swirl drawing in left -> right via clip-path */}
                <div
                  style={{
                    position: 'absolute',
                    left: `${PLACEMENT.giftFlowers.swirl.x}%`,
                    top: `${PLACEMENT.giftFlowers.swirl.y}%`,
                    width: `${PLACEMENT.giftFlowers.swirl.w}%`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: 23,
                    pointerEvents: 'none',
                  }}
                >
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { clipPath: 'inset(0 100% 0 0)', opacity: 0.6 }
                    }
                    animate={{ clipPath: 'inset(0 0% 0 0)', opacity: 1 }}
                    transition={{ duration: 1.2, delay: 0.4, ease: 'easeOut' }}
                  >
                    <Asset
                      name="swirl.png"
                      alt="Pink glitter scroll flourish"
                      className="w-full h-auto block"
                      style={{
                        filter: 'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.16))',
                      }}
                    />
                  </motion.div>
                </div>

                <CloudButton
                  label="Back to gifts"
                  ariaLabel="Back to gifts"
                  x={50}
                  y={91.5}
                  w={14}
                  sizeVariant="small"
                  onClick={handleBackToGifts}
                />
              </div>
            )}

            {/* ---------------- SLIDE 9: GIFT 3 (OPEN JOURNAL) ---------------- */}
            {slide === 9 && (
              <div className="relative w-full h-full">
                <Sticker
                  name="diary.png"
                  alt="Open pink scrapbook diary"
                  spec={PLACEMENT.giftJournal.diary}
                  reducedMotion={prefersReducedMotion}
                  idleMode="none"
                  zIndex={10}
                />

                {/* LEFT PAGE: Star frame, Lined note, Daisies, Main Character, Tamagotchi, Charm, Burst, Button, Yellow Note, Doll, Paperclip */}
                <FramedPhoto
                  frameName="frame-star.png"
                  frameAlt="Pink star photo frame"
                  photoName={CONFIG.photos.journalStar}
                  photoAlt={CONFIG.photoAlts.journalStar}
                  frameSpec={PLACEMENT.giftJournal.frameStar}
                  windowPlacement={PLACEMENT.photoWindows.journalStar}
                  reducedMotion={prefersReducedMotion}
                  zIndex={18}
                />

                {/* Lined note + rotated text */}
                <div
                  style={{
                    position: 'absolute',
                    left: `${PLACEMENT.giftJournal.noteLined.x}%`,
                    top: `${PLACEMENT.giftJournal.noteLined.y}%`,
                    width: `${PLACEMENT.giftJournal.noteLined.w}%`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: 19,
                    pointerEvents: 'none',
                  }}
                >
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            scale: 0.65,
                            rotate: (PLACEMENT.giftJournal.noteLined.rotate ?? 0) - 6,
                          }
                    }
                    animate={{
                      opacity: 1,
                      scale: 1,
                      rotate: PLACEMENT.giftJournal.noteLined.rotate ?? 0,
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 260,
                      damping: 18,
                      delay: PLACEMENT.giftJournal.noteLined.delay,
                    }}
                    className="relative w-full"
                  >
                    <Asset
                      name="note-lined.png"
                      alt="Pink lined note taped to diary"
                      className="w-full h-auto block"
                      style={{
                        filter: 'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.16))',
                      }}
                    />
                    <div
                      className="absolute"
                      style={{
                        left: '12%',
                        right: '15%',
                        top: '23%',
                        bottom: '12%',
                      }}
                    >
                      <AutoFitText
                        lines={[CONFIG.noteLinedText]}
                        maxFontSizePx={22}
                        minFontSizePx={13}
                        lineHeight={1.26}
                        reducedMotion={prefersReducedMotion}
                      />
                    </div>
                  </motion.div>
                </div>

                <Sticker
                  name="paperclip.png"
                  alt="Silver bow paperclip"
                  spec={PLACEMENT.giftJournal.paperclip}
                  reducedMotion={prefersReducedMotion}
                  idleMode="none"
                  zIndex={22}
                />
                <Sticker
                  name="stamp-heart.png"
                  alt="Heart postage stamp"
                  spec={PLACEMENT.giftJournal.stampHeart}
                  reducedMotion={prefersReducedMotion}
                  idleMode="none"
                  zIndex={22}
                />
                <Sticker
                  name="daisies.png"
                  alt="Two yellow daisy stickers"
                  spec={PLACEMENT.giftJournal.daisies}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={1}
                  zIndex={22}
                />
                <Sticker
                  name="sticker-main-character.png"
                  alt="You are the main character sticker"
                  spec={PLACEMENT.giftJournal.mainCharacter}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={2}
                  zIndex={22}
                />

                <FramedPhoto
                  frameName="frame-tamagotchi.png"
                  frameAlt="Pink Tamagotchi keychain frame"
                  photoName={CONFIG.photos.journalTama}
                  photoAlt={CONFIG.photoAlts.journalTama}
                  frameSpec={PLACEMENT.giftJournal.frameTamagotchi}
                  windowPlacement={PLACEMENT.photoWindows.journalTama}
                  reducedMotion={prefersReducedMotion}
                  zIndex={23}
                />

                <Sticker
                  name="charm-heart.png"
                  alt="Glitter heart charm sticker"
                  spec={PLACEMENT.giftJournal.charmHeart}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={3}
                  zIndex={24}
                />
                <Sticker
                  name="gingham-burst.png"
                  alt="Pink gingham starburst sticker"
                  spec={PLACEMENT.giftJournal.ginghamBurst}
                  reducedMotion={prefersReducedMotion}
                  idleMode="none"
                  zIndex={20}
                />
                <Sticker
                  name="button-black.png"
                  alt="Black sewing button sticker"
                  spec={PLACEMENT.giftJournal.buttonBlack}
                  reducedMotion={prefersReducedMotion}
                  idleMode="none"
                  zIndex={26}
                />

                {/* Yellow scalloped note with noteYellowText */}
                <div
                  style={{
                    position: 'absolute',
                    left: `${PLACEMENT.giftJournal.noteYellow.x}%`,
                    top: `${PLACEMENT.giftJournal.noteYellow.y}%`,
                    width: `${PLACEMENT.giftJournal.noteYellow.w}%`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: 21,
                    pointerEvents: 'none',
                  }}
                >
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.65, y: 16 }
                    }
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{
                      type: 'spring',
                      stiffness: 260,
                      damping: 18,
                      delay: PLACEMENT.giftJournal.noteYellow.delay,
                    }}
                    className="relative w-full"
                  >
                    <Asset
                      name="note-yellow.png"
                      alt="Scalloped yellow note with black bow"
                      className="w-full h-auto block"
                      style={{
                        filter: 'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.16))',
                      }}
                    />
                    <div
                      className="absolute"
                      style={{
                        left: '17%',
                        right: '17%',
                        top: '25%',
                        bottom: '16%',
                      }}
                    >
                      <AutoFitText
                        lines={[CONFIG.noteYellowText]}
                        maxFontSizePx={22}
                        minFontSizePx={13}
                        lineHeight={1.28}
                        reducedMotion={prefersReducedMotion}
                      />
                    </div>
                  </motion.div>
                </div>

                <Sticker
                  name="doll.png"
                  alt="Cute pink bunny hood doll sticker"
                  spec={PLACEMENT.giftJournal.doll}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={4}
                  zIndex={27}
                />

                {/* RIGHT PAGE: CSS Scalloped White Note (outer div preserves translate(-50%,-50%)) */}
                <div
                  style={{
                    position: 'absolute',
                    left: `${PLACEMENT.giftJournal.scallopedNote.x}%`,
                    top: `${PLACEMENT.giftJournal.scallopedNote.y}%`,
                    width: `${PLACEMENT.giftJournal.scallopedNote.w}%`,
                    height: `${PLACEMENT.giftJournal.scallopedNote.h}%`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: 18,
                    pointerEvents: 'none',
                  }}
                >
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.92, y: 12 }
                    }
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.2 }}
                    className="w-full h-full"
                    style={{
                      padding: '14px',
                      borderRadius: '26px',
                      backgroundColor: '#FFFDF8',
                      backgroundImage: `
                        radial-gradient(circle at 12px 0, #FFFDF8 9px, transparent 10px),
                        radial-gradient(circle at 12px 100%, #FFFDF8 9px, transparent 10px)
                      `,
                      border: '2px dashed rgba(244, 143, 177, 0.65)',
                      boxShadow:
                        '0 0 0 8px #FFFDF8, 0 8px 18px rgba(142, 31, 94, 0.1)',
                    }}
                  >
                    <div className="w-full h-full rounded-2xl border border-[#F7B6C8]/60 px-6 py-7 flex items-center justify-center">
                      <AutoFitText
                        lines={interpolatedJournalLines}
                        maxFontSizePx={24}
                        minFontSizePx={13}
                        lineHeight={1.36}
                        staggerLines
                        staggerStartDelay={0.3}
                        reducedMotion={prefersReducedMotion}
                      />
                    </div>
                  </motion.div>
                </div>

                {/* Right-page stickers */}
                <Sticker
                  name="glass-flowers.png"
                  alt="Glassy pink flower stickers"
                  spec={PLACEMENT.giftJournal.glassFlowers}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={1}
                  zIndex={24}
                />
                <Sticker
                  name="star-pink.png"
                  alt="Pink glitter star sticker"
                  spec={PLACEMENT.giftJournal.starPink}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={2}
                  zIndex={24}
                />
                <Sticker
                  name="butterfly.png"
                  alt="Pink butterfly sticker on diary spine"
                  spec={PLACEMENT.giftJournal.butterfly}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={3}
                  zIndex={25}
                />
                <Sticker
                  name="gem-heart.png"
                  alt="Pink rhinestone heart sticker"
                  spec={PLACEMENT.giftJournal.gemHeart}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={4}
                  zIndex={25}
                />
                <Sticker
                  name="glass-star.png"
                  alt="Glassy pink star sticker"
                  spec={PLACEMENT.giftJournal.glassStar}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={5}
                  zIndex={24}
                />
                <Sticker
                  name="cat-siamese-gifts.png"
                  alt="Siamese kitten holding stack of birthday gifts"
                  spec={PLACEMENT.giftJournal.catSiamese}
                  reducedMotion={prefersReducedMotion}
                  idlePhase={2}
                  zIndex={28}
                />

                <CloudButton
                  label="Back to gifts"
                  ariaLabel="Back to gifts"
                  x={50}
                  y={92}
                  w={14}
                  sizeVariant="small"
                  onClick={handleBackToGifts}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* ---------------- PAGE CHROME: EDGE ARROWS + 9-DOT PROGRESS ---------------- */}
        {arrowRules.showLeftArrow && (
          <button
            type="button"
            disabled={arrowRules.leftDisabled}
            onClick={handlePrevArrow}
            aria-label="Previous surprise slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 z-50 w-14 h-24 rounded-xl bg-black/30 hover:bg-black/45 disabled:opacity-25 disabled:cursor-not-allowed text-white flex items-center justify-center transition-all focus-visible:outline-4 focus-visible:outline-[#EC407A]"
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        )}

        {arrowRules.showRightArrow && (
          <button
            type="button"
            disabled={arrowRules.rightDisabled}
            onClick={handleNextArrow}
            aria-label={
              arrowRules.rightDisabled
                ? 'Blow out the candles on the cake first'
                : 'Next surprise slide'
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 z-50 w-14 h-24 rounded-xl bg-black/30 hover:bg-black/45 disabled:opacity-25 disabled:cursor-not-allowed text-white flex items-center justify-center transition-all focus-visible:outline-4 focus-visible:outline-[#EC407A]"
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        )}

        {/* 9-dot progress indicator at bottom center (allows revisiting visited slides) */}
        <nav
          aria-label="Birthday surprise progress"
          className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-3 py-1 rounded-full"
        >
          {SURPRISE_SLIDES.map((s) => {
            const isCurrent = slide === s.index;
            const clickable = canClickProgressDot(s.index, slide, visitedSlides);
            return (
              <button
                key={s.index}
                type="button"
                disabled={!clickable && !isCurrent}
                onClick={() => clickable && goToSlide(s.index)}
                aria-label={`Slide ${s.index}: ${s.name}${isCurrent ? ' (current)' : ''}`}
                aria-current={isCurrent ? 'step' : undefined}
                className={`w-3.5 h-3.5 rounded-full transition-all border-2 focus-visible:outline-4 focus-visible:outline-[#EC407A] ${
                  isCurrent
                    ? 'bg-white border-[#EC407A] scale-125 shadow-sm'
                    : clickable
                      ? 'bg-white/75 border-white cursor-pointer hover:scale-110'
                      : 'bg-white/35 border-white/70 cursor-default'
                }`}
              />
            );
          })}
        </nav>

        {/* Subtle Claim Your VIP Pass CTA when mounted inside the multi-page site */}
        {onExitNext && (
          <button
            type="button"
            onClick={onExitNext}
            aria-label="Claim Your VIP Pass"
            className="absolute bottom-4 right-6 z-50 px-4 py-2 rounded-full bg-[#FFF0F5]/95 border border-[#F48FB1] text-[#8E1F5E] font-medium text-sm shadow-md hover:bg-[#FCE4EC] hover:scale-105 transition-all focus-visible:outline-4 focus-visible:outline-[#EC407A]"
          >
            Claim Your VIP Pass →
          </button>
        )}
      </div>
    </div>
  );
}
