import {
  type MouseEvent,
  type PointerEvent,
  type TouchEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  NO_MESSAGE_DURATION_MS,
  NO_MESSAGE_DURATION_REDUCED_MS,
  type Point2D,
  QUIZ_APPLAUSE_AUDIO,
  QUIZ_AYSHA_PHOTO,
  QUIZ_AYSHA_PHOTO_ALT,
  QUIZ_COPY,
  QUIZ_CROWN_IMAGE,
  QUIZ_CURTAIN_LEFT_IMAGE,
  QUIZ_CURTAIN_RIGHT_IMAGE,
  QUIZ_SPARKLES_IMAGE,
  type QuizStep,
  YES_MESSAGE_DURATION_MS,
  YES_MESSAGE_DURATION_REDUCED_MS,
  buildGoldDustParticles,
  computeNoButtonScale,
  computeRunawayPosition,
  evaluateQuizRevealTimeline,
  playApplauseSound,
  triggerQuizConfetti,
} from '../../utils/missUniverseQuiz';

interface MissUniverseQuizSceneProps {
  isMuted?: boolean;
  onNext: () => void;
}

interface TapSparkle {
  id: number;
  x: number;
  y: number;
}

interface PaparazziFlash {
  id: number;
  xPct: number;
  yPct: number;
}

const SPARKLE_BURST_OFFSETS = [
  { x: -24, y: -22, delay: 0 },
  { x: 22, y: -26, delay: 0.03 },
  { x: -30, y: 8, delay: 0.05 },
  { x: 28, y: 12, delay: 0.02 },
  { x: 0, y: -32, delay: 0.04 },
  { x: 6, y: 24, delay: 0.06 },
] as const;

const CHECKMARK_SPARKLES = [
  { x: -18, y: -16, delay: 0.12 },
  { x: 18, y: -15, delay: 0.18 },
  { x: -22, y: 6, delay: 0.22 },
  { x: 22, y: 8, delay: 0.16 },
  { x: 0, y: -22, delay: 0.2 },
] as const;

function CrownIconSvg({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient
          id="billboardCrownGold"
          x1="0"
          y1="0"
          x2="64"
          y2="40"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFF4D1" />
          <stop offset="45%" stopColor="#F6D98B" />
          <stop offset="100%" stopColor="#B8862B" />
        </linearGradient>
      </defs>
      <path
        d="M8 31L4 12L18 22L32 5L46 22L60 12L56 31H8Z"
        fill="url(#billboardCrownGold)"
        stroke="#FFF4E0"
        strokeOpacity="0.5"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <rect x="8" y="33" width="48" height="4" rx="2" fill="url(#billboardCrownGold)" />
      <circle cx="32" cy="4" r="2.5" fill="#FFF4E0" />
      <circle cx="4" cy="11" r="2" fill="#F6D98B" />
      <circle cx="60" cy="11" r="2" fill="#F6D98B" />
      <circle cx="32" cy="21" r="2.6" fill="#5A0A18" stroke="#FFF4D1" strokeWidth="1" />
    </svg>
  );
}

function AnimatedGoldCheckmark({
  prefersReducedMotion,
}: {
  prefersReducedMotion: boolean;
}) {
  return (
    <div className="relative inline-flex items-center justify-center w-9 h-9">
      <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className="w-9 h-9">
        <defs>
          <linearGradient id="quizCheckGold" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF4D1" />
            <stop offset="50%" stopColor="#F6D98B" />
            <stop offset="100%" stopColor="#D9A441" />
          </linearGradient>
        </defs>
        <motion.circle
          cx="20"
          cy="20"
          r="17"
          stroke="url(#quizCheckGold)"
          strokeWidth="2.2"
          fill="rgba(246, 217, 139, 0.12)"
          initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.45, ease: 'easeOut' }}
        />
        <motion.path
          d="M12.5 20.5L17.8 25.6L28 14.8"
          stroke="url(#quizCheckGold)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.35,
            delay: prefersReducedMotion ? 0 : 0.25,
            ease: 'easeOut',
          }}
        />
      </svg>

      {!prefersReducedMotion &&
        CHECKMARK_SPARKLES.map((spark, idx) => (
          <motion.span
            key={idx}
            aria-hidden="true"
            initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
            animate={{
              x: spark.x,
              y: spark.y,
              scale: [0, 1.15, 0],
              opacity: [0, 1, 0],
            }}
            transition={{ duration: 0.65, delay: spark.delay, ease: 'easeOut' }}
            className="pointer-events-none absolute w-1.5 h-1.5 rounded-full bg-[#F6D98B] shadow-[0_0_6px_#F6D98B]"
          />
        ))}
    </div>
  );
}

export function MissUniverseQuizScene({
  isMuted = false,
  onNext,
}: MissUniverseQuizSceneProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [step, setStep] = useState<QuizStep>('q1');
  const [tapSparkles, setTapSparkles] = useState<TapSparkle[]>([]);
  const [paparazziFlash, setPaparazziFlash] = useState<PaparazziFlash | null>(null);

  // Q2 (Yes path) playful runaway Yes button + scaling No button
  const [dodgeCount, setDodgeCount] = useState(0);
  const [yesHasDodged, setYesHasDodged] = useState(false);
  const [yesPos, setYesPos] = useState<Point2D>({ x: 16, y: 12 });
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const yesBtnRef = useRef<HTMLButtonElement | null>(null);
  const noBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastDodgeAtRef = useRef(0);

  // Reveal timeline state
  const [revealElapsedMs, setRevealElapsedMs] = useState(0);
  const [crownFailed, setCrownFailed] = useState(false);
  const confettiFiredRef = useRef(false);

  const dustParticles = useMemo(() => buildGoldDustParticles(34), []);
  const noButtonScale = useMemo(() => computeNoButtonScale(dodgeCount), [dodgeCount]);

  // Preload pageant visual assets & Aysha cover photo quietly
  useEffect(() => {
    if (typeof Image === 'undefined') return;
    [
      QUIZ_CROWN_IMAGE,
      QUIZ_SPARKLES_IMAGE,
      QUIZ_CURTAIN_LEFT_IMAGE,
      QUIZ_CURTAIN_RIGHT_IMAGE,
      QUIZ_AYSHA_PHOTO,
    ].forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Occasional paparazzi camera flash every 6-10 seconds
  useEffect(() => {
    if (prefersReducedMotion) return;
    let nextTimer = 0;
    let clearTimer = 0;

    const scheduleFlash = () => {
      const waitMs = 6000 + Math.floor(Math.random() * 4000);
      nextTimer = window.setTimeout(() => {
        setPaparazziFlash({
          id: Date.now(),
          xPct: 16 + Math.floor(Math.random() * 68),
          yPct: 14 + Math.floor(Math.random() * 48),
        });
        clearTimer = window.setTimeout(() => {
          setPaparazziFlash(null);
          scheduleFlash();
        }, 125);
      }, waitMs);
    };

    scheduleFlash();
    return () => {
      window.clearTimeout(nextTimer);
      window.clearTimeout(clearTimer);
    };
  }, [prefersReducedMotion]);

  // Auto-advance from the short intermediate reaction messages to Screen 2
  useEffect(() => {
    if (step === 'yes-message') {
      const ms = prefersReducedMotion
        ? YES_MESSAGE_DURATION_REDUCED_MS
        : YES_MESSAGE_DURATION_MS;
      const timer = window.setTimeout(() => {
        setDodgeCount(0);
        setYesHasDodged(false);
        setStep('q2-yes');
      }, ms);
      return () => window.clearTimeout(timer);
    }

    if (step === 'no-message') {
      const ms = prefersReducedMotion
        ? NO_MESSAGE_DURATION_REDUCED_MS
        : NO_MESSAGE_DURATION_MS;
      const timer = window.setTimeout(() => {
        setStep('q2-no');
      }, ms);
      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [step, prefersReducedMotion]);

  // Final reveal timeline (checkmark -> typewriter -> pause -> photo + crown drop + confetti -> CTA)
  useEffect(() => {
    if (step !== 'reveal') {
      setRevealElapsedMs(0);
      confettiFiredRef.current = false;
      return;
    }

    if (prefersReducedMotion) {
      setRevealElapsedMs(10000);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const totalTimelineMs = 4600;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      setRevealElapsedMs(elapsed);
      if (elapsed < totalTimelineMs) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [step, prefersReducedMotion]);

  const revealState = useMemo(
    () =>
      evaluateQuizRevealTimeline(
        revealElapsedMs,
        QUIZ_COPY.revealTypewriter.length,
        prefersReducedMotion
      ),
    [revealElapsedMs, prefersReducedMotion]
  );

  // Trigger gold & red confetti when the crown bounces onto Aysha's head
  useEffect(() => {
    if (step !== 'reveal' || !revealState.confettiActive || confettiFiredRef.current) {
      return;
    }
    confettiFiredRef.current = true;
    triggerQuizConfetti(prefersReducedMotion);
  }, [step, revealState.confettiActive, prefersReducedMotion]);

  const spawnTapSparkle = useCallback(
    (clientX: number, clientY: number) => {
      if (prefersReducedMotion) return;
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setTapSparkles((prev) => [...prev.slice(-3), { id, x: clientX, y: clientY }]);
      window.setTimeout(() => {
        setTapSparkles((prev) => prev.filter((item) => item.id !== id));
      }, 550);
    },
    [prefersReducedMotion]
  );

  const handleQ1Yes = (e: MouseEvent<HTMLButtonElement>) => {
    spawnTapSparkle(e.clientX, e.clientY);
    setStep('yes-message');
  };

  const handleQ1No = (e: MouseEvent<HTMLButtonElement>) => {
    spawnTapSparkle(e.clientX, e.clientY);
    setStep('no-message');
  };

  const triggerYesRunaway = useCallback(
    (pointerClient?: Point2D) => {
      const now = Date.now();
      if (now - lastDodgeAtRef.current < 130) return;
      lastDodgeAtRef.current = now;

      const arenaEl = arenaRef.current;
      const yesEl = yesBtnRef.current;
      const noEl = noBtnRef.current;

      if (!arenaEl || !yesEl) {
        setDodgeCount((c) => c + 1);
        setYesHasDodged(true);
        return;
      }

      const arenaRect = arenaEl.getBoundingClientRect();
      const yesRect = yesEl.getBoundingClientRect();
      const currentRelative: Point2D = {
        x: yesRect.left - arenaRect.left,
        y: yesRect.top - arenaRect.top,
      };
      const avoidPoint: Point2D | undefined = pointerClient
        ? {
            x: pointerClient.x - arenaRect.left,
            y: pointerClient.y - arenaRect.top,
          }
        : undefined;

      const blockedRect = noEl
        ? (() => {
            const nr = noEl.getBoundingClientRect();
            return {
              x: nr.left - arenaRect.left,
              y: nr.top - arenaRect.top,
              width: nr.width,
              height: nr.height,
            };
          })()
        : undefined;

      const nextPos = computeRunawayPosition(
        arenaRect.width,
        arenaRect.height,
        yesRect.width,
        yesRect.height,
        currentRelative,
        avoidPoint,
        blockedRect
      );

      setYesPos(nextPos);
      setYesHasDodged(true);
      setDodgeCount((c) => c + 1);
    },
    []
  );

  const handleArenaPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const yesEl = yesBtnRef.current;
    if (!yesEl) return;

    const yr = yesEl.getBoundingClientRect();
    const proximityMargin = 24;
    const nearYes =
      e.clientX >= yr.left - proximityMargin &&
      e.clientX <= yr.right + proximityMargin &&
      e.clientY >= yr.top - proximityMargin &&
      e.clientY <= yr.bottom + proximityMargin;

    if (nearYes) {
      triggerYesRunaway({ x: e.clientX, y: e.clientY });
    }
  };

  const handleYesTouchStart = (e: TouchEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const touch = e.touches[0];
    triggerYesRunaway(touch ? { x: touch.clientX, y: touch.clientY } : undefined);
  };

  const handleYesPointerEnter = (e: PointerEvent<HTMLButtonElement>) => {
    triggerYesRunaway({ x: e.clientX, y: e.clientY });
  };

  const handleGoReveal = (e: MouseEvent<HTMLButtonElement>) => {
    spawnTapSparkle(e.clientX, e.clientY);
    setStep('reveal');
  };

  const handleCrownTap = (e: MouseEvent<HTMLButtonElement>) => {
    spawnTapSparkle(e.clientX, e.clientY);
    playApplauseSound(isMuted, QUIZ_APPLAUSE_AUDIO);
  };

  const screenTransition = prefersReducedMotion
    ? { duration: 0.01 }
    : { duration: 0.48, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <section
      aria-label="Miss Universe Grand Finale Quiz"
      data-testid="miss-universe-quiz-scene"
      className="relative h-[100dvh] w-full pt-14 overflow-y-auto overflow-x-hidden select-none flex items-center justify-center px-3 sm:px-8 pb-4"
      style={{
        background:
          'radial-gradient(ellipse at 50% 34%, #3D0712 0%, #240309 56%, #0D0103 100%)',
      }}
    >
      {/* 1. Stage Spotlights, Glossy Perspective Floor, Floating Gold Dust & Velvet Curtains */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 top-14 z-0 overflow-hidden"
      >
        {/* 3 Swaying Top Stage Spotlight Beams */}
        <motion.div
          animate={
            prefersReducedMotion
              ? { rotate: -10, opacity: 0.14 }
              : { rotate: [-14, -7, -14], opacity: [0.12, 0.19, 0.12] }
          }
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            transformOrigin: 'top center',
            background:
              'conic-gradient(from 165deg at 50% 0%, transparent 0deg, rgba(255, 240, 200, 0.2) 14deg, transparent 28deg)',
          }}
          className="absolute -top-8 left-[14%] -translate-x-1/2 w-[56vw] h-[115vh] will-change-transform"
        />

        <motion.div
          animate={
            prefersReducedMotion
              ? { rotate: 0, opacity: 0.18 }
              : { rotate: [-4, 4, -4], opacity: [0.14, 0.2, 0.14] }
          }
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
          style={{
            transformOrigin: 'top center',
            background:
              'conic-gradient(from 162deg at 50% 0%, transparent 0deg, rgba(246, 217, 139, 0.22) 18deg, transparent 36deg)',
          }}
          className="absolute -top-8 left-1/2 -translate-x-1/2 w-[68vw] h-[118vh] will-change-transform"
        />

        <motion.div
          animate={
            prefersReducedMotion
              ? { rotate: 10, opacity: 0.14 }
              : { rotate: [14, 7, 14], opacity: [0.12, 0.19, 0.12] }
          }
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
          style={{
            transformOrigin: 'top center',
            background:
              'conic-gradient(from 165deg at 50% 0%, transparent 0deg, rgba(255, 240, 200, 0.2) 14deg, transparent 28deg)',
          }}
          className="absolute -top-8 left-[86%] -translate-x-1/2 w-[56vw] h-[115vh] will-change-transform"
        />

        {/* Glossy Stage Floor + Subtle Reflection + Perspective Gold Runway Line */}
        <div
          className="absolute inset-x-0 bottom-0 h-[34%]"
          style={{
            background:
              'linear-gradient(to bottom, rgba(34, 4, 10, 0.92) 0%, rgba(18, 2, 5, 0.98) 48%, #090102 100%)',
            borderTop: '1px solid rgba(246, 217, 139, 0.24)',
          }}
        >
          <div
            className="absolute inset-x-[12%] top-0 h-28"
            style={{
              background:
                'radial-gradient(ellipse at 50% 0%, rgba(246, 217, 139, 0.16) 0%, rgba(217, 164, 65, 0.04) 55%, transparent 80%)',
            }}
          />
          <div
            className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-24 overflow-hidden"
            style={{ perspective: '260px' }}
          >
            <div
              className="mx-auto w-[3px] h-full"
              style={{
                transform: 'rotateX(55deg)',
                transformOrigin: 'top center',
                background:
                  'linear-gradient(to bottom, rgba(246, 217, 139, 0.45) 0%, rgba(246, 217, 139, 0.08) 70%, transparent 100%)',
              }}
            />
          </div>
        </div>

        {/* Floating Gold Sparkles / Dust Particles */}
        {!prefersReducedMotion &&
          dustParticles.map((p) => (
            <motion.span
              key={p.id}
              initial={{ y: '92dvh', x: 0, opacity: 0 }}
              animate={{
                y: ['92dvh', '12dvh'],
                x: [0, p.driftPx, 0],
                opacity: [0, p.opacity, p.opacity * 0.7, 0],
              }}
              transition={{
                duration: p.durationSec,
                delay: p.delaySec,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{
                left: `${p.leftPct}%`,
                width: p.sizePx,
                height: p.sizePx,
                backgroundColor: '#F6D98B',
                boxShadow: '0 0 6px rgba(246, 217, 139, 0.6)',
              }}
              className="absolute rounded-full will-change-transform"
            />
          ))}

        {/* Deep Velvet Side Curtains with Gold Tassels */}
        <div
          className="absolute top-0 bottom-0 left-0 w-[12%] sm:w-[17%] lg:w-[21%] overflow-hidden shadow-[14px_0_32px_rgba(0,0,0,0.68)]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, #5A0A18 0px, #410610 14px, #2A0408 26px, #520916 38px)',
          }}
        >
          <img
            src={QUIZ_CURTAIN_LEFT_IMAGE}
            alt=""
            draggable={false}
            className="hidden sm:block w-full h-full object-cover object-left opacity-85"
          />
          <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-black/60 to-transparent" />
        </div>

        <div
          className="absolute top-0 bottom-0 right-0 w-[12%] sm:w-[17%] lg:w-[21%] overflow-hidden shadow-[-14px_0_32px_rgba(0,0,0,0.68)]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, #520916 0px, #2A0408 14px, #410610 26px, #5A0A18 38px)',
          }}
        >
          <img
            src={QUIZ_CURTAIN_RIGHT_IMAGE}
            alt=""
            draggable={false}
            className="hidden sm:block w-full h-full object-cover object-right opacity-85"
          />
          <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-black/60 to-transparent" />
        </div>

        {/* Occasional Paparazzi Camera Flash */}
        {paparazziFlash && !prefersReducedMotion && (
          <div
            key={paparazziFlash.id}
            style={{
              background: `radial-gradient(circle at ${paparazziFlash.xPct}% ${paparazziFlash.yPct}%, rgba(255,255,255,0.95) 0%, rgba(255,244,224,0.35) 28%, transparent 65%)`,
            }}
            className="absolute inset-0 opacity-[0.15]"
          />
        )}
      </div>

      {/* 2. Broadcast HUD below the 56px Top Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-[64px] px-3 sm:px-6 z-20 flex items-center justify-between gap-2"
      >
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#7F1D1D]/75 border border-[#EF4444]/65 backdrop-blur-xs">
          <span
            className={`w-2 h-2 rounded-full bg-[#EF4444] ${
              prefersReducedMotion ? '' : 'animate-pulse'
            }`}
          />
          <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#FFF4E0] uppercase">
            {QUIZ_COPY.liveBadge}
          </span>
        </div>

        <p className="font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.18em] text-[#F6D98B]/90 uppercase whitespace-nowrap">
          {QUIZ_COPY.broadcastTag}
        </p>
      </div>

      {/* Tap Sparkle Burst Portal */}
      {tapSparkles.map((burst) => (
        <div
          key={burst.id}
          aria-hidden="true"
          style={{ left: burst.x, top: burst.y }}
          className="pointer-events-none fixed z-50"
        >
          {SPARKLE_BURST_OFFSETS.map((dot, idx) => (
            <motion.span
              key={idx}
              initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
              animate={{ x: dot.x, y: dot.y, scale: 1.15, opacity: 0 }}
              transition={{ duration: 0.45, delay: dot.delay, ease: 'easeOut' }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#F6D98B] shadow-[0_0_8px_#F6D98B]"
            />
          ))}
        </div>
      ))}

      {/* 3. Dark Glass Gold-Bordered Stage Card across every screen */}
      <div className="relative z-20 w-full flex items-center justify-center my-auto pt-8 pb-4 sm:py-6">
        <div className="w-[88%] sm:w-full max-w-[620px] mx-auto">
          <div
            className="p-[1.5px] rounded-[18px] shadow-[0_26px_64px_rgba(0,0,0,0.72),0_0_40px_rgba(246,217,139,0.16)]"
            style={{
              background:
                'linear-gradient(135deg, #F6D98B 0%, #D9A441 48%, #B8862B 100%)',
            }}
          >
            <div
              className="relative rounded-[16.5px] overflow-hidden backdrop-blur-md text-center"
              style={{ backgroundColor: 'rgba(20, 6, 10, 0.88)' }}
            >
              <AnimatePresence mode="wait">
                {/* SCREEN 1 */}
                {step === 'q1' && (
                  <motion.div
                    key="step-q1"
                    initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                    transition={screenTransition}
                    className="px-5 pt-7 pb-6 sm:px-10 sm:pt-9 sm:pb-8 flex flex-col items-center"
                  >
                    <div className="relative w-14 h-9 overflow-hidden flex items-center justify-center">
                      <CrownIconSvg className="w-13 h-8" />
                      {!prefersReducedMotion && (
                        <motion.div
                          aria-hidden="true"
                          initial={{ x: '-130%' }}
                          animate={{ x: ['-130%', '160%'] }}
                          transition={{
                            duration: 1.2,
                            repeat: Infinity,
                            repeatDelay: 2.8,
                            ease: 'easeInOut',
                          }}
                          className="pointer-events-none absolute inset-y-0 w-7 bg-gradient-to-r from-transparent via-white/55 to-transparent skew-x-[-20deg]"
                        />
                      )}
                    </div>

                    <p className="mt-4 font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-[0.26em] text-[#F6D98B]">
                      {QUIZ_COPY.q1Progress}
                    </p>

                    <h1
                      style={{
                        fontFamily: '"Playfair Display", Georgia, serif',
                        fontSize: 'clamp(1.48rem, 3.6vw, 2.2rem)',
                      }}
                      className="mt-3.5 leading-[1.22] font-semibold text-[#FFF4E0] text-balance max-w-lg"
                    >
                      {QUIZ_COPY.q1Prompt}
                    </h1>

                    <div
                      aria-hidden="true"
                      className="mt-6 w-full max-w-xs flex items-center gap-3"
                    >
                      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#F6D98B]/65" />
                      <span className="w-2 h-2 rotate-45 bg-[#F6D98B] shadow-[0_0_8px_rgba(246,217,139,0.65)]" />
                      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#F6D98B]/65" />
                    </div>

                    <div className="mt-6 w-full max-w-sm grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <button
                        type="button"
                        data-testid="quiz-q1-yes"
                        onClick={handleQ1Yes}
                        style={{
                          background:
                            'linear-gradient(135deg, #F6D98B 0%, #D9A441 100%)',
                        }}
                        className="group relative overflow-hidden h-[52px] min-h-[52px] w-full px-6 rounded-[12px] text-[#2A0408] font-grotesk font-bold text-base shadow-[0_10px_24px_rgba(217,164,65,0.28)] active:scale-[0.97] transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFF4E0] whitespace-nowrap"
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 -left-full w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent skew-x-[-20deg] transition-transform duration-500 group-hover:translate-x-[320%]"
                        />
                        <span className="relative z-10">{QUIZ_COPY.yesLabel}</span>
                      </button>

                      <button
                        type="button"
                        data-testid="quiz-q1-no"
                        onClick={handleQ1No}
                        className="h-[52px] min-h-[52px] w-full px-6 rounded-[12px] border border-[#F6D98B]/75 bg-transparent text-[#FFF4E0] font-grotesk font-semibold text-base hover:bg-[#F6D98B]/15 hover:border-[#F6D98B] active:scale-[0.97] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6D98B] whitespace-nowrap"
                      >
                        {QUIZ_COPY.noLabel}
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* SHORT REACTION MESSAGE: YES PATH */}
                {step === 'yes-message' && (
                  <motion.div
                    key="step-yes-message"
                    data-testid="quiz-yes-message"
                    initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                    transition={screenTransition}
                    className="px-6 py-12 sm:px-10 sm:py-16 flex flex-col items-center justify-center min-h-[270px]"
                  >
                    <CrownIconSvg className="w-12 h-8 mb-5 opacity-90" />
                    <p
                      style={{
                        fontFamily: '"Playfair Display", Georgia, serif',
                        fontSize: 'clamp(1.6rem, 4vw, 2.35rem)',
                      }}
                      className="font-semibold text-[#FFF4E0] leading-snug"
                    >
                      {QUIZ_COPY.yesMessage}
                    </p>
                  </motion.div>
                )}

                {/* SHORT MESSAGE: NO PATH */}
                {step === 'no-message' && (
                  <motion.div
                    key="step-no-message"
                    data-testid="quiz-no-message"
                    initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                    transition={screenTransition}
                    className="px-6 py-10 sm:px-10 sm:py-14 flex flex-col items-center justify-center min-h-[270px]"
                  >
                    <CrownIconSvg className="w-12 h-8 mb-4 opacity-90" />
                    <p
                      style={{
                        fontFamily: '"Playfair Display", Georgia, serif',
                        fontSize: 'clamp(1.22rem, 3vw, 1.65rem)',
                      }}
                      className="font-medium text-[#FFF4E0] leading-relaxed max-w-md text-balance"
                    >
                      {QUIZ_COPY.noMessage}
                    </p>
                  </motion.div>
                )}

                {/* SCREEN 2 (YES PATH): RUNAWAY "YES" + GROWING "NO" */}
                {step === 'q2-yes' && (
                  <motion.div
                    key="step-q2-yes"
                    initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                    transition={screenTransition}
                    className="px-4 pt-6 pb-5 sm:px-8 sm:pt-8 sm:pb-7 flex flex-col items-center"
                  >
                    <div className="relative w-14 h-9 overflow-hidden flex items-center justify-center">
                      <CrownIconSvg className="w-13 h-8" />
                    </div>

                    <p className="mt-3.5 font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-[0.26em] text-[#F6D98B]">
                      {QUIZ_COPY.q2Progress}
                    </p>

                    <h1
                      style={{
                        fontFamily: '"Playfair Display", Georgia, serif',
                        fontSize: 'clamp(1.38rem, 3.4vw, 2.05rem)',
                      }}
                      className="mt-3 leading-[1.24] font-semibold text-[#FFF4E0] text-balance max-w-lg"
                    >
                      {QUIZ_COPY.q2YesPrompt}
                    </h1>

                    <div
                      aria-hidden="true"
                      className="mt-5 w-full max-w-xs flex items-center gap-3"
                    >
                      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#F6D98B]/65" />
                      <span className="w-2 h-2 rotate-45 bg-[#F6D98B] shadow-[0_0_8px_rgba(246,217,139,0.65)]" />
                      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#F6D98B]/65" />
                    </div>

                    {/* Bounded Play Arena strictly inside the card */}
                    <div
                      ref={arenaRef}
                      onPointerMove={handleArenaPointerMove}
                      data-testid="quiz-q2-arena"
                      className="relative mt-3 w-full max-w-md min-h-[188px] sm:min-h-[176px] flex items-center justify-center px-3 py-5 overflow-hidden"
                    >
                      <div className="w-full grid grid-cols-1 sm:grid-cols-2 place-items-center gap-4">
                        {yesHasDodged && (
                          <div
                            aria-hidden="true"
                            className="row-start-1 sm:col-start-1 h-[52px] w-[144px] sm:w-[158px]"
                          />
                        )}

                        <motion.button
                          ref={yesBtnRef}
                          type="button"
                          data-testid="quiz-q2-yes"
                          onPointerEnter={handleYesPointerEnter}
                          onTouchStart={handleYesTouchStart}
                          onFocus={() => triggerYesRunaway()}
                          onClick={(e) => {
                            e.preventDefault();
                            triggerYesRunaway({ x: e.clientX, y: e.clientY });
                          }}
                          animate={
                            yesHasDodged
                              ? { x: yesPos.x, y: yesPos.y }
                              : { x: 0, y: 0 }
                          }
                          transition={
                            prefersReducedMotion
                              ? { duration: 0.01 }
                              : { type: 'spring', stiffness: 420, damping: 26 }
                          }
                          style={{
                            background:
                              'linear-gradient(135deg, #F6D98B 0%, #D9A441 100%)',
                          }}
                          className={`${
                            yesHasDodged
                              ? 'absolute left-0 top-0 z-10'
                              : 'row-start-1 sm:col-start-1 relative z-10'
                          } h-[52px] min-h-[52px] w-[144px] sm:w-[158px] px-6 rounded-[12px] text-[#2A0408] font-grotesk font-bold text-base shadow-[0_10px_24px_rgba(217,164,65,0.28)] whitespace-nowrap touch-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFF4E0]`}
                        >
                          {QUIZ_COPY.yesLabel}
                        </motion.button>

                        <motion.button
                          ref={noBtnRef}
                          type="button"
                          data-testid="quiz-q2-no"
                          onClick={handleGoReveal}
                          animate={{ scale: noButtonScale }}
                          transition={
                            prefersReducedMotion
                              ? { duration: 0.01 }
                              : { type: 'spring', stiffness: 320, damping: 20 }
                          }
                          style={{ transformOrigin: 'center center' }}
                          className="row-start-2 sm:row-start-1 sm:col-start-2 relative z-20 h-[52px] min-h-[52px] w-[144px] sm:w-[158px] px-6 rounded-[12px] border border-[#F6D98B]/80 bg-[#180509]/85 text-[#FFF4E0] font-grotesk font-semibold text-base hover:bg-[#F6D98B]/15 hover:border-[#F6D98B] active:scale-[0.97] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6D98B] whitespace-nowrap"
                        >
                          {QUIZ_COPY.noLabel}
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* SCREEN 2 (NO PATH): SINGLE "NO" BUTTON */}
                {step === 'q2-no' && (
                  <motion.div
                    key="step-q2-no"
                    initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                    transition={screenTransition}
                    className="px-5 pt-7 pb-6 sm:px-10 sm:pt-9 sm:pb-8 flex flex-col items-center"
                  >
                    <div className="relative w-14 h-9 overflow-hidden flex items-center justify-center">
                      <CrownIconSvg className="w-13 h-8" />
                    </div>

                    <p className="mt-4 font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-[0.26em] text-[#F6D98B]">
                      {QUIZ_COPY.q2Progress}
                    </p>

                    <h1
                      style={{
                        fontFamily: '"Playfair Display", Georgia, serif',
                        fontSize: 'clamp(1.45rem, 3.5vw, 2.15rem)',
                      }}
                      className="mt-3.5 leading-[1.22] font-semibold text-[#FFF4E0] text-balance max-w-lg"
                    >
                      {QUIZ_COPY.q2NoPrompt}
                    </h1>

                    <div
                      aria-hidden="true"
                      className="mt-6 w-full max-w-xs flex items-center gap-3"
                    >
                      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#F6D98B]/65" />
                      <span className="w-2 h-2 rotate-45 bg-[#F6D98B] shadow-[0_0_8px_rgba(246,217,139,0.65)]" />
                      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#F6D98B]/65" />
                    </div>

                    <div className="mt-6 w-full max-w-[220px]">
                      <button
                        type="button"
                        data-testid="quiz-q2-no"
                        onClick={handleGoReveal}
                        className="h-[52px] min-h-[52px] w-full px-6 rounded-[12px] border border-[#F6D98B]/80 bg-transparent text-[#FFF4E0] font-grotesk font-semibold text-base hover:bg-[#F6D98B]/15 hover:border-[#F6D98B] active:scale-[0.97] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6D98B] whitespace-nowrap"
                      >
                        {QUIZ_COPY.noLabel}
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* FINAL REVEAL */}
                {step === 'reveal' && (
                  <motion.div
                    key="step-reveal"
                    data-testid="quiz-reveal-stage"
                    initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={screenTransition}
                    className="px-4 pt-5 pb-5 sm:px-8 sm:pt-6 sm:pb-6 flex flex-col items-center"
                  >
                    {/* 1. Animated Gold Checkmark + "Correct!" */}
                    <div className="inline-flex items-center gap-2.5">
                      <AnimatedGoldCheckmark prefersReducedMotion={prefersReducedMotion} />
                      <span
                        style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                        className="text-xl sm:text-2xl font-bold text-[#F6D98B] tracking-wide"
                      >
                        {QUIZ_COPY.correctBadge}
                      </span>
                    </div>

                    {/* 2. Typewriter Text */}
                    <h1
                      data-testid="quiz-reveal-typewriter"
                      style={{
                        fontFamily: '"Playfair Display", Georgia, serif',
                        fontSize: 'clamp(1.04rem, 3vw, 1.72rem)',
                      }}
                      className="mt-2 font-semibold text-[#FFF4E0] min-h-[1.5em] whitespace-nowrap sm:whitespace-normal"
                    >
                      <span>
                        {QUIZ_COPY.revealTypewriter.slice(0, revealState.typedCount)}
                      </span>
                      {!revealState.typewriterDone && !prefersReducedMotion && (
                        <span
                          aria-hidden="true"
                          className="inline-block w-[2px] h-[0.95em] ml-0.5 align-middle bg-[#F6D98B] animate-pulse"
                        />
                      )}
                    </h1>

                    {/* 3. Rose-Gold Framed Aysha Photo + Dropping Crown + Sash + Soft Sparkles */}
                    <div className="mt-3 relative flex flex-col items-center">
                      {/* Soft sparkles halo */}
                      {revealState.portraitVisible && (
                        <img
                          src={QUIZ_SPARKLES_IMAGE}
                          alt=""
                          aria-hidden="true"
                          draggable={false}
                          className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 w-[132%] max-w-none h-auto opacity-65 mix-blend-screen"
                        />
                      )}

                      <motion.div
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1, scale: 1 }
                            : { opacity: 0, scale: 0.92 }
                        }
                        animate={{
                          opacity: revealState.portraitVisible ? 1 : 0,
                          scale: revealState.portraitVisible ? 1 : 0.92,
                        }}
                        transition={{ duration: prefersReducedMotion ? 0.01 : 0.55, ease: [0.22, 1, 0.36, 1] }}
                        className="relative p-[4px] rounded-[16px] shadow-[0_0_32px_rgba(232,165,152,0.34),0_16px_32px_rgba(0,0,0,0.65)]"
                        style={{
                          background:
                            'linear-gradient(135deg, #F6D98B 0%, #E8A598 32%, #FFF1D6 50%, #D98B7C 72%, #B8862B 100%)',
                        }}
                      >
                        <div className="relative p-[2px] rounded-[13px] bg-[#24050B]">
                          <div className="relative w-[164px] sm:w-[198px] aspect-[3/4] rounded-[11px] overflow-hidden bg-[#180408]">
                            {/* Cover Page Photo zoomed slightly so Aysha's head & torso sit cleanly for crown + sash */}
                            <img
                              src={QUIZ_AYSHA_PHOTO}
                              alt={QUIZ_AYSHA_PHOTO_ALT}
                              draggable={false}
                              style={{
                                transform: 'scale(1.36)',
                                transformOrigin: '48% 66%',
                              }}
                              className="w-full h-full object-cover"
                            />

                            {/* Soft inner rose-gold rim glow */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 shadow-[inset_0_0_18px_rgba(232,165,152,0.3)]"
                            />

                            {/* Dropping Golden Crown onto Aysha's Head (tappable for optional applause) */}
                            {revealState.crownDropped && (
                              <motion.button
                                type="button"
                                data-testid="quiz-aysha-crown"
                                onClick={handleCrownTap}
                                aria-label="Golden crown on Aysha's head"
                                initial={
                                  prefersReducedMotion
                                    ? { y: 0, scale: 1, opacity: 1 }
                                    : { y: -64, scale: 0.9, opacity: 0 }
                                }
                                animate={{ y: 0, scale: 1, opacity: 1 }}
                                transition={
                                  prefersReducedMotion
                                    ? { duration: 0.01 }
                                    : {
                                        type: 'spring',
                                        stiffness: 290,
                                        damping: 14,
                                        mass: 0.9,
                                      }
                                }
                                whileTap={{ scale: 0.95 }}
                                className="absolute top-[13.2%] left-[48%] -translate-x-1/2 w-[43%] -rotate-[2deg] z-20 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F6D98B] rounded-md"
                              >
                                {crownFailed ? (
                                  <CrownIconSvg className="w-full h-auto" />
                                ) : (
                                  <img
                                    src={QUIZ_CROWN_IMAGE}
                                    alt=""
                                    draggable={false}
                                    onError={() => setCrownFailed(true)}
                                    className="w-full h-auto block drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]"
                                  />
                                )}
                              </motion.button>
                            )}

                            {/* Pageant Sash across her body */}
                            <div
                              aria-label={QUIZ_COPY.sashText}
                              className="pointer-events-none absolute bottom-[14%] -left-[16%] -right-[16%] -rotate-[11deg] z-10 py-1 border-y border-[#F6D98B]/90 shadow-[0_4px_12px_rgba(0,0,0,0.65)]"
                              style={{
                                background:
                                  'linear-gradient(90deg, rgba(64,6,17,0.94) 0%, rgba(127,18,41,0.96) 50%, rgba(64,6,17,0.94) 100%)',
                              }}
                            >
                              <p className="font-serif italic font-semibold text-[9px] sm:text-[10.5px] tracking-[0.06em] text-[#FFF4D1] whitespace-nowrap">
                                {QUIZ_COPY.sashText}
                              </p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </div>

                    {/* 4. Magazine CTA Prompt + Gold Pill Button */}
                    <motion.div
                      initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                      animate={{
                        opacity: revealState.ctaVisible ? 1 : 0,
                        y: revealState.ctaVisible ? 0 : 10,
                      }}
                      transition={{ duration: prefersReducedMotion ? 0.01 : 0.45 }}
                      className="mt-3.5 flex flex-col items-center gap-2.5"
                    >
                      <p
                        style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                        className="text-[16px] sm:text-[20px] font-semibold text-[#FFF4E0]/95 max-w-[260px] sm:max-w-none leading-snug"
                      >
                        {QUIZ_COPY.magazinePrompt}
                      </p>

                      <button
                        type="button"
                        data-testid="quiz-open-magazine-desktop"
                        onClick={onNext}
                        style={{
                          background:
                            'linear-gradient(135deg, #F6D98B 0%, #D9A441 100%)',
                        }}
                        className="inline-flex items-center justify-center h-[52px] min-h-[52px] px-8 rounded-full text-[#2A0408] font-grotesk font-bold text-base shadow-[0_12px_28px_rgba(217,164,65,0.34)] hover:brightness-105 active:scale-[0.97] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFF4E0] whitespace-nowrap"
                      >
                        {QUIZ_COPY.openMagazineLabel}
                      </button>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Broadcast Lower-Third Strip */}
              <div className="px-3 sm:px-4 py-2.5 border-t border-[#F6D98B]/25 bg-gradient-to-r from-[#2A0408]/95 via-[#440712]/95 to-[#2A0408]/95">
                <p className="font-mono text-[9px] sm:text-[11px] font-semibold tracking-[0.14em] sm:tracking-[0.24em] uppercase text-[#F6D98B]/85 whitespace-nowrap">
                  {QUIZ_COPY.lowerThird}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
