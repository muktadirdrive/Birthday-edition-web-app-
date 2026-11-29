import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Sparkles, X } from 'lucide-react';
import {
  HiddenSecret,
  getSecretProgressLabel,
} from '../utils/hiddenInteractions';

interface SecretRevealModalProps {
  secret: HiddenSecret | null;
  discoveredCount: number;
  onClose: () => void;
}

export function SecretRevealModal({
  secret,
  discoveredCount,
  onClose,
}: SecretRevealModalProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!secret) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [secret, onClose]);

  return (
    <AnimatePresence>
      {secret && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={secret.title}
          data-testid="secret-reveal-dialog"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.05 : 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#111111]/65 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1, scale: 1, y: 0 }
                : { opacity: 0, scale: 0.94, y: 14 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 8 }
            }
            transition={{ duration: prefersReducedMotion ? 0.05 : 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl bg-[#FAF9F6] text-[#111111] border border-[#111111]/15 shadow-2xl p-6 sm:p-7 overflow-hidden"
          >
            {/* Subtle warm corner wash */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-[#F59E0B]/15 blur-2xl"
            />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-[#B45309] uppercase">
                <Sparkles className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
                <span>{secret.kicker}</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close hidden note"
                className="w-8 h-8 -mt-1 -mr-1 rounded-full border border-[#111111]/12 bg-[#FAF9F6] text-[#111111]/70 flex items-center justify-center hover:bg-[#111111] hover:text-[#FAF9F6] transition-colors shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <h3 className="relative z-10 mt-2 font-serif font-semibold text-2xl text-[#111111] leading-snug">
              {secret.title}
            </h3>

            <div className="relative z-10 my-3.5 h-px w-14 bg-[#F59E0B]/65" aria-hidden="true" />

            <div
              className={`relative z-10 space-y-2 ${
                secret.isPoem
                  ? 'font-serif italic text-[15px] sm:text-base text-[#111111]/88 leading-relaxed'
                  : 'font-grotesk text-sm sm:text-[15px] text-[#111111]/82 leading-relaxed'
              }`}
            >
              {secret.lines.map((line, idx) => (
                <motion.p
                  key={`${secret.id}-line-${idx}`}
                  initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.01 : 0.45,
                    delay: prefersReducedMotion ? 0 : 0.1 + idx * 0.14,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {line}
                </motion.p>
              ))}
            </div>

            <div className="relative z-10 mt-5 pt-3 border-t border-[#111111]/10 flex items-center justify-between gap-2 font-mono text-[10px] tracking-wider text-[#111111]/55">
              <span>{secret.chapterLabel}</span>
              <span>{getSecretProgressLabel(discoveredCount)}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
