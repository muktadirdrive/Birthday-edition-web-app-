import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BIOMETRIC_HOLD_DURATION_MS,
  INITIAL_STALL_DURATION_MS,
  INITIAL_STALL_PERCENT,
  SECURITY_CHECK_COPY,
  TYPEWRITER_CHAR_MS,
  buildFloatingSystemTokens,
  buildGoldSparkles,
  computeBiometricProgress,
  computeStalledProgress,
  computeTypewriterSequence,
  formatHudTimestamp,
  formatTitleBarClock,
  getVisibleTerminalLines,
  triggerGentleHaptic,
} from './securityCheck';

test('SECURITY_CHECK_COPY matches all requested Screen 1, 2, and 3 strings', () => {
  assert.equal(SECURITY_CHECK_COPY.windowTitle, 'SECURITY CHECKPOINT');
  assert.equal(SECURITY_CHECK_COPY.priorityChip, 'PRIORITY: HIGH');
  assert.equal(SECURITY_CHECK_COPY.caseTag, 'CASE #20 · AYSHA-EDITION');
  assert.equal(SECURITY_CHECK_COPY.hudChannel, 'SECURE CHANNEL // ENCRYPTED');
  assert.equal(SECURITY_CHECK_COPY.hudSession, 'SESSION ID: 20-0X-A7F3');
  assert.equal(SECURITY_CHECK_COPY.hudNode, 'NODE: DHAKA-01');

  assert.equal(
    SECURITY_CHECK_COPY.alertBadge,
    'SECURITY ALERT • IDENTITY VERIFICATION REQUIRED'
  );
  assert.equal(SECURITY_CHECK_COPY.alertHeading, 'RESTRICTED ZONE');
  assert.equal(SECURITY_CHECK_COPY.alertSubheading, "Aysha's 20th Birthday");
  assert.equal(
    SECURITY_CHECK_COPY.alertBody,
    'Only one authorized person may proceed. Identity verification required.'
  );
  assert.deepEqual(
    SECURITY_CHECK_COPY.dataTable.map((row) => `${row.label}: ${row.value}`),
    [
      'Case ID: BD-2026-0020',
      'Authorized users: 1',
      'Threat level: Dangerously cute',
      'Access: PENDING',
    ]
  );
  assert.equal(SECURITY_CHECK_COPY.verifyingLabel, 'Verifying identity...');
  assert.equal(SECURITY_CHECK_COPY.questionLine, 'Are you Aysha?');
  assert.equal(SECURITY_CHECK_COPY.yesButton, "Yes, I'm Aysha");
  assert.equal(SECURITY_CHECK_COPY.noButton, "No, I'm someone else");
  assert.equal(
    SECURITY_CHECK_COPY.footerNoticePrimary,
    'Friendly system check. No virus, only love. 🔒'
  );
  assert.equal(
    SECURITY_CHECK_COPY.footerNoticeSecondary,
    'Unauthorized access will be reported to the Birthday Authority.'
  );
  assert.equal(
    SECURITY_CHECK_COPY.deniedBannerTitle,
    'ACCESS DENIED. Suspicious user detected. Lying will upset the moon 🌙'
  );
  assert.equal(
    SECURITY_CHECK_COPY.deniedBannerSubtext,
    "Please try again, we know it's you."
  );

  assert.equal(SECURITY_CHECK_COPY.biometricTitle, 'BIOMETRIC VERIFICATION');
  assert.equal(SECURITY_CHECK_COPY.biometricPrompt, 'Press and hold to verify');
  assert.equal(SECURITY_CHECK_COPY.biometricEarlyReleasePrompt, 'Hold a little longer 😌');
  assert.deepEqual(SECURITY_CHECK_COPY.biometricLines, [
    '> Scanning smile... dangerous',
    '> Cuteness detected. Server crashing...',
    '> Drama level: 9999%',
    '> Identity match: 100%',
  ]);

  assert.equal(SECURITY_CHECK_COPY.grantedStatus, 'ACCESS GRANTED');
  assert.equal(SECURITY_CHECK_COPY.grantedWelcome, 'Welcome, Aysha 👑');
  assert.equal(SECURITY_CHECK_COPY.enterButton, 'Enter');
});

test('computeTypewriterSequence types heading, subheading, and body sequentially at 25ms/char', () => {
  const heading = 'ABCD';
  const subheading = 'EFGH';
  const body = 'IJKL';

  const t0 = computeTypewriterSequence(heading, subheading, body, 0, TYPEWRITER_CHAR_MS);
  assert.equal(t0.typedHeading, '');
  assert.equal(t0.typedSubheading, '');
  assert.equal(t0.typedBody, '');
  assert.equal(t0.isComplete, false);

  const tMid = computeTypewriterSequence(heading, subheading, body, 150, TYPEWRITER_CHAR_MS);
  assert.equal(tMid.typedHeading, 'ABCD');
  assert.equal(tMid.headingDone, true);
  assert.equal(tMid.typedSubheading, 'EF');
  assert.equal(tMid.subheadingDone, false);
  assert.equal(tMid.typedBody, '');

  const tDone = computeTypewriterSequence(heading, subheading, body, 400, TYPEWRITER_CHAR_MS);
  assert.equal(tDone.typedHeading, 'ABCD');
  assert.equal(tDone.typedSubheading, 'EFGH');
  assert.equal(tDone.typedBody, 'IJKL');
  assert.equal(tDone.isComplete, true);
});

test('computeStalledProgress smoothly reaches and stalls at 85%', () => {
  assert.equal(computeStalledProgress(0), 0);
  const mid = computeStalledProgress(INITIAL_STALL_DURATION_MS / 2);
  assert.ok(mid > 40 && mid < INITIAL_STALL_PERCENT);
  assert.equal(computeStalledProgress(INITIAL_STALL_DURATION_MS), INITIAL_STALL_PERCENT);
  assert.equal(computeStalledProgress(6000), INITIAL_STALL_PERCENT);
});

test('computeBiometricProgress scales cleanly over 2.5 seconds and reveals terminal lines sequentially', () => {
  assert.equal(BIOMETRIC_HOLD_DURATION_MS, 2500);
  assert.equal(computeBiometricProgress(0), 0);
  assert.equal(computeBiometricProgress(-50), 0);
  assert.equal(computeBiometricProgress(1250), 50);
  assert.equal(computeBiometricProgress(2500), 100);
  assert.equal(computeBiometricProgress(4000), 100);

  assert.deepEqual(getVisibleTerminalLines(0), []);
  assert.deepEqual(getVisibleTerminalLines(10), ['> Scanning smile... dangerous']);
  assert.deepEqual(getVisibleTerminalLines(40), [
    '> Scanning smile... dangerous',
    '> Cuteness detected. Server crashing...',
  ]);
  assert.deepEqual(getVisibleTerminalLines(65), [
    '> Scanning smile... dangerous',
    '> Cuteness detected. Server crashing...',
    '> Drama level: 9999%',
  ]);
  assert.deepEqual(getVisibleTerminalLines(100), [
    '> Scanning smile... dangerous',
    '> Cuteness detected. Server crashing...',
    '> Drama level: 9999%',
    '> Identity match: 100%',
  ]);
});

test('floating tokens, gold sparkles, clocks, and haptic helper stay well-bounded', () => {
  const tokens = buildFloatingSystemTokens();
  assert.equal(tokens.length, 8);
  assert.ok(tokens.every((t) => t.leftPercent >= 0 && t.leftPercent <= 100));

  const sparkles = buildGoldSparkles(12);
  assert.equal(sparkles.length, 12);
  assert.ok(sparkles.every((s) => s.sizePx >= 4 && s.durationSec > 0));

  const sample = new Date('2026-12-12T08:05:09Z');
  assert.equal(formatHudTimestamp(sample), '08:05:09 UTC');
  assert.match(formatTitleBarClock(sample), /^\d{2}:\d{2}:\d{2}$/);
  assert.equal(triggerGentleHaptic(18), false);
});
