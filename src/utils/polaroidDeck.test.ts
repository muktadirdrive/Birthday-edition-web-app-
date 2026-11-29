import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCATTERED_POLAROIDS,
  computeRotatedCardAngle,
  getNextAutoFlipIndex,
} from './polaroidDeck';

test('SCATTERED_POLAROIDS has 10 cards with rotations within -8 to +8 degrees', () => {
  assert.equal(SCATTERED_POLAROIDS.length, 10);
  for (const card of SCATTERED_POLAROIDS) {
    assert.ok(
      card.rotationDeg >= -8 && card.rotationDeg <= 8,
      `rotation ${card.rotationDeg} out of [-8, 8]`
    );
    assert.ok(card.photo.startsWith('/photos/p'));
  }
});

test('computeRotatedCardAngle keeps angles bounded in [-8, 8]', () => {
  for (const card of SCATTERED_POLAROIDS) {
    const toggled = computeRotatedCardAngle(card.rotationDeg, 1);
    assert.ok(toggled >= -8 && toggled <= 8);
  }
});

test('getNextAutoFlipIndex cycles through all cards cleanly', () => {
  assert.equal(getNextAutoFlipIndex(0, 10), 1);
  assert.equal(getNextAutoFlipIndex(9, 10), 0);
});
