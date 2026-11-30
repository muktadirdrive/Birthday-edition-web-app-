import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCountdownBreakdown,
  formatCountdownSegment,
  getNextYearBirthdayTarget,
} from './nextYearCountdown';

test('getNextYearBirthdayTarget returns midnight one calendar year ahead', () => {
  const now = new Date(2026, 10, 29, 14, 35, 10, 250);
  const target = getNextYearBirthdayTarget(now);

  assert.equal(target.getFullYear(), 2027);
  assert.equal(target.getMonth(), 10);
  assert.equal(target.getDate(), 29);
  assert.equal(target.getHours(), 0);
  assert.equal(target.getMinutes(), 0);
  assert.equal(target.getSeconds(), 0);
});

test('computeCountdownBreakdown decomposes remaining duration into d/h/m/s', () => {
  const now = new Date(2026, 10, 29, 2, 41, 42, 0);
  const target = getNextYearBirthdayTarget(now);
  const breakdown = computeCountdownBreakdown(now, target);

  assert.equal(breakdown.days, 364);
  assert.equal(breakdown.hours, 21);
  assert.equal(breakdown.minutes, 18);
  assert.equal(breakdown.seconds, 18);
  assert.ok(breakdown.totalMs > 0);
});

test('computeCountdownBreakdown clamps negative diffs to zero', () => {
  const target = new Date(2026, 0, 1, 0, 0, 0);
  const after = new Date(2026, 0, 2, 5, 0, 0);

  assert.deepEqual(computeCountdownBreakdown(after, target), {
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    totalMs: 0,
  });
});

test('formatCountdownSegment zero-pads single-digit values cleanly', () => {
  assert.equal(formatCountdownSegment(4), '04');
  assert.equal(formatCountdownSegment(21), '21');
  assert.equal(formatCountdownSegment(364, 1), '364');
});
