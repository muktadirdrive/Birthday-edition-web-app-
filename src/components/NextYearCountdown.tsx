import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  computeCountdownBreakdown,
  formatCountdownSegment,
  getNextYearBirthdayTarget,
} from '../utils/nextYearCountdown';

export function NextYearCountdown() {
  const prefersReducedMotion = useReducedMotion();
  const [target] = useState<Date>(() => getNextYearBirthdayTarget(new Date()));
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  const { days, hours, minutes, seconds } = computeCountdownBreakdown(now, target);

  const units = [
    { label: 'd', value: formatCountdownSegment(days, 1) },
    { label: 'h', value: formatCountdownSegment(hours, 2) },
    { label: 'm', value: formatCountdownSegment(minutes, 2) },
    { label: 's', value: formatCountdownSegment(seconds, 2) },
  ];

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.6, delay: 0.25 }}
      role="timer"
      aria-label="Countdown to next year"
      className="relative z-20 shrink-0 flex flex-col items-center justify-center gap-0.5 pt-1 pb-0.5 text-center"
    >
      <div className="inline-flex items-center gap-1.5 font-mono text-[9px] sm:text-[10px] tracking-[0.22em] text-[#111111]/55 uppercase">
        <span
          aria-hidden="true"
          className={`w-1.5 h-1.5 rounded-full bg-[#D97706] ${
            prefersReducedMotion ? '' : 'animate-pulse'
          }`}
        />
        <span>Countdown to Next Year</span>
      </div>

      <div
        data-testid="next-year-countdown-values"
        className="inline-flex items-baseline gap-2 sm:gap-2.5 font-mono text-[11px] sm:text-xs font-semibold tracking-wider text-[#111111]/80 tabular-nums"
      >
        {units.map((unit, idx) => (
          <span key={unit.label} className="inline-flex items-baseline gap-2 sm:gap-2.5">
            {idx > 0 && (
              <span aria-hidden="true" className="text-[#D97706]/55 font-normal">
                ·
              </span>
            )}
            <span>
              {unit.value}
              <span className="text-[#111111]/45 font-normal ml-0.5">
                {unit.label}
              </span>
            </span>
          </span>
        ))}
      </div>
    </motion.div>
  );
}
