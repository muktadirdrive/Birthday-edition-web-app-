import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { BACKGROUND_SONG_META } from '../../utils/audioPlayer';
import {
  HERO_PHOTO,
  HERO_PHOTO_ALT,
  INTRO_TRACK_COVER,
  INTRO_TRACK_COVER_ALT,
} from '../../data/birthdayData';
import {
  INTRO_TOTAL_REVEAL_MS,
  buildCountdownSequence,
  computeIntroTypewriterState,
  formatTimer,
} from '../../state/sceneMachine';
import { PhotoFrame } from '../PhotoFrame';

interface IntroSceneProps {
  isMuted?: boolean;
  isPlaying?: boolean;
  onToggleMute?: () => void;
  onTogglePlay?: () => void;
  getSongProgress?: () => number;
  onRevealSecret?: () => void;
  onNext: () => void;
}

export function IntroScene({
  isMuted = false,
  isPlaying: externalIsPlaying,
  onToggleMute,
  onTogglePlay,
  getSongProgress,
  onRevealSecret,
  onNext,
}: IntroSceneProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const countdownNumbers = useMemo(() => buildCountdownSequence(72, 20), []);

  const [phase, setPhase] = useState<'countdown' | 'greeting'>(() =>
    prefersReducedMotion ? 'greeting' : 'countdown'
  );
  const [revealElapsedMs, setRevealElapsedMs] = useState<number>(() =>
    prefersReducedMotion ? INTRO_TOTAL_REVEAL_MS : 0
  );

  const [localPlaying, setLocalPlaying] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [trackProgress, setTrackProgress] = useState(14);
  const isPlaying = externalIsPlaying ?? localPlaying;

  // Phase 1 -> Phase 2 after rolling 72..20 countdown completes
  useEffect(() => {
    if (prefersReducedMotion) {
      setPhase('greeting');
      setRevealElapsedMs(INTRO_TOTAL_REVEAL_MS);
      return;
    }

    const timer = window.setTimeout(() => {
      setPhase('greeting');
    }, 2350);

    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  // Phase 2 typewriter reveal timeline
  useEffect(() => {
    if (phase !== 'greeting') return;
    if (prefersReducedMotion) {
      setRevealElapsedMs(INTRO_TOTAL_REVEAL_MS);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const diff = now - startTime;
      if (diff >= INTRO_TOTAL_REVEAL_MS) {
        setRevealElapsedMs(INTRO_TOTAL_REVEAL_MS);
        return;
      }
      setRevealElapsedMs(diff);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [phase, prefersReducedMotion]);

  // Live song timer + progress bar ticker
  useEffect(() => {
    const ticker = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      const livePct = getSongProgress?.() ?? 0;
      if (livePct > 0) {
        setTrackProgress(livePct);
      } else {
        setTrackProgress((prev) =>
          isPlaying ? (prev >= 100 ? 0 : prev + 1.5) : prev
        );
      }
    }, 1000);
    return () => window.clearInterval(ticker);
  }, [isPlaying, getSongProgress]);

  const snapshot = useMemo(
    () =>
      computeIntroTypewriterState(
        prefersReducedMotion ? INTRO_TOTAL_REVEAL_MS : revealElapsedMs
      ),
    [prefersReducedMotion, revealElapsedMs]
  );

  const showMusicCard =
    prefersReducedMotion || (phase === 'greeting' && snapshot.showPlayerCard);

  return (
    <section
      aria-label="Birthday Countdown Preview"
      className="relative h-[100dvh] w-full overflow-hidden bg-[#000000] text-[#FAF9F6] flex flex-col justify-between select-none"
    >
      {/* Full-screen click layer to continue to Page 2 */}
      <button
        type="button"
        onClick={onNext}
        aria-label="Tap anywhere to continue"
        className="absolute inset-0 z-10 w-full h-full cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#F59E0B]"
      />

      {/* TOP BAR: Sound toggle & Preview secret trigger */}
      <div className="relative z-30 shrink-0 pointer-events-none flex items-center justify-between px-4 pt-4 sm:px-8 sm:pt-6">
        {onToggleMute ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMute();
            }}
            aria-pressed={isMuted}
            aria-label={isMuted ? 'Unmute background music' : 'Mute background music'}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-[#FAF9F6]/10 border border-[#FAF9F6]/18 backdrop-blur-md font-mono text-[11px] font-bold tracking-wider text-[#FAF9F6]/90 hover:bg-[#FAF9F6]/20 transition-colors"
          >
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
            )}
            <span>{isMuted ? 'MUTED' : 'SOUND'}</span>
          </button>
        ) : (
          <span />
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRevealSecret?.();
          }}
          aria-label="Preview badge — discover a hidden birthday note"
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 min-h-[32px] rounded-full bg-[#FAF9F6]/10 border border-[#FAF9F6]/18 backdrop-blur-md font-mono text-[11px] font-bold tracking-widest text-[#FAF9F6]/90 hover:bg-[#FAF9F6]/20 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
        >
          <span aria-hidden="true" className="text-[#F59E0B] text-[10px]">
            ▶
          </span>
          <span>PREVIEW</span>
        </button>
      </div>

      {/* CENTER STAGE: Countdown -> Typewriter Birthday Greeting */}
      <div className="relative z-20 pointer-events-none flex-1 min-h-0 w-full max-w-4xl mx-auto px-5 flex flex-col items-center justify-center text-center">
        <AnimatePresence mode="wait">
          {phase === 'countdown' ? (
            <motion.div
              key="countdown-stage"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center justify-center"
            >
              <div className="h-[112px] sm:h-[144px] overflow-hidden relative flex items-start justify-center">
                <motion.div
                  initial={{ y: 0 }}
                  animate={{
                    y: `-${((countdownNumbers.length - 1) / countdownNumbers.length) * 100}%`,
                  }}
                  transition={{
                    duration: 1.85,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="flex flex-col items-center"
                >
                  {countdownNumbers.map((num, idx) => (
                    <span
                      key={`${num}-${idx}`}
                      className="h-[112px] sm:h-[144px] flex items-center justify-center font-serif font-bold tabular-nums text-[84px] sm:text-[116px] leading-none text-[#FAF9F6]"
                    >
                      {num}
                    </span>
                  ))}
                </motion.div>
              </div>
              <p className="mt-3 font-mono text-[11px] sm:text-xs tracking-[0.32em] uppercase text-[#F59E0B]/90">
                COUNTING THE YEARS
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="greeting-stage"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45 }}
              className="relative flex flex-col items-center justify-center max-w-2xl"
            >
              {/* Settled "20" backdrop numeral */}
              {snapshot.numberSettled ? (
                <motion.span
                  aria-hidden="true"
                  initial={{ opacity: 0.9, scale: 0.7 }}
                  animate={{ opacity: 0.055, scale: 1.25 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute font-serif font-bold text-[150px] sm:text-[220px] leading-none text-[#FAF9F6] select-none"
                >
                  {snapshot.typedNumber}
                </motion.span>
              ) : (
                <div className="font-serif font-bold text-[88px] sm:text-[124px] leading-none text-[#F59E0B] tabular-nums">
                  {snapshot.typedNumber}
                  {snapshot.activeField === 'number' && (
                    <span className="inline-block w-[3px] h-[0.8em] ml-1 bg-[#F59E0B] align-middle animate-pulse" />
                  )}
                </div>
              )}

              {snapshot.numberSettled && (
                <div className="relative z-10 flex flex-col items-center">
                  {/* Crisp Portrait Card (no glow) */}
                  <motion.div
                    initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="w-28 h-36 sm:w-36 sm:h-44 p-1.5 pb-3 rounded-sm bg-[#FAF9F6] border border-[#FAF9F6]/20 shadow-lg mb-4 sm:mb-5 -rotate-1"
                  >
                    <div className="w-full h-full overflow-hidden bg-[#181512]">
                      <PhotoFrame
                        src={HERO_PHOTO}
                        alt={HERO_PHOTO_ALT}
                        loading="lazy"
                        sizes="(max-width: 640px) 112px, 144px"
                        objectPosition="50% 25%"
                        className="w-full h-full"
                        label="Sweety"
                      />
                    </div>
                  </motion.div>

                  {/* Eyebrow */}
                  <p className="font-script text-2xl sm:text-4xl text-[#F59E0B] min-h-[1.3em]">
                    {snapshot.typedEyebrow}
                    {snapshot.activeField === 'eyebrow' && (
                      <span className="inline-block w-[2px] h-[0.9em] ml-1 bg-[#F59E0B] align-middle animate-pulse" />
                    )}
                  </p>

                  {/* Main Title */}
                  <h1 className="mt-1 font-serif font-bold text-4xl sm:text-6xl tracking-tight text-[#FAF9F6] min-h-[1.15em]">
                    {snapshot.typedTitle}
                    {snapshot.activeField === 'title' && (
                      <span className="inline-block w-[3px] h-[0.85em] ml-1 bg-[#FAF9F6] align-middle animate-pulse" />
                    )}
                  </h1>

                  {/* Subtitle */}
                  <p className="mt-3 font-serif italic text-sm sm:text-lg text-[#D9D3C5] leading-relaxed max-w-lg min-h-[3.2em]">
                    {snapshot.typedSubtitle}
                    {snapshot.activeField === 'subtitle' && (
                      <span className="inline-block w-[2px] h-[1em] ml-1 bg-[#D9D3C5] align-middle animate-pulse" />
                    )}
                  </p>

                  {/* Continue prompt */}
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: snapshot.isComplete ? 0.72 : 0 }}
                    transition={{ duration: 0.45 }}
                    className="mt-5 font-mono text-[11px] tracking-[0.26em] uppercase text-[#FAF9F6]"
                  >
                    Tap anywhere to continue
                  </motion.p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* BOTTOM BAR: Compact Music Player Card */}
      <div className="relative z-30 shrink-0 px-4 pb-4 sm:px-8 sm:pb-6 flex justify-center sm:justify-start pointer-events-none">
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          animate={showMusicCard ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className={`pointer-events-auto rounded-2xl bg-[#111111]/88 border border-[#FAF9F6]/15 backdrop-blur-md shadow-xl p-3 sm:p-3.5 w-full max-w-[330px] ${
            showMusicCard ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <div className="flex items-center gap-3">
            <PhotoFrame
              src={INTRO_TRACK_COVER}
              alt={INTRO_TRACK_COVER_ALT}
              loading="lazy"
              sizes="(max-width: 640px) 40px, 44px"
              objectPosition="50% 25%"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl shrink-0 border border-[#FAF9F6]/15"
              label={BACKGROUND_SONG_META.title}
            />

            <div className="min-w-0 flex-1">
              <p className="font-grotesk font-bold text-sm text-[#FAF9F6] truncate">
                {BACKGROUND_SONG_META.title}
              </p>
              <p className="font-mono text-[10px] tracking-[0.18em] text-[#F59E0B] truncate mt-0.5">
                {BACKGROUND_SONG_META.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onTogglePlay) {
                  onTogglePlay();
                } else {
                  setLocalPlaying((prev) => !prev);
                }
              }}
              aria-label={
                isPlaying
                  ? `Pause ${BACKGROUND_SONG_META.title}`
                  : `Play ${BACKGROUND_SONG_META.title}`
              }
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#F59E0B] text-[#111111] flex items-center justify-center shrink-0 hover:bg-[#FAF9F6] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF9F6]"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="mt-2 flex justify-end">
            <span
              className="font-mono text-[11px] tabular-nums tracking-widest text-[#D9D3C5]/85"
              aria-label="Live preview timer"
            >
              {formatTimer(elapsedSeconds)}
            </span>
          </div>

          <div
            className="mt-1.5 h-1 w-full rounded-full bg-[#FAF9F6]/15 overflow-hidden"
            role="progressbar"
            aria-label="Song playback progress"
            aria-valuenow={Math.round(trackProgress)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <motion.div
              className="h-full w-full origin-left bg-[#F59E0B]"
              animate={{ scaleX: trackProgress / 100 }}
              transition={{ duration: 0.7, ease: 'linear' }}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
