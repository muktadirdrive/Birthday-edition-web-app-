import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  X,
} from 'lucide-react';
import {
  MASONRY_TILES,
  MasonryTile,
  distributeMasonryColumns,
  getCollageCrossfadeConfig,
  stepCollageIndex,
} from '../../utils/masonryCollage';
import { PhotoFrame } from '../PhotoFrame';

interface CollageSceneProps {
  onNext: () => void;
}

const COLUMN_SPEEDS_SEC = [46, 56, 49, 60];
const COLUMN_INITIAL_OFFSET = ['pt-0', 'pt-12', 'pt-4', 'pt-16'];

export function CollageScene({ onNext }: CollageSceneProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const crossfade = getCollageCrossfadeConfig(prefersReducedMotion);
  const [columnCount, setColumnCount] = useState(4);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const syncColumns = () => {
      const w = window.innerWidth;
      if (w < 640) setColumnCount(2);
      else if (w < 1024) setColumnCount(3);
      else setColumnCount(4);
    };
    syncColumns();
    window.addEventListener('resize', syncColumns);
    return () => window.removeEventListener('resize', syncColumns);
  }, []);

  const selectedTile: MasonryTile | null =
    selectedIndex !== null ? MASONRY_TILES[selectedIndex] ?? null : null;

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((idx) =>
          idx === null ? null : stepCollageIndex(idx, 1)
        );
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex((idx) =>
          idx === null ? null : stepCollageIndex(idx, -1)
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex]);

  const columns = distributeMasonryColumns(MASONRY_TILES, columnCount);
  const driftActive = !isPaused && selectedIndex === null && !prefersReducedMotion;

  return (
    <section
      aria-label="Full-Screen Masonry Photo Collage"
      className="relative h-[100dvh] w-full bg-[#060606] text-[#FAF9F6] overflow-hidden select-none"
    >
      {/* Slowly Scrolling Upward Full-Screen Masonry Grid */}
      <div
        className={`absolute inset-0 px-3 sm:px-6 pt-14 grid gap-3 sm:gap-4 ${
          columnCount === 2
            ? 'grid-cols-2'
            : columnCount === 3
            ? 'grid-cols-3'
            : 'grid-cols-4'
        }`}
      >
        {columns.map((colTiles, colIdx) => {
          const doubled = [...colTiles, ...colTiles];
          const durationSec = COLUMN_SPEEDS_SEC[colIdx % COLUMN_SPEEDS_SEC.length];
          const offsetClass =
            COLUMN_INITIAL_OFFSET[colIdx % COLUMN_INITIAL_OFFSET.length];

          return (
            <div key={colIdx} className={`relative h-full overflow-hidden ${offsetClass}`}>
              <motion.div
                animate={driftActive ? { y: ['0%', '-50%'] } : undefined}
                transition={{
                  duration: durationSec,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="flex flex-col gap-3 sm:gap-4 will-change-transform"
              >
                {doubled.map((tile, copyIdx) => {
                  const globalIndex = MASONRY_TILES.findIndex(
                    (t) => t.id === tile.id
                  );
                  return (
                    <button
                      key={`${tile.id}-${copyIdx}`}
                      type="button"
                      onClick={() => setSelectedIndex(globalIndex)}
                      aria-label={`Expand ${tile.title}`}
                      className="group relative w-full rounded-xl overflow-hidden bg-[#141414] border border-[#FAF9F6]/10 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B] shrink-0"
                    >
                      <div className={`w-full ${tile.aspectClass} overflow-hidden`}>
                        <PhotoFrame
                          src={tile.photo}
                          alt={tile.alt}
                          loading="lazy"
                          sizes="(max-width: 639px) 46vw, (max-width: 1023px) 30vw, 23vw"
                          objectPosition={tile.objectPosition ?? '50% 28%'}
                          className="w-full h-full transition-transform duration-700 group-hover:scale-[1.04]"
                          label={tile.title}
                        />
                      </div>

                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 flex items-end justify-between p-3 sm:p-4">
                        <div className="min-w-0 pr-2">
                          <p className="font-script text-xl text-[#F59E0B] leading-none truncate">
                            {tile.title}
                          </p>
                          <p className="font-grotesk text-[11px] text-[#FAF9F6]/85 truncate mt-1">
                            {tile.caption}
                          </p>
                        </div>
                        <span className="p-2 rounded-lg bg-[#FAF9F6]/15 text-[#FAF9F6] shrink-0">
                          <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Top & Bottom Soft Black Vignettes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#060606]/90 via-[#060606]/35 to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#060606]/95 via-[#060606]/55 to-transparent z-10"
      />

      {/* Bottom Floating Controls */}
      <div className="absolute inset-x-0 bottom-5 z-20 px-4 sm:px-8 flex flex-wrap items-center justify-between gap-3 max-w-7xl mx-auto">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#141414]/88 border border-[#FAF9F6]/15 backdrop-blur-md px-3 py-1.5">
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-pressed={isPaused}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[34px] rounded-full font-mono text-[11px] font-bold tracking-wider text-[#FAF9F6] hover:bg-[#FAF9F6]/12 transition-colors whitespace-nowrap"
          >
            {isPaused ? (
              <>
                <Play className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                <span>RESUME DRIFT</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                <span>PAUSE DRIFT</span>
              </>
            )}
          </button>
          <span className="hidden sm:inline font-mono text-[10px] tracking-wider text-[#FAF9F6]/55 pr-1">
            Tap any photo to expand
          </span>
        </div>

        <button
          type="button"
          onClick={onNext}
          className="group inline-flex items-center gap-2.5 px-5 py-2.5 min-h-[44px] rounded-full bg-[#F59E0B] text-[#111111] font-grotesk font-bold text-xs sm:text-sm hover:bg-[#FAF9F6] transition-colors shadow-xl whitespace-nowrap shrink-0"
        >
          <span>Open Birthday Surprise</span>
          <ArrowRight
            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Expanded Single Photo Modal */}
      <AnimatePresence>
        {selectedTile && selectedIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selectedTile.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 240, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full bg-[#111111] text-[#FAF9F6] rounded-2xl overflow-hidden border border-[#FAF9F6]/18 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="Close expanded photo"
                className="absolute top-3.5 right-3.5 z-20 w-10 h-10 rounded-full bg-black/75 text-[#FAF9F6] border border-[#FAF9F6]/20 flex items-center justify-center hover:bg-[#F59E0B] hover:text-[#111111] transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>

              <div className="relative aspect-[4/3] w-full bg-[#090909] overflow-hidden">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={selectedTile.id}
                    data-testid="collage-lightbox-frame"
                    data-photo-id={selectedTile.id}
                    initial={{
                      opacity: 0,
                      scale: crossfade.initialScale,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                    }}
                    exit={{
                      opacity: 0,
                      scale: crossfade.exitScale,
                    }}
                    transition={{
                      duration: crossfade.duration,
                      ease: crossfade.ease,
                    }}
                    className="absolute inset-0 will-change-transform"
                  >
                    <PhotoFrame
                      src={selectedTile.photo}
                      alt={selectedTile.alt}
                      loading="lazy"
                      sizes="(max-width: 768px) 92vw, 768px"
                      objectPosition="50% 50%"
                      className="w-full h-full"
                      imgClassName="object-contain bg-black"
                      label={selectedTile.title}
                    />
                  </motion.div>
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() =>
                    setSelectedIndex(stepCollageIndex(selectedIndex, -1))
                  }
                  aria-label="Previous expanded photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/70 text-[#FAF9F6] border border-[#FAF9F6]/20 flex items-center justify-center hover:bg-[#F59E0B] hover:text-[#111111] transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setSelectedIndex(stepCollageIndex(selectedIndex, 1))
                  }
                  aria-label="Next expanded photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/70 text-[#FAF9F6] border border-[#FAF9F6]/20 flex items-center justify-center hover:bg-[#F59E0B] hover:text-[#111111] transition-colors"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="px-5 py-4 border-t border-[#FAF9F6]/12 min-h-[74px] flex items-center">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={selectedTile.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.1 : 0.28,
                      ease: crossfade.ease,
                    }}
                    className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <h3 className="font-serif font-semibold text-xl text-[#FAF9F6]">
                        {selectedTile.title}
                      </h3>
                      <p className="font-grotesk text-xs text-[#D9D3C5]/80 mt-0.5">
                        {selectedTile.caption}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-[#F59E0B] shrink-0">
                      {selectedTile.date} · {selectedIndex + 1} / {MASONRY_TILES.length}
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
