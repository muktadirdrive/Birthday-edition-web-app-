import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import {
  HERO_FLOATING_POLAROIDS,
  getHeroPolaroidById,
  toggleHeroPolaroidSelection,
} from '../utils/ribbonPath';
import { PhotoFrame } from './PhotoFrame';

export function FloatingHeroPolaroids() {
  const prefersReducedMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const syncViewport = () => setIsMobile(window.innerWidth < 768);
    syncViewport();
    window.addEventListener('resize', syncViewport);
    return () => window.removeEventListener('resize', syncViewport);
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId]);

  const activePolaroid = getHeroPolaroidById(selectedId);

  return (
    <>
      {/* Interactive Floating Mini Polaroids Layer */}
      <div
        data-testid="hero-floating-polaroids"
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      >
        {HERO_FLOATING_POLAROIDS.map((item) => {
          const isSelected = selectedId === item.id;
          const isPaused = isSelected || hoveredId === item.id;
          const top = isMobile ? item.mobileTopPercent : item.topPercent;
          const left = isMobile ? item.mobileLeftPercent : item.leftPercent;

          return (
            <motion.div
              key={item.id}
              style={{
                top: `${top}%`,
                left: `${left}%`,
              }}
              initial={{
                x: 0,
                y: 0,
                rotate: item.baseTiltDeg,
                opacity: 0,
                scale: 0.9,
              }}
              animate={
                prefersReducedMotion || isPaused
                  ? {
                      x: 0,
                      y: 0,
                      rotate: isSelected ? 0 : item.baseTiltDeg,
                      opacity: 1,
                      scale: isSelected ? 1.1 : hoveredId === item.id ? 1.06 : 1,
                    }
                  : {
                      x: [0, item.driftX, -item.driftX * 0.55, 0],
                      y: [0, item.driftY, -item.driftY * 0.7, 0],
                      rotate: [
                        item.baseTiltDeg,
                        item.baseTiltDeg + 3.2,
                        item.baseTiltDeg - 2.6,
                        item.baseTiltDeg,
                      ],
                      opacity: 1,
                      scale: 1,
                    }
              }
              transition={
                prefersReducedMotion || isPaused
                  ? { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                  : {
                      x: {
                        duration: item.durationSec,
                        delay: item.delaySec,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                      y: {
                        duration: item.durationSec * 0.88,
                        delay: item.delaySec,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                      rotate: {
                        duration: item.durationSec * 1.1,
                        delay: item.delaySec,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                      opacity: { duration: 0.55, delay: 0.15 + item.delaySec * 0.2 },
                      scale: { duration: 0.45, delay: 0.15 + item.delaySec * 0.2 },
                    }
              }
              className="pointer-events-auto absolute will-change-transform"
            >
              <button
                type="button"
                onClick={() =>
                  setSelectedId((prev) => toggleHeroPolaroidSelection(prev, item.id))
                }
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                onFocus={() => setHoveredId(item.id)}
                onBlur={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                aria-label={`Open Polaroid caption: ${item.title}`}
                aria-pressed={isSelected}
                className={`relative group flex flex-col items-center w-[60px] sm:w-[70px] lg:w-[80px] p-1 pb-2.5 sm:p-1.5 sm:pb-3 rounded-[3px] bg-[#FAF9F6] border transition-[border-color,box-shadow,transform] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B] active:scale-95 ${
                  isSelected
                    ? 'border-[#F59E0B] ring-2 ring-[#F59E0B]/45 shadow-[0_12px_28px_-8px_rgba(17,17,17,0.28),0_0_32px_6px_rgba(245,158,11,0.38),0_0_56px_12px_rgba(251,191,36,0.2)]'
                    : 'border-[#111111]/15 shadow-[0_10px_24px_-10px_rgba(17,17,17,0.28),0_0_24px_4px_rgba(245,158,11,0.22),0_0_46px_10px_rgba(251,191,36,0.12)] hover:border-[#F59E0B]/70 hover:shadow-[0_12px_28px_-8px_rgba(17,17,17,0.28),0_0_30px_6px_rgba(245,158,11,0.32),0_0_52px_12px_rgba(251,191,36,0.18)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2.5 -z-10 rounded-xl bg-[radial-gradient(circle,rgba(251,191,36,0.34)_0%,rgba(244,114,182,0.14)_52%,transparent_76%)] blur-md opacity-80 group-hover:opacity-100 transition-opacity duration-300"
                />
                <div className="w-full aspect-square overflow-hidden bg-[#D9D3C5]/50">
                  <PhotoFrame
                    src={item.photo}
                    alt={`${item.title} — Sweety Polaroid`}
                    className="w-full h-full"
                    imgClassName="transition-transform duration-300 group-hover:scale-105"
                    label={item.title}
                  />
                </div>
                <span className="mt-1 font-script text-[10px] sm:text-[11px] leading-none text-[#111111]/85 max-w-full whitespace-nowrap">
                  {item.title}
                </span>
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Heartfelt Caption Card on Tap */}
      <AnimatePresence>
        {activePolaroid && (
          <motion.div
            key={activePolaroid.id}
            role="dialog"
            aria-label={`Polaroid caption for ${activePolaroid.title}`}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-4 sm:bottom-7 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-md bg-[#FAF9F6]/96 backdrop-blur-md border border-[#F59E0B]/30 rounded-xl p-3 sm:p-3.5 shadow-[0_22px_48px_-14px_rgba(17,17,17,0.32),0_0_36px_6px_rgba(245,158,11,0.2)] flex items-center gap-3.5"
          >
            <div className="shrink-0 w-16 sm:w-20 p-1 pb-2.5 bg-[#FFFFFF] border border-[#111111]/15 rounded-[3px] shadow-sm -rotate-2">
              <div className="w-full aspect-square overflow-hidden">
                <PhotoFrame
                  src={activePolaroid.photo}
                  alt={activePolaroid.title}
                  className="w-full h-full"
                  label={activePolaroid.title}
                />
              </div>
              <p className="mt-1 text-center font-script text-[10px] leading-none text-[#111111]/80 truncate">
                {activePolaroid.title}
              </p>
            </div>

            <div className="flex-1 min-w-0">
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#B45309]">
                Floating Memory · {activePolaroid.title}
              </p>
              <p className="mt-1 font-serif italic text-sm sm:text-[15px] leading-snug text-[#111111]">
                “{activePolaroid.caption}”
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close Polaroid caption"
              className="shrink-0 w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#111111]/65 hover:text-[#111111] hover:bg-[#D9D3C5]/55 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
