import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TOTAL_MAGAZINE_PAGES,
  TOTAL_MAGAZINE_SHEETS,
  formatMagazineIndicator,
  getBookCenterOffsetPercent,
  getNextTurnedSheets,
  getPrevTurnedSheets,
  getSheetForPage,
  getSheetZIndex,
  getVisibleSpread,
} from './magazineBook';

test('magazine has 18 pages across 9 physical sheets', () => {
  assert.equal(TOTAL_MAGAZINE_PAGES, 18);
  assert.equal(TOTAL_MAGAZINE_SHEETS, 9);
});

test('visible spreads map cleanly from front cover to back cover', () => {
  assert.deepEqual(getVisibleSpread(0), { leftPage: null, rightPage: 1 });
  assert.deepEqual(getVisibleSpread(1), { leftPage: 2, rightPage: 3 });
  assert.deepEqual(getVisibleSpread(4), { leftPage: 8, rightPage: 9 });
  assert.deepEqual(getVisibleSpread(8), { leftPage: 16, rightPage: 17 });
  assert.deepEqual(getVisibleSpread(9), { leftPage: 18, rightPage: null });
});

test('page indicator formats cover, spreads, back cover, and mobile single-page mode', () => {
  assert.equal(formatMagazineIndicator(0, false, 1), '1 / 18');
  assert.equal(formatMagazineIndicator(1, false, 2), '2 - 3 / 18');
  assert.equal(formatMagazineIndicator(7, false, 14), '14 - 15 / 18');
  assert.equal(formatMagazineIndicator(9, false, 18), '18 / 18');
  assert.equal(formatMagazineIndicator(0, true, 6), '6 / 18');
});

test('sheet navigation clamps between 0 and 9 and maps TOC pages properly', () => {
  assert.equal(getPrevTurnedSheets(0), 0);
  assert.equal(getNextTurnedSheets(9), 9);
  assert.equal(getNextTurnedSheets(2), 3);
  assert.equal(getSheetForPage(1), 0);
  assert.equal(getSheetForPage(4), 2);
  assert.equal(getSheetForPage(14), 7);
  assert.equal(getSheetForPage(18), 9);
});

test('book centering offset and flipping z-index prioritize active flipping leaf', () => {
  assert.equal(getBookCenterOffsetPercent(0), -25);
  assert.equal(getBookCenterOffsetPercent(3), 0);
  assert.equal(getBookCenterOffsetPercent(9), 25);

  const activeZ = getSheetZIndex(2, 2, 2);
  const staticRightZ = getSheetZIndex(3, 2, 2);
  const staticLeftZ = getSheetZIndex(1, 2, 2);
  assert.ok(activeZ > staticRightZ && activeZ > staticLeftZ);
});
