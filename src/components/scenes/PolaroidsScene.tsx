import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Copy,
  Film,
  Heart,
  RectangleHorizontal,
  Repeat,
  X,
} from 'lucide-react';
import {
  SCATTERED_POLAROIDS,
  computeRotatedCardAngle,
  getNextAutoFlipIndex,
} from '../../utils/polaroidDeck';
import { PhotoFrame } from '../PhotoFrame';

interface PolaroidsSceneProps {
  onRevealSecret?: () => void;
  onNext: () => void;
}

const BUTTERFLIES = [
  { id: 'b1', color: '#F59E0B', startX: '14%', startY: '22%', dx: [0, 75, -35, 0], dy: [0, -45, 30, 0], dur: 11 },
  { id: 'b2', color: '#EC4899', startX: '72%', startY: '26%', dx: [0, -80, 45, 0], dy: [0, 40, -50, 0], dur: 13 },
  { id: 'b3', color: '#FAF9F6', startX: '34%', startY: '68%', dx: [0, 90, -40, 0], dy: [0, -55, -20, 0], dur: 12 },
  { id: 'b4', color: '#F59E0B', startX: '84%', startY: '62%', dx: [0, -65, 30, 0], dy: [0, -50, 35, 0], dur: 10 },
];

export function PolaroidsScene({ onRevealSecret, onNext }: PolaroidsSceneProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const draggedRef = useRef(false);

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
    if (!showShareModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowShareModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showShareModal]);

  const bringToFront = (id: string) => {
    topZRef.current += 1;
    setZOrder((prev) => ({ ...prev, [id]: topZRef.current }));
  };

  const handleCardClick = (id: string) => {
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
      <div className="relative z-20 max-w-7xl mx-auto w-full flex items-center justify-between gap-2 pt-2 shrink-0">
        <p className="font-mono text-[10px] sm:text-xs tracking-[0.16em] sm:tracking-[0.2em] text-[#111111]/65 uppercase truncate">
          Drag cards · Tap frame to flip
        </p>
        <button
          type="button"
          onClick={() => onRevealSecret?.()}
          aria-label="10 Moments for Sweety — discover a hidden memory note"
          className="font-script text-lg sm:text-2xl text-[#111111]/80 hover:text-[#D97706] transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B] rounded-md px-1"
        >
          10 Moments for Sweety
        </button>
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
                  bringToFront(card.id);
                }}
                onDragEnd={() => {
                  window.setTimeout(() => {
                    draggedRef.current = false;
                  }, 60);
                }}
                initial={{ y: -260, opacity: 0, scale: 0.9, rotate: angle }}
                animate={{ y: 0, opacity: 1, scale: 1, rotate: angle }}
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
                  animate={{
                    x: [0, card.driftX, 0],
                    y: [0, card.driftY, 0],
                  }}
                  transition={{
                    duration: 7.5 + (idx % 4) * 1.1,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="perspective-1000 h-full md:h-auto will-change-transform"
                >
                  <button
                    type="button"
                    onClick={() => handleCardClick(card.id)}
                    aria-pressed={isFlipped}
                    aria-label={`${card.caption} — ${
                      isFlipped ? 'show photo front' : 'flip to read note'
                    }`}
                    className="w-full h-full md:h-auto text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F59E0B]"
                  >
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
                            alt={card.caption}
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
                      alt={item.caption}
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
    </section>
  );
}
