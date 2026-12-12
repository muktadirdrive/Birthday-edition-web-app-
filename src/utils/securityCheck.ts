export type SecurityStep = 'alert' | 'denied' | 'scanning' | 'granted';

export const SCAN_DURATION_MS = 1500;
export const SCAN_DURATION_REDUCED_MS = 450;
export const TYPEWRITER_CHAR_MS = 25;
export const INITIAL_STALL_PERCENT = 85;
export const INITIAL_STALL_DURATION_MS = 1350;

export const SECURITY_CHECK_COPY = {
  windowTitle: 'SECURITY ALERT',
  priorityChip: 'PRIORITY: HIGH',
  deniedChip: 'ACCESS DENIED',
  grantedChip: 'CLEARANCE: GRANTED',
  hudChannel: 'SECURE CHANNEL // ENCRYPTED',
  hudSession: 'SESSION ID: 20-0X-A7F3',
  hudNode: 'NODE: DHAKA-01',
  caseInfoRow:
    'Case ID: BD-2026-0020 • Status: Awaiting verification • Threat level: Birthday-critical',
  verifyingLabel: 'Verifying identity...',
  alertBadge: 'SECURITY ALERT • IDENTITY VERIFICATION REQUIRED',
  alertHeadline: 'Unusual activity detected on this page.',
  alertSubtext:
    'A special 20th birthday event has been triggered for one authorized user. Please confirm your identity to continue.',
  questionLine: 'Are you Aysha Siddika?',
  footerNotice: 'Unauthorized access will be reported to the Birthday Authority.',
  yesButton: "Yes, it's me",
  noButton: "No, I'm someone else",
  deniedHeadline: 'ACCESS DENIED. Suspicious user detected.',
  deniedSubtext: "Please try again, we know it's you.",
  retryButton: 'Retry verification',
  scanTitle: 'IDENTITY VERIFICATION IN PROGRESS',
  scanLines: [
    'Scanning face...',
    'Matching records...',
    'Identity confirmed',
  ] as const,
  grantedBadge: 'IDENTITY CONFIRMED',
  grantedHeadline: 'ACCESS GRANTED, Welcome, Aysha',
  grantedTitle: 'ACCESS GRANTED',
  grantedWelcome: 'Welcome, Aysha',
  enterButton: 'Enter',
} as const;

export interface TypewriterSlice {
  typedHeadline: string;
  typedSubtext: string;
  headlineDone: boolean;
  isComplete: boolean;
}

export function computeTypewriterSlice(
  headline: string,
  subtext: string,
  elapsedMs: number,
  charMs: number = TYPEWRITER_CHAR_MS
): TypewriterSlice {
  const safeCharMs = Math.max(1, charMs);
  const safeElapsed = Math.max(0, Number.isFinite(elapsedMs) ? elapsedMs : 0);
  const totalChars = Math.floor(safeElapsed / safeCharMs);

  const headlineChars = Math.min(headline.length, totalChars);
  const headlineDone = headlineChars >= headline.length;
  const remainingChars = Math.max(0, totalChars - headline.length);
  const subtextChars = Math.min(subtext.length, remainingChars);
  const isComplete = headlineDone && subtextChars >= subtext.length;

  return {
    typedHeadline: headline.slice(0, headlineChars),
    typedSubtext: subtext.slice(0, subtextChars),
    headlineDone,
    isComplete,
  };
}

export function computeStalledProgress(
  elapsedMs: number,
  durationMs: number = INITIAL_STALL_DURATION_MS,
  stallPercent: number = INITIAL_STALL_PERCENT
): number {
  if (!Number.isFinite(elapsedMs) || !Number.isFinite(durationMs) || durationMs <= 0) {
    return stallPercent;
  }
  const clamped = Math.max(0, Math.min(1, elapsedMs / durationMs));
  // Smooth ease-out curve that stalls cleanly at 85%
  const eased = 1 - Math.pow(1 - clamped, 2.2);
  return Math.round(eased * stallPercent);
}

export function computeScanProgress(
  elapsedMs: number,
  durationMs: number = SCAN_DURATION_MS
): number {
  if (!Number.isFinite(elapsedMs) || !Number.isFinite(durationMs) || durationMs <= 0) {
    return 100;
  }
  const ratio = Math.max(0, Math.min(1, elapsedMs / durationMs));
  return Math.round(ratio * 100);
}

export function getScanLineIndex(
  elapsedMs: number,
  durationMs: number = SCAN_DURATION_MS,
  lineCount: number = SECURITY_CHECK_COPY.scanLines.length
): number {
  if (lineCount <= 0) return 0;
  if (!Number.isFinite(elapsedMs) || !Number.isFinite(durationMs) || durationMs <= 0) {
    return lineCount - 1;
  }
  const clampedRatio = Math.max(0, Math.min(0.9999, elapsedMs / durationMs));
  return Math.min(lineCount - 1, Math.floor(clampedRatio * lineCount));
}

export function getActiveScanLine(
  elapsedMs: number,
  durationMs: number = SCAN_DURATION_MS
): string {
  const index = getScanLineIndex(
    elapsedMs,
    durationMs,
    SECURITY_CHECK_COPY.scanLines.length
  );
  return SECURITY_CHECK_COPY.scanLines[index] ?? SECURITY_CHECK_COPY.scanLines[0];
}

export function formatHudTimestamp(date: Date): string {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return '00:00:00 UTC';
  }
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  const ss = String(date.getUTCSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss} UTC`;
}
