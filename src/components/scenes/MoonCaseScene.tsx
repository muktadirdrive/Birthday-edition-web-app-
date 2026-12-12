import { type PointerEvent, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  Send,
} from 'lucide-react';
import {
  COMMENT_TYPEWRITER_CHAR_MS,
  MOON_CASE_COPY,
  MOON_COMMENTS,
  MOON_PHOTOS,
  type MoonCaseStep,
  NASA_LOGO_IMAGE,
  advanceCommentIndex,
  buildNightSkyStars,
  isLastCommentShown,
  playStampThudSound,
  stepCarouselIndex,
} from '../../utils/moonCase';

interface MoonCaseSceneProps {
  isMuted?: boolean;
  onNext: () => void;
}

const APP_FONT_STYLE = {
  fontFamily:
    'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
} as const;

const CLOSED_SPARKLES = [
  { id: 0, left: '14%', top: '20%', delay: 0, duration: 4.2 },
  { id: 1, left: '84%', top: '16%', delay: 0.7, duration: 4.8 },
  { id: 2, left: '22%', top: '76%', delay: 1.1, duration: 5.1 },
  { id: 3, left: '78%', top: '70%', delay: 0.4, duration: 4.5 },
  { id: 4, left: '52%', top: '12%', delay: 1.5, duration: 5.4 },
] as const;

function SafetyShieldIconSvg({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <path
        d="M32 6L10 15.5V30.5C10 44.5 19.4 55.6 32 59C44.6 55.6 54 44.5 54 30.5V15.5L32 6Z"
        fill="#1B1D24"
        stroke="#F5A623"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle
        cx="32"
        cy="31"
        r="12.5"
        fill="rgba(245, 166, 35, 0.14)"
        stroke="#F5A623"
        strokeWidth="2"
      />
      <path
        d="M32 24.5V32.5"
        stroke="#F5A623"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="32" cy="37.2" r="1.6" fill="#F5A623" />
    </svg>
  );
}

function VerifiedBadgeSvg({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-label="Verified" className={className}>
      <path
        d="M12 2.2L14.5 4.2L17.7 3.9L18.9 6.9L21.7 8.4L21.1 11.6L22.5 14.5L20.3 16.9L20.4 20.1L17.3 21.1L15.6 23.7L12.5 22.9L9.4 23.7L7.7 21.1L4.6 20.1L4.7 16.9L2.5 14.5L3.9 11.6L3.3 8.4L6.1 6.9L7.3 3.9L10.5 4.2L12 2.2Z"
        fill="#1D9BF0"
      />
      <path
        d="M8.7 12.6L10.9 14.8L15.5 10.1"
        stroke="#FFFFFF"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CarouselStackIconSvg({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
      <rect
        x="4"
        y="4"
        width="14.5"
        height="14.5"
        rx="4"
        fill="#FFFFFF"
      />
      <path
        d="M10.5 22.5H18.5C20.7 22.5 22.5 20.7 22.5 18.5V10.5"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CrescentAvatarIconSvg({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M14.8 4.4C10.9 5 8 8.4 8 12.4C8 16.8 11.6 20.4 16 20.4C17.8 20.4 19.4 19.8 20.7 18.8C19.6 19.1 18.4 19.1 17.2 18.8C13.6 17.8 11.5 14.1 12.4 10.5C12.9 8.1 13.7 6 14.8 4.4Z"
        fill="#F5A623"
      />
      <circle cx="17.5" cy="7.5" r="1.1" fill="#F5F5F5" opacity="0.85" />
    </svg>
  );
}

export function MoonCaseScene({ isMuted = false, onNext }: MoonCaseSceneProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const stars = useMemo(() => buildNightSkyStars(16), []);

  const [step, setStep] = useState<MoonCaseStep>('safety');

  // Screen 2: NASA Carousel + Likes + Comment Typewriter
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [heartPopKey, setHeartPopKey] = useState(0);
  const [commentIdx, setCommentIdx] = useState(0);
  const [typedChars, setTypedChars] = useState(0);

  // Screen 3: Case Closed animation & thud trigger
  const [closedVisibleLines, setClosedVisibleLines] = useState(0);

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastTapAtRef = useRef(0);
  const thudPlayedRef = useRef(false);

  // Preload NASA logo and the 4 moon images cleanly
  useEffect(() => {
    if (typeof Image === 'undefined') return;
    [NASA_LOGO_IMAGE, ...MOON_PHOTOS.map((p) => p.src)].forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Typewriter effect for the active @moon.keeper comment on Screen 2
  const activeCommentText = MOON_COMMENTS[commentIdx] ?? '';
  useEffect(() => {
    if (step !== 'post') {
      setTypedChars(0);
      return;
    }

    if (prefersReducedMotion) {
      setTypedChars(activeCommentText.length);
      return;
    }

    setTypedChars(0);
    let current = 0;
    const interval = window.setInterval(() => {
      current += 1;
      setTypedChars(current);
      if (current >= activeCommentText.length) {
        window.clearInterval(interval);
      }
    }, COMMENT_TYPEWRITER_CHAR_MS);

    return () => window.clearInterval(interval);
  }, [step, commentIdx, activeCommentText, prefersReducedMotion]);

  // Screen 3 staggered line reveal & stamp thud sound
  useEffect(() => {
    if (step !== 'closed') {
      setClosedVisibleLines(0);
      thudPlayedRef.current = false;
      return;
    }

    if (prefersReducedMotion) {
      setClosedVisibleLines(MOON_CASE_COPY.closedLines.length);
      return;
    }

    const thudTimer = window.setTimeout(() => {
      if (!thudPlayedRef.current) {
        thudPlayedRef.current = true;
        playStampThudSound(isMuted);
      }
    }, 180);

    const lineTimers = MOON_CASE_COPY.closedLines.map((_, idx) =>
      window.setTimeout(() => {
        setClosedVisibleLines(idx + 1);
      }, 460 + idx * 440)
    );

    return () => {
      window.clearTimeout(thudTimer);
      lineTimers.forEach((t) => window.clearTimeout(t));
    };
  }, [step, prefersReducedMotion, isMuted]);

  const activeMoon = MOON_PHOTOS[carouselIdx] ?? MOON_PHOTOS[0];
  const commentDone = typedChars >= activeCommentText.length;
  const allCommentsShown = isLastCommentShown(commentIdx);

  const triggerHeartLike = () => {
    setIsLiked(true);
    setHeartPopKey((k) => k + 1);
  };

  const handleToggleHeart = () => {
    if (isLiked) {
      setIsLiked(false);
    } else {
      triggerHeartLike();
    }
  };

  const handleImagePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleImagePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
      setCarouselIdx((prev) => stepCarouselIndex(prev, dx < 0 ? 1 : -1));
      return;
    }

    // Touch / tap double-tap detection
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && e.pointerType === 'touch') {
      const now = Date.now();
      if (now - lastTapAtRef.current < 320) {
        lastTapAtRef.current = 0;
        triggerHeartLike();
      } else {
        lastTapAtRef.current = now;
      }
    }
  };

  const handleNextComment = () => {
    if (allCommentsShown) return;
    setCommentIdx((prev) => advanceCommentIndex(prev));
  };

  const transitionSpec = prefersReducedMotion
    ? { duration: 0.01 }
    : { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <section
      aria-label="Case #20 Account Safety and NASA Moon Post"
      data-testid="moon-case-scene"
      style={{
        ...APP_FONT_STYLE,
        backgroundColor: '#0b0c0f',
      }}
      className="relative h-[100dvh] w-full pt-14 overflow-y-auto overflow-x-hidden select-none flex flex-col justify-between px-4 sm:px-6 pb-3"
    >
      {/* Near-black atmospheric backdrop: faint corner moon glow + very sparse tiny stars */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {/* Very faint moon glow in the top-right corner */}
        <div
          className="absolute -top-24 -right-24 w-[380px] h-[380px] rounded-full opacity-45"
          style={{
            background:
              'radial-gradient(circle, rgba(226, 232, 240, 0.11) 0%, rgba(245, 166, 35, 0.04) 42%, transparent 72%)',
          }}
        />
        {/* Very sparse tiny stars */}
        {stars.map((star) => (
          <span
            key={star.id}
            style={{
              left: `${star.leftPct}%`,
              top: `${star.topPct}%`,
              width: `${star.sizePx}px`,
              height: `${star.sizePx}px`,
              opacity: star.opacity,
            }}
            className="absolute rounded-full bg-[#f5f5f5]"
          />
        ))}
      </div>

      {/* Main Centered Stage */}
      <div className="relative z-10 flex-1 min-h-0 w-full max-w-[440px] mx-auto flex items-center justify-center py-3 sm:py-4">
        <AnimatePresence mode="wait">
          {/* SCREEN 1: ACCOUNT SAFETY NOTICE */}
          {step === 'safety' && (
            <motion.div
              key="moon-step-safety"
              data-testid="moon-safety-card"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={transitionSpec}
              className="w-full"
            >
              <div
                style={{
                  backgroundColor: '#232429',
                  borderColor: 'rgba(255, 255, 255, 0.08)',
                }}
                className="rounded-[26px] border px-6 py-7 sm:px-8 sm:py-8 text-center shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
              >
                <p className="font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-[#a8a8a8]">
                  {MOON_CASE_COPY.safetyLabel}
                </p>

                <div className="mt-5 flex justify-center">
                  <SafetyShieldIconSvg className="w-14 h-14" />
                </div>

                <h1 className="mt-4 text-[22px] sm:text-[25px] font-bold tracking-tight text-[#f5f5f5]">
                  {MOON_CASE_COPY.safetyHeading}
                </h1>

                <p className="mt-2.5 text-[15px] sm:text-base leading-relaxed text-[#f5f5f5]/90">
                  {MOON_CASE_COPY.safetyBody}
                </p>

                <p className="mt-2.5 text-[13px] text-[#a8a8a8]">
                  {MOON_CASE_COPY.safetyNote}
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {MOON_CASE_COPY.safetyButtons.map((label, idx) => {
                    const isPrimary = idx === 2;
                    return (
                      <button
                        key={label}
                        type="button"
                        data-testid={`moon-alert-btn-${idx}`}
                        onClick={() => setStep('post')}
                        style={
                          isPrimary
                            ? { backgroundColor: '#f5a623', color: '#111216' }
                            : {
                                backgroundColor: '#2c2e35',
                                borderColor: 'rgba(255,255,255,0.16)',
                                color: '#f5f5f5',
                              }
                        }
                        className={`min-h-[48px] px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5a623] whitespace-nowrap ${
                          isPrimary
                            ? 'hover:brightness-105 shadow-[0_8px_20px_rgba(245,166,35,0.25)]'
                            : 'border hover:bg-[#353841]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* SCREEN 2: NASA POST REFERENCE CARD + @moon.keeper COMMENTS */}
          {step === 'post' && (
            <motion.div
              key="moon-step-post"
              data-testid="moon-post-screen"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={transitionSpec}
              className="w-full space-y-3"
            >
              {/* NASA Post Card copying attached reference */}
              <div
                style={{
                  backgroundColor: '#232429',
                  borderColor: 'rgba(255, 255, 255, 0.08)',
                }}
                className="rounded-[28px] border overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.68)]"
              >
                {/* Header: 44px circular white NASA avatar + bold 'nasa' + blue verified check */}
                <div className="px-4 py-3.5 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-white overflow-hidden shrink-0 flex items-center justify-center">
                    <img
                      src={NASA_LOGO_IMAGE}
                      alt="NASA logo"
                      draggable={false}
                      className="w-full h-full object-cover scale-[1.06]"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[17px] font-bold tracking-tight text-[#f5f5f5]">
                      {MOON_CASE_COPY.postUsername}
                    </span>
                    <VerifiedBadgeSvg className="w-[18px] h-[18px] shrink-0" />
                  </div>
                </div>

                {/* Pure Black Image Area: centered & uncropped moon carousel + top-left stack icon */}
                <div
                  data-testid="moon-carousel-stage"
                  onPointerDown={handleImagePointerDown}
                  onPointerUp={handleImagePointerUp}
                  onDoubleClick={triggerHeartLike}
                  className="relative w-full aspect-[4/3] bg-black overflow-hidden flex items-center justify-center touch-pan-y cursor-pointer"
                >
                  {/* Carousel Icon in Top-Left Corner */}
                  <CarouselStackIconSvg className="pointer-events-none absolute top-3.5 left-3.5 z-20 w-6 h-6 drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]" />

                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeMoon.id}
                      data-testid={`moon-slide-${activeMoon.id}`}
                      src={activeMoon.src}
                      alt={activeMoon.alt}
                      draggable={false}
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0.35, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0.35 }}
                      transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
                      className="w-full h-full object-contain"
                    />
                  </AnimatePresence>

                  {/* Seamless side edge blend into pure black */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-16 z-10 bg-gradient-to-r from-black via-black/75 to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-16 z-10 bg-gradient-to-l from-black via-black/75 to-transparent"
                  />

                  {/* Center White Heart Pop on Double-Tap / Like */}
                  <AnimatePresence>
                    {heartPopKey > 0 && !prefersReducedMotion && (
                      <motion.div
                        key={heartPopKey}
                        aria-hidden="true"
                        initial={{ scale: 0.35, opacity: 0 }}
                        animate={{ scale: [0.35, 1.2, 1], opacity: [0, 0.96, 0] }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                      >
                        <Heart className="w-20 h-20 text-white fill-white drop-shadow-[0_6px_20px_rgba(0,0,0,0.6)]" />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Desktop Left/Right Navigation Arrows */}
                  <button
                    type="button"
                    data-testid="moon-carousel-prev"
                    aria-label="Previous moon photo"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCarouselIdx((prev) => stepCarouselIndex(prev, -1));
                    }}
                    className="hidden sm:flex absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/55 hover:bg-black/80 text-white/90 items-center justify-center border border-white/15 transition-colors focus-visible:outline-2 focus-visible:outline-[#f5a623]"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    data-testid="moon-carousel-next"
                    aria-label="Next moon photo"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCarouselIdx((prev) => stepCarouselIndex(prev, 1));
                    }}
                    className="hidden sm:flex absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/55 hover:bg-black/80 text-white/90 items-center justify-center border border-white/15 transition-colors focus-visible:outline-2 focus-visible:outline-[#f5a623]"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Action Row + Small Carousel Dots + Likes + Caption Footer */}
                <div className="px-4 pt-2.5 pb-4">
                  <div className="flex items-center justify-between">
                    {/* Left Action Icons: Heart, Comment, Share */}
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        data-testid="moon-like-btn"
                        aria-label={isLiked ? 'Unlike post' : 'Like post'}
                        aria-pressed={isLiked}
                        onClick={handleToggleHeart}
                        className="p-1 -ml-1 text-[#f5f5f5] hover:opacity-80 active:scale-90 transition-transform focus-visible:outline-2 focus-visible:outline-[#f5a623] rounded"
                      >
                        <Heart
                          className={`w-[22px] h-[22px] transition-colors ${
                            isLiked
                              ? 'text-[#ef4444] fill-[#ef4444]'
                              : 'text-[#f5f5f5]'
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        aria-label="Focus comments"
                        onClick={handleNextComment}
                        className="p-1 text-[#f5f5f5] hover:opacity-80 transition-opacity focus-visible:outline-2 focus-visible:outline-[#f5a623] rounded"
                      >
                        <MessageCircle className="w-[21px] h-[21px]" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        aria-label="Share"
                        onClick={triggerHeartLike}
                        className="p-1 text-[#f5f5f5] hover:opacity-80 transition-opacity focus-visible:outline-2 focus-visible:outline-[#f5a623] rounded"
                      >
                        <Send className="w-[20px] h-[20px]" aria-hidden="true" />
                      </button>
                    </div>

                    {/* Small Dots under the image */}
                    <div
                      className="flex items-center gap-1.5"
                      role="tablist"
                      aria-label="Moon carousel slides"
                    >
                      {MOON_PHOTOS.map((photo, idx) => (
                        <button
                          key={photo.id}
                          type="button"
                          role="tab"
                          aria-selected={carouselIdx === idx}
                          aria-label={`Slide ${idx + 1}: ${photo.caption}`}
                          onClick={() => setCarouselIdx(idx)}
                          className={`h-1.5 rounded-full transition-all duration-150 ${
                            carouselIdx === idx
                              ? 'w-3 bg-[#f5a623]'
                              : 'w-1.5 bg-white/30 hover:bg-white/50'
                          }`}
                        />
                      ))}
                    </div>

                    {/* Right Action Icon: Bookmark */}
                    <button
                      type="button"
                      aria-label={isSaved ? 'Remove bookmark' : 'Bookmark post'}
                      aria-pressed={isSaved}
                      onClick={() => setIsSaved((s) => !s)}
                      className="p-1 -mr-1 text-[#f5f5f5] hover:opacity-80 active:scale-90 transition-transform focus-visible:outline-2 focus-visible:outline-[#f5a623] rounded"
                    >
                      <Bookmark
                        className={`w-[21px] h-[21px] ${
                          isSaved ? 'fill-[#f5f5f5]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {/* Liked text */}
                  {isLiked && (
                    <p
                      data-testid="moon-liked-text"
                      className="mt-2 text-[13px] font-semibold text-[#f5f5f5]"
                    >
                      {MOON_CASE_COPY.likedText}
                    </p>
                  )}

                  {/* Caption on dark grey footer: bold 'nasa' + regular caption + ellipsis */}
                  <div className="mt-2 text-[14.5px] leading-snug text-[#f5f5f5]">
                    <p data-testid="moon-post-caption" className="line-clamp-2">
                      <span className="font-bold mr-1.5">
                        {MOON_CASE_COPY.postUsername}
                      </span>
                      <span className="font-normal text-[#f5f5f5]/95">
                        {activeMoon.caption}
                      </span>
                    </p>
                    <span className="block text-[14px] font-semibold text-[#a8a8a8] leading-tight">
                      …
                    </span>
                  </div>
                </div>
              </div>

              {/* @moon.keeper Comment Area below the NASA post */}
              <div
                style={{
                  backgroundColor: '#232429',
                  borderColor: 'rgba(255, 255, 255, 0.08)',
                }}
                className="rounded-[24px] border px-4 py-3.5 shadow-[0_16px_38px_rgba(0,0,0,0.5)]"
              >
                <div
                  role={!allCommentsShown ? 'button' : undefined}
                  tabIndex={!allCommentsShown ? 0 : undefined}
                  data-testid="moon-comment-box"
                  onClick={!allCommentsShown ? handleNextComment : undefined}
                  onKeyDown={
                    !allCommentsShown
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleNextComment();
                          }
                        }
                      : undefined
                  }
                  className={`flex items-start gap-3 ${
                    !allCommentsShown ? 'cursor-pointer' : ''
                  }`}
                >
                  {/* Small dark round avatar with simple crescent-moon icon (no photo) */}
                  <div className="w-8 h-8 rounded-full bg-[#121318] border border-white/10 shrink-0 flex items-center justify-center mt-0.5">
                    <CrescentAvatarIconSvg className="w-4 h-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-semibold text-[#f5f5f5]">
                        {MOON_CASE_COPY.commentAuthor}
                      </span>
                      <span className="font-mono text-[11px] text-[#a8a8a8] tabular-nums">
                        {commentIdx + 1}/{MOON_COMMENTS.length}
                      </span>
                    </div>

                    <p
                      data-testid="moon-active-comment"
                      className="mt-1 text-[13.5px] sm:text-[14px] leading-relaxed text-[#f5f5f5]/95 min-h-[2.4rem]"
                    >
                      <span>{activeCommentText.slice(0, typedChars)}</span>
                      {!commentDone && !prefersReducedMotion && (
                        <span
                          aria-hidden="true"
                          className="inline-block w-[2px] h-[0.95em] ml-0.5 align-middle bg-[#f5a623] animate-pulse"
                        />
                      )}
                    </p>
                  </div>
                </div>

                {!allCommentsShown ? (
                  <div className="mt-2 pt-2 border-t border-white/[0.06] flex items-center justify-end">
                    <button
                      type="button"
                      data-testid="moon-next-comment-btn"
                      onClick={handleNextComment}
                      className="text-[12.5px] font-semibold text-[#f5a623] hover:brightness-110 px-2 py-1 rounded-md focus-visible:outline-2 focus-visible:outline-[#f5a623]"
                    >
                      {MOON_CASE_COPY.commentHint} →
                    </button>
                  </div>
                ) : (
                  <motion.div
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28 }}
                    className="mt-3 pt-2.5 border-t border-white/[0.06]"
                  >
                    <button
                      type="button"
                      data-testid="moon-to-closed-btn"
                      onClick={() => setStep('closed')}
                      style={{ backgroundColor: '#f5a623', color: '#111216' }}
                      className="w-full min-h-[48px] px-6 py-3 rounded-xl font-semibold text-sm sm:text-[15px] inline-flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5a623]"
                    >
                      <span>{MOON_CASE_COPY.continueButton}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* SCREEN 3: CASE CLOSED */}
          {step === 'closed' && (
            <motion.div
              key="moon-step-closed"
              data-testid="moon-closed-card"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={
                prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : {
                      opacity: 1,
                      y: [0, 3, -3, 2, -1, 0],
                      x: [0, -5, 5, -3, 2, 0],
                    }
              }
              exit={{ opacity: 0 }}
              transition={{
                opacity: transitionSpec,
                x: { delay: 0.16, duration: 0.34, ease: 'easeOut' },
                y: { delay: 0.16, duration: 0.34, ease: 'easeOut' },
              }}
              className="w-full"
            >
              <div
                style={{
                  backgroundColor: '#232429',
                  borderColor: 'rgba(255, 255, 255, 0.08)',
                }}
                className="relative overflow-hidden rounded-[28px] border px-6 py-7 sm:px-8 sm:py-9 text-center shadow-[0_24px_60px_rgba(0,0,0,0.68)]"
              >
                {/* Soft crescent-moon glow & drifting sparkles */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 right-[-20px] w-48 h-48 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(245, 166, 35, 0.16) 0%, transparent 70%)',
                  }}
                />
                {!prefersReducedMotion &&
                  CLOSED_SPARKLES.map((spark) => (
                    <motion.span
                      key={spark.id}
                      aria-hidden="true"
                      style={{ left: spark.left, top: spark.top }}
                      animate={{
                        y: [0, -10, 0],
                        opacity: [0.25, 0.85, 0.25],
                      }}
                      transition={{
                        duration: spark.duration,
                        delay: spark.delay,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="pointer-events-none absolute w-1.5 h-1.5 rounded-full bg-[#f5a623]"
                    />
                  ))}

                <div className="relative z-10 flex flex-col items-center">
                  <div className="inline-flex items-center gap-2">
                    <CrescentAvatarIconSvg className="w-4 h-4" />
                    <p className="font-mono text-[11px] font-medium tracking-[0.18em] uppercase text-[#a8a8a8]">
                      {MOON_CASE_COPY.closedLabel}
                    </p>
                  </div>

                  {/* Animated 'CASE CLOSED' Stamp */}
                  <motion.div
                    data-testid="moon-closed-stamp"
                    initial={
                      prefersReducedMotion
                        ? { scale: 1, rotate: -5, opacity: 1 }
                        : { scale: 2.05, rotate: -14, opacity: 0 }
                    }
                    animate={{ scale: 1, rotate: -5, opacity: 1 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : {
                            type: 'spring',
                            stiffness: 420,
                            damping: 22,
                            delay: 0.08,
                          }
                    }
                    style={{
                      borderColor: '#f5a623',
                      color: '#f5a623',
                      backgroundColor: 'rgba(245, 166, 35, 0.08)',
                    }}
                    className="mt-5 px-5 py-2 rounded-lg border-[3px] shadow-[0_0_24px_rgba(245,166,35,0.16)]"
                  >
                    <span className="font-mono text-[22px] sm:text-[26px] font-extrabold tracking-[0.2em] uppercase">
                      {MOON_CASE_COPY.closedStamp}
                    </span>
                  </motion.div>

                  {/* Case File Lines Appearing One by One */}
                  <div className="mt-6 w-full space-y-2.5 text-left rounded-2xl bg-[#18191e] border border-white/[0.06] px-4 py-4">
                    {MOON_CASE_COPY.closedLines.map((line, idx) => {
                      const visible = idx < closedVisibleLines;
                      return (
                        <motion.p
                          key={line}
                          data-testid={`moon-closed-line-${idx}`}
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1, y: 0 }
                              : { opacity: 0, y: 6 }
                          }
                          animate={{
                            opacity: visible ? 1 : 0,
                            y: visible ? 0 : 6,
                          }}
                          transition={{ duration: prefersReducedMotion ? 0.01 : 0.3 }}
                          className="text-[14px] sm:text-[15px] leading-snug text-[#f5f5f5]"
                        >
                          {line}
                        </motion.p>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    data-testid="moon-continue-btn"
                    onClick={onNext}
                    style={{ backgroundColor: '#f5a623', color: '#111216' }}
                    className="mt-6 w-full min-h-[52px] px-7 py-3.5 rounded-xl font-semibold text-[15px] sm:text-base inline-flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(245,166,35,0.24)] hover:brightness-105 active:scale-[0.98] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5a623]"
                  >
                    <span>{MOON_CASE_COPY.continueButton}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer on every screen */}
      <footer className="relative z-10 shrink-0 pt-1 text-center">
        <p className="text-[10px] sm:text-[11px] text-[#a8a8a8]/75 whitespace-nowrap">
          {MOON_CASE_COPY.footerCredit}
        </p>
      </footer>
    </section>
  );
}
