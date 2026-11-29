export interface CountdownBreakdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
}

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

export function getNextYearBirthdayTarget(now: Date): Date {
  return new Date(
    now.getFullYear() + 1,
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0
  );
}

export function computeCountdownBreakdown(
  now: Date,
  target: Date
): CountdownBreakdown {
  const totalMs = Math.max(0, target.getTime() - now.getTime());

  const days = Math.floor(totalMs / MS_PER_DAY);
  const hours = Math.floor((totalMs % MS_PER_DAY) / MS_PER_HOUR);
  const minutes = Math.floor((totalMs % MS_PER_HOUR) / MS_PER_MINUTE);
  const seconds = Math.floor((totalMs % MS_PER_MINUTE) / MS_PER_SECOND);

  return {
    days,
    hours,
    minutes,
    seconds,
    totalMs,
  };
}

export function formatCountdownSegment(value: number, padLength = 2): string {
  return String(Math.max(0, Math.floor(value))).padStart(padLength, '0');
}
