import test from 'node:test';
import assert from 'node:assert/strict';
import { BIRTHDAY_PHOTO_ASSETS, computePreloadPercent } from './assetLoader';

test('BIRTHDAY_PHOTO_ASSETS covers all 12 photo paths p1..p12', () => {
  assert.equal(BIRTHDAY_PHOTO_ASSETS.length, 12);
  assert.equal(BIRTHDAY_PHOTO_ASSETS[0], '/photos/p1.jpg');
  assert.equal(BIRTHDAY_PHOTO_ASSETS[11], '/photos/p12.jpg');
});

test('computePreloadPercent bounds and rounds percentage cleanly', () => {
  assert.equal(computePreloadPercent(0, 12), 0);
  assert.equal(computePreloadPercent(6, 12), 50);
  assert.equal(computePreloadPercent(12, 12), 100);
  assert.equal(computePreloadPercent(20, 12), 100);
  assert.equal(computePreloadPercent(0, 0), 100);
});
