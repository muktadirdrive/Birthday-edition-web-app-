import { motion, useReducedMotion } from 'motion/react';
import { SceneId } from '../state/sceneMachine';

interface CandlelightOverlayProps {
  scene: SceneId;
}

/**
 * Subtle, GPU-composited radial gradient overlay that gently drifts and pulsates
 * across every scene to evoke a warm, intimate candle-lit atmosphere.
 */
export function CandlelightOverlay({ scene }: CandlelightOverlayProps) {
  const prefersReducedMotion = useReducedMotion();

  if (scene === 'intro' || scene === 'security') {
    return null;
  }

  const isDarkScene = scene === 'collage' || scene === 'moon' || scene === 'chat';

  const primaryGradient = isDarkScene
    ? 'radial-gradient(circle at center, rgba(245, 158, 11, 0.16) 0%, rgba(251, 146, 60, 0.08) 38%, rgba(245, 158, 11, 0) 70%)'
    : 'radial-gradient(circle at center, rgba(245, 158, 11, 0.12) 0%, rgba(251, 191, 36, 0.06) 40%, rgba(245, 158, 11, 0) 72%)';

  const secondaryGradient = isDarkScene
    ? 'radial-gradient(circle at center, rgba(251, 113, 133, 0.12) 0%, rgba(253, 186, 116, 0.06) 42%, rgba(251, 113, 133, 0) 72%)'
    : 'radial-gradient(circle at center, rgba(251, 146, 60, 0.1) 0%, rgba(253, 224, 171, 0.05) 44%, rgba(251, 146, 60, 0) 72%)';

  return (
    <div
      aria-hidden="true"
      data-testid="candlelight-overlay"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {/* Primary warm amber candle glow */}
      <motion.div
        style={{ background: primaryGradient }}
        initial={{ x: '-6%', y: '-4%', scale: 0.96, opacity: 0.72 }}
        animate={
          prefersReducedMotion
            ? { x: '-2%', y: '-2%', scale: 1, opacity: 0.8 }
            : {
                x: ['-6%', '9%', '-2%', '-6%'],
                y: ['-4%', '7%', '2%', '-4%'],
                scale: [0.96, 1.12, 1.02, 0.96],
                opacity: [0.68, 1, 0.78, 0.68],
              }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0.5 }
            : {
                duration: 12,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
        className="absolute -top-[18%] -left-[12%] w-[78vw] h-[78vw] max-w-[820px] max-h-[820px] min-w-[340px] min-h-[340px] rounded-full will-change-transform"
      />

      {/* Secondary soft peach/rose-gold counter-pulsating glow */}
      <motion.div
        style={{ background: secondaryGradient }}
        initial={{ x: '8%', y: '6%', scale: 1.04, opacity: 0.62 }}
        animate={
          prefersReducedMotion
            ? { x: '3%', y: '3%', scale: 1, opacity: 0.75 }
            : {
                x: ['8%', '-9%', '4%', '8%'],
                y: ['6%', '-6%', '3%', '6%'],
                scale: [1.04, 0.9, 1.1, 1.04],
                opacity: [0.58, 0.95, 0.7, 0.58],
              }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0.5 }
            : {
                duration: 15,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
        className="absolute -bottom-[20%] -right-[14%] w-[82vw] h-[82vw] max-w-[860px] max-h-[860px] min-w-[360px] min-h-[360px] rounded-full will-change-transform"
      />
    </div>
  );
}
