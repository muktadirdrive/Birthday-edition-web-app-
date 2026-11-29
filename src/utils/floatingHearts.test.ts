import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createAmbientFloatingHearts,
  getAmbientHeartOpacityScale,
  getAmbientHeartPalette,
  isDarkBackgroundScene,
} from './floatingHearts';

test('createAmbientFloatingHearts generates bounded subtle heart configurations', () => {
  const hearts = createAmbientFloatingHearts(14);
  assert.equal(hearts.length, 14);

  for (const heart of hearts) {
    assert.ok(heart.leftPercent >= 4 && heart.leftPercent <= 95);
    assert.ok(heart.sizePx >= 11 && heart.sizePx <= 19);
    assert.ok(heart.durationSec >= 11.5 && heart.durationSec <= 20);
    assert.ok(heart.baseOpacity > 0 && heart.baseOpacity <= 0.35);
    assert.ok(heart.delaySec >= 0);
  }

  // First hearts start quickly after initial user interaction
  assert.ok(hearts[0].delaySec === 0);
  assert.ok(hearts[1].delaySec < 0.5);
});

test('createAmbientFloatingHearts clamps requested count safely', () => {
  assert.equal(createAmbientFloatingHearts(-4).length, 0);
  assert.equal(createAmbientFloatingHearts(99).length, 28);
});

test('scene palette and opacity scale adapt cleanly between light and dark scenes', () => {
  assert.equal(isDarkBackgroundScene('intro'), true);
  assert.equal(isDarkBackgroundScene('collage'), true);
  assert.equal(isDarkBackgroundScene('chat'), true);
  assert.equal(isDarkBackgroundScene('hero'), false);
  assert.equal(isDarkBackgroundScene('idcard'), false);

  assert.notDeepEqual(
    getAmbientHeartPalette('intro'),
    getAmbientHeartPalette('hero')
  );
  assert.ok(getAmbientHeartOpacityScale('hero') < getAmbientHeartOpacityScale('intro'));
});
