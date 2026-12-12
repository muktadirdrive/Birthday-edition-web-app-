import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_STALL_DURATION_MS,
  INITIAL_STALL_PERCENT,
  SCAN_DURATION_MS,
  SECURITY_CHECK_COPY,
  TYPEWRITER_CHAR_MS,
  computeScanProgress,
  computeStalledProgress,
  computeTypewriterSlice,
  formatHudTimestamp,
  getActiveScanLine,
  getScanLineIndex,
} from './securityCheck';

test('SECURITY_CHECK_COPY matches required alert, denied, scan, and granted messages', () => {
  assert.equal(SECURITY_CHECK_COPY.windowTitle, 'SECURITY ALERT');
  assert.equal(SECURITY_CHECK_COPY.priorityChip, 'PRIORITY: HIGH');
  assert.equal(
    SECURITY_CHECK_COPY.alertBadge,
    'SECURITY ALERT • IDENTITY VERIFICATION REQUIRED'
  );
  assert.equal(
    SECURITY_CHECK_COPY.alertHeadline,
    'Unusual activity detected on this page.'
  );
  assert.equal(
    SECURITY_CHECK_COPY.alertSubtext,
    'A special 20th birthday event has been triggered for one authorized user. Please confirm your identity to continue.'
  );
  assert.equal(SECURITY_CHECK_COPY.questionLine, 'Are you Aysha Siddika?');
  assert.equal(SECURITY_CHECK_COPY.yesButton, "Yes, it's me");
  assert.equal(SECURITY_CHECK_COPY.noButton, "No, I'm someone else");
  assert.equal(
    SECURITY_CHECK_COPY.deniedHeadline,
    'ACCESS DENIED. Suspicious user detected.'
  );
  assert.equal(
    SECURITY_CHECK_COPY.deniedSubtext,
    "Please try again, we know it's you."
  );
  assert.equal(SECURITY_CHECK_COPY.retryButton, 'Retry verification');
  assert.deepEqual(SECURITY_CHECK_COPY.scanLines, [
    'Scanning face...',
    'Matching records...',
    'Identity confirmed',
  ]);
  assert.equal(
    SECURITY_CHECK_COPY.grantedHeadline,
    'ACCESS GRANTED, Welcome, Aysha'
  );
});

test('computeTypewriterSlice types headline then subtext sequentially at 25ms/char', () => {
  const headline = 'Hello';
  const subtext = 'World';

  const start = computeTypewriterSlice(headline, subtext, 0, TYPEWRITER_CHAR_MS);
  assert.equal(start.typedHeadline, '');
  assert.equal(start.typedSubtext, '');
  assert.equal(start.isComplete, false);

  const mid = computeTypewriterSlice(headline, subtext, 125, TYPEWRITER_CHAR_MS);
  assert.equal(mid.typedHeadline, 'Hello');
  assert.equal(mid.headlineDone, true);
  assert.equal(mid.typedSubtext, '');

  const done = computeTypewriterSlice(headline, subtext, 300, TYPEWRITER_CHAR_MS);
  assert.equal(done.typedHeadline, 'Hello');
  assert.equal(done.typedSubtext, 'World');
  assert.equal(done.isComplete, true);
});

test('computeStalledProgress smoothly reaches and stalls at 85%', () => {
  assert.equal(computeStalledProgress(0), 0);
  const mid = computeStalledProgress(INITIAL_STALL_DURATION_MS / 2);
  assert.ok(mid > 40 && mid < INITIAL_STALL_PERCENT);
  assert.equal(computeStalledProgress(INITIAL_STALL_DURATION_MS), INITIAL_STALL_PERCENT);
  assert.equal(computeStalledProgress(5000), INITIAL_STALL_PERCENT);
});

test('computeScanProgress clamps cleanly between 0 and 100 over 1.5 seconds', () => {
  assert.equal(SCAN_DURATION_MS, 1500);
  assert.equal(computeScanProgress(-100, SCAN_DURATION_MS), 0);
  assert.equal(computeScanProgress(0, SCAN_DURATION_MS), 0);
  assert.equal(computeScanProgress(750, SCAN_DURATION_MS), 50);
  assert.equal(computeScanProgress(1500, SCAN_DURATION_MS), 100);
  assert.equal(computeScanProgress(2500, SCAN_DURATION_MS), 100);
});

test('getScanLineIndex and getActiveScanLine rotate through all three scan lines evenly', () => {
  assert.equal(getScanLineIndex(0, SCAN_DURATION_MS), 0);
  assert.equal(getActiveScanLine(200, SCAN_DURATION_MS), 'Scanning face...');
  assert.equal(getScanLineIndex(600, SCAN_DURATION_MS), 1);
  assert.equal(getActiveScanLine(750, SCAN_DURATION_MS), 'Matching records...');
  assert.equal(getScanLineIndex(1200, SCAN_DURATION_MS), 2);
  assert.equal(getActiveScanLine(1500, SCAN_DURATION_MS), 'Identity confirmed');
});

test('formatHudTimestamp renders clean padded UTC time string', () => {
  const sample = new Date('2026-12-12T08:05:09Z');
  assert.equal(formatHudTimestamp(sample), '08:05:09 UTC');
});
