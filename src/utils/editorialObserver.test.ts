import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEditorialSpreadGroups,
  computeNextSpreadIndex,
  getEditorialRevealTransition,
  resolveActiveSpreadFromRatios,
} from './editorialObserver';

test('buildEditorialSpreadGroups builds 10 spreads on desktop and 18 single pages on mobile', () => {
  const desktopGroups = buildEditorialSpreadGroups(false);
  assert.equal(desktopGroups.length, 10);
  assert.deepEqual(desktopGroups[0].pages, [1]);
  assert.deepEqual(desktopGroups[1].pages, [2, 3]);
  assert.deepEqual(desktopGroups[8].pages, [16, 17]);
  assert.deepEqual(desktopGroups[9].pages, [18]);

  const mobileGroups = buildEditorialSpreadGroups(true);
  assert.equal(mobileGroups.length, 18);
  assert.deepEqual(mobileGroups[0].pages, [1]);
  assert.deepEqual(mobileGroups[17].pages, [18]);
});

test('resolveActiveSpreadFromRatios returns spread index with highest intersectionRatio', () => {
  assert.equal(resolveActiveSpreadFromRatios({ 0: 0.25, 1: 0.78, 2: 0.1 }, 0), 1);
  assert.equal(resolveActiveSpreadFromRatios({ 0: 0, 1: 0 }, 3), 3);
});

test('computeNextSpreadIndex clamps spread scrolling safely within bounds', () => {
  assert.equal(computeNextSpreadIndex(0, -1, 10), 0);
  assert.equal(computeNextSpreadIndex(9, 1, 10), 9);
  assert.equal(computeNextSpreadIndex(4, 1, 10), 5);
});

test('getEditorialRevealTransition produces distinct hidden/visible states and honors reduced motion', () => {
  const hiddenPhoto = getEditorialRevealTransition(false, 'photo', 120, false);
  const shownPhoto = getEditorialRevealTransition(true, 'photo', 120, false);
  assert.equal(hiddenPhoto.opacity, 0);
  assert.match(hiddenPhoto.transform, /scale\(0\.965\)/);
  assert.equal(shownPhoto.opacity, 1);
  assert.equal(shownPhoto.transform, 'translate3d(0, 0, 0) scale(1)');

  const reduced = getEditorialRevealTransition(false, 'text', 100, true);
  assert.equal(reduced.opacity, 1);
  assert.equal(reduced.transition, 'none');
});
