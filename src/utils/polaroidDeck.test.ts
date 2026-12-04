import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LONG_PRESS_MOVE_THRESHOLD_PX,
  SCATTERED_POLAROIDS,
  computeRotatedCardAngle,
  getNextAutoFlipIndex,
  getPolaroidMemoryById,
  hasExceededDragThreshold,
} from './polaroidDeck';

test('SCATTERED_POLAROIDS has 10 unique cards with rotations within -8 to +8 degrees and memory details', () => {
  assert.equal(SCATTERED_POLAROIDS.length, 10);
  assert.equal(new Set(SCATTERED_POLAROIDS.map((c) => c.photo)).size, 10);
  for (const card of SCATTERED_POLAROIDS) {
    assert.ok(
      card.rotationDeg >= -8 && card.rotationDeg <= 8,
      `rotation ${card.rotationDeg} out of [-8, 8]`
    );
    assert.ok(
      card.photo.startsWith('/photos/') || card.photo.startsWith('/assets/aistudio/'),
      `unexpected photo path ${card.photo}`
    );
    assert.ok(card.alt.trim().length > 15);
    assert.ok(card.memoryDate.trim().length > 0);
    assert.ok(card.memoryStory.trim().length > 10);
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

test('hasExceededDragThreshold detects pointer drift beyond movement tolerance', () => {
  assert.equal(
    hasExceededDragThreshold({ x: 100, y: 100 }, { x: 103, y: 104 }),
    false
  );
  assert.equal(
    hasExceededDragThreshold(
      { x: 100, y: 100 },
      { x: 100 + LONG_PRESS_MOVE_THRESHOLD_PX + 2, y: 100 }
    ),
    true
  );
});

test('getPolaroidMemoryById resolves matching card or returns null', () => {
  const found = getPolaroidMemoryById('p3');
  assert.ok(found);
  assert.equal(found.caption, 'Sunshine ☀️');
  assert.ok(found.memoryDate.includes('Mar 24'));
  assert.equal(getPolaroidMemoryById('unknown'), null);
  assert.equal(getPolaroidMemoryById(null), null);
});
