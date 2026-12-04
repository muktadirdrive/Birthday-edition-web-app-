import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ONES_ODOMETER_DIGITS,
  TENS_ODOMETER_DIGITS,
  computeParallaxOffset,
  computeSvgPhotoTransform,
  createGoldDustParticles,
  hasDebugParam,
  hasDevPreviewParam,
} from './introSequence';

test('createGoldDustParticles generates bounded desktop and mobile particle counts with valid sizes and opacities', () => {
  const desktop = createGoldDustParticles(40);
  const mobile = createGoldDustParticles(20);

  assert.equal(desktop.length, 40);
  assert.equal(mobile.length, 20);

  for (const p of desktop) {
    assert.ok(p.radius >= 1 && p.radius <= 3);
    assert.ok(p.opacity >= 0.2 && p.opacity <= 0.6);
    assert.ok(p.xRatio >= 0 && p.xRatio <= 1);
    assert.ok(p.yRatio >= 0 && p.yRatio <= 1);
  }
});

test('hasDevPreviewParam only enables PREVIEW when ?dev=1 is present', () => {
  assert.equal(hasDevPreviewParam(''), false);
  assert.equal(hasDevPreviewParam('?scene=intro'), false);
  assert.equal(hasDevPreviewParam('?dev=0'), false);
  assert.equal(hasDevPreviewParam('?dev=1'), true);
  assert.equal(hasDevPreviewParam('?scene=intro&dev=1'), true);
});

test('hasDebugParam only enables face-target overlay when ?debug=1 is present', () => {
  assert.equal(hasDebugParam(''), false);
  assert.equal(hasDebugParam('?dev=1'), false);
  assert.equal(hasDebugParam('?debug=0'), false);
  assert.equal(hasDebugParam('?debug=1'), true);
  assert.equal(hasDebugParam('?dev=1&debug=1'), true);
});

test('computeParallaxOffset clamps cursor coordinates cleanly to +/- maxOffsetPx', () => {
  assert.equal(computeParallaxOffset(-2, 12), -12);
  assert.equal(computeParallaxOffset(2, 12), 12);
  assert.equal(computeParallaxOffset(0.5, 6), 3);
});

test('computeSvgPhotoTransform centers scaling and applies percentage offsets', () => {
  const transform = computeSvgPhotoTransform(600, 420, 1.15, -25, 2);
  assert.equal(
    transform,
    'translate(150.00 218.40) scale(1.15) translate(-300.00 -210.00)'
  );
});

test('odometer reels start at 00 and end at 20', () => {
  assert.equal(TENS_ODOMETER_DIGITS[0], '0');
  assert.equal(TENS_ODOMETER_DIGITS[TENS_ODOMETER_DIGITS.length - 1], '2');
  assert.equal(ONES_ODOMETER_DIGITS[0], '0');
  assert.equal(ONES_ODOMETER_DIGITS[ONES_ODOMETER_DIGITS.length - 1], '0');
  assert.equal(ONES_ODOMETER_DIGITS.length, 21);
});
