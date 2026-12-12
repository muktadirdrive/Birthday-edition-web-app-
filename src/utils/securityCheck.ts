export type SecurityStep = 'alert' | 'biometric' | 'granted';

export const TYPEWRITER_CHAR_MS = 25;
export const INITIAL_STALL_PERCENT = 85;
export const INITIAL_STALL_DURATION_MS = 1400;
export const BIOMETRIC_HOLD_DURATION_MS = 2500;
export const BIOMETRIC_HOLD_REDUCED_MS = 600;

export const SECURITY_CHECK_COPY = {
  windowTitle: 'SECURITY CHECKPOINT',
  priorityChip: 'PRIORITY: HIGH',
  deniedChip: 'PRIORITY: CRITICAL',
  grantedChip: 'CLEARANCE: GRANTED',
  caseTag: 'CASE #20 · AYSHA-EDITION',
  hudChannel: 'SECURE CHANNEL // ENCRYPTED',
  hudSession: 'SESSION ID: 20-0X-A7F3',
  hudNode: 'NODE: DHAKA-01',

  // Screen 1 — Alert
  alertBadge: 'SECURITY ALERT • IDENTITY VERIFICATION REQUIRED',
  alertHeading: 'RESTRICTED ZONE',
  alertSubheading: "Aysha's 20th Birthday",
  alertBody: 'Only one authorized person may proceed. Identity verification required.',
  dataTable: [
    { label: 'Case ID', value: 'BD-2026-0020', tone: 'muted' },
    { label: 'Authorized users', value: '1', tone: 'muted' },
    { label: 'Threat level', value: 'Dangerously cute', tone: 'muted' },
    { label: 'Access', value: 'PENDING', tone: 'amber' },
  ] as const,
  verifyingLabel: 'Verifying identity...',
  questionLine: 'Are you Aysha?',
  yesButton: "Yes, I'm Aysha",
  noButton: "No, I'm someone else",
  footerNoticePrimary: 'Friendly system check. No virus, only love. 🔒',
  footerNoticeSecondary: 'Unauthorized access will be reported to the Birthday Authority.',
  deniedBannerTitle:
    'ACCESS DENIED. Suspicious user detected. Lying will upset the moon 🌙',
  deniedBannerSubtext: "Please try again, we know it's you.",

  // Screen 2 — Biometric Verification
  biometricTitle: 'BIOMETRIC VERIFICATION',
  biometricPrompt: 'Press and hold to verify',
  biometricScanningPrompt: 'Hold steady... scanning',
  biometricEarlyReleasePrompt: 'Hold a little longer 😌',
  biometricLines: [
    '> Scanning smile... dangerous',
    '> Cuteness detected. Server crashing...',
    '> Drama level: 9999%',
    '> Identity match: 100%',
  ] as const,

  // Screen 3 — Access Granted
  grantedStatus: 'ACCESS GRANTED',
  grantedWelcome: 'Welcome, Aysha 👑',
  enterButton: 'Enter',
} as const;

export interface TypewriterSequenceState {
  typedHeading: string;
  typedSubheading: string;
  typedBody: string;
  headingDone: boolean;
  subheadingDone: boolean;
  isComplete: boolean;
}

export function computeTypewriterSequence(
  heading: string,
  subheading: string,
  body: string,
  elapsedMs: number,
  charMs: number = TYPEWRITER_CHAR_MS
): TypewriterSequenceState {
  const safeCharMs = Math.max(1, charMs);
  const safeElapsed = Math.max(0, Number.isFinite(elapsedMs) ? elapsedMs : 0);
  const totalChars = Math.floor(safeElapsed / safeCharMs);

  const headingChars = Math.min(heading.length, totalChars);
  const headingDone = headingChars >= heading.length;

  const afterHeading = Math.max(0, totalChars - heading.length);
  const subheadingChars = Math.min(subheading.length, afterHeading);
  const subheadingDone = headingDone && subheadingChars >= subheading.length;

  const afterSubheading = Math.max(0, afterHeading - subheading.length);
  const bodyChars = Math.min(body.length, afterSubheading);
  const isComplete = subheadingDone && bodyChars >= body.length;

  return {
    typedHeading: heading.slice(0, headingChars),
    typedSubheading: subheading.slice(0, subheadingChars),
    typedBody: body.slice(0, bodyChars),
    headingDone,
    subheadingDone,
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
  const eased = 1 - Math.pow(1 - clamped, 2.2);
  return Math.round(eased * stallPercent);
}

export function computeBiometricProgress(
  heldMs: number,
  durationMs: number = BIOMETRIC_HOLD_DURATION_MS
): number {
  if (!Number.isFinite(heldMs) || heldMs <= 0) {
    return 0;
  }
  if (!Number.isFinite(durationMs) || durationMs <= 0) {
    return 100;
  }
  const ratio = Math.max(0, Math.min(1, heldMs / durationMs));
  return Math.round(ratio * 100);
}

const LINE_REVEAL_THRESHOLDS = [6, 32, 60, 88] as const;

export function getVisibleTerminalLines(
  progressPercent: number,
  lines: readonly string[] = SECURITY_CHECK_COPY.biometricLines
): string[] {
  if (!Number.isFinite(progressPercent) || progressPercent <= 0) {
    return [];
  }
  return lines.filter((_, idx) => {
    const threshold =
      LINE_REVEAL_THRESHOLDS[idx] ?? Math.round(((idx + 0.5) / lines.length) * 100);
    return progressPercent >= threshold;
  });
}

export interface FloatingCodeToken {
  id: number;
  text: string;
  leftPercent: number;
  topPercent: number;
  durationSec: number;
  delaySec: number;
}

const SYSTEM_TOKEN_POOL = [
  '0xA7F3',
  'TLS 1.3',
  'AES-256',
  'PORT 443',
  'HASH:OK',
  'AUTH:20',
  'DHAKA-01',
  'SYN/ACK',
] as const;

export function buildFloatingSystemTokens(): FloatingCodeToken[] {
  return SYSTEM_TOKEN_POOL.map((text, idx) => ({
    id: idx,
    text,
    leftPercent: 6 + ((idx * 13) % 86),
    topPercent: 12 + ((idx * 17) % 74),
    durationSec: 12 + (idx % 4) * 2.5,
    delaySec: (idx % 5) * 0.8,
  }));
}

export interface GoldSparkleParticle {
  id: number;
  leftPercent: number;
  bottomPercent: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftX: number;
}

export function buildGoldSparkles(count: number = 14): GoldSparkleParticle[] {
  const safeCount = Math.max(0, Math.min(24, Math.floor(count)));
  return Array.from({ length: safeCount }, (_, i) => ({
    id: i,
    leftPercent: 8 + ((i * 7.1) % 84),
    bottomPercent: 4 + ((i * 19) % 58),
    sizePx: 4 + (i % 3) * 2,
    durationSec: 2.6 + (i % 4) * 0.55,
    delaySec: (i % 6) * 0.35,
    driftX: ((i % 5) - 2) * 8,
  }));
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

export function formatTitleBarClock(date: Date): string {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return '00:00:00';
  }
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function triggerGentleHaptic(pattern: number | number[] = 18): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return false;
  }
  try {
    return Boolean(navigator.vibrate(pattern));
  } catch {
    return false;
  }
}
