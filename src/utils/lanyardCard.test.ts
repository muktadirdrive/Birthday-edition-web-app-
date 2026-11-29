import test from 'node:test';
import assert from 'node:assert/strict';
import { computePendulumTilt, getFlipAriaLabel } from './lanyardCard';

test('computePendulumTilt maps horizontal drag to bounded opposing tilt degrees', () => {
  assert.equal(computePendulumTilt(0), 0);
  assert.equal(computePendulumTilt(180), -16);
  assert.equal(computePendulumTilt(-180), 16);
  assert.equal(computePendulumTilt(500), -16);
  assert.equal(computePendulumTilt(NaN), 0);
});

test('getFlipAriaLabel switches cleanly between Show back and Show front', () => {
  assert.equal(getFlipAriaLabel(false), 'Show back');
  assert.equal(getFlipAriaLabel(true), 'Show front');
});
