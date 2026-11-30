import { useEffect, useMemo, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import {
  RIBBON_SVG_PATH,
  RIBBON_TILES,
  RIBBON_VIEWBOX,
  clampRotationAngle,
  createHeroBubbles,
  getEdgeFadeOpacity,
  getNormalizedTileOffset,
} from '../../utils/ribbonPath';
import { PhotoFrame } from '../PhotoFrame';
import { FloatingHeroPolaroids } from '../FloatingHeroPolaroids';

interface HeroSceneProps {
  onNext: () => void;
}

const LOOP_DURATION_MS = 22000;

export function HeroScene({ onNext }: HeroSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bubbles = useMemo(() => createHeroBubbles(14), []);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const pathEl = pathRef.current;
    const containerEl = containerRef.current;
    if (!pathEl || !containerEl) return;

    const totalLength = pathEl.getTotalLength();
    if (!totalLength) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updatePositions = (baseProgress: number) => {
      const rect = containerEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const scaleX = rect.width / RIBBON_VIEWBOX.width;
      const scaleY = rect.height / RIBBON_VIEWBOX.height;

      RIBBON_TILES.forEach((tile, idx) => {
        const el = tileRefs.current[idx];
        if (!el) return;

        const t = getNormalizedTileOffset(baseProgress, idx, RIBBON_TILES.length);
        const dist = t * totalLength;
        const pt = pathEl.getPointAtLength(dist);
        const ptAhead = pathEl.getPointAtLength(
          Math.min(totalLength, dist + 2)
        );
        const ptBehind = pathEl.getPointAtLength(Math.max(0, dist - 2));

        const x = pt.x * scaleX;
        const y = pt.y * scaleY;
        const angle = clampRotationAngle(
          ptAhead.x - ptBehind.x,
          ptAhead.y - ptBehind.y,
          tile.baseTiltDeg
        );
        const opacity = getEdgeFadeOpacity(t, 0.11);

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(
          1
        )}px, 0) translate(-50%, -50%) rotate(${angle}deg)`;
        el.style.opacity = opacity.toFixed(3);
      });
    };

    // Place tiles immediately on first frame
    updatePositions(0);
    if (prefersReducedMotion) return;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = (elapsed % LOOP_DURATION_MS) / LOOP_DURATION_MS;
      updatePositions(progress);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    const handleResize = () => {
      const elapsed = performance.now() - startTime;
      updatePositions((elapsed % LOOP_DURATION_MS) / LOOP_DURATION_MS);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <section
      aria-label="Birthday Cover Hero"
      className="relative h-[100dvh] w-full flex flex-col justify-between px-6 pt-16 pb-4 md:px-14 md:pt-20 md:pb-8 bg-[#FAF9F6] text-[#111111] overflow-hidden"
    >
      {/* Dreamy Upward-Drifting Celebratory Bubbles Backdrop */}
      <div
        aria-hidden="true"
        data-testid="hero-bubbles-bg"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {bubbles.map((bubble) => (
          <motion.div
            key={bubble.id}
            style={{
              left: `${bubble.leftPercent}%`,
              bottom: `-${bubble.sizePx + 24}px`,
              width: bubble.sizePx,
              height: bubble.sizePx,
              background: bubble.backgroundGradient,
              border: `1px solid ${bubble.borderColor}`,
              boxShadow: bubble.glowShadow,
            }}
            initial={{
              y: 0,
              x: 0,
              opacity: prefersReducedMotion ? bubble.peakOpacity : 0,
              scale: 0.9,
            }}
            animate={
              prefersReducedMotion
                ? {
                    y: -220 - bubble.leftPercent * 4.5,
                    opacity: bubble.peakOpacity * 0.8,
                  }
                : {
                    y: [0, -1060],
                    x: [0, bubble.swayPx, -bubble.swayPx * 0.6, bubble.swayPx * 0.35, 0],
                    opacity: [0, bubble.peakOpacity, bubble.peakOpacity, 0],
                    scale: [0.88, 1.04, 0.96, 1.06, 0.92],
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.6 }
                : {
                    duration: bubble.durationSec,
                    delay: bubble.delaySec,
                    repeat: Infinity,
                    ease: 'linear',
                  }
            }
            className="absolute rounded-full will-change-transform"
          />
        ))}
      </div>

      {/* Floating Mini Polaroids (tappable for heartfelt captions) */}
      <FloatingHeroPolaroids />

      {/* Top-Left Tiny Mono Label */}
      <div className="relative z-10 max-w-7xl mx-auto w-full shrink-0 pt-2">
        <p className="font-mono text-[11px] sm:text-xs tracking-[0.22em] text-[#111111]/65 uppercase">
          HAPPY BIRTHDAY · SWEETY
        </p>
      </div>

      {/* Main Split Content */}
      <div className="relative z-10 max-w-7xl mx-auto w-full my-auto py-2 lg:py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10 items-center min-h-0">
        {/* Left Typography Column */}
        <div className="lg:col-span-6 flex flex-col items-start text-left">
          <h1 className="font-grotesk tracking-tight leading-[1.04] text-4xl sm:text-5xl xl:text-7xl">
            <span className="block font-light text-[#111111]">Happy</span>
            <span className="block font-extrabold text-[#111111]">Birthday</span>
            <span className="block font-bold text-[#F59E0B]">Sweety</span>
          </h1>

          {/* Short line under heading */}
          <div className="w-16 h-[2px] bg-[#111111] my-3.5 sm:my-5" aria-hidden="true" />

          <p className="font-grotesk text-xs sm:text-base text-[#111111]/80 leading-relaxed max-w-lg">
            wishing you a day filled with love, laughter, and all the happiness your heart can hold. May this year bring you endless joy and unforgettable memories. Happy Birthday!
          </p>

          <button
            type="button"
            onClick={onNext}
            className="mt-4 sm:mt-7 group inline-flex items-center gap-3 px-6 py-3 min-h-[46px] bg-[#111111] text-[#FAF9F6] font-grotesk font-medium text-sm sm:text-base rounded-xl hover:bg-[#F59E0B] hover:text-[#111111] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F59E0B] whitespace-nowrap"
          >
            <span>See Polaroid Memories</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Right Curved SVG Path Loop Ribbon */}
        <div className="lg:col-span-6 flex items-center justify-center min-h-0">
          <div
            ref={containerRef}
            data-testid="hero-svg-ribbon"
            className="relative w-full max-w-[235px] sm:max-w-[320px] lg:max-w-[540px] aspect-[560/620] overflow-hidden"
          >
            <svg
              viewBox={`0 0 ${RIBBON_VIEWBOX.width} ${RIBBON_VIEWBOX.height}`}
              className="w-full h-full overflow-visible pointer-events-none drop-shadow-[0_0_8px_rgba(245,158,11,0.22)]"
              aria-hidden="true"
            >
              <path
                ref={pathRef}
                d={RIBBON_SVG_PATH}
                fill="none"
                stroke="#111111"
                strokeOpacity="0.16"
                strokeWidth="1.5"
                strokeDasharray="4 6"
              />
            </svg>

            {RIBBON_TILES.map((tile, idx) => (
              <div
                key={tile.id}
                ref={(el) => {
                  tileRefs.current[idx] = el;
                }}
                className="group absolute top-0 left-0 will-change-transform"
              >
                <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-[74px] md:h-[74px] p-1 bg-[#FAF9F6] border border-[#111111]/20 rounded-sm shadow-[0_6px_16px_-4px_rgba(17,17,17,0.18),0_0_20px_3px_rgba(245,158,11,0.2)] group-hover:shadow-[0_10px_24px_-6px_rgba(17,17,17,0.24),0_0_28px_6px_rgba(245,158,11,0.36)] transition-[transform,box-shadow] duration-200 group-hover:scale-110 group-hover:z-20">
                  <PhotoFrame
                    src={tile.photo}
                    alt={tile.label}
                    className="w-full h-full"
                    imgClassName="grayscale group-hover:grayscale-0 transition-[filter] duration-200"
                    label={tile.label}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom-Right Mono Mark */}
      <div className="relative z-10 max-w-7xl mx-auto w-full flex items-center justify-end">
        <p className="font-mono text-[11px] tracking-[0.24em] text-[#111111]/60 uppercase">
          MADE FOR YOU
        </p>
      </div>
    </section>
  );
}
