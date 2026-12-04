import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAGAZINE_PALETTE,
  computeDaysSinceDate,
  countWordsInLines,
  createBackCoverGoldDust,
  createHeartPetalBursts,
  getMagazinePageTheme,
  getSpreadKeyForPage,
  isAllowedMagazineAsset,
  isAssetVisibleForViewport,
  truncateLetterLinesToMaxWords,
} from './magazineVisuals';

test('magazine palette follows exact 18-page color rhythm', () => {
  assert.equal(getMagazinePageTheme(1).tone, 'burgundy');
  assert.equal(getMagazinePageTheme(1).bgHex, MAGAZINE_PALETTE.burgundy);

  for (const p of [2, 3, 4, 5, 8, 9, 16, 17]) {
    assert.equal(getMagazinePageTheme(p).tone, 'cream', `page ${p} should be cream`);
  }

  for (const p of [6, 7, 10, 11, 12, 13]) {
    assert.equal(getMagazinePageTheme(p).tone, 'kraft', `page ${p} should be kraft`);
  }

  for (const p of [14, 15]) {
    assert.equal(getMagazinePageTheme(p).tone, 'wine', `page ${p} should be deep wine`);
  }

  assert.equal(getMagazinePageTheme(18).tone, 'black');
});

test('spine shadow side matches left/right pages and omits covers', () => {
  assert.equal(getMagazinePageTheme(1).spineSide, 'none');
  assert.equal(getMagazinePageTheme(18).spineSide, 'none');
  assert.equal(getMagazinePageTheme(4).spineSide, 'right');
  assert.equal(getMagazinePageTheme(5).spineSide, 'left');
});

test('forbidden sticker keywords are rejected while valid editorial assets pass', () => {
  assert.equal(isAllowedMagazineAsset('/cover/flower-br.png'), true);
  assert.equal(isAllowedMagazineAsset('/birthday/vinyl-heart.png'), true);
  assert.equal(isAllowedMagazineAsset('/birthday/gem-heart.png'), true);
  assert.equal(isAllowedMagazineAsset('/birthday/cat-happy.png'), false);
  assert.equal(isAllowedMagazineAsset('/birthday/cake-lit.png'), false);
  assert.equal(isAllowedMagazineAsset('/birthday/bunnies.png'), false);
  assert.equal(isAllowedMagazineAsset('/birthday/cocktail.png'), false);
  assert.equal(isAllowedMagazineAsset('/birthday/firework.png'), false);
  assert.equal(isAllowedMagazineAsset('/birthday/streamers.png'), false);
  assert.equal(isAllowedMagazineAsset('/birthday/doll.png'), false);
  assert.equal(isAllowedMagazineAsset('/birthday/dogs.png'), false);
});

test('spread keys and mobile secondary-asset hiding work cleanly', () => {
  assert.equal(getSpreadKeyForPage(1), 'p01');
  assert.equal(getSpreadKeyForPage(2), 'p02-03');
  assert.equal(getSpreadKeyForPage(3), 'p02-03');
  assert.equal(getSpreadKeyForPage(14), 'p14-15');
  assert.equal(getSpreadKeyForPage(15), 'p14-15');
  assert.equal(getSpreadKeyForPage(18), 'p18');

  assert.equal(isAssetVisibleForViewport({ hideOnMobile: true }, false), true);
  assert.equal(isAssetVisibleForViewport({ hideOnMobile: true }, true), false);
  assert.equal(isAssetVisibleForViewport({ hideOnMobile: false }, true), true);
});

test('truncateLetterLinesToMaxWords preserves paragraph gaps and enforces 110-word cap', () => {
  const shortLines = ['Dear Sweety,', '', 'You shine bright every day.'];
  assert.deepEqual(truncateLetterLinesToMaxWords(shortLines, 110), shortLines);
  assert.equal(countWordsInLines(shortLines), 7);

  const manyWords = Array.from({ length: 130 }, (_, i) => `word${i + 1}`).join(' ');
  const capped = truncateLetterLinesToMaxWords(['Hello there,', '', manyWords, 'Trailing'], 110);
  assert.equal(countWordsInLines(capped), 110);
  assert.equal(capped[0], 'Hello there,');
  assert.equal(capped[1], '');
});

test('computeDaysSinceDate calculates exact UTC days and clamps future dates to 0', () => {
  const fixedNow = new Date('2026-03-01T18:30:00Z');
  assert.equal(computeDaysSinceDate('2025-01-01', fixedNow), 424);
  assert.equal(computeDaysSinceDate('2026-03-01', fixedNow), 0);
  assert.equal(computeDaysSinceDate('2027-01-01', fixedNow), 0);
});

test('gold dust and heart-petal bursts stay within requested bounds', () => {
  const dust = createBackCoverGoldDust(20);
  assert.equal(dust.length, 20);
  assert.ok(dust.every((d) => d.leftPct >= 0 && d.leftPct <= 100));

  const bursts = createHeartPetalBursts(15);
  assert.ok(bursts.length >= 12 && bursts.length <= 18);
  assert.ok(bursts.every((b) => b.dy < 0));
});

