import test from 'node:test';
import assert from 'node:assert/strict';
import { BIRTHDAY_PHOTO_ASSETS, computePreloadPercent } from './assetLoader';

test('BIRTHDAY_PHOTO_ASSETS covers all 17 unique active photo paths with no duplicates', () => {
  assert.equal(BIRTHDAY_PHOTO_ASSETS.length, 17);
  assert.equal(new Set(BIRTHDAY_PHOTO_ASSETS).size, 17);
  assert.equal(BIRTHDAY_PHOTO_ASSETS[0], '/photos/p1.jpg');
  assert.equal(
    BIRTHDAY_PHOTO_ASSETS[16],
    '/assets/aistudio/733810519_122119246118808870_4806572910990244745_n_20441cd5.jpg'
  );
});

test('computePreloadPercent bounds and rounds percentage cleanly', () => {
  assert.equal(computePreloadPercent(0, 12), 0);
  assert.equal(computePreloadPercent(6, 12), 50);
  assert.equal(computePreloadPercent(12, 12), 100);
  assert.equal(computePreloadPercent(20, 12), 100);
  assert.equal(computePreloadPercent(0, 0), 100);
});
