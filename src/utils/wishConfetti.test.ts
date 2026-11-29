import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WISH_CONFETTI_COLORS,
  buildWishConfettiBursts,
  canSubmitWish,
  normalizeWishText,
} from './wishConfetti';

test('normalizeWishText and canSubmitWish validate non-empty wishes cleanly', () => {
  assert.equal(normalizeWishText('   Happy   20th   Sweety!  '), 'Happy 20th Sweety!');
  assert.equal(canSubmitWish('   '), false);
  assert.equal(canSubmitWish(''), false);
  assert.equal(canSubmitWish('Wishing you endless joy'), true);
});

test('buildWishConfettiBursts returns celebratory gold/rose bursts and respects reduced motion', () => {
  const bursts = buildWishConfettiBursts(false);
  assert.equal(bursts.length, 3);
  for (const burst of bursts) {
    assert.ok((burst.particleCount ?? 0) > 0);
    assert.equal(burst.disableForReducedMotion, true);
    assert.deepEqual(burst.colors, WISH_CONFETTI_COLORS);
  }

  assert.deepEqual(buildWishConfettiBursts(true), []);
});
