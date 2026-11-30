import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SURPRISE_SLIDES,
  canClickProgressDot,
  computeStageScale,
  getSlideArrowRules,
  giftIdToSlide,
  interpolateTemplateLines,
  isChromaKeyPixel,
} from './birthdaySurpriseLogic';

test('SURPRISE_SLIDES defines all 9 slides in exact order', () => {
  assert.equal(SURPRISE_SLIDES.length, 9);
  assert.deepEqual(
    SURPRISE_SLIDES.map((s) => `${s.index}:${s.name}`),
    [
      '1:intro',
      '2:candles',
      '3:happyBirthday',
      '4:accept',
      '5:tryAgain',
      '6:chooseGift',
      '7:giftLetter',
      '8:giftFlowers',
      '9:giftJournal',
    ]
  );
});

test('getSlideArrowRules enforces candle-click gate and hidden-arrow slides', () => {
  const s1 = getSlideArrowRules(1, false);
  assert.equal(s1.showRightArrow, true);
  assert.equal(s1.rightDisabled, false);
  assert.equal(s1.leftDisabled, true);

  const s2Locked = getSlideArrowRules(2, false);
  assert.equal(s2Locked.showRightArrow, true);
  assert.equal(s2Locked.rightDisabled, true);

  const s2Unlocked = getSlideArrowRules(2, true);
  assert.equal(s2Unlocked.rightDisabled, false);

  for (const hiddenSlide of [4, 5, 6, 7, 8, 9] as const) {
    const rules = getSlideArrowRules(hiddenSlide, true);
    assert.equal(rules.showLeftArrow, false);
    assert.equal(rules.showRightArrow, false);
  }
});

test('canClickProgressDot only allows navigating to previously visited slides', () => {
  const visited = new Set<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9>([1, 2, 3]);
  assert.equal(canClickProgressDot(1, 3, visited), true);
  assert.equal(canClickProgressDot(3, 3, visited), false);
  assert.equal(canClickProgressDot(6, 3, visited), false);
});

test('giftIdToSlide maps gifts 1/2/3 to slides 7/8/9', () => {
  assert.equal(giftIdToSlide('gift1'), 7);
  assert.equal(giftIdToSlide('gift2'), 8);
  assert.equal(giftIdToSlide('gift3'), 9);
});

test('interpolateTemplateLines replaces recipientName and senderName placeholders', () => {
  const result = interpolateTemplateLines(
    ['My Dearest {recipientName},', 'Forever yours,', '{senderName}'],
    'My Girl Ayshaaa',
    'Your Salman Muktadir'
  );
  assert.deepEqual(result, [
    'My Dearest My Girl Ayshaaa,',
    'Forever yours,',
    'Your Salman Muktadir',
  ]);
});

test('computeStageScale fits 1600x900 stage cleanly without cropping', () => {
  assert.equal(computeStageScale(1600, 900), 1);
  assert.equal(computeStageScale(800, 450), 0.5);
  assert.equal(computeStageScale(390, 844), 390 / 1600);
});

test('isChromaKeyPixel removes magenta & chroma green halos without harming pastel yellow, pink artwork, or tulip green', () => {
  assert.equal(isChromaKeyPixel(255, 0, 255, 255), true);
  assert.equal(isChromaKeyPixel(240, 25, 240, 255), true);
  assert.equal(isChromaKeyPixel(0, 255, 0, 255), true);
  assert.equal(isChromaKeyPixel(20, 210, 25, 255), true);
  // Dark shadow chroma green spill & white-green anti-aliased edge halo
  assert.equal(isChromaKeyPixel(15, 110, 15, 255), true);
  assert.equal(isChromaKeyPixel(155, 235, 155, 255), true);
  // Pale yellow note paper (#FFF4C2) must stay intact
  assert.equal(isChromaKeyPixel(255, 244, 194, 255), false);
  // Hot-pink flower/gem tones must stay intact
  assert.equal(isChromaKeyPixel(235, 110, 180, 255), false);
  // Natural tulip leaf green must stay intact
  assert.equal(isChromaKeyPixel(95, 165, 65, 255), false);
  // Already transparent pixels return false
  assert.equal(isChromaKeyPixel(0, 255, 0, 0), false);
});
