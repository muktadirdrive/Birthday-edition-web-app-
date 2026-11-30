import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, RotateCcw, Send } from 'lucide-react';
import { tokenizeHeadlineLetters } from '../../utils/masonryCollage';
import {
  canSubmitWish,
  normalizeWishText,
  triggerWishConfetti,
} from '../../utils/wishConfetti';
import { FriendshipTimeline } from '../FriendshipTimeline';

interface WishSceneProps {
  savedWish?: string;
  onSaveWish?: (wish: string) => void;
  onRevealSecret?: () => void;
  onNext: () => void;
}

const WORD_TOKENS = tokenizeHeadlineLetters('Happy Birthday');

export function WishScene({
  savedWish = '',
  onSaveWish,
  onRevealSecret,
  onNext,
}: WishSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const [revealKey, setRevealKey] = useState(0);
  const [draftWish, setDraftWish] = useState('');
  const [submittedWish, setSubmittedWish] = useState(savedWish);
  const [hasError, setHasError] = useState(false);

  const canSend = canSubmitWish(draftWish);

  const handleSubmitWish = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeWishText(draftWish);
    if (!cleaned) {
      setHasError(true);
      return;
    }

    setHasError(false);
    setSubmittedWish(cleaned);
    setDraftWish('');
    onSaveWish?.(cleaned);
    triggerWishConfetti(Boolean(prefersReducedMotion));
  };

  return (
    <section
      aria-label="Birthday Wish Typography"
      className="h-[100dvh] w-full flex flex-col justify-center items-center px-4 sm:px-6 pt-14 pb-3 sm:pt-16 sm:pb-5 md:px-14 bg-[#FAF9F6] text-[#111111] paper-grain overflow-hidden"
    >
      <div
        key={revealKey}
        className="max-w-4xl mx-auto w-full flex flex-col items-center text-center"
      >
        {/* Gold Script Line */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="font-script text-xl sm:text-3xl text-[#D4941B] leading-tight mb-1 sm:mb-2"
        >
          Wishing you the best day
        </motion.p>

        {/* Huge Elegant Serif "Happy Birthday" with Letter-by-Letter Reveal */}
        <h2
          aria-label="Happy Birthday"
          className="font-serif font-semibold text-3xl sm:text-5xl md:text-6xl tracking-tight text-[#111111] leading-[1.04] flex flex-wrap justify-center gap-x-3 sm:gap-x-5 gap-y-1 text-balance"
        >
          {WORD_TOKENS.map((wordToken) => (
            <span
              key={wordToken.word}
              className="inline-flex whitespace-nowrap overflow-hidden py-0.5"
            >
              {wordToken.letters.map((letter) => (
                <motion.span
                  key={letter.index}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.25 + letter.index * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block will-change-transform"
                >
                  {letter.char}
                </motion.span>
              ))}
            </span>
          ))}
        </h2>

        {/* Gold Divider with Centered Interactive Diamond */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0.2 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.7, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="my-2.5 sm:my-4 w-44 sm:w-64 flex items-center justify-center gap-3"
        >
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-r from-transparent to-[#D4941B]"
          />
          <button
            type="button"
            onClick={() => {
              triggerWishConfetti(Boolean(prefersReducedMotion));
              onRevealSecret?.();
            }}
            aria-label="Golden diamond emblem — reveal a secret birthday wish"
            className="p-2 -m-2 cursor-pointer group rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
          >
            <span
              aria-hidden="true"
              className="block w-2.5 h-2.5 rotate-45 bg-[#F59E0B] border border-[#B7791F] transition-transform duration-200 group-hover:scale-125 group-hover:rotate-90"
            />
          </button>
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-l from-transparent to-[#D4941B]"
          />
        </motion.div>

        {/* Closing Wish Line */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 1.05, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif italic text-xs sm:text-base text-[#111111]/82 max-w-xl leading-relaxed text-balance"
        >
          To the most beautiful soul, may your year ahead shine as brightly as
          your smile.
        </motion.p>

        {/* Interactive Friendship Milestone Scrubber */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="w-full mt-3 sm:mt-4"
        >
          <FriendshipTimeline />
        </motion.div>

        {/* Send a Birthday Wish Form (triggers celebratory confetti) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 1.3, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-2xl mx-auto mt-2.5 sm:mt-3.5"
        >
          <form
            onSubmit={handleSubmitWish}
            noValidate
            className="flex items-center gap-2 rounded-xl bg-[#FAF6EC]/95 border border-[#111111]/14 px-2.5 py-1.5 shadow-xs focus-within:border-[#D97706] transition-colors"
          >
            <label htmlFor="birthday-wish-input" className="sr-only">
              Write a birthday wish for Sweety
            </label>
            <input
              id="birthday-wish-input"
              type="text"
              maxLength={140}
              value={draftWish}
              onChange={(e) => {
                setDraftWish(e.target.value);
                if (hasError) setHasError(false);
              }}
              placeholder="Write a birthday wish for Sweety…"
              className="flex-1 min-w-0 bg-transparent px-2 py-1.5 text-xs sm:text-sm text-[#111111] placeholder:text-[#111111]/45 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!canSend}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#D97706] text-[#FFFFFF] font-grotesk font-medium text-xs sm:text-sm hover:bg-[#B45309] disabled:opacity-40 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B] whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Send Wish</span>
            </button>
          </form>

          <AnimatePresence mode="wait">
            {hasError ? (
              <motion.p
                key="wish-error"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                role="alert"
                className="mt-1.5 text-xs font-grotesk text-[#B91C1C]"
              >
                Write a short wish before sending.
              </motion.p>
            ) : submittedWish ? (
              <motion.div
                key={`wish-sent-${submittedWish}`}
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="mt-1.5 inline-flex items-center justify-center gap-1.5 max-w-full px-3 py-1 rounded-lg bg-[#FEF3C7]/85 border border-[#F59E0B]/35 text-[#92400E]"
              >
                <Check className="w-3.5 h-3.5 shrink-0 text-[#D97706]" aria-hidden="true" />
                <span className="font-grotesk text-[11px] sm:text-xs font-medium truncate">
                  Wish sent: “{submittedWish}”
                </span>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="mt-3 sm:mt-4 flex flex-wrap items-center justify-center gap-3"
        >
          <button
            type="button"
            onClick={() => setRevealKey((k) => k + 1)}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl border border-[#111111]/18 text-[#111111]/75 font-grotesk text-xs sm:text-sm hover:border-[#111111] hover:text-[#111111] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Replay Reveal</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            className="group inline-flex items-center gap-2 px-5 py-2 min-h-[40px] bg-[#111111] text-[#FAF9F6] font-grotesk font-medium text-xs sm:text-sm rounded-xl hover:bg-[#F59E0B] hover:text-[#111111] transition-colors whitespace-nowrap"
          >
            <span>Claim Your VIP Pass</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
