import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FRIENDSHIP_MILESTONES,
  clampScrubProgress,
  getMilestoneIndexFromProgress,
  getProgressFromMilestoneIndex,
} from './friendshipTimeline';

test('FRIENDSHIP_MILESTONES contains 5 ordered milestones ending on Chapter 20', () => {
  assert.equal(FRIENDSHIP_MILESTONES.length, 5);
  assert.equal(FRIENDSHIP_MILESTONES[0].step, 1);
  assert.equal(FRIENDSHIP_MILESTONES[4].step, 5);
  assert.ok(FRIENDSHIP_MILESTONES[4].era.includes('20'));
});

test('clampScrubProgress bounds values cleanly to [0, 100]', () => {
  assert.equal(clampScrubProgress(-15), 0);
  assert.equal(clampScrubProgress(42.6), 43);
  assert.equal(clampScrubProgress(140), 100);
  assert.equal(clampScrubProgress(Number.NaN), 0);
});

test('getMilestoneIndexFromProgress and getProgressFromMilestoneIndex round-trip across milestones', () => {
  const total = FRIENDSHIP_MILESTONES.length;
  assert.equal(getMilestoneIndexFromProgress(0, total), 0);
  assert.equal(getMilestoneIndexFromProgress(25, total), 1);
  assert.equal(getMilestoneIndexFromProgress(50, total), 2);
  assert.equal(getMilestoneIndexFromProgress(75, total), 3);
  assert.equal(getMilestoneIndexFromProgress(100, total), 4);

  assert.equal(getProgressFromMilestoneIndex(0, total), 0);
  assert.equal(getProgressFromMilestoneIndex(2, total), 50);
  assert.equal(getProgressFromMilestoneIndex(4, total), 100);
});
