import { useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { SceneId } from '../state/sceneMachine';
import {
  createAmbientFloatingHearts,
  getAmbientHeartOpacityScale,
  getAmbientHeartPalette,
} from '../utils/floatingHearts';

interface FloatingHeartsOverlayProps {
  active: boolean;
  scene: SceneId;
}

/**
 * Subtle global floating hearts backdrop rendered across all scenes once the user
 * triggers their initial interaction. Uses GPU-composited transforms and adapts
 * opacity/palette to match light cream or dark atmospheric scenes.
 */
export function FloatingHeartsOverlay({
  active,
  scene,
}: FloatingHeartsOverlayProps) {
  const prefersReducedMotion = useReducedMotion();
  const hearts = useMemo(() => createAmbientFloatingHearts(14), []);
  const palette = getAmbientHeartPalette(scene);
  const opacityScale = getAmbientHeartOpacityScale(scene);

  return (
    <div
      aria-hidden="true"
      data-testid="global-floating-hearts"
      data-hearts-active={active ? 'true' : 'false'}
      className="pointer-events-none fixed inset-0 z-[25] overflow-hidden"
    >
      <AnimatePresence>
        {active &&
          hearts.map((heart) => {
            const peakOpacity = Number((heart.baseOpacity * opacityScale).toFixed(2));
            const color = palette[heart.paletteIndex % palette.length];

            return (
              <motion.div
                key={heart.id}
                data-testid="ambient-floating-heart"
                style={{
                  left: `${heart.leftPercent}%`,
                  bottom: '-32px',
                  width: heart.sizePx,
                  height: heart.sizePx,
                  color,
                }}
                initial={{
                  y: 0,
                  x: 0,
                  opacity: prefersReducedMotion ? peakOpacity * 0.85 : 0,
                  scale: 0.78,
                  rotate: 0,
                }}
                animate={
                  prefersReducedMotion
                    ? {
                        y: -140 - heart.leftPercent * 4.2,
                        opacity: peakOpacity * 0.85,
                        scale: 1,
                        rotate: heart.rotateDeg,
                      }
                    : {
                        y: [0, -1040],
                        x: [
                          0,
                          heart.swayPx,
                          -heart.swayPx * 0.65,
                          heart.swayPx * 0.45,
                          0,
                        ],
                        opacity: [0, peakOpacity, peakOpacity * 0.9, 0],
                        scale: [0.78, 1.04, 0.95, 1.02, 0.85],
                        rotate: [
                          0,
                          heart.rotateDeg,
                          -heart.rotateDeg * 0.6,
                          heart.rotateDeg * 0.35,
                        ],
                      }
                }
                exit={{ opacity: 0, transition: { duration: 0.4 } }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.6 }
                    : {
                        duration: heart.durationSec,
                        delay: heart.delaySec,
                        repeat: Infinity,
                        ease: 'linear',
                      }
                }
                className="absolute will-change-transform"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill={heart.filled ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth={heart.filled ? '0' : '1.7'}
                  className="w-full h-full"
                >
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </motion.div>
            );
          })}
      </AnimatePresence>
    </div>
  );
}
