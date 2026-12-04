import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Check,
  Copy,
  Film,
  Heart,
  RectangleHorizontal,
  Repeat,
  Sparkles,
  X,
} from 'lucide-react';
import {
  LONG_PRESS_DURATION_MS,
  LONG_PRESS_HOLD_FEEDBACK_DELAY_MS,
  SCATTERED_POLAROIDS,
  computeRotatedCardAngle,
  getNextAutoFlipIndex,
  getPolaroidMemoryById,
  hasExceededDragThreshold,
} from '../../utils/polaroidDeck';
import { PhotoFrame } from '../PhotoFrame';

interface PolaroidsSceneProps {
  onNext: () => void;
}

const BUTTERFLIES = [
  { id: 'b1', color: '#F59E0B', startX: '14%', startY: '22%', dx: [0, 75, -35, 0], dy: [0, -45, 30, 0], dur: 11 },
  { id: 'b2', color: '#EC4899', startX: '72%', startY: '26%', dx: [0, -80, 45, 0], dy: [0, 40, -50, 0], dur: 13 },
  { id: 'b3', color: '#FAF9F6', startX: '34%', startY: '68%', dx: [0, 90, -40, 0], dy: [0, -55, -20, 0], dur: 12 },
  { id: 'b4', color: '#F59E0B', startX: '84%', startY: '62%', dx: [0, -65, 30, 0], dy: [0, -50, 35, 0], dur: 10 },
];

export function PolaroidsScene({ onNext }: PolaroidsSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const draggedRef = useRef(false);
  const longPressTimerRef = useRef<number | null>(null);
  const holdFeedbackTimerRef = useRef<number | null>(null);
  const longPressResetTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);
  const pressOriginRef = useRef<{ x: number; y: number } | null>(null);

  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});
  const [zOrder, setZOrder] = useState<Record<string, number>>(() =>
    Object.fromEntries(SCATTERED_POLAROIDS.map((c, idx) => [c.id, idx + 1]))
  );
  const topZRef = useRef(SCATTERED_POLAROIDS.length + 1);

  const [autoFlip, setAutoFlip] = useState(false);
  const autoFlipIdxRef = useRef(0);

  const [isWideAspect, setIsWideAspect] = useState(false);
  const [rotateStep, setRotateStep] = useState(0);

  const [filmMode, setFilmMode] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const [pressingCardId, setPressingCardId] = useState<string | null>(null);
  const [activeMemoryCardId, setActiveMemoryCardId] = useState<string | null>(null);

  const activeMemoryCard = getPolaroidMemoryById(activeMemoryCardId);

  const clearLongPressTimers = () => {
    if (holdFeedbackTimerRef.current !== null) {
      window.clearTimeout(holdFeedbackTimerRef.current);
      holdFeedbackTimerRef.current = null;
    }
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    pressOriginRef.current = null;
    setPressingCardId(null);
  };

  useEffect(() => {
    return () => {
      clearLongPressTimers();
      if (longPressResetTimerRef.current !== null) {
        window.clearTimeout(longPressResetTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!autoFlip) return;
    const timer = window.setInterval(() => {
      const idx = autoFlipIdxRef.current;
      const target = SCATTERED_POLAROIDS[idx];
      if (target) {
        setFlippedMap((prev) => ({ ...prev, [target.id]: !prev[target.id] }));
      }
      autoFlipIdxRef.current = getNextAutoFlipIndex(
        idx,
        SCATTERED_POLAROIDS.length
      );
    }, 1400);
    return () => window.clearInterval(timer);
  }, [autoFlip]);

  useEffect(() => {
    if (!showShareModal && !activeMemoryCardId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowShareModal(false);
        setActiveMemoryCardId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showShareModal, activeMemoryCardId]);

  const bringToFront = (id: string) => {
    topZRef.current += 1;
    setZOrder((prev) => ({ ...prev, [id]: topZRef.current }));
  };

  const handleCardPointerDown = (
    id: string,
    e: ReactPointerEvent<HTMLButtonElement>
  ) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    clearLongPressTimers();
    longPressTriggeredRef.current = false;
    pressOriginRef.current = { x: e.clientX, y: e.clientY };

    holdFeedbackTimerRef.current = window.setTimeout(() => {
      setPressingCardId(id);
    }, LONG_PRESS_HOLD_FEEDBACK_DELAY_MS);

    longPressTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      setPressingCardId(null);
      bringToFront(id);
      setActiveMemoryCardId(id);
      if (longPressResetTimerRef.current !== null) {
        window.clearTimeout(longPressResetTimerRef.current);
      }
      longPressResetTimerRef.current = window.setTimeout(() => {
        longPressTriggeredRef.current = false;
      }, 450);
    }, LONG_PRESS_DURATION_MS);
  };

  const handleCardPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!pressOriginRef.current) return;
    if (
      hasExceededDragThreshold(pressOriginRef.current, {
        x: e.clientX,
        y: e.clientY,
      })
    ) {
      clearLongPressTimers();
    }
  };

  const handleCardPointerEnd = () => {
    clearLongPressTimers();
  };

  const handleCardClick = (id: string) => {
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      return;
    }
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    bringToFront(id);
    setFlippedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleRotateToggle = () => {
    setIsWideAspect((prev) => !prev);
    setRotateStep((prev) => prev + 1);
  };

  const handleFilmShare = () => {
    setFilmMode(true);
    setShowShareModal(true);
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section
      aria-label="Polaroid Memories"
      className="relative h-[100dvh] w-full flex flex-col justify-between pt-14 pb-3 sm:pt-16 sm:pb-5 px-3 sm:px-8 md:px-10 grid-paper-beige overflow-hidden select-none"
    >
      {/* Top Subtitle */}
      <div className="relative z-20 max-w-7xl mx-auto w-full flex items-center justify-between gap-4 pt-2 shrink-0">
        <p className="font-mono text-[10px] sm:text-xs tracking-[0.2em] text-[#111111]/65 uppercase">
          Drag · Tap to flip · Long-press for memory
        </p>
        <span className="font-script text-xl sm:text-2xl text-[#111111]/80 hidden sm:inline">
          10 Moments for Sweety
        </span>
      </div>

      {/* Scattered Polaroids Stage */}
      <div
        ref={stageRef}
        className="relative flex-1 min-h-0 w-full max-w-7xl mx-auto my-2 sm:my-3"
      >
        {/* Fluttering Butterflies */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
        >
          {BUTTERFLIES.map((b) => (
            <motion.div
              key={b.id}
              style={{ left: b.startX, top: b.startY }}
              animate={{
                x: b.dx,
                y: b.dy,
                rotate: [0, 14, -12, 8, 0],
              }}
              transition={{
                duration: b.dur,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute"
            >
              <motion.svg
                viewBox="0 0 28 24"
                className="w-6 h-5 drop-shadow-xs"
                animate={{ scaleX: [1, 0.32, 1] }}
                transition={{
                  duration: 0.45,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <path
                  d="M14 12 C9 2, 1 3, 3 11 C4 15, 10 15, 14 12 Z"
                  fill={b.color}
                  fillOpacity="0.88"
                />
                <path
                  d="M14 12 C19 2, 27 3, 25 11 C24 15, 18 15, 14 12 Z"
                  fill={b.color}
                  fillOpacity="0.88"
                />
                <path
                  d="M14 12 C10 14, 5 20, 8 22 C11 23, 13 17, 14 12 Z"
                  fill={b.color}
                  fillOpacity="0.72"
                />
                <path
                  d="M14 12 C18 14, 23 20, 20 22 C17 23, 15 17, 14 12 Z"
                  fill={b.color}
                  fillOpacity="0.72"
                />
                <rect x="13.2" y="7" width="1.6" height="10" rx="0.8" fill="#111111" />
              </motion.svg>
            </motion.div>
          ))}
        </div>

        {/* Desktop scattered canvas / Mobile responsive 2x5 fit */}
        <div className="h-full grid grid-cols-2 grid-rows-5 gap-2 py-1 md:block md:absolute md:inset-0">
          {SCATTERED_POLAROIDS.map((card, idx) => {
            const isFlipped = !!flippedMap[card.id];
            const isPressing = pressingCardId === card.id;
            const angle = computeRotatedCardAngle(card.rotationDeg, rotateStep);

            return (
              <motion.div
                key={card.id}
                drag
                dragConstraints={{ top: -220, bottom: 240, left: -260, right: 260 }}
                dragElastic={0.15}
                dragMomentum={false}
                onDragStart={() => {
                  draggedRef.current = true;
                  clearLongPressTimers();
                  bringToFront(card.id);
                }}
                onDragEnd={() => {
                  window.setTimeout(() => {
                    draggedRef.current = false;
                  }, 60);
                }}
                initial={{ y: -260, opacity: 0, scale: 0.9, rotate: angle }}
                animate={{
                  y: 0,
                  opacity: 1,
                  scale: isPressing ? 0.97 : 1,
                  rotate: angle,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 165,
                  damping: 15,
                  mass: 0.9,
                  delay: idx * 0.06,
                }}
                whileDrag={{ scale: 1.07, zIndex: 80 }}
                style={{
                  zIndex: zOrder[card.id] ?? idx + 1,
                  ['--card-x' as string]: `${card.xPercent}%`,
                  ['--card-y' as string]: `${card.yPercent}%`,
                }}
                className={`relative h-full md:h-auto md:absolute md:left-[var(--card-x)] md:top-[var(--card-y)] touch-none cursor-grab active:cursor-grabbing will-change-transform ${
                  isWideAspect
                    ? 'w-full md:w-48 lg:w-52'
                    : 'w-full md:w-40 lg:w-44'
                }`}
              >
                {/* Slow continuous drift wrapper */}
                <motion.div
                  animate={
                    prefersReducedMotion || isPressing || activeMemoryCardId === card.id
                      ? { x: 0, y: 0 }
                      : {
                          x: [0, card.driftX, 0],
                          y: [0, card.driftY, 0],
                        }
                  }
                  transition={{
                    duration: 7.5 + (idx % 4) * 1.1,
                    repeat:
                      prefersReducedMotion || isPressing || activeMemoryCardId === card.id
                        ? 0
                        : Infinity,
                    ease: 'easeInOut',
                  }}
                  className="perspective-1000 h-full md:h-auto will-change-transform"
                >
                  <button
                    type="button"
                    data-polaroid-id={card.id}
                    onClick={() => handleCardClick(card.id)}
                    onPointerDown={(e) => handleCardPointerDown(card.id, e)}
                    onPointerMove={handleCardPointerMove}
                    onPointerUp={handleCardPointerEnd}
                    onPointerCancel={handleCardPointerEnd}
                    onPointerLeave={handleCardPointerEnd}
                    onContextMenu={(e) => e.preventDefault()}
                    aria-pressed={isFlipped}
                    aria-label={`${card.caption} — ${
                      isFlipped ? 'show photo front' : 'flip to read note'
                    }, hold for memory`}
                    className={`relative w-full h-full md:h-auto text-left rounded-xs focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F59E0B] ${
                      isPressing ? 'ring-2 ring-[#F59E0B] ring-offset-2 ring-offset-[#F4EFE6]' : ''
                    }`}
                  >
                    {isPressing && (
                      <motion.span
                        aria-hidden="true"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration:
                            (LONG_PRESS_DURATION_MS -
                              LONG_PRESS_HOLD_FEEDBACK_DELAY_MS) /
                            1000,
                          ease: 'linear',
                        }}
                        className="pointer-events-none absolute bottom-0 left-0 right-0 z-30 h-1 origin-left rounded-b-xs bg-[#F59E0B]"
                      />
                    )}
                    <div
                      className={`relative w-full h-full md:h-auto transition-transform duration-500 preserve-3d ${
                        isFlipped ? 'rotate-y-180' : ''
                      }`}
                    >
                      {/* Front of Polaroid */}
                      <div
                        className={`backface-hidden relative h-full md:h-auto flex flex-col bg-[#FAF9F6] p-1.5 pb-2 md:p-2.5 md:pb-4 border border-[#111111]/15 rounded-xs shadow-md transition-all duration-300 ${
                          filmMode ? 'sepia-[0.22] contrast-[1.08]' : ''
                        }`}
                      >
                        {/* Pink Heart Sticker at Corner */}
                        <span
                          aria-hidden="true"
                          className={`absolute -top-1.5 z-20 w-5 h-5 md:w-6 md:h-6 rounded-full bg-[#FCE7F3] border border-[#F472B6]/45 shadow-xs flex items-center justify-center ${
                            card.stickerCorner === 'top-left'
                              ? '-left-1.5 -rotate-12'
                              : '-right-1.5 rotate-12'
                          }`}
                        >
                          <Heart className="w-3 h-3 md:w-3.5 md:h-3.5 text-[#EC4899] fill-[#EC4899]" />
                        </span>

                        <div
                          className={`w-full flex-1 min-h-0 md:flex-none overflow-hidden rounded-[2px] pointer-events-none ${
                            isWideAspect ? 'md:aspect-[16/9]' : 'md:aspect-square'
                          }`}
                        >
                          <PhotoFrame
                            src={card.photo}
                            alt={card.alt}
                            loading="lazy"
                            sizes="(max-width: 767px) 45vw, 176px"
                            objectPosition={card.objectPosition ?? '50% 28%'}
                            className="w-full h-full"
                            imgClassName="pointer-events-none"
                            label={card.caption}
                          />
                        </div>

                        <p className="mt-1 md:mt-2.5 font-script text-sm sm:text-base md:text-2xl text-[#111111] leading-none text-center truncate shrink-0">
                          {card.caption}
                        </p>
                      </div>

                      {/* Back of Polaroid */}
                      <div className="backface-hidden rotate-y-180 absolute inset-0 bg-[#FAF9F6] p-4 border border-[#111111]/20 rounded-xs shadow-md flex flex-col justify-between">
                        <div>
                          <p className="font-mono text-[10px] tracking-widest text-[#F59E0B] uppercase">
                            {card.date}
                          </p>
                          <p className="font-script text-xl text-[#111111] leading-snug mt-2">
                            “{card.note}”
                          </p>
                        </div>
                        <p className="font-mono text-[10px] text-[#111111]/55 text-right">
                          {card.caption}
                        </p>
                      </div>
                    </div>
                  </button>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Bottom Controls Bar */}
      <div className="relative z-40 max-w-7xl mx-auto w-full flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#111111]/12">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoFlip((prev) => !prev)}
            aria-pressed={autoFlip}
            className={`inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] font-mono text-xs font-bold tracking-wider rounded-xl border transition-colors whitespace-nowrap ${
              autoFlip
                ? 'bg-[#F59E0B] text-[#111111] border-[#F59E0B]'
                : 'bg-[#FAF9F6]/85 text-[#111111] border-[#111111]/20 hover:border-[#111111]'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{autoFlip ? 'AUTO FLIP · ON' : 'AUTO FLIP'}</span>
          </button>

          <button
            type="button"
            onClick={handleFilmShare}
            className={`inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] font-mono text-xs font-bold tracking-wider rounded-xl border transition-colors whitespace-nowrap ${
              filmMode
                ? 'bg-[#111111] text-[#FAF9F6] border-[#111111]'
                : 'bg-[#FAF9F6]/85 text-[#111111] border-[#111111]/20 hover:border-[#111111]'
            }`}
          >
            <Film className="w-3.5 h-3.5" aria-hidden="true" />
            <span>FILM & SHARE</span>
          </button>

          <button
            type="button"
            onClick={handleRotateToggle}
            aria-pressed={isWideAspect}
            className={`inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] font-mono text-xs font-bold tracking-wider rounded-xl border transition-colors whitespace-nowrap ${
              isWideAspect
                ? 'bg-[#F59E0B] text-[#111111] border-[#F59E0B]'
                : 'bg-[#FAF9F6]/85 text-[#111111] border-[#111111]/20 hover:border-[#111111]'
            }`}
          >
            <RectangleHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ROTATE (16:9)</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onNext}
          className="group inline-flex items-center gap-2.5 px-5 py-2.5 min-h-[42px] bg-[#111111] text-[#FAF9F6] font-grotesk font-medium text-sm rounded-xl hover:bg-[#F59E0B] hover:text-[#111111] transition-colors whitespace-nowrap shrink-0"
        >
          <span>Open The Magazine</span>
          <ArrowRight
            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Film Strip & Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Film Strip and Share"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setShowShareModal(false)}
            className="fixed inset-0 z-50 bg-[#111111]/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl bg-[#111111] text-[#FAF9F6] border border-[#FAF9F6]/20 rounded-2xl overflow-hidden shadow-2xl"
            >
              <div className="px-5 py-4 border-b border-[#FAF9F6]/15 flex items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-xs tracking-widest text-[#F59E0B] uppercase">
                    35mm Birthday Contact Sheet
                  </p>
                  <p className="font-script text-2xl text-[#FAF9F6]">
                    Sweety’s 10 Polaroids
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowShareModal(false)}
                  aria-label="Close film sheet"
                  className="w-9 h-9 rounded-lg bg-[#FAF9F6]/10 text-[#FAF9F6] flex items-center justify-center hover:bg-[#F59E0B] hover:text-[#111111] transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="p-5 grid grid-cols-2 sm:grid-cols-5 gap-3 bg-[#090909]">
                {SCATTERED_POLAROIDS.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#FAF9F6] p-1.5 rounded-xs text-[#111111]"
                  >
                    <PhotoFrame
                      src={item.photo}
                      alt={item.alt}
                      loading="lazy"
                      sizes="(max-width: 640px) 42vw, 140px"
                      objectPosition={item.objectPosition ?? '50% 28%'}
                      className="aspect-square w-full"
                      imgClassName="sepia-[0.2] contrast-[1.06]"
                      label={item.caption}
                    />
                    <p className="font-script text-sm text-center mt-1 truncate">
                      {item.caption}
                    </p>
                  </div>
                ))}
              </div>

              <div className="px-5 py-4 border-t border-[#FAF9F6]/15 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setFilmMode((prev) => !prev);
                  }}
                  className="px-3.5 py-2 min-h-[40px] rounded-xl border border-[#FAF9F6]/25 font-mono text-xs text-[#D9D3C5] hover:border-[#FAF9F6] hover:text-[#FAF9F6] transition-colors"
                >
                  {filmMode ? 'Reset Color Tone' : 'Apply 35mm Film'}
                </button>

                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#F59E0B] text-[#111111] font-mono text-xs font-bold hover:bg-[#FAF9F6] transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>LINK COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>COPY SHARE LINK</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Personalized Long-Press Memory Modal */}
      <AnimatePresence>
        {activeMemoryCard && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Memory for ${activeMemoryCard.caption}`}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveMemoryCardId(null)}
            className="fixed inset-0 z-50 bg-[#111111]/55 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 1, scale: 1, y: 0 }
                  : { opacity: 0, scale: 0.93, y: 12 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.95, y: 8 }
              }
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-[#FAF9F6] text-[#111111] border border-[#111111]/15 shadow-2xl overflow-hidden"
            >
              <div className="p-4 sm:p-5 flex items-start gap-3.5">
                <PhotoFrame
                  src={activeMemoryCard.photo}
                  alt={activeMemoryCard.alt}
                  loading="lazy"
                  sizes="80px"
                  objectPosition={activeMemoryCard.objectPosition ?? '50% 28%'}
                  className="w-20 h-20 rounded-xl shrink-0 border border-[#111111]/12 shadow-sm"
                  label={activeMemoryCard.caption}
                />

                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F59E0B]/15 text-[#B45309] font-mono text-[10px] font-bold tracking-[0.14em] uppercase">
                    <Calendar className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{activeMemoryCard.memoryDate}</span>
                  </span>

                  <h2 className="mt-1.5 font-script text-3xl text-[#111111] leading-none truncate">
                    {activeMemoryCard.caption}
                  </h2>
                  <p className="mt-1 font-mono text-[10px] tracking-[0.14em] text-[#111111]/55 uppercase">
                    {activeMemoryCard.date}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveMemoryCardId(null)}
                  aria-label="Close memory note"
                  className="w-8 h-8 rounded-full bg-[#111111]/8 text-[#111111]/75 flex items-center justify-center shrink-0 hover:bg-[#111111] hover:text-[#FAF9F6] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t border-[#111111]/10 bg-[#F4EFE6]/65">
                <p className="font-serif italic text-[15px] leading-relaxed text-[#111111]/90">
                  “{activeMemoryCard.memoryStory}”
                </p>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-[#111111]/55 uppercase">
                    <Sparkles className="w-3 h-3 text-[#F59E0B]" aria-hidden="true" />
                    <span>Keepsake Note</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => setActiveMemoryCardId(null)}
                    className="px-3.5 py-1.5 min-h-[34px] rounded-lg bg-[#111111] text-[#FAF9F6] font-mono text-[11px] font-bold tracking-wider hover:bg-[#F59E0B] hover:text-[#111111] transition-colors"
                  >
                    CLOSE
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
