import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUp,
  BatteryFull,
  ChevronLeft,
  RotateCcw,
  Signal,
  Wifi,
} from 'lucide-react';
import {
  AUTO_TYPED_REPLIES,
  ScriptedChatItem,
  buildInitialChatSequence,
  createFloatingHearts,
  getNextTypingSlice,
} from '../../utils/chatScript';
import { CHAT_AVATAR_ALT, CHAT_AVATAR_PHOTO } from '../../data/birthdayData';
import { PhotoFrame } from '../PhotoFrame';

interface ChatSceneProps {
  savedWish?: string;
  hasGlobalHearts?: boolean;
  onRevealSecret?: () => void;
  onReplay: () => void;
}

interface RenderedBubble extends ScriptedChatItem {
  hasHeartReaction?: boolean;
  showReadReceipt?: boolean;
}

export function ChatScene({
  hasGlobalHearts = false,
  onRevealSecret,
  onReplay,
}: ChatSceneProps) {
  const scriptedItems = useMemo(() => buildInitialChatSequence(), []);
  const floatingHearts = useMemo(() => createFloatingHearts(16), []);
  const prefersReducedMotion = useReducedMotion();

  const [bubbles, setBubbles] = useState<RenderedBubble[]>([]);
  const [isTypingBubble, setIsTypingBubble] = useState(false);
  const [composerValue, setComposerValue] = useState('');
  const [isAutoScripting, setIsAutoScripting] = useState(true);

  const scrollBoxRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll smoothly inside the iPhone viewport whenever bubbles/typing update
  useEffect(() => {
    const el = scrollBoxRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [bubbles, isTypingBubble]);

  // Scripted typing indicator -> orange-gradient bubble pop -> receipt/heart -> auto-type replies
  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });

    const typeIntoComposer = async (text: string) => {
      for (let i = 1; i <= text.length; i += 1) {
        if (cancelled) return;
        setComposerValue(getNextTypingSlice(text, i));
        await wait(34);
      }
      await wait(260);
    };

    const runTimeline = async () => {
      await wait(450);

      for (let i = 0; i < scriptedItems.length; i += 1) {
        if (cancelled) return;
        const item = scriptedItems[i];
        setIsTypingBubble(true);
        await wait(680);
        if (cancelled) return;

        setIsTypingBubble(false);
        setBubbles((prev) => [
          ...prev,
          {
            ...item,
            showReadReceipt: false,
            hasHeartReaction: false,
          },
        ]);

        if (item.showReceiptAndHeart) {
          await wait(420);
          if (cancelled) return;
          setBubbles((prev) =>
            prev.map((b) =>
              b.id === item.id
                ? { ...b, showReadReceipt: true, hasHeartReaction: true }
                : b
            )
          );
          await wait(600);
        } else {
          await wait(380);
        }
      }

      // Auto-type & send reply 1 and reply 2 in the bottom iMessage composer
      for (let r = 0; r < AUTO_TYPED_REPLIES.length; r += 1) {
        if (cancelled) return;
        const replyText = AUTO_TYPED_REPLIES[r];
        await typeIntoComposer(replyText);
        if (cancelled) return;

        setComposerValue('');
        setBubbles((prev) => [
          ...prev,
          {
            id: `auto-reply-${r + 1}`,
            text: replyText,
          },
        ]);
        await wait(450);
      }

      if (!cancelled) {
        setIsAutoScripting(false);
      }
    };

    runTimeline();

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [scriptedItems]);

  const handleManualSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = composerValue.trim();
    if (!trimmed) return;
    setBubbles((prev) => [
      ...prev,
      {
        id: `manual-${Date.now()}`,
        text: trimmed,
      },
    ]);
    setComposerValue('');
  };

  return (
    <section
      aria-label="Aysha iMessage Finale"
      className="relative h-[100dvh] w-full flex flex-col items-center justify-between px-4 pt-16 pb-5 bg-[#f3e7d3] text-[#2b0710] font-chat overflow-hidden"
    >
      {/* Attached Romantic Scrapbook Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      >
        <img
          src="/assets/aistudio/Romantic_scrapbook_digital_backg__e457af3e_ed1835bf.jpg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Mobile portrait corner floral & paper accents from /public/cover/ */}
        <img
          src="/cover/babys-breath.png"
          alt=""
          className="sm:hidden absolute top-11 -left-6 w-28 h-28 object-contain rotate-12 opacity-90 drop-shadow-[0_6px_12px_rgba(43,7,16,0.2)]"
        />
        <img
          src="/cover/flower-tl.png"
          alt=""
          className="sm:hidden absolute top-6 -left-10 w-32 h-32 object-contain drop-shadow-[0_10px_18px_rgba(43,7,16,0.34)]"
        />
        <img
          src="/cover/torn-paper-tr.png"
          alt=""
          className="sm:hidden absolute top-11 -right-10 w-28 h-28 object-contain opacity-88 drop-shadow-[0_6px_14px_rgba(43,7,16,0.24)]"
        />
        <img
          src="/cover/flower-br.png"
          alt=""
          className="sm:hidden absolute -bottom-10 -right-10 w-32 h-32 object-contain drop-shadow-[0_10px_20px_rgba(43,7,16,0.36)]"
        />
        <img
          src="/cover/torn-paper-bl.png"
          alt=""
          className="sm:hidden absolute -bottom-10 -left-10 w-32 h-32 object-contain opacity-88 drop-shadow-[0_6px_14px_rgba(43,7,16,0.28)]"
        />

        {/* Soft warm vignette framing the central iPhone */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 66% at 50% 50%, rgba(245, 234, 214, 0.08) 0%, rgba(74, 7, 18, 0.14) 100%)',
          }}
        />
      </div>

      {/* Floating Romantic Hearts Backdrop (fallback when global overlay has not triggered yet) */}
      {!hasGlobalHearts && (
        <div
          aria-hidden="true"
          data-testid="floating-hearts-bg"
          className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
        >
        {floatingHearts.map((heart) => (
          <motion.div
            key={heart.id}
            style={{
              left: `${heart.leftPercent}%`,
              bottom: '-48px',
              width: heart.sizePx,
              height: heart.sizePx,
              color: heart.color === '#FBCFE8' ? '#be123c' : heart.color,
            }}
            initial={{
              y: 0,
              x: 0,
              opacity: prefersReducedMotion ? heart.peakOpacity : 0,
              scale: 0.85,
              rotate: 0,
            }}
            animate={
              prefersReducedMotion
                ? {
                    y: -260 - (heart.leftPercent * 4),
                    opacity: heart.peakOpacity * 0.75,
                    rotate: heart.rotateDeg,
                  }
                : {
                    y: [0, -980],
                    x: [0, heart.swayPx, -heart.swayPx * 0.6, heart.swayPx * 0.4, 0],
                    opacity: [0, heart.peakOpacity, heart.peakOpacity, 0],
                    scale: [0.8, 1.05, 0.96, 1.08, 0.9],
                    rotate: [0, heart.rotateDeg, -heart.rotateDeg * 0.6, heart.rotateDeg * 0.4],
                  }
            }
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
              strokeWidth={heart.filled ? '0' : '1.8'}
              className="w-full h-full drop-shadow-[0_2px_8px_rgba(244,114,182,0.28)]"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </motion.div>
        ))}
        </div>
      )}

      {/* Centered iPhone Mockup */}
      <div className="relative z-10 flex-1 min-h-0 w-full flex items-center justify-center py-1">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-[356px] sm:max-w-[376px] rounded-[46px] p-[9px] bg-[#18181B] border border-white/22 shadow-[0_28px_60px_-14px_rgba(43,7,16,0.48)] will-change-transform"
        >
          {/* Inner iPhone Screen */}
          <div className="rounded-[38px] bg-[#0B0B10] text-[#FAF9F6] overflow-hidden flex flex-col h-[min(575px,calc(100dvh-172px))] sm:h-[min(620px,calc(100dvh-172px))] border border-white/10">
            {/* iPhone Status Bar + Dynamic Island */}
            <div className="px-6 pt-3 pb-2 flex items-center justify-between text-white shrink-0">
              <span className="text-[11px] font-semibold tabular-nums tracking-tight">
                11:07 PM
              </span>

              {/* Dynamic Island */}
              <div
                aria-hidden="true"
                className="w-24 h-6 rounded-full bg-black border border-white/12 flex items-center justify-end pr-2 shadow-inner"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#111827] ring-1 ring-white/15" />
              </div>

              <div className="flex items-center gap-1.5" aria-hidden="true">
                <Signal className="w-3.5 h-3.5" />
                <Wifi className="w-3.5 h-3.5" />
                <BatteryFull className="w-4 h-4" />
              </div>
            </div>

            {/* iMessage Chat Header */}
            <div className="px-3.5 py-2.5 border-b border-white/10 bg-[#13131A]/90 backdrop-blur-md flex items-center gap-2.5 shrink-0">
              <ChevronLeft
                className="w-5 h-5 text-[#F59E0B] shrink-0"
                aria-hidden="true"
              />
              <div className="relative w-9 h-9 rounded-full overflow-hidden border border-white/20 shrink-0">
                <PhotoFrame
                  src={CHAT_AVATAR_PHOTO}
                  alt={CHAT_AVATAR_ALT}
                  loading="lazy"
                  sizes="36px"
                  objectPosition="50% 22%"
                  className="w-full h-full"
                  label="Aysha"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#13131A]"
                />
              </div>
              <button
                type="button"
                onClick={() => onRevealSecret?.()}
                aria-label="Aysha chat contact — reveal a secret final note"
                className="min-w-0 flex-1 text-left cursor-pointer rounded-lg px-1.5 py-0.5 -mx-1.5 hover:bg-white/6 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
              >
                <p className="text-sm font-semibold text-white leading-tight truncate">
                  FEEL 💗
                </p>
                <p className="text-[11px] text-emerald-400/90 leading-tight mt-0.5">
                  iMessage · online now
                </p>
              </button>
            </div>

            {/* Auto-scrolling Message Thread */}
            <div
              ref={scrollBoxRef}
              aria-live="polite"
              className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-2.5"
            >
              {/* Date Chip */}
              <div className="flex justify-center pb-1">
                <span className="px-3 py-1 rounded-full bg-white/8 text-[10px] font-mono tracking-wider text-white/65 uppercase">
                  TODAY 11:08 PM
                </span>
              </div>

              {/* Sent Orange-Gradient Bubbles */}
              <AnimatePresence initial={false}>
                {bubbles.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, scale: 0.72, y: 14 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{
                      type: 'spring',
                      stiffness: 360,
                      damping: 22,
                    }}
                    className="flex flex-col items-end"
                  >
                    <div className="relative max-w-[84%]">
                      <div className="rounded-2xl rounded-br-xs px-3.5 py-2.5 text-[13px] leading-snug bg-gradient-to-br from-[#FDBA74] via-[#F59E0B] to-[#EA580C] text-[#111111] font-medium shadow-md">
                        {msg.text}
                      </div>

                      {msg.hasHeartReaction && (
                        <motion.span
                          initial={{ scale: 0, rotate: -20 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 16,
                          }}
                          aria-label="Heart reaction"
                          className="absolute -top-2.5 -left-2.5 w-6 h-6 rounded-full bg-[#1E1E28] border border-white/20 shadow-md flex items-center justify-center text-xs"
                        >
                          ❤️
                        </motion.span>
                      )}
                    </div>

                    {msg.showReadReceipt && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-[10px] text-white/55 mt-1 pr-1 font-medium tabular-nums"
                      >
                        Read 10:08 PM ✓✓
                      </motion.span>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Typing Indicator */}
              <AnimatePresence>
                {isTypingBubble && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.85, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    className="flex justify-end"
                  >
                    <div
                      aria-label="Typing"
                      className="inline-flex items-center gap-1 rounded-2xl rounded-br-xs px-3.5 py-2.5 bg-gradient-to-br from-[#FDBA74]/85 via-[#F59E0B]/85 to-[#EA580C]/85"
                    >
                      {[0, 1, 2].map((dot) => (
                        <motion.span
                          key={dot}
                          animate={{ y: [0, -4, 0], opacity: [0.45, 1, 0.45] }}
                          transition={{
                            duration: 0.75,
                            repeat: Infinity,
                            delay: dot * 0.14,
                          }}
                          className="w-1.5 h-1.5 rounded-full bg-[#111111]"
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom iMessage Input Bar */}
            <form
              onSubmit={handleManualSend}
              className="p-2.5 border-t border-white/10 bg-[#13131A] flex items-center gap-2 shrink-0"
            >
              <label htmlFor="imessage-composer" className="sr-only">
                iMessage reply input
              </label>
              <input
                id="imessage-composer"
                type="text"
                value={composerValue}
                readOnly={isAutoScripting}
                onChange={(e) => setComposerValue(e.target.value)}
                placeholder="iMessage"
                className="flex-1 min-w-0 px-3.5 py-2 rounded-full bg-[#09090D] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#F59E0B]"
              />
              <button
                type="submit"
                disabled={!composerValue.trim()}
                aria-label="Send iMessage"
                className="w-8 h-8 rounded-full bg-[#F59E0B] text-[#111111] flex items-center justify-center disabled:opacity-35 hover:bg-white transition-colors shrink-0"
              >
                <ArrowUp className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              </button>
            </form>
          </div>
        </motion.div>
      </div>

      {/* Footer Love Note + Replay Link */}
      <div className="relative z-10 flex flex-col items-center gap-1 pt-2 text-center">
        <p className="font-mono text-[11px] font-semibold tracking-[0.26em] text-[#3b0a16]/90 uppercase">
          FOR AYSHA · WITH MY LOVE
        </p>
        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-semibold text-[#8e132c] hover:text-[#2b0710] underline underline-offset-4 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          <span>replay</span>
        </button>
      </div>
    </section>
  );
}
