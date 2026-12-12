import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import {
  COVER_STAGE_HEIGHT,
  COVER_STAGE_WIDTH,
  buildTypewriterTimeline,
  computeCoverStageScale,
  evaluateTypewriterAt,
  getBurgundyLeatherTextureUrl,
} from '../../utils/coverLetter';

interface HeroSceneProps {
  onNext: () => void;
}

const CONFIG = {
  headline: 'Hey Ayshaa,',
  eyebrow: 'A LETTER FOR YOU',
  subline: 'I wrote this for your 20th.',
  buttonLabel: 'See Polaroid Memories',
  signature: '– Muktadir',
  letterLines: [
    'Dear Aysha,',
    '',
    'Happy 20th Birthday, my girl! 🎂',
    'Thank you for being in my life,',
    'for your smile, your light,',
    'and making every moment special.💕',
    '',
    'Stay always with me, support me,',
    'May Allah fulfill all your wishes,',
    'and keep you always happy and',
    'smile on your face , i badly love that .😊🌸',
    '',
    'Love you lots !  💖',
  ],
  photos: [
    '/assets/aistudio/photo_2026-11-08_13-55-27_580c4c3f.jpg',
    '/assets/aistudio/photo_2026-11-29_10-35-18_2c4718b5.jpg',
    '/assets/aistudio/photo_2026-11-29_10-34-40_fce4608b.jpg',
  ],
  alts: [
    'Muktadir seated at a keyboard beside Aysha smiling warmly in a pink floral kameez',
    'Aysha in a mustard floral saree holding fresh white and yellow flowers in evening rain',
    'Aysha in a sparkling pink saree and black sequined blouse smiling on sunny green grass',
  ],
  objectPositions: ['50% 22%', '50% 45%', '50% 56%'],
  captions: ['', '', ''],
} as const;

export interface PlacementEntry {
  left: number;
  top: number;
  width: number;
  rotate: number;
}

export const PLACEMENT: Record<string, PlacementEntry> = {
  tornPaperTr: { left: 83.2, top: -4.5, width: 20.5, rotate: 12 },
  tornPaperBl: { left: -4.5, top: 75.5, width: 22.0, rotate: 28 },
  flowerTl: { left: -5.8, top: -8.5, width: 20.5, rotate: -14 },
  babysBreath: { left: 76.2, top: 64.5, width: 17.5, rotate: -12 },
  flowerBr: { left: 84.5, top: 71.0, width: 20.5, rotate: 15 },
  leftColumn: { left: 4.5, top: 23.0, width: 32.5, rotate: 0 },
  polaroid1: { left: 33.6, top: 5.2, width: 15.6, rotate: -6 },
  polaroid2: { left: 82.2, top: 6.8, width: 15.4, rotate: 5 },
  polaroid3: { left: 82.4, top: 43.0, width: 15.4, rotate: 4 },
  letter: { left: 46.8, top: 13.5, width: 35.8, rotate: -2 },
  heartClip: { left: 62.1, top: 9.6, width: 5.0, rotate: -3 },
  doodleHeart1: { left: 42.8, top: 70.5, width: 2.7, rotate: -14 },
  doodleHeart2: { left: 75.5, top: 5.5, width: 2.3, rotate: 14 },
  doodleHeart3: { left: 74.2, top: 84.5, width: 2.3, rotate: -10 },
  skipButton: { left: 92.2, top: 93.0, width: 5.5, rotate: 0 },
};

const TORN_LETTER_CLIP_PATH =
  'polygon(1.2% 0.6%, 6% 0%, 11% 0.9%, 17% 0.2%, 24% 0.8%, 31% 0.1%, 38% 0.7%, 46% 0%, 54% 0.8%, 62% 0.2%, 70% 0.7%, 78% 0.1%, 86% 0.8%, 93% 0.2%, 98.8% 0.8%, 99.6% 7%, 98.9% 14%, 99.7% 22%, 99% 31%, 99.8% 40%, 99.1% 49%, 99.7% 58%, 98.9% 67%, 99.6% 76%, 99% 85%, 99.6% 93%, 98.7% 99.2%, 92% 99.8%, 85% 99.1%, 77% 99.7%, 69% 99%, 61% 99.8%, 53% 99.2%, 45% 99.7%, 37% 99.1%, 29% 99.8%, 21% 99.1%, 13% 99.7%, 6% 99.1%, 1.1% 99.6%, 0.3% 93%, 1.0% 84%, 0.2% 75%, 0.9% 66%, 0.2% 57%, 0.9% 48%, 0.3% 39%, 1.0% 30%, 0.2% 21%, 0.9% 12%, 0.3% 5%)';

const TYPEWRITER_CHAR_MS = 40;
const TYPEWRITER_START_DELAY_MS = 1950;

function DoodleHeartSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M22 35.5C15.8 30.6 5.2 22.8 4.2 13.7C3.5 7.6 8.3 3.4 13.9 4.1C17.8 4.6 20.5 7.4 22 10.6C23.7 7.1 26.8 4.2 30.8 4C36.6 3.7 40.6 8.4 39.7 14.3C38.4 22.7 28.5 30.2 22 35.5Z"
        stroke="#F4A8B8"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SignatureHeartSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 30"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M16 26.2C11.4 22.3 3.8 16.9 3.2 10.4C2.8 5.9 6.5 2.8 10.6 3.4C13.4 3.8 15.1 5.9 16 8.2C17.2 5.7 19.3 3.6 22.1 3.4C26.4 3.1 29.3 6.7 28.6 11C27.6 17.1 20.5 22.4 16 26.2Z"
        stroke="#B44D64"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HeadlineUnderlineSvg({
  animateDraw,
  compact = false,
}: {
  animateDraw: boolean;
  compact?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 310 34"
      fill="none"
      aria-hidden="true"
      className={
        compact
          ? 'w-[215px] sm:w-[260px] h-auto mt-0.5 mb-1.5 overflow-visible'
          : 'w-[240px] sm:w-[290px] md:w-[345px] h-auto mt-1.5 mb-3.5 overflow-visible'
      }
    >
      <motion.path
        d="M4 17C54 22 118 19 178 15C216 12.5 247 13.5 268 15.5"
        stroke="#F4A8B8"
        strokeWidth="2.4"
        strokeLinecap="round"
        initial={animateDraw ? { pathLength: 0, opacity: 0 } : { pathLength: 1, opacity: 0.92 }}
        animate={{ pathLength: 1, opacity: 0.92 }}
        transition={
          animateDraw
            ? { duration: 0.75, delay: 0.8, ease: [0.22, 1, 0.36, 1] }
            : { duration: 0.01 }
        }
      />
      <motion.path
        d="M286 24.5C281.5 20.8 274 15.8 273.6 10.3C273.2 6.2 276.6 3.4 280.4 4C283 4.4 284.8 6.4 286 8.6C287.2 6.3 289.2 4.3 291.9 4.1C295.9 3.8 298.6 7.1 298 11.1C297.1 16.4 290.6 20.9 286 24.5Z"
        stroke="#F4A8B8"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={animateDraw ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 0.95 }}
        animate={{ scale: 1, opacity: 0.95 }}
        transition={
          animateDraw
            ? { type: 'spring', stiffness: 260, damping: 16, delay: 1.3 }
            : { duration: 0.01 }
        }
      />
    </svg>
  );
}

function FallbackGoldHeartClip({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 72"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="fallbackGoldClip" x1="8" y1="6" x2="70" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0B3" />
          <stop offset="35%" stopColor="#E6B655" />
          <stop offset="70%" stopColor="#B88028" />
          <stop offset="100%" stopColor="#FBE192" />
        </linearGradient>
      </defs>
      <path
        d="M40 64C27 53 9 39 8 22C7.2 12 15 6 24 7.5C31 8.6 36.2 13.5 40 19.5C43.8 13.5 49 8.6 56 7.5C65 6 72.8 12 72 22C71 39 53 53 40 64Z"
        stroke="url(#fallbackGoldClip)"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M27 21C23 23 21 27.5 23 32.5C25.5 38.5 34.5 46 40 50.5C45.5 46 54.5 38.5 57 32.5"
        stroke="url(#fallbackGoldClip)"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SilentCoverImage({
  src,
  alt,
  className = '',
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;

  return (
    <img
      src={src}
      alt={alt}
      loading="eager"
      draggable={false}
      onError={() => setHidden(true)}
      className={className}
    />
  );
}

function HeartClipBadge({
  shouldAnimate,
  prefersReducedMotion,
}: {
  shouldAnimate: boolean;
  prefersReducedMotion: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative w-full drop-shadow-[0_6px_12px_rgba(24,6,10,0.45)]">
      {imgFailed ? (
        <FallbackGoldHeartClip className="w-full h-auto" />
      ) : (
        <img
          src="/cover/heart-clip.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="w-full h-auto object-contain select-none"
        />
      )}

      {/* Subtle golden metallic sheen */}
      {!prefersReducedMotion && shouldAnimate && (
        <motion.span
          aria-hidden="true"
          animate={{
            opacity: [0.15, 0.72, 0.15],
            scale: [0.92, 1.12, 0.92],
          }}
          transition={{
            duration: 3.4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            background:
              'radial-gradient(circle, rgba(255,248,205,0.75) 0%, rgba(255,224,130,0.18) 45%, rgba(255,224,130,0) 72%)',
          }}
          className="pointer-events-none absolute top-[18%] left-[24%] w-[44%] h-[44%] rounded-full mix-blend-screen"
        />
      )}
    </div>
  );
}

function PolaroidCard({
  src,
  caption,
  alt,
  objectPosition,
  sizes = '(max-width: 767px) 28vw, 15vw',
  compact = false,
}: {
  src: string;
  caption: string;
  alt: string;
  objectPosition?: string;
  sizes?: string;
  compact?: boolean;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`bg-[#F7F1E3] border border-[#E5D7BF] shadow-[0_18px_36px_rgba(18,3,6,0.52),0_4px_10px_rgba(18,3,6,0.3)] ${
        compact
          ? 'p-1.5 pb-4 rounded-[3px]'
          : 'p-[5.5%] pb-[17%] rounded-[4px]'
      }`}
    >
      <div className="w-full aspect-square overflow-hidden bg-[#2D0910] relative">
        {imgError ? (
          <div className="w-full h-full flex items-center justify-center bg-[#420C16] text-[#F4D9C6]/65 font-mono text-[10px]">
            Memory
          </div>
        ) : (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            sizes={sizes}
            draggable={false}
            onError={() => setImgError(true)}
            style={objectPosition ? { objectPosition } : undefined}
            className="w-full h-full object-cover"
          />
        )}
      </div>
      {caption && (
        <p
          style={{ fontFamily: '"Homemade Apple", cursive' }}
          className="mt-2 text-center text-[11px] text-[#4C3224] leading-tight truncate"
        >
          {caption}
        </p>
      )}
    </div>
  );
}

export function HeroScene({ onNext }: HeroSceneProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const stageWrapperRef = useRef<HTMLDivElement | null>(null);
  const leatherTextureUrl = useMemo(() => getBurgundyLeatherTextureUrl(), []);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [stageDims, setStageDims] = useState(() =>
    typeof window !== 'undefined'
      ? computeCoverStageScale(window.innerWidth, Math.max(320, window.innerHeight - 56))
      : { scale: 1, offsetX: 0, offsetY: 0 }
  );

  const [skipped, setSkipped] = useState(false);
  const instantReveal = prefersReducedMotion || skipped;

  const timeline = useMemo(
    () => buildTypewriterTimeline(CONFIG.letterLines, TYPEWRITER_CHAR_MS, 150, 240),
    []
  );

  const [typeElapsedMs, setTypeElapsedMs] = useState<number>(() =>
    instantReveal ? timeline.totalDurationMs : 0
  );
  const [typingStarted, setTypingStarted] = useState<boolean>(instantReveal);

  // Measure viewport & 16:9 stage container cleanly
  useEffect(() => {
    const updateMeasurements = () => {
      const vw = window.innerWidth;
      setIsMobile(vw < 768);
      const container = stageWrapperRef.current;
      if (container) {
        const rect = container.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setStageDims(computeCoverStageScale(rect.width, rect.height));
        }
      }
    };

    updateMeasurements();
    const observer =
      typeof ResizeObserver !== 'undefined' && stageWrapperRef.current
        ? new ResizeObserver(updateMeasurements)
        : null;

    if (observer && stageWrapperRef.current) {
      observer.observe(stageWrapperRef.current);
    }
    window.addEventListener('resize', updateMeasurements);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateMeasurements);
    };
  }, [isMobile]);

  // Run typewriter after sequence entrance (or complete immediately when skipped / reduced motion)
  useEffect(() => {
    if (instantReveal) {
      setTypingStarted(true);
      setTypeElapsedMs(timeline.totalDurationMs);
      return;
    }

    let rafId = 0;
    const startTimer = window.setTimeout(() => {
      setTypingStarted(true);
      const startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        if (elapsed >= timeline.totalDurationMs) {
          setTypeElapsedMs(timeline.totalDurationMs);
          return;
        }
        setTypeElapsedMs(elapsed);
        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
    }, TYPEWRITER_START_DELAY_MS);

    return () => {
      window.clearTimeout(startTimer);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [instantReveal, timeline.totalDurationMs]);

  const typewriterState = useMemo(() => {
    if (instantReveal) {
      return evaluateTypewriterAt(
        timeline,
        timeline.totalDurationMs,
        TYPEWRITER_CHAR_MS
      );
    }
    if (!typingStarted) {
      return {
        visibleLines: CONFIG.letterLines.map(() => ''),
        activeLineIndex: null,
        isComplete: false,
      };
    }
    return evaluateTypewriterAt(timeline, typeElapsedMs, TYPEWRITER_CHAR_MS);
  }, [instantReveal, timeline, typingStarted, typeElapsedMs]);

  const isTypingComplete = instantReveal || typewriterState.isComplete;

  const handleSkip = () => {
    setSkipped(true);
    setTypingStarted(true);
    setTypeElapsedMs(timeline.totalDurationMs);
  };

  const renderLetterBody = (compact: boolean) => (
    <div
      style={{
        clipPath: TORN_LETTER_CLIP_PATH,
        background:
          'radial-gradient(ellipse at 48% 42%, #F5E9D3 0%, #EFE0C4 62%, #E3CCA6 100%)',
      }}
      className={`relative w-full overflow-hidden ${
        compact ? 'px-4 pt-6 pb-4' : 'px-[7.6%] pt-[9.5%] pb-[6.8%]'
      }`}
    >
      {/* Subtle vintage paper fiber grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-multiply"
        style={{
          backgroundImage:
            'radial-gradient(rgba(82, 52, 32, 0.28) 0.7px, transparent 0.7px)',
          backgroundSize: '18px 18px',
        }}
      />

      {/* Soft aged inner edge warmth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 shadow-[inset_0_0_32px_rgba(128,84,42,0.16)]"
      />

      {/* Grid stack: invisible full-text footprint prevents layout jumps or clipping while typing */}
      <div className="relative z-10 grid">
        <div
          aria-hidden="true"
          className="col-start-1 row-start-1 opacity-0 select-none pointer-events-none"
        >
          <div
            style={{
              fontFamily: '"Special Elite", "Courier Prime", monospace',
              lineHeight: compact ? 1.46 : 1.56,
            }}
            className={
              compact
                ? 'text-[13px] text-[#3B2A1F]'
                : 'text-[19px] text-[#3B2A1F]'
            }
          >
            {CONFIG.letterLines.map((line, idx) =>
              line === '' ? (
                <div
                  key={`ghost-gap-${idx}`}
                  className={compact ? 'h-[0.5em]' : 'h-[0.65em]'}
                />
              ) : (
                <p key={`ghost-line-${idx}`} className="m-0">
                  {line}
                </p>
              )
            )}
          </div>
          <div
            className={`flex items-center justify-end gap-2 ${
              compact ? 'mt-2' : 'mt-3.5'
            }`}
          >
            <span
              style={{ fontFamily: '"Homemade Apple", cursive' }}
              className={compact ? 'text-[17px]' : 'text-[24px]'}
            >
              {CONFIG.signature}
            </span>
            <SignatureHeartSvg className={compact ? 'w-4 h-4' : 'w-5 h-5'} />
          </div>
        </div>

        {/* Live typed letter content */}
        <div className="col-start-1 row-start-1 flex flex-col justify-between">
          <div
            data-testid="letter-typewriter-body"
            style={{
              fontFamily: '"Special Elite", "Courier Prime", monospace',
              lineHeight: compact ? 1.46 : 1.56,
            }}
            className={
              compact
                ? 'text-[13px] text-[#3B2A1F]'
                : 'text-[19px] text-[#3B2A1F]'
            }
          >
            {CONFIG.letterLines.map((sourceLine, idx) => {
              if (sourceLine === '') {
                return (
                  <div
                    key={`gap-${idx}`}
                    className={compact ? 'h-[0.5em]' : 'h-[0.65em]'}
                  />
                );
              }

              const visibleText = typewriterState.visibleLines[idx] ?? '';
              const showCursor =
                !isTypingComplete && typewriterState.activeLineIndex === idx;

              return (
                <p
                  key={`line-${idx}`}
                  className={compact ? 'm-0 min-h-[1.46em]' : 'm-0 min-h-[1.56em]'}
                >
                  <span>{visibleText}</span>
                  {showCursor && (
                    <motion.span
                      aria-hidden="true"
                      animate={{ opacity: [1, 0, 1] }}
                      transition={{
                        duration: 0.72,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                      className="inline-block w-[2px] h-[1.05em] ml-0.5 align-middle bg-[#3B2A1F]"
                    />
                  )}
                </p>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={
              isTypingComplete
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 6 }
            }
            transition={
              instantReveal
                ? { duration: 0.01 }
                : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
            }
            data-testid="letter-signature"
            className={`flex items-center justify-end gap-2 pr-1 ${
              compact ? 'mt-2' : 'mt-3.5'
            }`}
          >
            <span
              style={{ fontFamily: '"Homemade Apple", cursive' }}
              className={
                compact
                  ? 'text-[17px] text-[#3B2A1F]'
                  : 'text-[24px] text-[#3B2A1F]'
              }
            >
              {CONFIG.signature}
            </span>
            <SignatureHeartSvg
              className={compact ? 'w-4 h-4 shrink-0' : 'w-5 h-5 shrink-0'}
            />
          </motion.div>
        </div>
      </div>
    </div>
  );

  const renderCtaButton = (compact: boolean) => (
    <AnimatePresence>
      {isTypingComplete && (
        <motion.div
          initial={instantReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            instantReveal
              ? { duration: 0.01 }
              : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
          }
          className={compact ? 'mt-0.5 flex justify-center' : 'mt-9'}
        >
          <motion.button
            type="button"
            onClick={onNext}
            whileHover={
              prefersReducedMotion
                ? undefined
                : { y: -3, transition: { duration: 0.2, ease: 'easeOut' } }
            }
            whileTap={
              prefersReducedMotion
                ? undefined
                : { scale: 0.98, transition: { duration: 0.1 } }
            }
            className={`group inline-flex items-center gap-3 rounded-full bg-[#F5E7CE] text-[#3B111A] font-grotesk font-semibold shadow-[0_12px_28px_rgba(16,2,5,0.42)] hover:bg-[#FFF6E7] hover:shadow-[0_18px_36px_rgba(16,2,5,0.55)] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4A8B8] whitespace-nowrap ${
              compact
                ? 'px-6 py-2.5 min-h-[44px] text-[15px]'
                : 'px-9 py-4 min-h-[56px] text-[18px]'
            }`}
          >
            <span>{CONFIG.buttonLabel}</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const renderLeftColumn = (compact: boolean) => (
    <div className="text-left">
      {/* Eyebrow + thin line */}
      <motion.div
        initial={instantReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          instantReveal
            ? { duration: 0.01 }
            : { duration: 0.65, delay: 0.45, ease: [0.22, 1, 0.36, 1] }
        }
        className={`flex items-center gap-3.5 ${compact ? 'mb-1.5' : 'mb-2.5'}`}
      >
        <span
          className={`uppercase font-grotesk font-medium text-[#F5DFC9]/85 tracking-[0.3em] whitespace-nowrap ${
            compact ? 'text-[11px]' : 'text-[15px]'
          }`}
        >
          {CONFIG.eyebrow}
        </span>
        <span
          aria-hidden="true"
          className={`h-px bg-[#F5DFC9]/45 ${compact ? 'w-14' : 'w-24'}`}
        />
      </motion.div>

      {/* Cormorant Garamond italic headline */}
      <motion.h1
        initial={instantReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          instantReveal
            ? { duration: 0.01 }
            : { duration: 0.75, delay: 0.58, ease: [0.22, 1, 0.36, 1] }
        }
        style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        className={`italic font-medium text-[#F9EEDB] tracking-[-0.01em] leading-[1.03] drop-shadow-[0_4px_18px_rgba(20,2,5,0.45)] ${
          compact ? 'text-[48px] sm:text-[58px]' : 'text-[104px]'
        }`}
      >
        {CONFIG.headline}
      </motion.h1>

      {/* Hand-drawn pink underline ending in heart */}
      <HeadlineUnderlineSvg animateDraw={!instantReveal} compact={compact} />

      {/* Subline */}
      <motion.p
        initial={instantReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          instantReveal
            ? { duration: 0.01 }
            : { duration: 0.7, delay: 0.78, ease: [0.22, 1, 0.36, 1] }
        }
        style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        className={`italic text-[#EED9C0]/95 leading-snug ${
          compact ? 'text-[23px]' : 'text-[36px]'
        }`}
      >
        {CONFIG.subline}
      </motion.p>

      {/* Desktop CTA lives in left column; Mobile CTA renders at the bottom */}
      {!compact && renderCtaButton(false)}
    </div>
  );

  return (
    <section
      aria-label="Vintage Burgundy Letter Cover Story"
      data-testid="cover-letter-scene"
      className="relative h-[100dvh] w-full pt-14 overflow-hidden select-none"
      style={{
        background:
          'radial-gradient(ellipse at 48% 46%, #660d1b 0%, #480712 52%, #240308 100%)',
      }}
    >
      {/* LAYER 1: Pebbled burgundy leather backdrop with seamless bump-mapped relief & deep oxblood vignette */}
      <motion.div
        aria-hidden="true"
        initial={instantReveal ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={instantReveal ? { duration: 0.01 } : { duration: 0.6, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse at 48% 46%, #6a0e1d 0%, #4a0712 52%, #240308 100%)',
        }}
      >
        {leatherTextureUrl && (
          <div
            className="absolute inset-0 opacity-[0.68] mix-blend-soft-light"
            style={{
              backgroundImage: `url(${leatherTextureUrl})`,
              backgroundRepeat: 'repeat',
              backgroundSize: '256px 256px',
            }}
          />
        )}

        {/* Secondary fine offset texture pass so leather grain reads richly across large viewports */}
        {leatherTextureUrl && (
          <div
            className="absolute inset-0 opacity-[0.26] mix-blend-overlay"
            style={{
              backgroundImage: `url(${leatherTextureUrl})`,
              backgroundRepeat: 'repeat',
              backgroundSize: '180px 180px',
              backgroundPosition: '64px 48px',
            }}
          />
        )}

        {/* Warm center illumination + deep wine-black corner vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 46% 45%, rgba(132, 24, 42, 0.16) 0%, rgba(72, 8, 18, 0.12) 48%, rgba(16, 1, 4, 0.72) 100%)',
          }}
        />
      </motion.div>

      {isMobile ? (
        /* MOBILE (<768px): vertical scrapbook stack */
        <div className="relative z-10 h-full w-full overflow-y-auto overflow-x-hidden px-4 pt-2 pb-4">
          {/* Cropped Corner Florals & Vintage Scraps */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 top-14 overflow-hidden z-0"
          >
            <motion.div
              initial={instantReveal ? { opacity: 0.92, scale: 1 } : { opacity: 0, scale: 0.88 }}
              animate={{ opacity: 0.92, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="absolute -top-7 -left-7 w-28 -rotate-12"
            >
              <SilentCoverImage
                src="/cover/flower-tl.png"
                alt=""
                className="w-full h-auto drop-shadow-[0_10px_18px_rgba(12,2,4,0.45)]"
              />
            </motion.div>

            <motion.div
              initial={instantReveal ? { opacity: 0.85 } : { opacity: 0 }}
              animate={{ opacity: 0.85 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="absolute -top-3 -right-5 w-28 rotate-12"
            >
              <SilentCoverImage
                src="/cover/torn-paper-tr.png"
                alt=""
                className="w-full h-auto drop-shadow-[0_8px_14px_rgba(12,2,4,0.4)]"
              />
            </motion.div>

            <motion.div
              initial={instantReveal ? { opacity: 0.85 } : { opacity: 0 }}
              animate={{ opacity: 0.85 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="absolute -bottom-3 -left-6 w-32 rotate-[26deg]"
            >
              <SilentCoverImage
                src="/cover/torn-paper-tr.png"
                alt=""
                className="w-full h-auto drop-shadow-[0_8px_14px_rgba(12,2,4,0.4)]"
              />
            </motion.div>

            <motion.div
              initial={instantReveal ? { opacity: 0.9 } : { opacity: 0 }}
              animate={{ opacity: 0.9 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="absolute bottom-8 -right-3 w-24 -rotate-12"
            >
              <SilentCoverImage
                src="/cover/babys-breath.png"
                alt=""
                className="w-full h-auto drop-shadow-[0_8px_14px_rgba(12,2,4,0.4)]"
              />
            </motion.div>

            <motion.div
              initial={instantReveal ? { opacity: 0.95 } : { opacity: 0 }}
              animate={{ opacity: 0.95 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="absolute -bottom-6 -right-6 w-28 rotate-12"
            >
              <SilentCoverImage
                src="/cover/flower-br.png"
                alt=""
                className="w-full h-auto drop-shadow-[0_10px_18px_rgba(12,2,4,0.45)]"
              />
            </motion.div>
          </div>

          <div className="relative z-10 max-w-md mx-auto flex flex-col items-stretch gap-2.5 pt-1">
            {/* Headline + Subline */}
            <div>{renderLeftColumn(true)}</div>

            {/* Letter in the middle */}
            <motion.div
              initial={
                instantReveal
                  ? { opacity: 1, y: 0, rotate: -1.5 }
                  : { opacity: 0, y: 24, rotate: -4 }
              }
              animate={{ opacity: 1, y: 0, rotate: -1.5 }}
              transition={
                instantReveal
                  ? { duration: 0.01 }
                  : { duration: 0.65, delay: 1.45, ease: [0.22, 1, 0.36, 1] }
              }
              className="relative w-full pt-3.5 drop-shadow-[0_18px_32px_rgba(16,2,5,0.52)]"
            >
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-11 z-20 pointer-events-none">
                <HeartClipBadge
                  shouldAnimate={isTypingComplete || typingStarted}
                  prefersReducedMotion={prefersReducedMotion}
                />
              </div>
              {renderLetterBody(true)}
            </motion.div>

            {/* Polaroids tilted row under the letter */}
            <div className="relative flex items-center justify-center gap-2 pt-0.5 pb-0">
              <DoodleHeartSvg className="w-5 h-5 -mr-1 -mt-8 shrink-0 opacity-85" />
              {CONFIG.photos.map((photo, idx) => {
                const tilts = [-6, 4, -3];
                return (
                  <motion.div
                    key={photo}
                    initial={
                      instantReveal
                        ? { opacity: 1, y: 0, rotate: tilts[idx] }
                        : { opacity: 0, y: -22, scale: 0.9, rotate: tilts[idx] }
                    }
                    animate={{ opacity: 1, y: 0, rotate: tilts[idx] }}
                    transition={
                      instantReveal
                        ? { duration: 0.01 }
                        : {
                            type: 'spring',
                            stiffness: 210,
                            damping: 16,
                            delay: 0.95 + idx * 0.22,
                          }
                    }
                    className="w-[29%] max-w-[96px]"
                  >
                    <PolaroidCard
                      src={photo}
                      caption={CONFIG.captions[idx] ?? ''}
                      alt={CONFIG.alts[idx] ?? `Birthday memory ${idx + 1}`}
                      objectPosition={CONFIG.objectPositions[idx]}
                      sizes="96px"
                      compact
                    />
                  </motion.div>
                );
              })}
              <DoodleHeartSvg className="w-5 h-5 -ml-1 mt-8 shrink-0 opacity-85" />
            </div>

            {/* Mobile CTA button at the bottom */}
            {renderCtaButton(true)}

            {/* Mobile Skip button while typing */}
            {!isTypingComplete && (
              <div className="flex justify-end pb-2">
                <button
                  type="button"
                  onClick={handleSkip}
                  className="px-3 py-1.5 font-grotesk text-xs tracking-wider uppercase text-[#F5DFC9]/85 hover:text-[#FFF5E4] transition-colors underline underline-offset-4"
                >
                  Skip
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* DESKTOP (>=768px): Scaled 16:9 (1600x900) stage */
        <div
          ref={stageWrapperRef}
          className="relative z-10 w-full h-full overflow-hidden"
        >
          <div
            data-testid="cover-stage-16x9"
            style={{
              width: COVER_STAGE_WIDTH,
              height: COVER_STAGE_HEIGHT,
              transform: `translate3d(${stageDims.offsetX.toFixed(1)}px, ${stageDims.offsetY.toFixed(
                1
              )}px, 0) scale(${stageDims.scale.toFixed(5)})`,
              transformOrigin: 'top left',
            }}
            className="relative overflow-hidden"
          >
            {/* LAYER 2: Corner Torn Paper & Florals */}
            {/* Top-Right Torn Newspaper */}
            <motion.div
              initial={
                instantReveal
                  ? { opacity: 0.92, x: 0, y: 0, rotate: PLACEMENT.tornPaperTr.rotate }
                  : { opacity: 0, x: 40, y: -30, rotate: PLACEMENT.tornPaperTr.rotate + 6 }
              }
              animate={{
                opacity: 0.92,
                x: 0,
                y: 0,
                rotate: PLACEMENT.tornPaperTr.rotate,
              }}
              transition={
                instantReveal
                  ? { duration: 0.01 }
                  : { duration: 0.75, delay: 0.25, ease: [0.22, 1, 0.36, 1] }
              }
              style={{
                left: `${PLACEMENT.tornPaperTr.left}%`,
                top: `${PLACEMENT.tornPaperTr.top}%`,
                width: `${PLACEMENT.tornPaperTr.width}%`,
              }}
              className="pointer-events-none absolute z-[2]"
            >
              <SilentCoverImage
                src="/cover/torn-paper-tr.png"
                alt=""
                className="w-full h-auto drop-shadow-[0_14px_24px_rgba(14,2,5,0.45)]"
              />
            </motion.div>

            {/* Bottom-Left Torn Handwritten Scrap (same paper cutout as top-right) */}
            <motion.div
              initial={
                instantReveal
                  ? { opacity: 0.92, x: 0, y: 0, rotate: PLACEMENT.tornPaperBl.rotate }
                  : { opacity: 0, x: -45, y: 35, rotate: PLACEMENT.tornPaperBl.rotate - 6 }
              }
              animate={{
                opacity: 0.92,
                x: 0,
                y: 0,
                rotate: PLACEMENT.tornPaperBl.rotate,
              }}
              transition={
                instantReveal
                  ? { duration: 0.01 }
                  : { duration: 0.75, delay: 0.28, ease: [0.22, 1, 0.36, 1] }
              }
              style={{
                left: `${PLACEMENT.tornPaperBl.left}%`,
                top: `${PLACEMENT.tornPaperBl.top}%`,
                width: `${PLACEMENT.tornPaperBl.width}%`,
              }}
              className="pointer-events-none absolute z-[2]"
            >
              <SilentCoverImage
                src="/cover/torn-paper-tr.png"
                alt=""
                className="w-full h-auto drop-shadow-[0_14px_24px_rgba(14,2,5,0.45)]"
              />
            </motion.div>

            {/* Top-Left Dahlia Flower (partly cropped off-screen) */}
            <motion.div
              initial={
                instantReveal
                  ? { opacity: 1, scale: 1, x: 0, y: 0, rotate: PLACEMENT.flowerTl.rotate }
                  : { opacity: 0, scale: 0.82, x: -35, y: -35, rotate: PLACEMENT.flowerTl.rotate - 8 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1, scale: 1, x: 0, y: 0, rotate: PLACEMENT.flowerTl.rotate }
                  : {
                      opacity: 1,
                      scale: 1,
                      x: 0,
                      y: [0, -3.5, 0],
                      rotate: PLACEMENT.flowerTl.rotate,
                    }
              }
              transition={
                instantReveal
                  ? { duration: 0.01 }
                  : {
                      opacity: { duration: 0.7, delay: 0.18 },
                      scale: { duration: 0.8, delay: 0.18, ease: [0.22, 1, 0.36, 1] },
                      x: { duration: 0.8, delay: 0.18, ease: [0.22, 1, 0.36, 1] },
                      rotate: { duration: 0.8, delay: 0.18 },
                      y: {
                        duration: 6.2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: 1.0,
                      },
                    }
              }
              style={{
                left: `${PLACEMENT.flowerTl.left}%`,
                top: `${PLACEMENT.flowerTl.top}%`,
                width: `${PLACEMENT.flowerTl.width}%`,
              }}
              className="pointer-events-none absolute z-[4]"
            >
              <SilentCoverImage
                src="/cover/flower-tl.png"
                alt=""
                className="w-full h-auto drop-shadow-[0_18px_28px_rgba(12,2,4,0.52)]"
              />
            </motion.div>

            {/* Baby's Breath next to Bottom-Right Flower */}
            <motion.div
              initial={
                instantReveal
                  ? { opacity: 0.96, scale: 1, rotate: PLACEMENT.babysBreath.rotate }
                  : { opacity: 0, scale: 0.84, x: 24, y: 28, rotate: PLACEMENT.babysBreath.rotate + 6 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 0.96, scale: 1, rotate: PLACEMENT.babysBreath.rotate }
                  : {
                      opacity: 0.96,
                      scale: 1,
                      x: 0,
                      y: [0, -3, 0],
                      rotate: PLACEMENT.babysBreath.rotate,
                    }
              }
              transition={
                instantReveal
                  ? { duration: 0.01 }
                  : {
                      opacity: { duration: 0.7, delay: 0.3 },
                      scale: { duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] },
                      x: { duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] },
                      rotate: { duration: 0.8, delay: 0.3 },
                      y: {
                        duration: 5.8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: 1.4,
                      },
                    }
              }
              style={{
                left: `${PLACEMENT.babysBreath.left}%`,
                top: `${PLACEMENT.babysBreath.top}%`,
                width: `${PLACEMENT.babysBreath.width}%`,
              }}
              className="pointer-events-none absolute z-[3]"
            >
              <SilentCoverImage
                src="/cover/babys-breath.png"
                alt=""
                className="w-full h-auto drop-shadow-[0_14px_22px_rgba(12,2,4,0.45)]"
              />
            </motion.div>

            {/* Bottom-Right Cosmos Flower (partly cropped off-screen) */}
            <motion.div
              initial={
                instantReveal
                  ? { opacity: 1, scale: 1, x: 0, y: 0, rotate: PLACEMENT.flowerBr.rotate }
                  : { opacity: 0, scale: 0.82, x: 35, y: 35, rotate: PLACEMENT.flowerBr.rotate + 8 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1, scale: 1, x: 0, y: 0, rotate: PLACEMENT.flowerBr.rotate }
                  : {
                      opacity: 1,
                      scale: 1,
                      x: 0,
                      y: [0, 3, 0],
                      rotate: PLACEMENT.flowerBr.rotate,
                    }
              }
              transition={
                instantReveal
                  ? { duration: 0.01 }
                  : {
                      opacity: { duration: 0.7, delay: 0.24 },
                      scale: { duration: 0.8, delay: 0.24, ease: [0.22, 1, 0.36, 1] },
                      x: { duration: 0.8, delay: 0.24, ease: [0.22, 1, 0.36, 1] },
                      rotate: { duration: 0.8, delay: 0.24 },
                      y: {
                        duration: 6.8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: 1.2,
                      },
                    }
              }
              style={{
                left: `${PLACEMENT.flowerBr.left}%`,
                top: `${PLACEMENT.flowerBr.top}%`,
                width: `${PLACEMENT.flowerBr.width}%`,
              }}
              className="pointer-events-none absolute z-[4]"
            >
              <SilentCoverImage
                src="/cover/flower-br.png"
                alt=""
                className="w-full h-auto drop-shadow-[0_18px_28px_rgba(12,2,4,0.52)]"
              />
            </motion.div>

            {/* LAYER 3: Three Polaroids on the Right + Doodle Hearts */}
            {[PLACEMENT.polaroid1, PLACEMENT.polaroid2, PLACEMENT.polaroid3].map(
              (pos, idx) => {
                const floatOffsets = [
                  { y: [0, -3.5, 0], duration: 5.4, delay: 2.1 },
                  { y: [0, 3.2, 0], duration: 6.1, delay: 2.6 },
                  { y: [0, -2.8, 0], duration: 6.7, delay: 2.3 },
                ][idx];

                return (
                  <motion.div
                    key={CONFIG.photos[idx]}
                    initial={
                      instantReveal
                        ? { opacity: 1, y: 0, scale: 1, rotate: pos.rotate }
                        : { opacity: 0, y: -44, scale: 0.9, rotate: pos.rotate - 4 }
                    }
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1, y: 0, scale: 1, rotate: pos.rotate }
                        : {
                            opacity: 1,
                            scale: 1,
                            rotate: pos.rotate,
                            y: floatOffsets.y,
                          }
                    }
                    transition={
                      instantReveal
                        ? { duration: 0.01 }
                        : {
                            opacity: { duration: 0.45, delay: 0.95 + idx * 0.25 },
                            scale: {
                              type: 'spring',
                              stiffness: 220,
                              damping: 15,
                              delay: 0.95 + idx * 0.25,
                            },
                            rotate: {
                              type: 'spring',
                              stiffness: 200,
                              damping: 15,
                              delay: 0.95 + idx * 0.25,
                            },
                            y: {
                              duration: floatOffsets.duration,
                              repeat: Infinity,
                              ease: 'easeInOut',
                              delay: floatOffsets.delay,
                            },
                          }
                    }
                    style={{
                      left: `${pos.left}%`,
                      top: `${pos.top}%`,
                      width: `${pos.width}%`,
                    }}
                    className="absolute z-[12]"
                  >
                    <PolaroidCard
                      src={CONFIG.photos[idx]}
                      caption={CONFIG.captions[idx] ?? ''}
                      alt={CONFIG.alts[idx] ?? `Birthday memory ${idx + 1}`}
                      objectPosition={CONFIG.objectPositions[idx]}
                      sizes="(max-width: 1024px) 180px, 250px"
                    />
                  </motion.div>
                );
              }
            )}

            {/* Scattered Doodle Hearts */}
            {[
              PLACEMENT.doodleHeart1,
              PLACEMENT.doodleHeart2,
              PLACEMENT.doodleHeart3,
            ].map((heartPos, idx) => (
              <motion.div
                key={`doodle-heart-${idx}`}
                aria-hidden="true"
                initial={
                  instantReveal
                    ? { opacity: 0.85, scale: 1, rotate: heartPos.rotate }
                    : { opacity: 0, scale: 0.4, rotate: heartPos.rotate }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 0.85, scale: 1, rotate: heartPos.rotate }
                    : {
                        opacity: 0.85,
                        scale: 1,
                        rotate: heartPos.rotate,
                        y: [0, idx % 2 === 0 ? -3 : 3, 0],
                      }
                }
                transition={
                  instantReveal
                    ? { duration: 0.01 }
                    : {
                        opacity: { duration: 0.45, delay: 1.35 + idx * 0.14 },
                        scale: {
                          type: 'spring',
                          stiffness: 240,
                          damping: 16,
                          delay: 1.35 + idx * 0.14,
                        },
                        y: {
                          duration: 5.2 + idx * 0.7,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: 2.0 + idx * 0.3,
                        },
                      }
                }
                style={{
                  left: `${heartPos.left}%`,
                  top: `${heartPos.top}%`,
                  width: `${heartPos.width}%`,
                }}
                className="pointer-events-none absolute z-[15]"
              >
                <DoodleHeartSvg className="w-full h-auto" />
              </motion.div>
            ))}

            {/* LAYER 4: Cream Torn Paper Letter + Gold Heart Clip */}
            <motion.div
              initial={
                instantReveal
                  ? { opacity: 1, x: 0, y: 0, rotate: PLACEMENT.letter.rotate }
                  : { opacity: 0, x: 42, y: 24, rotate: PLACEMENT.letter.rotate - 4 }
              }
              animate={{
                opacity: 1,
                x: 0,
                y: 0,
                rotate: PLACEMENT.letter.rotate,
              }}
              transition={
                instantReveal
                  ? { duration: 0.01 }
                  : { duration: 0.7, delay: 1.5, ease: [0.22, 1, 0.36, 1] }
              }
              style={{
                left: `${PLACEMENT.letter.left}%`,
                top: `${PLACEMENT.letter.top}%`,
                width: `${PLACEMENT.letter.width}%`,
              }}
              className="absolute z-[20] drop-shadow-[0_24px_42px_rgba(14,2,5,0.62)]"
            >
              {renderLetterBody(false)}
            </motion.div>

            {/* Golden Heart Clip pinned at top-center of letter */}
            <motion.div
              initial={
                instantReveal
                  ? { opacity: 1, y: 0, scale: 1, rotate: PLACEMENT.heartClip.rotate }
                  : { opacity: 0, y: -18, scale: 0.7, rotate: PLACEMENT.heartClip.rotate - 8 }
              }
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                rotate: PLACEMENT.heartClip.rotate,
              }}
              transition={
                instantReveal
                  ? { duration: 0.01 }
                  : {
                      type: 'spring',
                      stiffness: 260,
                      damping: 18,
                      delay: 1.72,
                    }
              }
              style={{
                left: `${PLACEMENT.heartClip.left}%`,
                top: `${PLACEMENT.heartClip.top}%`,
                width: `${PLACEMENT.heartClip.width}%`,
              }}
              className="pointer-events-none absolute z-[25]"
            >
              <HeartClipBadge
                shouldAnimate={isTypingComplete || typingStarted}
                prefersReducedMotion={prefersReducedMotion}
              />
            </motion.div>

            {/* LAYER 5: Left Editorial Column */}
            <div
              style={{
                left: `${PLACEMENT.leftColumn.left}%`,
                top: `${PLACEMENT.leftColumn.top}%`,
                width: `${PLACEMENT.leftColumn.width}%`,
                transform: `rotate(${PLACEMENT.leftColumn.rotate}deg)`,
              }}
              className="absolute z-[24]"
            >
              {renderLeftColumn(false)}
            </div>

            {/* Bottom-right Skip text button while typing */}
            {!isTypingComplete && (
              <button
                type="button"
                onClick={handleSkip}
                style={{
                  left: `${PLACEMENT.skipButton.left}%`,
                  top: `${PLACEMENT.skipButton.top}%`,
                }}
                className="absolute z-[30] px-2.5 py-1 font-grotesk text-xs font-medium tracking-[0.22em] uppercase text-[#F7E6CE]/90 hover:text-[#FFF8EC] underline underline-offset-4 drop-shadow-[0_2px_6px_rgba(12,2,4,0.85)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4A8B8]"
              >
                Skip
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
