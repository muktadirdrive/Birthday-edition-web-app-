import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import {
  INITIAL_STALL_DURATION_MS,
  INITIAL_STALL_PERCENT,
  SCAN_DURATION_MS,
  SCAN_DURATION_REDUCED_MS,
  SECURITY_CHECK_COPY,
  type SecurityStep,
  TYPEWRITER_CHAR_MS,
  computeScanProgress,
  computeStalledProgress,
  computeTypewriterSlice,
  formatHudTimestamp,
  getScanLineIndex,
} from '../../utils/securityCheck';

interface SecurityCheckSceneProps {
  isMuted?: boolean;
  onNext: () => void;
}

const MONO_FONT = '"JetBrains Mono", "Space Mono", ui-monospace, SFMono-Regular, monospace';
const SANS_FONT = '"Space Grotesk", "Inter", system-ui, sans-serif';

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
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    } else if (kind === 'denied') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.linearRampToValueAtTime(175, now + 0.18);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.21);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.09);
      gain.gain.setValueAtTime(0.04, now);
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
    // Respect strict autoplay restrictions silently
  }
}

function SecurityShieldAlertSvg({ variant }: { variant: 'alert' | 'denied' | 'granted' }) {
  const strokeColor =
    variant === 'granted' ? '#19C37D' : variant === 'denied' ? '#FF3B3B' : '#FF3B3B';
  const accentColor =
    variant === 'granted' ? '#19C37D' : variant === 'denied' ? '#FF3B3B' : '#FFB020';

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="w-7 h-7"
    >
      <path
        d="M24 5L8 11.5V22.8C8 33.2 14.8 41.3 24 44C33.2 41.3 40 33.2 40 22.8V11.5L24 5Z"
        stroke={strokeColor}
        strokeWidth="2.2"
        strokeLinejoin="round"
        fill={
          variant === 'granted'
            ? 'rgba(25, 195, 125, 0.12)'
            : 'rgba(255, 59, 59, 0.1)'
        }
      />
      {variant === 'granted' ? (
        <path
          d="M16.5 24.5L21.5 29.5L31.5 18.5"
          stroke={accentColor}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : variant === 'denied' ? (
        <>
          <path
            d="M18 18L30 30"
            stroke={accentColor}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M30 18L18 30"
            stroke={accentColor}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path
            d="M24 16V26"
            stroke={accentColor}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="24" cy="31.5" r="1.6" fill={accentColor} />
        </>
      )}
    </svg>
  );
}

export function SecurityCheckScene({ isMuted = false, onNext }: SecurityCheckSceneProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [step, setStep] = useState<SecurityStep>('alert');
  const [skipTypewriter, setSkipTypewriter] = useState(false);
  const [typeElapsedMs, setTypeElapsedMs] = useState(0);
  const [stallElapsedMs, setStallElapsedMs] = useState(0);
  const [scanElapsedMs, setScanElapsedMs] = useState(0);
  const [shakeCount, setShakeCount] = useState(1);
  const [hudNow, setHudNow] = useState<Date>(() => new Date());
  const initialBeepDoneRef = useRef(false);

  const totalTypeDurationMs =
    (SECURITY_CHECK_COPY.alertHeadline.length + SECURITY_CHECK_COPY.alertSubtext.length) *
    TYPEWRITER_CHAR_MS;

  const scanDurationMs = prefersReducedMotion
    ? SCAN_DURATION_REDUCED_MS
    : SCAN_DURATION_MS;

  // Live ticking UTC timestamp for corner HUD
  useEffect(() => {
    const id = window.setInterval(() => {
      setHudNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Subtle alert beep on first mount only if user already interacted with the page
  useEffect(() => {
    if (initialBeepDoneRef.current) return;
    initialBeepDoneRef.current = true;
    playSubtleSecurityBeep('alert', isMuted);
  }, [isMuted]);

  // Typewriter & stalled 85% identity-check progress on initial alert view
  useEffect(() => {
    if (step !== 'alert') return;

    if (prefersReducedMotion || skipTypewriter) {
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
  }, [step, prefersReducedMotion, skipTypewriter, totalTypeDurationMs]);

  // 1.5s scanning progression when Aysha taps "Yes, it's me"
  useEffect(() => {
    if (step !== 'scanning') {
      setScanElapsedMs(0);
      return;
    }

    let rafId = 0;
    let completeTimer: number | null = null;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      if (elapsed >= scanDurationMs) {
        setScanElapsedMs(scanDurationMs);
        completeTimer = window.setTimeout(() => {
          playSubtleSecurityBeep('granted', isMuted);
          setStep('granted');
        }, 220);
        return;
      }
      setScanElapsedMs(elapsed);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (completeTimer !== null) window.clearTimeout(completeTimer);
    };
  }, [step, scanDurationMs, isMuted]);

  const typewriter = useMemo(
    () =>
      computeTypewriterSlice(
        SECURITY_CHECK_COPY.alertHeadline,
        SECURITY_CHECK_COPY.alertSubtext,
        typeElapsedMs,
        TYPEWRITER_CHAR_MS
      ),
    [typeElapsedMs]
  );

  const stalledPercent = useMemo(
    () => computeStalledProgress(stallElapsedMs, INITIAL_STALL_DURATION_MS, INITIAL_STALL_PERCENT),
    [stallElapsedMs]
  );

  const scanPercent = useMemo(
    () => computeScanProgress(scanElapsedMs, scanDurationMs),
    [scanElapsedMs, scanDurationMs]
  );

  const activeScanIndex = useMemo(
    () =>
      getScanLineIndex(
        scanElapsedMs,
        scanDurationMs,
        SECURITY_CHECK_COPY.scanLines.length
      ),
    [scanElapsedMs, scanDurationMs]
  );

  const handleConfirmYes = useCallback(() => {
    setStep('scanning');
  }, []);

  const handleDenyNo = useCallback(() => {
    playSubtleSecurityBeep('denied', isMuted);
    setShakeCount((c) => c + 1);
    setStep('denied');
  }, [isMuted]);

  const handleRetry = useCallback(() => {
    setSkipTypewriter(true);
    setStep('alert');
  }, []);

  const isGranted = step === 'granted';
  const isDenied = step === 'denied';
  const buttonsVisible = typewriter.isComplete || prefersReducedMotion || skipTypewriter;

  const cardBorderColor = isGranted
    ? 'rgba(25, 195, 125, 0.72)'
    : isDenied
      ? 'rgba(255, 59, 59, 0.88)'
      : 'rgba(255, 70, 70, 0.55)';

  const cardBackground = isGranted
    ? 'rgba(10, 22, 18, 0.94)'
    : isDenied
      ? 'rgba(22, 10, 14, 0.96)'
      : 'rgba(13, 15, 20, 0.94)';

  const cardShadow = isGranted
    ? '0 24px 60px rgba(0, 0, 0, 0.78), 0 0 38px rgba(25, 195, 125, 0.18)'
    : isDenied
      ? '0 24px 60px rgba(0, 0, 0, 0.82), 0 0 42px rgba(255, 59, 59, 0.28)'
      : '0 24px 60px rgba(0, 0, 0, 0.78), 0 0 36px rgba(255, 60, 60, 0.16)';

  const shieldVariant: 'alert' | 'denied' | 'granted' = isGranted
    ? 'granted'
    : isDenied
      ? 'denied'
      : 'alert';

  return (
    <section
      aria-label="Security Check"
      data-testid="security-check-scene"
      className="relative h-[100dvh] w-full pt-14 overflow-y-auto overflow-x-hidden select-none flex items-center justify-center px-3.5 sm:px-8 py-6"
      style={{
        backgroundColor: '#07080C',
        backgroundImage:
          'radial-gradient(ellipse at 50% 45%, rgba(7, 8, 12, 0) 36%, rgba(42, 5, 8, 0.92) 100%)',
      }}
    >
      {/* 1. Cyber Grid, CRT Scanlines, Sweeping Scan Beam, and Pulsing Backglow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {/* Subtle 40px cyber grid */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255, 60, 60, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 60, 60, 0.06) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        {/* Soft pulsing red (or green when granted) glow behind card */}
        <motion.div
          animate={
            prefersReducedMotion
              ? { opacity: 0.75, scale: 1 }
              : { opacity: [0.55, 0.95, 0.55], scale: [0.96, 1.05, 0.96] }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0.2 }
              : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
          }
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(92vw,720px)] h-[min(78vh,620px)] rounded-full will-change-transform"
          style={{
            background: isGranted
              ? 'radial-gradient(circle, rgba(25, 195, 125, 0.2) 0%, rgba(25, 195, 125, 0.05) 48%, transparent 72%)'
              : 'radial-gradient(circle, rgba(255, 59, 59, 0.22) 0%, rgba(255, 59, 59, 0.06) 46%, transparent 72%)',
          }}
        />

        {/* Slow horizontal scanline sweeping top to bottom every 6 seconds */}
        {!prefersReducedMotion && (
          <motion.div
            initial={{ y: '-12dvh' }}
            animate={{ y: '112dvh' }}
            transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-x-0 h-24 will-change-transform"
            style={{
              background: isGranted
                ? 'linear-gradient(to bottom, transparent 0%, rgba(25, 195, 125, 0.07) 85%, rgba(25, 195, 125, 0.14) 100%)'
                : 'linear-gradient(to bottom, transparent 0%, rgba(255, 60, 60, 0.08) 88%, rgba(255, 60, 60, 0.18) 100%)',
            }}
          />
        )}

        {/* Very light CRT scanline / noise overlay (< 4% opacity) */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.7) 0px, rgba(255, 255, 255, 0.7) 1px, transparent 1px, transparent 3px)',
          }}
        />

        {/* First-load 0.4s red alert flash */}
        {!prefersReducedMotion && (
          <motion.div
            initial={{ opacity: 0.26 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="absolute inset-0 bg-[#FF3B3B]"
          />
        )}
      </div>

      {/* 2. HUD Corner Brackets & Low-Opacity System Telemetry */}
      <div
        aria-hidden="true"
        style={{ fontFamily: MONO_FONT }}
        className="pointer-events-none fixed inset-x-0 top-14 bottom-0 z-[2] hidden sm:block"
      >
        <span className="absolute top-3 left-4 text-base leading-none text-[#FF3B3B]/40">
          ┌
        </span>
        <span className="absolute top-3 right-4 text-base leading-none text-[#FF3B3B]/40">
          ┐
        </span>
        <span className="absolute bottom-3 left-4 text-base leading-none text-[#FF3B3B]/40">
          └
        </span>
        <span className="absolute bottom-3 right-4 text-base leading-none text-[#FF3B3B]/40">
          ┘
        </span>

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

      {/* Compact mobile corner telemetry (fits 360px cleanly without overlapping card) */}
      <div
        aria-hidden="true"
        style={{ fontFamily: MONO_FONT }}
        className="pointer-events-none fixed inset-x-3 top-[60px] flex items-center justify-between gap-2 text-[9px] tracking-[0.1em] uppercase text-[#F2F2F2]/30 sm:hidden z-[2]"
      >
        <span className="truncate">{SECURITY_CHECK_COPY.hudNode}</span>
        <span className="tabular-nums shrink-0">{formatHudTimestamp(hudNow)}</span>
      </div>

      {/* 3. Main System Security Alert Window Card (max 560px) */}
      <motion.div
        key={`shake-${shakeCount}`}
        initial={
          prefersReducedMotion
            ? { opacity: 1, x: 0 }
            : { opacity: 0.95, x: 0, scale: 0.99 }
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
          {/* Slow pulsing outer alert border glow (GPU opacity loop) */}
          {!prefersReducedMotion && !isGranted && (
            <motion.div
              aria-hidden="true"
              animate={{ opacity: [0.25, 0.75, 0.25] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-0 rounded-[14px] border border-[#FF3B3B]/60"
            />
          )}

          {/* Top OS Title Bar */}
          <div
            style={{ fontFamily: MONO_FONT }}
            className={`flex items-center justify-between gap-2 px-5 sm:px-8 py-3 border-b ${
              isGranted
                ? 'border-[#19C37D]/25 bg-[#0A1F17]/75'
                : 'border-[#FF3B3B]/25 bg-[#120A0E]/80'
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
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F2F2F2] truncate">
                {SECURITY_CHECK_COPY.windowTitle}
              </span>
            </div>

            <span
              className={`shrink-0 px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-[0.12em] border whitespace-nowrap ${
                isGranted
                  ? 'text-[#19C37D] border-[#19C37D]/45 bg-[#19C37D]/10'
                  : 'text-[#FF3B3B] border-[#FF3B3B]/45 bg-[#FF3B3B]/10'
              }`}
            >
              {isGranted
                ? SECURITY_CHECK_COPY.grantedChip
                : isDenied
                  ? SECURITY_CHECK_COPY.deniedChip
                  : SECURITY_CHECK_COPY.priorityChip}
            </span>
          </div>

          {/* 4px Diagonal Hazard-Stripe Divider */}
          <div
            aria-hidden="true"
            className="h-[4px] w-full"
            style={{
              backgroundImage: isGranted
                ? 'repeating-linear-gradient(-45deg, rgba(25, 195, 125, 0.55) 0px, rgba(25, 195, 125, 0.55) 6px, rgba(10, 22, 18, 0.95) 6px, rgba(10, 22, 18, 0.95) 12px)'
                : 'repeating-linear-gradient(-45deg, rgba(255, 59, 59, 0.55) 0px, rgba(255, 59, 59, 0.55) 6px, rgba(13, 15, 20, 0.98) 6px, rgba(13, 15, 20, 0.98) 12px)',
            }}
          />

          {/* Card Body: 20px mobile / 32px desktop padding */}
          <div className="relative z-10 p-5 sm:p-8">
            <AnimatePresence mode="wait">
              {step === 'alert' && (
                <motion.div
                  key="security-alert"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className="flex flex-col items-start text-left"
                >
                  {/* Top Shield Warning Icon + Security Label */}
                  <div className="flex items-center gap-3.5">
                    <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
                      {!prefersReducedMotion && (
                        <motion.span
                          aria-hidden="true"
                          animate={{ scale: [1, 1.38], opacity: [0.55, 0] }}
                          transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                          className="absolute inset-0 rounded-full border border-[#FF3B3B]"
                        />
                      )}
                      <div className="w-11 h-11 rounded-full bg-[#190B0E] border border-[#FF3B3B]/45 flex items-center justify-center">
                        <SecurityShieldAlertSvg variant={shieldVariant} />
                      </div>
                    </div>

                    <p
                      style={{ fontFamily: MONO_FONT }}
                      className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FFB020] leading-snug"
                    >
                      {SECURITY_CHECK_COPY.alertBadge}
                    </p>
                  </div>

                  {/* Dim Gray Monospace Case Info Row */}
                  <p
                    style={{ fontFamily: MONO_FONT }}
                    className="mt-4 text-[11px] leading-relaxed text-[#9CA3AF]"
                  >
                    {SECURITY_CHECK_COPY.caseInfoRow}
                  </p>

                  {/* Thin Progress Bar stalled at 85% */}
                  <div className="mt-4 w-full">
                    <div
                      style={{ fontFamily: MONO_FONT }}
                      className="flex items-center justify-between text-[11px] text-[#9CA3AF] mb-1.5"
                    >
                      <span className="inline-flex items-center gap-1">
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
                      aria-label="Identity check status"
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

                  {/* Typewriter Headline (zero-layout-shift grid overlay) */}
                  <div className="mt-5 w-full grid">
                    <h1
                      aria-hidden="true"
                      style={{ fontFamily: SANS_FONT }}
                      className="col-start-1 row-start-1 invisible text-[21px] sm:text-[25px] font-semibold leading-[1.25] tracking-[-0.01em] text-balance"
                    >
                      {SECURITY_CHECK_COPY.alertHeadline}
                    </h1>
                    <h1
                      style={{ fontFamily: SANS_FONT }}
                      className="col-start-1 row-start-1 text-[21px] sm:text-[25px] font-semibold leading-[1.25] tracking-[-0.01em] text-[#F2F2F2] text-balance"
                    >
                      {typewriter.typedHeadline}
                      {!typewriter.headlineDone && (
                        <span
                          aria-hidden="true"
                          className="inline-block w-0.5 h-[0.95em] ml-1 align-middle bg-[#FF3B3B]"
                        />
                      )}
                    </h1>
                  </div>

                  {/* Typewriter Subtext (zero-layout-shift grid overlay) */}
                  <div className="mt-2.5 w-full grid">
                    <p
                      aria-hidden="true"
                      style={{ fontFamily: SANS_FONT }}
                      className="col-start-1 row-start-1 invisible text-sm sm:text-[15px] leading-relaxed"
                    >
                      {SECURITY_CHECK_COPY.alertSubtext}
                    </p>
                    <p
                      style={{ fontFamily: SANS_FONT }}
                      className="col-start-1 row-start-1 text-sm sm:text-[15px] leading-relaxed text-[#C4C9D4]"
                    >
                      {typewriter.typedSubtext}
                      {typewriter.headlineDone && !typewriter.isComplete && (
                        <span
                          aria-hidden="true"
                          className="inline-block w-0.5 h-[0.95em] ml-1 align-middle bg-[#FFB020]"
                        />
                      )}
                    </p>
                  </div>

                  {/* Question Line + Buttons fade in after typewriter */}
                  <motion.div
                    initial={false}
                    animate={{
                      opacity: buttonsVisible ? 1 : 0,
                      y: buttonsVisible ? 0 : 6,
                    }}
                    transition={{ duration: prefersReducedMotion ? 0.01 : 0.35, ease: 'easeOut' }}
                    className={`w-full mt-5 ${
                      buttonsVisible ? 'pointer-events-auto' : 'pointer-events-none'
                    }`}
                  >
                    <p
                      style={{ fontFamily: SANS_FONT }}
                      className="text-base sm:text-[17px] font-bold text-[#F2F2F2]"
                    >
                      {SECURITY_CHECK_COPY.questionLine}
                    </p>

                    <div className="mt-4 w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    </div>
                  </motion.div>

                  {/* Tiny Dim Monospace Footer */}
                  <p
                    style={{ fontFamily: MONO_FONT }}
                    className="mt-5 pt-4 border-t border-white/[0.08] w-full text-[10px] leading-relaxed tracking-[0.06em] uppercase text-[#8E95A3]"
                  >
                    {SECURITY_CHECK_COPY.footerNotice}
                  </p>
                </motion.div>
              )}

              {step === 'denied' && (
                <motion.div
                  key="security-denied"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col items-start text-left"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
                      <div className="w-11 h-11 rounded-full bg-[#2A080C] border border-[#FF3B3B]/80 flex items-center justify-center">
                        <SecurityShieldAlertSvg variant="denied" />
                      </div>
                    </div>
                    <p
                      style={{ fontFamily: MONO_FONT }}
                      className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FF3B3B]"
                    >
                      AUTHORIZATION FAILURE • CODE 403
                    </p>
                  </div>

                  <h1
                    data-testid="security-no-warning"
                    aria-live="assertive"
                    style={{ fontFamily: SANS_FONT }}
                    className="mt-5 text-[22px] sm:text-[26px] font-semibold leading-[1.25] text-[#FF5C5C] text-balance"
                  >
                    {SECURITY_CHECK_COPY.deniedHeadline}
                  </h1>

                  <p
                    style={{ fontFamily: SANS_FONT }}
                    className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#E2E6EE]"
                  >
                    {SECURITY_CHECK_COPY.deniedSubtext}
                  </p>

                  <button
                    type="button"
                    data-testid="security-retry-btn"
                    onClick={handleRetry}
                    style={{ fontFamily: MONO_FONT }}
                    className="mt-6 inline-flex items-center justify-center gap-2 h-[52px] min-h-[52px] w-full sm:w-auto px-6 rounded-[10px] border border-[#FF3B3B] bg-[#FF3B3B]/15 text-[#F2F2F2] text-xs font-semibold uppercase tracking-[0.08em] whitespace-nowrap hover:bg-[#FF3B3B]/25 hover:shadow-[0_0_24px_rgba(255,59,59,0.3)] active:scale-[0.98] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B3B]"
                  >
                    <RotateCcw className="w-4 h-4 text-[#FF3B3B] shrink-0" aria-hidden="true" />
                    <span>{SECURITY_CHECK_COPY.retryButton}</span>
                  </button>
                </motion.div>
              )}

              {step === 'scanning' && (
                <motion.div
                  key="security-scanning"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col items-start text-left"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
                      {!prefersReducedMotion && (
                        <motion.span
                          aria-hidden="true"
                          animate={{ scale: [1, 1.38], opacity: [0.55, 0] }}
                          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
                          className="absolute inset-0 rounded-full border border-[#FFB020]"
                        />
                      )}
                      <div className="w-11 h-11 rounded-full bg-[#190B0E] border border-[#FFB020]/60 flex items-center justify-center">
                        <SecurityShieldAlertSvg variant="alert" />
                      </div>
                    </div>

                    <p
                      style={{ fontFamily: MONO_FONT }}
                      className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FFB020]"
                    >
                      {SECURITY_CHECK_COPY.scanTitle}
                    </p>
                  </div>

                  {/* Three Sequential Verification Lines */}
                  <ul
                    aria-live="polite"
                    className="mt-5 w-full space-y-2.5"
                    style={{ fontFamily: MONO_FONT }}
                  >
                    {SECURITY_CHECK_COPY.scanLines.map((line, idx) => {
                      const done = idx < activeScanIndex || scanPercent >= 100;
                      const active = idx === activeScanIndex && scanPercent < 100;
                      return (
                        <li
                          key={line}
                          data-testid={active ? 'security-scan-line' : undefined}
                          className={`flex items-center gap-2.5 text-xs sm:text-[13px] tracking-[0.04em] transition-opacity duration-200 ${
                            done
                              ? 'text-[#19C37D] opacity-100'
                              : active
                                ? 'text-[#F2F2F2] opacity-100 font-semibold'
                                : 'text-[#9CA3AF] opacity-45'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              done
                                ? 'border-[#19C37D] bg-[#19C37D]/15 text-[#19C37D]'
                                : active
                                  ? 'border-[#FFB020] bg-[#FFB020]/15 text-[#FFB020]'
                                  : 'border-white/20 text-transparent'
                            }`}
                          >
                            {done ? (
                              <Check className="w-2.5 h-2.5" />
                            ) : (
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            )}
                          </span>
                          <span>{line}</span>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Scanning Progress Bar 0 -> 100% over 1.5s */}
                  <div className="mt-6 w-full">
                    <div
                      style={{ fontFamily: MONO_FONT }}
                      className="flex items-center justify-between text-[11px] text-[#C4C9D4] mb-1.5"
                    >
                      <span className="uppercase tracking-[0.12em]">
                        BIOMETRIC HANDSHAKE
                      </span>
                      <span
                        data-testid="security-scan-percent"
                        className="tabular-nums font-semibold text-[#19C37D]"
                      >
                        {scanPercent}%
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label="Identity scan progress"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={scanPercent}
                      className="w-full h-2 rounded-full bg-[#1C2029] overflow-hidden"
                    >
                      <div
                        className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#FFB020] to-[#19C37D]"
                        style={{ transform: `scaleX(${scanPercent / 100})` }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 'granted' && (
                <motion.div
                  key="security-granted"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-start text-left"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-full bg-[#0C261B] border border-[#19C37D] flex items-center justify-center shadow-[0_0_20px_rgba(25,195,125,0.28)] shrink-0">
                      <SecurityShieldAlertSvg variant="granted" />
                    </div>

                    <p
                      style={{ fontFamily: MONO_FONT }}
                      className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#19C37D]"
                    >
                      {SECURITY_CHECK_COPY.grantedBadge}
                    </p>
                  </div>

                  <h1
                    data-testid="security-granted-headline"
                    style={{ fontFamily: SANS_FONT }}
                    className="mt-5 text-[24px] sm:text-[28px] font-semibold leading-[1.2] text-[#F2F2F2]"
                  >
                    <span className="text-[#19C37D]">
                      {SECURITY_CHECK_COPY.grantedTitle},
                    </span>{' '}
                    <span>{SECURITY_CHECK_COPY.grantedWelcome}</span>
                  </h1>

                  <p
                    style={{ fontFamily: SANS_FONT }}
                    className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#C4C9D4]"
                  >
                    Authorization complete. Your 20th birthday edition is unlocked.
                  </p>

                  <button
                    type="button"
                    data-testid="security-enter-btn"
                    onClick={onNext}
                    style={{ fontFamily: MONO_FONT }}
                    className="mt-6 inline-flex items-center justify-center gap-2.5 h-[52px] min-h-[52px] w-full sm:w-auto px-7 rounded-[10px] border border-[#19C37D] bg-[#19C37D] text-[#05140D] text-xs font-bold uppercase tracking-[0.1em] whitespace-nowrap shadow-[0_0_24px_rgba(25,195,125,0.3)] hover:bg-[#23D68B] hover:shadow-[0_0_32px_rgba(25,195,125,0.45)] active:scale-[0.98] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2F2F2]"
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
