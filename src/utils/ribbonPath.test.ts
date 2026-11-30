import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HERO_FLOATING_POLAROIDS,
  RIBBON_TILES,
  clampRotationAngle,
  createHeroBubbles,
  getEdgeFadeOpacity,
  getHeroPolaroidById,
  getNormalizedTileOffset,
  toggleHeroPolaroidSelection,
} from './ribbonPath';

test('getNormalizedTileOffset spaces tiles evenly in [0, 1)', () => {
  const count = RIBBON_TILES.length;
  const offsets = RIBBON_TILES.map((_, i) => getNormalizedTileOffset(0.25, i, count));
  for (const offset of offsets) {
    assert.ok(offset >= 0 && offset < 1);
  }
  assert.equal(Number(offsets[0].toFixed(2)), 0.25);
  assert.equal(Number(offsets[5].toFixed(2)), 0.75);
});

test('getEdgeFadeOpacity smoothly fades entry and exit ends', () => {
  assert.equal(getEdgeFadeOpacity(0), 0);
  assert.equal(getEdgeFadeOpacity(1), 0);
  assert.equal(getEdgeFadeOpacity(0.5), 1);
  assert.ok(getEdgeFadeOpacity(0.04) > 0 && getEdgeFadeOpacity(0.04) < 1);
  assert.ok(getEdgeFadeOpacity(0.96) > 0 && getEdgeFadeOpacity(0.96) < 1);
});

test('clampRotationAngle returns bounded tilt angle', () => {
  const angle = clampRotationAngle(10, 10, -5);
  assert.ok(angle >= -25 && angle <= 25);
});

test('createHeroBubbles creates bounded semi-transparent circular bubbles', () => {
  const bubbles = createHeroBubbles(14);
  assert.equal(bubbles.length, 14);
  for (const bubble of bubbles) {
    assert.ok(bubble.leftPercent >= 4 && bubble.leftPercent <= 94);
    assert.ok(bubble.sizePx >= 24 && bubble.sizePx <= 78);
    assert.ok(bubble.durationSec >= 11);
    assert.ok(bubble.peakOpacity > 0 && bubble.peakOpacity <= 0.85);
    assert.ok(bubble.glowShadow.includes('rgba('));
  }
});

test('HERO_FLOATING_POLAROIDS provides distinct Sweety frames with heartfelt captions', () => {
  assert.equal(HERO_FLOATING_POLAROIDS.length, 5);
  const ids = new Set(HERO_FLOATING_POLAROIDS.map((item) => item.id));
  assert.equal(ids.size, 5);
  for (const frame of HERO_FLOATING_POLAROIDS) {
    assert.ok(frame.photo.startsWith('/photos/p'));
    assert.ok(frame.title.trim().length > 0);
    assert.ok(frame.caption.trim().length >= 20);
    assert.ok(frame.topPercent >= 10 && frame.topPercent <= 85);
    assert.ok(frame.leftPercent >= 4 && frame.leftPercent <= 90);
  }
});

test('toggleHeroPolaroidSelection toggles active Polaroid and resolves caption details', () => {
  assert.equal(toggleHeroPolaroidSelection(null, 'fp-1'), 'fp-1');
  assert.equal(toggleHeroPolaroidSelection('fp-1', 'fp-1'), null);
  assert.equal(toggleHeroPolaroidSelection('fp-1', 'fp-3'), 'fp-3');

  const found = getHeroPolaroidById('fp-2');
  assert.equal(found?.title, 'Easy Joy');
  assert.equal(getHeroPolaroidById('missing'), null);
  assert.equal(getHeroPolaroidById(null), null);
});

