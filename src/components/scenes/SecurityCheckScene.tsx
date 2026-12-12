import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, X } from 'lucide-react';
import {
  BIOMETRIC_HOLD_DURATION_MS,
  BIOMETRIC_HOLD_REDUCED_MS,
  INITIAL_STALL_DURATION_MS,
  INITIAL_STALL_PERCENT,
  SECURITY_CHECK_COPY,
  type SecurityStep,
  TYPEWRITER_CHAR_MS,
  buildFloatingSystemTokens,
  buildGoldSparkles,
  computeBiometricProgress,
  computeStalledProgress,
  computeTypewriterSequence,
  formatHudTimestamp,
  formatTitleBarClock,
  getVisibleTerminalLines,
  triggerGentleHaptic,
} from '../../utils/securityCheck';

interface SecurityCheckSceneProps {
  isMuted?: boolean;
  onNext: () => void;
}

const MONO_FONT = '"JetBrains Mono", "Space Mono", ui-monospace, SFMono-Regular, monospace';
const SANS_FONT = '"Space Grotesk", "Inter", system-ui, sans-serif';
const SERIF_FONT = '"Playfair Display", Georgia, serif';

function playSubtleSecurityBeep(kind: 'alert' | 'denied' | 'granted', muted: boolean) {
  if (muted || typeof window === 'undefined') return;
  const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } })
    .userActivation;
  if (!activation?.hasBeenActive) return;

  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;

    const ctx = new Ctx();
    if (ctx.state === 'suspended') {
      ctx.close().catch(() => undefined);
      return;
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (kind === 'alert') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(740, now);
      osc.frequency.setValueAtTime(590, now + 0.08);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    } else if (kind === 'denied') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.linearRampToValueAtTime(170, now + 0.18);
      gain.gain.setValueAtTime(0.042, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.09);
      gain.gain.setValueAtTime(0.038, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    }

    window.setTimeout(() => {
      ctx.close().catch(() => undefined);
    }, 350);
  } catch {
    // Respect autoplay guards silently
  }
}

function ShieldAlertSvg({ isDenied }: { isDenied?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className="w-6 h-6">
      <path
        d="M24 5L8 11.5V22.8C8 33.2 14.8 41.3 24 44C33.2 41.3 40 33.2 40 22.8V11.5L24 5Z"
        stroke="#FF3B3B"
        strokeWidth="2.2"
        strokeLinejoin="round"
        fill={isDenied ? 'rgba(255, 59, 59, 0.16)' : 'rgba(255, 59, 59, 0.1)'}
      />
      <path
        d="M24 16V26"
        stroke={isDenied ? '#FF3B3B' : '#FFB020'}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="24" cy="31.5" r="1.6" fill={isDenied ? '#FF3B3B' : '#FFB020'} />
    </svg>
  );
}

function FingerprintSvg({
  active,
  complete,
}: {
  active: boolean;
  complete: boolean;
}) {
  const stroke = complete ? '#19C37D' : active ? '#FFB020' : '#FF5C5C';
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="w-14 h-14 transition-all duration-200"
      style={{
        filter: complete
          ? 'drop-shadow(0 0 12px rgba(25,195,125,0.65))'
          : active
            ? 'drop-shadow(0 0 14px rgba(255,176,32,0.7))'
            : 'drop-shadow(0 0 6px rgba(255,59,59,0.28))',
      }}
    >
      <path
        d="M15 27C15 17.6 22.6 10 32 10C41.4 10 49 17.6 49 27"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.78"
      />
      <path
        d="M20 31C20 22.7 25.4 16 32 16C38.6 16 44 22.7 44 31C44 37.5 42.6 42.5 39.8 47.5"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M25 32.5C25 26.2 28.1 22 32 22C35.9 22 39 26.2 39 32.5C39 39.4 37.2 44.6 33.8 50"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M32 28C33.8 28 34.4 31.2 34.1 35.6C33.7 41.2 31.6 46.8 28.2 52"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M20.2 38.5C19.9 43.2 18.6 47.2 16.5 50.5"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.88"
      />
      <path
        d="M28.6 31.8C28.4 38.5 26.2 45 22.4 51.2"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.92"
      />
      <path
        d="M48.4 33C48.1 38.8 46.8 44.1 44.5 48.6"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.65"
      />
    </svg>
  );
}

export function SecurityCheckScene({ isMuted = false, onNext }: SecurityCheckSceneProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [step, setStep] = useState<SecurityStep>('alert');
  const [hasDeniedAttempt, setHasDeniedAttempt] = useState(false);
  const [borderFlashCount, setBorderFlashCount] = useState(0);
  const [shakeCount, setShakeCount] = useState(1);

  const [typeElapsedMs, setTypeElapsedMs] = useState(0);
  const [stallElapsedMs, setStallElapsedMs] = useState(0);
  const [hudNow, setHudNow] = useState<Date>(() => new Date());

  // Biometric press-and-hold state
  const [isHolding, setIsHolding] = useState(false);
  const [holdElapsedMs, setHoldElapsedMs] = useState(0);
  const [releasedEarly, setReleasedEarly] = useState(false);

  const initialBeepDoneRef = useRef(false);
  const holdActiveRef = useRef(false);
  const holdCompletedRef = useRef(false);
  const holdRafRef = useRef(0);
  const completeTimerRef = useRef<number | null>(null);

  const floatingTokens = useMemo(() => buildFloatingSystemTokens(), []);
  const goldSparkles = useMemo(() => buildGoldSparkles(14), []);

  const holdDurationMs = prefersReducedMotion
    ? BIOMETRIC_HOLD_REDUCED_MS
    : BIOMETRIC_HOLD_DURATION_MS;

  const totalTypeDurationMs =
    (SECURITY_CHECK_COPY.alertHeading.length +
      SECURITY_CHECK_COPY.alertSubheading.length +
      SECURITY_CHECK_COPY.alertBody.length) *
    TYPEWRITER_CHAR_MS;

  // Live ticking HUD & OS window clocks
  useEffect(() => {
    const id = window.setInterval(() => {
      setHudNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Subtle alert beep on initial load only if user already interacted and site is unmuted
  useEffect(() => {
    if (initialBeepDoneRef.current) return;
    initialBeepDoneRef.current = true;
    playSubtleSecurityBeep('alert', isMuted);
  }, [isMuted]);

  // Sequential typewriter (heading -> subheading -> body) + stalled 85% progress bar
  useEffect(() => {
    if (step !== 'alert') return;

    if (prefersReducedMotion) {
      setTypeElapsedMs(totalTypeDurationMs + 100);
      setStallElapsedMs(INITIAL_STALL_DURATION_MS);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const maxTrackMs = Math.max(totalTypeDurationMs, INITIAL_STALL_DURATION_MS) + 60;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      setTypeElapsedMs(elapsed);
      setStallElapsedMs(elapsed);
      if (elapsed < maxTrackMs) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [step, prefersReducedMotion, totalTypeDurationMs]);

  // Clean up biometric timers/RAF on unmount or step leave
  useEffect(() => {
    return () => {
      if (holdRafRef.current) window.cancelAnimationFrame(holdRafRef.current);
      if (completeTimerRef.current !== null) window.clearTimeout(completeTimerRef.current);
    };
  }, []);

  const typewriter = useMemo(
    () =>
      computeTypewriterSequence(
        SECURITY_CHECK_COPY.alertHeading,
        SECURITY_CHECK_COPY.alertSubheading,
        SECURITY_CHECK_COPY.alertBody,
        typeElapsedMs,
        TYPEWRITER_CHAR_MS
      ),
    [typeElapsedMs]
  );

  const stalledPercent = useMemo(
    () =>
      computeStalledProgress(
        stallElapsedMs,
        INITIAL_STALL_DURATION_MS,
        INITIAL_STALL_PERCENT
      ),
    [stallElapsedMs]
  );

  const biometricPercent = useMemo(
    () => computeBiometricProgress(holdElapsedMs, holdDurationMs),
    [holdElapsedMs, holdDurationMs]
  );

  const visibleTerminalLines = useMemo(
    () => getVisibleTerminalLines(biometricPercent),
    [biometricPercent]
  );

  const handleConfirmYes = useCallback(() => {
    setIsHolding(false);
    setHoldElapsedMs(0);
    setReleasedEarly(false);
    holdActiveRef.current = false;
    holdCompletedRef.current = false;
    setStep('biometric');
  }, []);

  const handleDenyNo = useCallback(() => {
    playSubtleSecurityBeep('denied', isMuted);
    triggerGentleHaptic([35, 30, 35]);
    setHasDeniedAttempt(true);
    setBorderFlashCount((c) => c + 1);
    setShakeCount((c) => c + 1);
  }, [isMuted]);

  const stopHold = useCallback((earlyAllowed: boolean) => {
    if (!holdActiveRef.current) return;
    holdActiveRef.current = false;
    if (holdRafRef.current) {
      window.cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = 0;
    }
    setIsHolding(false);

    if (earlyAllowed && !holdCompletedRef.current) {
      setHoldElapsedMs(0);
      setReleasedEarly(true);
    }
  }, []);

  const startHold = useCallback(() => {
    if (step !== 'biometric' || holdActiveRef.current || holdCompletedRef.current) return;

    holdActiveRef.current = true;
    setIsHolding(true);
    setReleasedEarly(false);
    triggerGentleHaptic(18);

    const startTime = performance.now();
    const tick = (now: number) => {
      if (!holdActiveRef.current) return;
      const elapsed = now - startTime;
      if (elapsed >= holdDurationMs) {
        holdActiveRef.current = false;
        holdCompletedRef.current = true;
        setHoldElapsedMs(holdDurationMs);
        setIsHolding(false);
        triggerGentleHaptic([22, 40, 30]);
        playSubtleSecurityBeep('granted', isMuted);
        completeTimerRef.current = window.setTimeout(() => {
          setStep('granted');
        }, 320);
        return;
      }
      setHoldElapsedMs(elapsed);
      holdRafRef.current = window.requestAnimationFrame(tick);
    };

    holdRafRef.current = window.requestAnimationFrame(tick);
  }, [step, holdDurationMs, isMuted]);

  const isGranted = step === 'granted';
  const buttonsVisible = typewriter.isComplete || prefersReducedMotion;

  const cardBorderColor = isGranted
    ? 'rgba(25, 195, 125, 0.78)'
    : hasDeniedAttempt
      ? 'rgba(255, 59, 59, 0.92)'
      : 'rgba(255, 70, 70, 0.55)';

  const cardBackground = isGranted
    ? 'rgba(10, 22, 18, 0.94)'
    : hasDeniedAttempt
      ? 'rgba(26, 9, 13, 0.95)'
      : 'rgba(13, 15, 20, 0.92)';

  const cardShadow = isGranted
    ? '0 24px 60px rgba(0, 0, 0, 0.8), 0 0 42px rgba(25, 195, 125, 0.22)'
    : hasDeniedAttempt
      ? '0 24px 60px rgba(0, 0, 0, 0.84), 0 0 48px rgba(255, 59, 59, 0.34)'
      : '0 24px 60px rgba(0, 0, 0, 0.8), 0 0 36px rgba(255, 60, 60, 0.18)';

  const cardCornerColor = isGranted ? '#19C37D' : '#FF3B3B';

  // Circular progress ring geometry
  const ringRadius = 56;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringStrokeOffset = ringCircumference * (1 - biometricPercent / 100);

  return (
    <section
      aria-label="Security Check"
      data-testid="security-check-scene"
      className="relative h-[100dvh] w-full pt-[74px] pb-7 sm:pt-14 sm:py-5 overflow-y-auto overflow-x-hidden select-none flex items-center justify-center px-3.5 sm:px-8"
      style={{
        backgroundColor: '#07080C',
        backgroundImage:
          'radial-gradient(ellipse at 50% 48%, rgba(7, 8, 12, 0) 34%, rgba(42, 5, 8, 0.94) 100%)',
      }}
    >
      {/* 1. Cyber Grid, Circuit/Hex SVG, Sweeping Scanline, CRT Noise, Floating Code, Flash */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {/* 40px subtle cyber grid */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255, 60, 60, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 60, 60, 0.06) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        {/* Faint hex & circuit traces */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.07]" preserveAspectRatio="none">
          <defs>
            <pattern
              id="cyber-hex-circuit"
              width="120"
              height="104"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M30 2L58 18V50L30 66L2 50V18L30 2ZM90 54L118 70V102L90 118L62 102V70L90 54Z"
                fill="none"
                stroke="#FF3C3C"
                strokeWidth="0.7"
              />
              <path
                d="M58 34H86L96 44V54M30 66V86L44 100H62"
                fill="none"
                stroke="#FF3C3C"
                strokeWidth="0.6"
              />
              <circle cx="86" cy="34" r="1.5" fill="#FF3C3C" />
              <circle cx="44" cy="100" r="1.5" fill="#FF3C3C" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cyber-hex-circuit)" />
        </svg>

        {/* Soft pulsing radial glow behind card (4s loop) */}
        <div
          className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(92vw,720px)] h-[min(78vh,620px)] rounded-full will-change-transform ${
            prefersReducedMotion ? 'opacity-80' : 'sec-pulse-glow'
          }`}
          style={{
            background: isGranted
              ? 'radial-gradient(circle, rgba(25, 195, 125, 0.22) 0%, rgba(25, 195, 125, 0.05) 48%, transparent 72%)'
              : 'radial-gradient(circle, rgba(255, 59, 59, 0.22) 0%, rgba(255, 59, 59, 0.06) 46%, transparent 72%)',
          }}
        />

        {/* Tiny floating system-code characters at very low opacity */}
        <div style={{ fontFamily: MONO_FONT }} className="absolute inset-0">
          {floatingTokens.map((tok) => (
            <span
              key={tok.id}
              style={{
                left: `${tok.leftPercent}%`,
                top: `${tok.topPercent}%`,
                animationDuration: `${tok.durationSec}s`,
                animationDelay: `${tok.delaySec}s`,
              }}
              className={`absolute text-[10px] tracking-[0.14em] uppercase will-change-transform ${
                prefersReducedMotion ? 'opacity-[0.09]' : 'sec-token-drift'
              } ${isGranted ? 'text-[#19C37D]' : 'text-[#FF3B3B]'}`}
            >
              {tok.text}
            </span>
          ))}
        </div>

        {/* Slow horizontal scanline sweeping top to bottom every 6s */}
        {!prefersReducedMotion && (
          <div
            className="sec-scan-sweep absolute inset-x-0 h-24 will-change-transform"
            style={{
              background: isGranted
                ? 'linear-gradient(to bottom, transparent 0%, rgba(25, 195, 125, 0.07) 85%, rgba(25, 195, 125, 0.15) 100%)'
                : 'linear-gradient(to bottom, transparent 0%, rgba(255, 60, 60, 0.08) 88%, rgba(255, 60, 60, 0.18) 100%)',
            }}
          />
        )}

        {/* Very light CRT scanline overlay (< 4% opacity) */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.75) 0px, rgba(255, 255, 255, 0.75) 1px, transparent 1px, transparent 3px)',
          }}
        />

        {/* First-load 0.4s red alert flash */}
        {!prefersReducedMotion && (
          <motion.div
            initial={{ opacity: 0.28 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="absolute inset-0 bg-[#FF3B3B]"
          />
        )}
      </div>

      {/* 2. Screen Corner Brackets '┌ ┐ └ ┘' + Faint Monospace System HUD */}
      <div
        aria-hidden="true"
        style={{ fontFamily: MONO_FONT }}
        className="pointer-events-none fixed inset-x-0 top-14 bottom-0 z-[2] hidden sm:block"
      >
        <span className="absolute top-3 left-4 text-base leading-none text-[#FF3B3B]/40">┌</span>
        <span className="absolute top-3 right-4 text-base leading-none text-[#FF3B3B]/40">┐</span>
        <span className="absolute bottom-3 left-4 text-base leading-none text-[#FF3B3B]/40">└</span>
        <span className="absolute bottom-3 right-4 text-base leading-none text-[#FF3B3B]/40">┘</span>

        <p className="absolute top-3.5 left-9 text-[10px] tracking-[0.12em] uppercase text-[#F2F2F2]/35">
          {SECURITY_CHECK_COPY.hudChannel}
        </p>
        <p className="absolute top-3.5 right-9 text-[10px] tracking-[0.12em] uppercase text-[#F2F2F2]/35 tabular-nums">
          {SECURITY_CHECK_COPY.hudSession}
        </p>
        <p className="absolute bottom-3.5 left-9 text-[10px] tracking-[0.12em] uppercase text-[#F2F2F2]/35">
          {SECURITY_CHECK_COPY.hudNode}
        </p>
        <p className="absolute bottom-3.5 right-9 text-[10px] tracking-[0.12em] uppercase text-[#F2F2F2]/35 tabular-nums">
          {formatHudTimestamp(hudNow)}
        </p>
      </div>

      {/* Compact mobile corner HUD */}
      <div
        aria-hidden="true"
        style={{ fontFamily: MONO_FONT }}
        className="pointer-events-none fixed inset-x-2.5 top-[58px] bottom-1.5 z-[2] flex flex-col justify-between text-[9px] tracking-[0.1em] uppercase text-[#F2F2F2]/30 sm:hidden"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[#FF3B3B]/45">┌ {SECURITY_CHECK_COPY.hudChannel}</span>
          <span className="shrink-0 text-[#FF3B3B]/45">{SECURITY_CHECK_COPY.hudSession} ┐</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[#FF3B3B]/45">└ {SECURITY_CHECK_COPY.hudNode}</span>
          <span className="tabular-nums shrink-0 text-[#FF3B3B]/45">
            {formatHudTimestamp(hudNow)} ┘
          </span>
        </div>
      </div>

      {/* 3. Main OS System Alert Window Card (max-w-[560px]) */}
      <motion.div
        key={`shake-${shakeCount}`}
        initial={
          prefersReducedMotion ? { opacity: 1, x: 0 } : { opacity: 0.96, x: 0, scale: 0.99 }
        }
        animate={
          prefersReducedMotion
            ? { opacity: 1, x: 0, scale: 1 }
            : {
                opacity: 1,
                scale: 1,
                x: [0, -8, 8, -5, 5, -2, 0],
              }
        }
        transition={{ duration: 0.38, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-[560px] mx-auto my-auto will-change-transform"
      >
        <div
          className="relative rounded-[14px] overflow-hidden backdrop-blur-md transition-colors duration-300"
          style={{
            backgroundColor: cardBackground,
            border: `1px solid ${cardBorderColor}`,
            boxShadow: cardShadow,
          }}
        >
          {/* Slow pulsing border glow */}
          {!prefersReducedMotion && !isGranted && (
            <div
              aria-hidden="true"
              className="sec-border-pulse pointer-events-none absolute inset-0 rounded-[14px] border border-[#FF3B3B]/65 z-20"
            />
          )}

          {/* One-shot border flash when user taps 'No' */}
          {borderFlashCount > 0 && !prefersReducedMotion && (
            <motion.div
              key={`flash-${borderFlashCount}`}
              aria-hidden="true"
              initial={{ opacity: 0.95 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 rounded-[14px] border-2 border-[#FF3B3B] shadow-[inset_0_0_24px_rgba(255,59,59,0.45)] z-30"
            />
          )}

          {/* Glowing corner brackets on the card */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30">
            <span
              className="absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 rounded-tl-[4px]"
              style={{
                borderColor: cardCornerColor,
                filter: `drop-shadow(0 0 6px ${cardCornerColor})`,
              }}
            />
            <span
              className="absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 rounded-tr-[4px]"
              style={{
                borderColor: cardCornerColor,
                filter: `drop-shadow(0 0 6px ${cardCornerColor})`,
              }}
            />
            <span
              className="absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 rounded-bl-[4px]"
              style={{
                borderColor: cardCornerColor,
                filter: `drop-shadow(0 0 6px ${cardCornerColor})`,
              }}
            />
            <span
              className="absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 rounded-br-[4px]"
              style={{
                borderColor: cardCornerColor,
                filter: `drop-shadow(0 0 6px ${cardCornerColor})`,
              }}
            />
          </div>

          {/* Faint scanline overlay inside the card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.03] z-20"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.8) 0px, rgba(255, 255, 255, 0.8) 1px, transparent 1px, transparent 3px)',
            }}
          />

          {/* OS Alert Window Title Bar: blinking dot + 'SECURITY CHECKPOINT' left, live clock right */}
          <div
            style={{ fontFamily: MONO_FONT }}
            className={`relative z-10 flex items-center justify-between gap-2 px-4 sm:px-8 py-2.5 sm:py-3 border-b ${
              isGranted
                ? 'border-[#19C37D]/25 bg-[#0A1F17]/80'
                : 'border-[#FF3B3B]/25 bg-[#120A0E]/85'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                aria-hidden="true"
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isGranted
                    ? 'bg-[#19C37D]'
                    : prefersReducedMotion
                      ? 'bg-[#FF3B3B]'
                      : 'bg-[#FF3B3B] animate-pulse'
                }`}
              />
              <span className="text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.1em] sm:tracking-[0.12em] text-[#F2F2F2] truncate">
                {SECURITY_CHECK_COPY.windowTitle}
              </span>
            </div>

            <span className="text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.1em] sm:tracking-[0.12em] text-[#A8B0BF] tabular-nums shrink-0">
              {formatTitleBarClock(hudNow)}
            </span>
          </div>

          {/* 4px Diagonal Hazard-Stripe Line */}
          <div
            aria-hidden="true"
            className="relative z-10 h-[4px] w-full"
            style={{
              backgroundImage: isGranted
                ? 'repeating-linear-gradient(-45deg, rgba(25, 195, 125, 0.55) 0px, rgba(25, 195, 125, 0.55) 6px, rgba(10, 22, 18, 0.96) 6px, rgba(10, 22, 18, 0.96) 12px)'
                : 'repeating-linear-gradient(-45deg, rgba(255, 59, 59, 0.55) 0px, rgba(255, 59, 59, 0.55) 6px, rgba(13, 15, 20, 0.98) 6px, rgba(13, 15, 20, 0.98) 12px)',
            }}
          />

          {/* Priority Chip & Case Tag Row */}
          <div
            style={{ fontFamily: MONO_FONT }}
            className="relative z-10 flex items-center justify-between gap-2 px-4 sm:px-8 py-2 border-b border-white/[0.06] bg-white/[0.015]"
          >
            <span
              className={`shrink-0 px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.08em] sm:tracking-[0.12em] border whitespace-nowrap ${
                isGranted
                  ? 'text-[#19C37D] border-[#19C37D]/45 bg-[#19C37D]/10'
                  : 'text-[#FF3B3B] border-[#FF3B3B]/45 bg-[#FF3B3B]/10'
              }`}
            >
              {isGranted
                ? SECURITY_CHECK_COPY.grantedChip
                : hasDeniedAttempt
                  ? SECURITY_CHECK_COPY.deniedChip
                  : SECURITY_CHECK_COPY.priorityChip}
            </span>

            <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.06em] sm:tracking-[0.12em] text-[#8E95A3] whitespace-nowrap">
              {SECURITY_CHECK_COPY.caseTag}
            </span>
          </div>

          {/* Card Body: 20px mobile, 32px desktop */}
          <div className="relative z-10 p-5 sm:p-8">
            <AnimatePresence mode="wait">
              {step === 'alert' && (
                <motion.div
                  key="security-alert"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24 }}
                  className="flex flex-col items-start text-left"
                >
                  {/* Shield Icon + Security Alert Label */}
                  <div className="flex items-center gap-3">
                    <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
                      {!prefersReducedMotion && (
                        <span
                          aria-hidden="true"
                          className="sec-ring-ping absolute inset-0 rounded-full border border-[#FF3B3B]"
                        />
                      )}
                      <div className="w-10 h-10 rounded-full bg-[#190B0E] border border-[#FF3B3B]/50 flex items-center justify-center">
                        <ShieldAlertSvg isDenied={hasDeniedAttempt} />
                      </div>
                    </div>

                    <p
                      style={{ fontFamily: MONO_FONT }}
                      className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FFB020] leading-snug"
                    >
                      {SECURITY_CHECK_COPY.alertBadge}
                    </p>
                  </div>

                  {/* Typewriter Heading: RESTRICTED ZONE */}
                  <div className="mt-3.5 w-full grid">
                    <h1
                      aria-hidden="true"
                      style={{ fontFamily: SANS_FONT }}
                      className="col-start-1 row-start-1 invisible text-[22px] sm:text-[26px] font-semibold leading-[1.15] tracking-tight"
                    >
                      {SECURITY_CHECK_COPY.alertHeading}
                    </h1>
                    <h1
                      style={{ fontFamily: SANS_FONT }}
                      className="col-start-1 row-start-1 text-[22px] sm:text-[26px] font-semibold leading-[1.15] tracking-tight text-[#F2F2F2]"
                    >
                      {typewriter.typedHeading}
                      {!typewriter.headingDone && (
                        <span
                          aria-hidden="true"
                          className="inline-block w-0.5 h-[0.9em] ml-1 align-middle bg-[#FF3B3B]"
                        />
                      )}
                    </h1>
                  </div>

                  {/* Typewriter Subheading: Aysha's 20th Birthday */}
                  <div className="mt-1 w-full grid">
                    <p
                      aria-hidden="true"
                      style={{ fontFamily: SANS_FONT }}
                      className="col-start-1 row-start-1 invisible text-base sm:text-lg font-medium"
                    >
                      {SECURITY_CHECK_COPY.alertSubheading}
                    </p>
                    <p
                      style={{ fontFamily: SANS_FONT }}
                      className="col-start-1 row-start-1 text-base sm:text-lg font-medium text-[#E5E7EB]"
                    >
                      {typewriter.typedSubheading}
                      {typewriter.headingDone && !typewriter.subheadingDone && (
                        <span
                          aria-hidden="true"
                          className="inline-block w-0.5 h-[0.9em] ml-1 align-middle bg-[#E5E7EB]"
                        />
                      )}
                    </p>
                  </div>

                  {/* Typewriter Body Text */}
                  <div className="mt-2 w-full grid">
                    <p
                      aria-hidden="true"
                      style={{ fontFamily: SANS_FONT }}
                      className="col-start-1 row-start-1 invisible text-[13px] sm:text-[15px] leading-relaxed"
                    >
                      {SECURITY_CHECK_COPY.alertBody}
                    </p>
                    <p
                      style={{ fontFamily: SANS_FONT }}
                      className="col-start-1 row-start-1 text-[13px] sm:text-[15px] leading-relaxed text-[#C4C9D4]"
                    >
                      {typewriter.typedBody}
                      {typewriter.subheadingDone && !typewriter.isComplete && (
                        <span
                          aria-hidden="true"
                          className="inline-block w-0.5 h-[0.95em] ml-1 align-middle bg-[#FFB020]"
                        />
                      )}
                    </p>
                  </div>

                  {/* Dim Gray Monospace Data Table */}
                  <dl
                    style={{ fontFamily: MONO_FONT }}
                    className="mt-3.5 w-full grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 rounded-lg border border-white/[0.08] bg-black/30 px-3.5 py-2.5 text-[10px] sm:text-[11px]"
                  >
                    {SECURITY_CHECK_COPY.dataTable.map((row) => (
                      <div key={row.label} className="flex items-center justify-between sm:justify-start gap-1.5">
                        <dt className="text-[#8E95A3]">{row.label}:</dt>
                        <dd
                          className={
                            row.tone === 'amber'
                              ? 'font-semibold text-[#FFB020]'
                              : 'text-[#D0D5DF]'
                          }
                        >
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  {/* Thin Progress Bar Stalled at 85% */}
                  <div className="mt-3.5 w-full">
                    <div
                      style={{ fontFamily: MONO_FONT }}
                      className="flex items-center justify-between text-[10px] sm:text-[11px] text-[#9CA3AF] mb-1"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <span>{SECURITY_CHECK_COPY.verifyingLabel}</span>
                        <span
                          aria-hidden="true"
                          className={`inline-block w-1.5 h-3 bg-[#FFB020] ${
                            prefersReducedMotion ? '' : 'animate-pulse'
                          }`}
                        />
                      </span>
                      <span className="tabular-nums text-[#FFB020] font-semibold">
                        {stalledPercent}%
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label="Verifying identity"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={stalledPercent}
                      className="w-full h-1.5 rounded-full bg-[#1C2029] overflow-hidden"
                    >
                      <div
                        className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#FF3B3B] to-[#FFB020]"
                        style={{ transform: `scaleX(${stalledPercent / 100})` }}
                      />
                    </div>
                  </div>

                  {/* Denial Banner when 'No' is tapped */}
                  {hasDeniedAttempt && (
                    <motion.div
                      data-testid="security-no-warning"
                      role="alert"
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="mt-3.5 w-full rounded-lg border border-[#FF3B3B]/80 bg-[#FF3B3B]/15 px-3.5 py-2.5"
                    >
                      <p
                        style={{ fontFamily: MONO_FONT }}
                        className="text-[11px] sm:text-xs font-semibold text-[#FF7A7A] leading-snug"
                      >
                        {SECURITY_CHECK_COPY.deniedBannerTitle}
                      </p>
                      <p
                        style={{ fontFamily: SANS_FONT }}
                        className="mt-1 text-xs text-[#F2F2F2]/90"
                      >
                        {SECURITY_CHECK_COPY.deniedBannerSubtext}
                      </p>
                    </motion.div>
                  )}

                  {/* Question & Action Buttons (Fade in after typewriter finishes) */}
                  <motion.div
                    initial={false}
                    animate={{
                      opacity: buttonsVisible ? 1 : 0,
                      y: buttonsVisible ? 0 : 6,
                    }}
                    transition={{
                      duration: prefersReducedMotion ? 0.01 : 0.32,
                      ease: 'easeOut',
                    }}
                    className={`w-full mt-4 ${
                      buttonsVisible ? 'pointer-events-auto' : 'pointer-events-none'
                    }`}
                  >
                    <p
                      style={{ fontFamily: SANS_FONT }}
                      className="text-base sm:text-[17px] font-bold text-[#F2F2F2]"
                    >
                      {SECURITY_CHECK_COPY.questionLine}
                    </p>

                    <div
                      className={`mt-3 w-full grid grid-cols-1 gap-2.5 sm:gap-3 ${
                        hasDeniedAttempt ? '' : 'sm:grid-cols-2'
                      }`}
                    >
                      <button
                        type="button"
                        data-testid="security-yes-btn"
                        disabled={!buttonsVisible}
                        onClick={handleConfirmYes}
                        style={{ fontFamily: MONO_FONT }}
                        className="inline-flex items-center justify-center gap-2 h-[52px] min-h-[52px] w-full px-4 rounded-[10px] border border-[#19C37D] bg-[#0B2017] text-[#E6FFF4] text-xs font-semibold uppercase tracking-[0.08em] whitespace-nowrap shadow-[0_0_20px_rgba(25,195,125,0.2)] hover:bg-[#102E21] hover:shadow-[0_0_28px_rgba(25,195,125,0.36)] active:scale-[0.98] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#19C37D]"
                      >
                        <Check className="w-4 h-4 text-[#19C37D] shrink-0" aria-hidden="true" />
                        <span>{SECURITY_CHECK_COPY.yesButton}</span>
                      </button>

                      {!hasDeniedAttempt && (
                        <button
                          type="button"
                          data-testid="security-no-btn"
                          disabled={!buttonsVisible}
                          onClick={handleDenyNo}
                          style={{ fontFamily: MONO_FONT }}
                          className="inline-flex items-center justify-center gap-2 h-[52px] min-h-[52px] w-full px-4 rounded-[10px] border border-[#FF3B3B]/70 bg-[#FF3B3B]/[0.07] text-[#FF8A8A] text-xs font-semibold uppercase tracking-[0.08em] whitespace-nowrap hover:bg-[#FF3B3B]/15 hover:border-[#FF3B3B] hover:shadow-[0_0_24px_rgba(255,59,59,0.26)] active:scale-[0.98] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B3B]"
                        >
                          <X className="w-4 h-4 text-[#FF3B3B] shrink-0" aria-hidden="true" />
                          <span>{SECURITY_CHECK_COPY.noButton}</span>
                        </button>
                      )}
                    </div>
                  </motion.div>

                  {/* Tiny Dim Monospace Footer Lines */}
                  <div
                    style={{ fontFamily: MONO_FONT }}
                    className="mt-4 pt-3 border-t border-white/[0.08] w-full space-y-1 text-[9.5px] sm:text-[10px] leading-snug tracking-[0.02em] sm:tracking-[0.04em] text-[#8E95A3]"
                  >
                    <p>{SECURITY_CHECK_COPY.footerNoticePrimary}</p>
                    <p className="uppercase tracking-[0.04em] sm:tracking-[0.06em] text-[#727987]">
                      {SECURITY_CHECK_COPY.footerNoticeSecondary}
                    </p>
                  </div>
                </motion.div>
              )}

              {step === 'biometric' && (
                <motion.div
                  key="security-biometric"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28 }}
                  className="flex flex-col items-center text-center"
                >
                  <h1
                    style={{ fontFamily: SANS_FONT }}
                    className="text-[20px] sm:text-[24px] font-semibold tracking-tight text-[#F2F2F2]"
                  >
                    {SECURITY_CHECK_COPY.biometricTitle}
                  </h1>

                  {/* Press-and-Hold Circular Progress Ring + Fingerprint Pad */}
                  <div className="mt-5 relative flex items-center justify-center">
                    <svg
                      width="136"
                      height="136"
                      viewBox="0 0 136 136"
                      aria-hidden="true"
                      className="-rotate-90 pointer-events-none"
                    >
                      <circle
                        cx="68"
                        cy="68"
                        r={ringRadius}
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth="4.5"
                        fill="none"
                      />
                      <circle
                        cx="68"
                        cy="68"
                        r={ringRadius}
                        stroke={biometricPercent >= 100 ? '#19C37D' : '#FFB020'}
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        fill="none"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringStrokeOffset}
                      />
                    </svg>

                    <button
                      type="button"
                      data-testid="biometric-hold-btn"
                      aria-label={SECURITY_CHECK_COPY.biometricPrompt}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        startHold();
                      }}
                      onPointerUp={() => stopHold(true)}
                      onPointerLeave={() => stopHold(true)}
                      onPointerCancel={() => stopHold(true)}
                      onKeyDown={(e) => {
                        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                          e.preventDefault();
                          startHold();
                        }
                      }}
                      onKeyUp={(e) => {
                        if (e.key === ' ' || e.key === 'Enter') {
                          e.preventDefault();
                          stopHold(true);
                        }
                      }}
                      onContextMenu={(e) => e.preventDefault()}
                      className={`absolute w-[100px] h-[100px] rounded-full flex items-center justify-center touch-none select-none transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFB020] ${
                        isHolding
                          ? 'bg-[#FFB020]/15 border border-[#FFB020]/70 scale-[0.97]'
                          : biometricPercent >= 100
                            ? 'bg-[#19C37D]/15 border border-[#19C37D]/80'
                            : 'bg-[#161922] border border-[#FF3B3B]/45 hover:border-[#FFB020]/70'
                      }`}
                    >
                      <FingerprintSvg
                        active={isHolding}
                        complete={biometricPercent >= 100}
                      />
                    </button>
                  </div>

                  {/* Prompt / Early-Release Hint */}
                  <p
                    data-testid="biometric-status-text"
                    style={{ fontFamily: MONO_FONT }}
                    className={`mt-4 text-xs uppercase tracking-[0.1em] font-semibold ${
                      releasedEarly
                        ? 'text-[#FF8A8A]'
                        : isHolding
                          ? 'text-[#FFB020]'
                          : 'text-[#C4C9D4]'
                    }`}
                  >
                    {releasedEarly
                      ? SECURITY_CHECK_COPY.biometricEarlyReleasePrompt
                      : isHolding
                        ? `${SECURITY_CHECK_COPY.biometricScanningPrompt} (${biometricPercent}%)`
                        : SECURITY_CHECK_COPY.biometricPrompt}
                  </p>

                  {/* Terminal Output Container */}
                  <div
                    aria-live="polite"
                    style={{ fontFamily: MONO_FONT }}
                    className="mt-5 w-full min-h-[104px] rounded-lg border border-white/[0.08] bg-black/45 px-4 py-3 text-left text-[11px] sm:text-xs space-y-1.5"
                  >
                    {visibleTerminalLines.length === 0 ? (
                      <p className="text-[#6F7685]">
                        {'> awaiting biometric touch input...'}
                      </p>
                    ) : (
                      visibleTerminalLines.map((line, idx) => (
                        <motion.p
                          key={line}
                          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: -4 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.18 }}
                          className={
                            idx === SECURITY_CHECK_COPY.biometricLines.length - 1
                              ? 'text-[#19C37D] font-semibold'
                              : 'text-[#FFB020]'
                          }
                        >
                          {line}
                        </motion.p>
                      ))
                    )}
                  </div>
                </motion.div>
              )}

              {step === 'granted' && (
                <motion.div
                  key="security-granted"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="relative flex flex-col items-center text-center py-2 overflow-hidden"
                >
                  {/* Drifting Upward Gold Sparkle Particles */}
                  {!prefersReducedMotion && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden"
                    >
                      {goldSparkles.map((sp) => (
                        <span
                          key={sp.id}
                          style={{
                            left: `${sp.leftPercent}%`,
                            bottom: `${sp.bottomPercent}%`,
                            width: sp.sizePx,
                            height: sp.sizePx,
                            opacity: 0.72,
                            animationDuration: `${sp.durationSec}s`,
                            animationDelay: `${sp.delaySec}s`,
                          }}
                          className="sec-sparkle-rise absolute rounded-full bg-[#F5B942] shadow-[0_0_8px_rgba(245,185,66,0.9)] will-change-transform"
                        />
                      ))}
                    </div>
                  )}

                  {/* Animated Check Mark */}
                  <div className="relative z-10 w-16 h-16 rounded-full bg-[#0C261B] border border-[#19C37D] flex items-center justify-center shadow-[0_0_26px_rgba(25,195,125,0.34)]">
                    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className="w-8 h-8">
                      <motion.path
                        d="M10 21L17 28L30 13"
                        stroke="#19C37D"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.45, ease: 'easeOut' }}
                      />
                    </svg>
                  </div>

                  <p
                    data-testid="security-granted-status"
                    style={{ fontFamily: MONO_FONT }}
                    className="relative z-10 mt-4 text-xs sm:text-[13px] font-bold uppercase tracking-[0.16em] text-[#19C37D]"
                  >
                    {SECURITY_CHECK_COPY.grantedStatus}
                  </p>

                  {/* ONLY serif and gold element on the entire page */}
                  <h1
                    data-testid="security-granted-headline"
                    style={{ fontFamily: SERIF_FONT }}
                    className="relative z-10 mt-3 italic font-semibold text-[30px] sm:text-[36px] leading-tight text-[#F5B942] drop-shadow-[0_2px_14px_rgba(245,158,11,0.35)]"
                  >
                    {SECURITY_CHECK_COPY.grantedWelcome}
                  </h1>

                  <button
                    type="button"
                    data-testid="security-enter-btn"
                    onClick={onNext}
                    style={{ fontFamily: MONO_FONT }}
                    className="relative z-10 mt-7 inline-flex items-center justify-center gap-2.5 h-[52px] min-h-[52px] w-full sm:w-auto sm:min-w-[210px] px-8 rounded-[10px] border border-[#19C37D] bg-[#0B2B1E] text-[#E6FFF4] text-xs font-bold uppercase tracking-[0.12em] whitespace-nowrap shadow-[0_0_24px_rgba(25,195,125,0.28)] hover:bg-[#19C37D] hover:text-[#05140D] hover:shadow-[0_0_32px_rgba(25,195,125,0.45)] active:scale-[0.98] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2F2F2]"
                  >
                    <span>{SECURITY_CHECK_COPY.enterButton}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
