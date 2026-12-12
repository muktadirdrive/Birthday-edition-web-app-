import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COVER_STAGE_HEIGHT,
  COVER_STAGE_WIDTH,
  buildTypewriterTimeline,
  computeCoverStageScale,
  computeSeamlessLeatherHeightmap,
  evaluateTypewriterAt,
} from './coverLetter';

test('buildTypewriterTimeline assigns sequential intervals and accounts for blank paragraph pauses', () => {
  const lines = ['Dear Aysha,', '', 'Happy 20th!'];
  const timeline = buildTypewriterTimeline(lines, 40, 150, 240);

  assert.equal(timeline.entries.length, 3);
  assert.equal(timeline.entries[0].startMs, 0);
  assert.equal(timeline.entries[0].endMs, 11 * 40 + 150);
  assert.equal(timeline.entries[1].isBlank, true);
  assert.equal(timeline.entries[1].endMs - timeline.entries[1].startMs, 240);
  assert.equal(timeline.totalDurationMs, 11 * 40 + 150 + 240 + 11 * 40);
});

test('evaluateTypewriterAt progresses character-by-character and completes cleanly', () => {
  const lines = ['Hi,', '', 'Love'];
  const timeline = buildTypewriterTimeline(lines, 40, 100, 200);

  const startSnap = evaluateTypewriterAt(timeline, 0, 40);
  assert.equal(startSnap.visibleLines[0], 'H');
  assert.equal(startSnap.activeLineIndex, 0);
  assert.equal(startSnap.isComplete, false);

  const midSnap = evaluateTypewriterAt(timeline, 85, 40);
  assert.equal(midSnap.visibleLines[0], 'Hi,');
  assert.equal(midSnap.activeLineIndex, 0);

  const endSnap = evaluateTypewriterAt(timeline, timeline.totalDurationMs + 50, 40);
  assert.deepEqual(endSnap.visibleLines, ['Hi,', '', 'Love']);
  assert.equal(endSnap.activeLineIndex, null);
  assert.equal(endSnap.isComplete, true);
});

test('evaluateTypewriterAt slices multi-byte emojis without splitting surrogate pairs', () => {
  const lines = ['Hi 🎂'];
  const timeline = buildTypewriterTimeline(lines, 40, 100, 200);
  const emojiSnap = evaluateTypewriterAt(timeline, 125, 40);
  assert.equal(emojiSnap.visibleLines[0], 'Hi 🎂');
  assert.equal(emojiSnap.isComplete, false);
  const doneSnap = evaluateTypewriterAt(timeline, timeline.totalDurationMs, 40);
  assert.equal(doneSnap.visibleLines[0], 'Hi 🎂');
  assert.equal(doneSnap.isComplete, true);
});

test('computeCoverStageScale fits 16:9 stage cleanly inside landscape viewports without cropping', () => {
  const desktop = computeCoverStageScale(1440, 844);
  assert.ok(Math.abs(desktop.scale - 1440 / COVER_STAGE_WIDTH) < 1e-6);
  assert.ok(COVER_STAGE_HEIGHT * desktop.scale <= 844 + 0.01);

  const ultrawide = computeCoverStageScale(2200, 900);
  assert.equal(ultrawide.scale, 1);
  assert.equal(ultrawide.offsetX, 300);
  assert.equal(ultrawide.offsetY, 0);
});

test('computeSeamlessLeatherHeightmap produces bounded values for 256x256 tile', () => {
  const map = computeSeamlessLeatherHeightmap(128);
  assert.equal(map.length, 128 * 128);
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < map.length; i += 1) {
    if (map[i] < min) min = map[i];
    if (map[i] > max) max = map[i];
  }
  assert.ok(min >= 0 && max <= 1);
  assert.ok(max - min > 0.2);
});
