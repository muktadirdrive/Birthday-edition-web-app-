import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { BACKGROUND_SONG_META } from '../../utils/audioPlayer';
import {
  INTRO_GREETING_TEXT,
  buildGreetingRevealWords,
} from '../../utils/greetingReveal';
import { HERO_PHOTO } from '../../data/birthdayData';
import { buildCountdownSequence, formatTimer } from '../../state/sceneMachine';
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

type IntroPhase = 'rolling' | 'landed' | 'revealed';

const ROW_HEIGHT_PX = 104;

export function IntroScene({
  isMuted = false,
  isPlaying: externalIsPlaying,
  onToggleMute,
  onTogglePlay,
  getSongProgress,
  onRevealSecret,
  onNext,
}: IntroSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const sequence = useMemo(() => buildCountdownSequence(72, 20), []);
  const greetingWords = useMemo(
    () => buildGreetingRevealWords(INTRO_GREETING_TEXT),
    []
  );
  const [phase, setPhase] = useState<IntroPhase>('rolling');
  const [localPlaying, setLocalPlaying] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [trackProgress, setTrackProgress] = useState(18);
  const isPlaying = externalIsPlaying ?? localPlaying;

  useEffect(() => {
    const landTimer = window.setTimeout(() => {
      setPhase('landed');
    }, 1550);

    const revealTimer = window.setTimeout(() => {
      setPhase('revealed');
    }, 2150);

    return () => {
      window.clearTimeout(landTimer);
      window.clearTimeout(revealTimer);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'revealed') return;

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
  }, [phase, isPlaying, getSongProgress]);

  const targetOffset = -(sequence.length - 1) * ROW_HEIGHT_PX;
  const isScaledUp = phase !== 'rolling';

  return (
    <section
      aria-label="Birthday Countdown Preview"
      data-phase={phase}
      className="relative h-[100dvh] w-full overflow-hidden bg-[#000000] text-[#FAF9F6] flex flex-col justify-between select-none"
    >
      {/* Background Dark Blurred Photo (fades in when 20 lands) */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isScaledUp ? 1 : 0 }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden="true"
      >
        <PhotoFrame
          src={HERO_PHOTO}
          alt=""
          className="w-full h-full"
          imgClassName="w-full h-full object-cover scale-110 blur-xl brightness-[0.34] saturate-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/70" />
      </motion.div>

      {/* Full-Screen Tap Target (tapping anywhere advances to next scene) */}
      <button
        type="button"
        onClick={onNext}
        aria-label="Tap anywhere to continue"
        className="absolute inset-0 z-10 w-full h-full bg-transparent cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-[#F59E0B]"
      />

      {/* Top Bar: Mute toggle + PREVIEW pill at top right */}
      <div className="relative z-20 pointer-events-none flex items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7">
        {onToggleMute ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMute();
            }}
            aria-pressed={isMuted}
            aria-label={isMuted ? 'Unmute background music' : 'Mute background music'}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-[#FAF9F6]/10 border border-[#FAF9F6]/20 backdrop-blur-md font-mono text-[11px] font-bold tracking-wider text-[#FAF9F6]/90 hover:bg-[#FAF9F6]/20 transition-colors"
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
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 min-h-[32px] rounded-full bg-[#FAF9F6]/10 border border-[#FAF9F6]/20 backdrop-blur-md font-mono text-[11px] font-bold tracking-widest text-[#FAF9F6]/90 hover:bg-[#FAF9F6]/20 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
        >
          <span aria-hidden="true" className="text-[#F59E0B] text-[10px]">
            ▶
          </span>
          <span>PREVIEW</span>
        </button>
      </div>

      {/* Center Stage: Vertical Slot-Machine Roll -> Scales up 20 & fades in emotional intro */}
      <div className="relative z-20 pointer-events-none flex-1 flex flex-col items-center justify-center px-6">
        {!isScaledUp ? (
          <div className="flex flex-col items-center">
            <div className="h-[104px] overflow-hidden relative flex items-start justify-center">
              <motion.div
                initial={{ y: 0, scaleY: 1.18, opacity: 0.7 }}
                animate={{
                  y: [0, targetOffset],
                  scaleY: [1.18, 1.12, 1],
                  opacity: [0.7, 0.85, 1],
                }}
                transition={{
                  y: { duration: 1.45, ease: [0.16, 1, 0.3, 1] },
                  scaleY: { duration: 1.45, times: [0, 0.72, 1] },
                  opacity: { duration: 1.45, times: [0, 0.72, 1] },
                }}
                className="flex flex-col items-center will-change-transform"
              >
                {sequence.map((num) => (
                  <div
                    key={num}
                    className="h-[104px] flex items-center justify-center font-mono font-bold text-7xl sm:text-8xl tracking-tighter text-[#FAF9F6] tabular-nums"
                  >
                    {num}
                  </div>
                ))}
              </motion.div>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 font-mono text-[11px] sm:text-xs font-bold tracking-[0.3em] text-[#D9D3C5]/85 uppercase"
            >
              COUNTING THE YEARS
            </motion.p>
          </div>
        ) : (
          <>
            <div
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center overflow-hidden"
            >
              <motion.div
                initial={{ scale: 1, opacity: 1 }}
                animate={{
                  scale: phase === 'revealed' ? 5.6 : 6.6,
                  opacity: phase === 'revealed' ? 0.15 : 0.92,
                }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                className="font-mono font-bold text-7xl sm:text-8xl md:text-9xl tracking-tighter text-[#FAF9F6] tabular-nums leading-none will-change-transform"
              >
                20
              </motion.div>
            </div>

            <AnimatePresence>
              {phase === 'revealed' && (
                <div className="relative z-10 my-auto max-w-xl mx-auto text-center flex flex-col items-center">
                  <motion.p
                    initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.9, delay: 0.06, ease: [0.22, 1, 0.36, 1] }
                    }
                    className="font-script text-3xl sm:text-5xl text-[#F59E0B] leading-tight drop-shadow-sm will-change-transform"
                  >
                    Happy 20th Birthday
                  </motion.p>

                  <h1 className="mt-2 font-serif font-semibold text-4xl sm:text-6xl tracking-tight text-[#FAF9F6] leading-tight">
                    <span className="sr-only">{INTRO_GREETING_TEXT}</span>
                    <span
                      aria-hidden="true"
                      data-testid="intro-greeting-letters"
                      className="inline-flex flex-wrap items-baseline justify-center gap-x-[0.26em]"
                    >
                      {greetingWords.map((word) => (
                        <span
                          key={word.id}
                          className="inline-flex items-baseline whitespace-nowrap"
                        >
                          {word.glyphs.map((glyph) => (
                            <motion.span
                              key={glyph.id}
                              data-greeting-glyph={glyph.char}
                              initial={
                                prefersReducedMotion
                                  ? { opacity: 1, y: 0, scale: 1 }
                                  : {
                                      opacity: 0,
                                      y: 22,
                                      scale: glyph.isEmoji ? 0.6 : 0.86,
                                      rotate: glyph.isEmoji ? -10 : -3,
                                      filter: 'blur(6px)',
                                    }
                              }
                              animate={
                                prefersReducedMotion
                                  ? { opacity: 1, y: 0, scale: 1 }
                                  : {
                                      opacity: 1,
                                      y: 0,
                                      scale: glyph.isEmoji ? [0.6, 1.16, 1] : 1,
                                      rotate: 0,
                                      filter: 'blur(0px)',
                                    }
                              }
                              transition={
                                prefersReducedMotion
                                  ? { duration: 0.01 }
                                  : {
                                      duration: glyph.duration,
                                      delay: glyph.delay,
                                      ease: [0.22, 1, 0.36, 1],
                                      ...(glyph.isEmoji
                                        ? {
                                            scale: {
                                              duration: glyph.duration * 1.15,
                                              delay: glyph.delay,
                                              times: [0, 0.65, 1],
                                              ease: [0.22, 1, 0.36, 1],
                                            },
                                          }
                                        : {}),
                                    }
                              }
                              className={
                                glyph.isEmoji
                                  ? 'inline-block will-change-transform origin-bottom'
                                  : 'inline-block will-change-transform'
                              }
                            >
                              {glyph.char}
                            </motion.span>
                          ))}
                        </span>
                      ))}
                    </span>
                  </h1>

                  <motion.p
                    initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.9, delay: 1.05, ease: [0.22, 1, 0.36, 1] }
                    }
                    className="mt-3 font-serif italic text-sm sm:text-lg text-[#D9D3C5]/90 leading-relaxed max-w-md text-balance will-change-transform"
                  >
                    Twenty years of warmth, laughter, and the quiet magic you bring into every single day.
                  </motion.p>
                </div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {phase === 'revealed' && (
                <motion.p
                  initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : { duration: 0.75, delay: 1.35, ease: [0.22, 1, 0.36, 1] }
                  }
                  className="relative z-10 pb-3 font-grotesk text-[11px] tracking-[0.26em] uppercase text-[#FAF9F6]/75 will-change-transform"
                >
                  Tap anywhere to continue
                </motion.p>
              )}
            </AnimatePresence>
          </>
        )}
      </div>

      {/* Bottom Row: Music Card + Small Live Timer */}
      <div className="relative z-20 px-5 pb-6 sm:px-8 sm:pb-8 min-h-[104px] flex flex-col sm:flex-row sm:items-end justify-between gap-4 pointer-events-none">
        <AnimatePresence>
          {phase === 'revealed' && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto w-full sm:w-80 rounded-2xl bg-[#111111]/85 border border-[#FAF9F6]/15 backdrop-blur-md p-3.5 shadow-xl"
            >
              <div className="flex items-center gap-3">
                <PhotoFrame
                  src={HERO_PHOTO}
                  alt={`${BACKGROUND_SONG_META.title} cover thumbnail`}
                  className="w-12 h-12 rounded-xl shrink-0 border border-[#FAF9F6]/15"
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
                  className="w-10 h-10 rounded-full bg-[#F59E0B] text-[#111111] flex items-center justify-center shrink-0 hover:bg-[#FAF9F6] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF9F6]"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              {/* Progress Bar */}
              <div
                className="mt-3 h-1 w-full rounded-full bg-[#FAF9F6]/15 overflow-hidden"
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
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase === 'revealed' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="self-end font-mono text-xs tabular-nums tracking-widest text-[#D9D3C5]/80"
              aria-label="Live preview timer"
            >
              {formatTimer(elapsedSeconds)}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
