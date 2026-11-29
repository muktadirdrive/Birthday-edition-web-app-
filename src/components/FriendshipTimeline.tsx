import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import {
  FRIENDSHIP_MILESTONES,
  clampScrubProgress,
  getMilestoneIndexFromProgress,
  getProgressFromMilestoneIndex,
} from '../utils/friendshipTimeline';
import { PhotoFrame } from './PhotoFrame';

export function FriendshipTimeline() {
  const total = FRIENDSHIP_MILESTONES.length;
  const [scrubProgress, setScrubProgress] = useState(0);

  const activeIndex = getMilestoneIndexFromProgress(scrubProgress, total);
  const activeMilestone = FRIENDSHIP_MILESTONES[activeIndex];

  const handleScrubChange = (nextValue: number) => {
    setScrubProgress(clampScrubProgress(nextValue));
  };

  const handleSelectIndex = (idx: number) => {
    setScrubProgress(getProgressFromMilestoneIndex(idx, total));
  };

  return (
    <div
      aria-label="Interactive Friendship Milestone Timeline"
      className="w-full max-w-2xl mx-auto rounded-2xl bg-[#FAF6EC]/90 border border-[#111111]/12 shadow-sm px-4 py-3.5 sm:px-6 sm:py-4 text-left backdrop-blur-xs"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <Sparkles className="w-3.5 h-3.5 text-[#D97706] shrink-0" aria-hidden="true" />
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase font-bold text-[#111111]/70 truncate">
            SCRUB OUR TIMELINE
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => handleSelectIndex(Math.max(0, activeIndex - 1))}
            disabled={activeIndex === 0}
            aria-label="Previous friendship milestone"
            className="w-7 h-7 rounded-lg border border-[#111111]/15 flex items-center justify-center text-[#111111]/75 hover:border-[#111111] hover:text-[#111111] disabled:opacity-35 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <span className="font-mono text-[10px] font-bold tabular-nums text-[#111111]/65 px-1.5">
            0{activeMilestone.step} / 0{total}
          </span>
          <button
            type="button"
            onClick={() => handleSelectIndex(Math.min(total - 1, activeIndex + 1))}
            disabled={activeIndex === total - 1}
            aria-label="Next friendship milestone"
            className="w-7 h-7 rounded-lg border border-[#111111]/15 flex items-center justify-center text-[#111111]/75 hover:border-[#111111] hover:text-[#111111] disabled:opacity-35 transition-colors"
          >
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Milestone Snippet Card */}
      <div className="min-h-[82px] sm:min-h-[88px] flex items-center">
        <motion.div
          key={activeMilestone.id}
          initial={{ opacity: 0.4, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="w-full flex items-center gap-3.5 sm:gap-4"
        >
          <div className="w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-xl overflow-hidden border border-[#111111]/15 shadow-xs shrink-0 bg-[#D9D3C5]">
            <PhotoFrame
              src={activeMilestone.photo}
              alt={activeMilestone.title}
              className="w-full h-full"
              label={activeMilestone.title}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <p className="font-mono text-[9px] sm:text-[10px] font-bold tracking-[0.18em] text-[#D97706] uppercase">
                {activeMilestone.era}
              </p>
              <span className="font-mono text-[9px] text-[#111111]/50">
                {activeMilestone.dateLabel}
              </span>
            </div>
            <h3 className="font-serif font-semibold text-sm sm:text-base text-[#111111] leading-snug mt-0.5">
              {activeMilestone.title}
            </h3>
            <p className="font-serif italic text-xs sm:text-[13px] text-[#111111]/78 leading-snug mt-1 line-clamp-2">
              “{activeMilestone.quote}”
            </p>
          </div>
        </motion.div>
      </div>

      {/* Interactive Scrubber Track + Milestone Stops */}
      <div className="mt-3 pt-2.5 border-t border-[#111111]/10">
        <div className="relative h-7 flex items-center">
          {/* Base Track */}
          <div
            aria-hidden="true"
            className="absolute inset-x-2 h-1.5 rounded-full bg-[#111111]/12 overflow-hidden"
          >
            <div
              className="h-full w-full origin-left bg-gradient-to-r from-[#F59E0B] to-[#D97706] transition-transform duration-150 will-change-transform"
              style={{ transform: `scaleX(${scrubProgress / 100})` }}
            />
          </div>

          {/* Clickable Milestone Dots */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 flex items-center justify-between"
          >
            {FRIENDSHIP_MILESTONES.map((ms, idx) => {
              const reached = idx <= activeIndex;
              const isCurrent = idx === activeIndex;
              return (
                <span
                  key={ms.id}
                  className={`block rounded-full transition-all duration-200 ${
                    isCurrent
                      ? 'w-3.5 h-3.5 bg-[#F59E0B] ring-3 ring-[#F59E0B]/25 border border-[#111111]'
                      : reached
                        ? 'w-2.5 h-2.5 bg-[#D97706]'
                        : 'w-2.5 h-2.5 bg-[#D9D3C5] border border-[#111111]/25'
                  }`}
                />
              );
            })}
          </div>

          {/* Accessible Continuous Scrubber Input */}
          <label htmlFor="friendship-scrubber" className="sr-only">
            Scrub through friendship milestones
          </label>
          <input
            id="friendship-scrubber"
            type="range"
            min={0}
            max={100}
            step={1}
            value={scrubProgress}
            aria-valuetext={`${activeMilestone.title}: ${activeMilestone.quote}`}
            onChange={(e) => handleScrubChange(Number(e.target.value))}
            className="relative z-10 w-full h-7 opacity-0 cursor-ew-resize"
          />
        </div>

        {/* Direct Tap Labels Under Scrubber */}
        <div className="flex items-center justify-between gap-1 mt-0.5 px-1">
          {FRIENDSHIP_MILESTONES.map((ms, idx) => {
            const isCurrent = idx === activeIndex;
            const fullLabel = ms.dateLabel.split('·')[0].trim();
            const shortLabel = ms.step === 5 ? '20' : `0${ms.step}`;
            return (
              <button
                key={ms.id}
                type="button"
                onClick={() => handleSelectIndex(idx)}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={fullLabel}
                className={`font-mono text-[10px] py-0.5 px-1.5 rounded transition-colors whitespace-nowrap ${
                  isCurrent
                    ? 'font-bold text-[#B45309] bg-[#F59E0B]/15'
                    : 'text-[#111111]/55 hover:text-[#111111]'
                }`}
              >
                <span className="sm:hidden">{shortLabel}</span>
                <span className="hidden sm:inline">{fullLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
