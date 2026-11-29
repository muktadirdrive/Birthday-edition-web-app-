import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INTRO_GREETING_TEXT,
  buildGreetingRevealWords,
  getGreetingRevealTotalDuration,
  isEmojiGrapheme,
  segmentGraphemes,
} from './greetingReveal';

test('segmentGraphemes keeps multi-byte emojis intact', () => {
  const segments = segmentGraphemes(INTRO_GREETING_TEXT);
  assert.deepEqual(segments, ['M', 'y', ' ', 'G', 'i', 'r', 'l', ' ', '😘', '💐']);
});

test('isEmojiGrapheme distinguishes letters from emojis', () => {
  assert.equal(isEmojiGrapheme('M'), false);
  assert.equal(isEmojiGrapheme('😘'), true);
  assert.equal(isEmojiGrapheme('💐'), true);
});

test('buildGreetingRevealWords groups words and assigns strictly increasing delays', () => {
  const words = buildGreetingRevealWords(INTRO_GREETING_TEXT);

  assert.equal(words.length, 3);
  assert.deepEqual(
    words.map((w) => w.glyphs.map((g) => g.char).join('')),
    ['My', 'Girl', '😘💐']
  );

  const flat = words.flatMap((w) => w.glyphs);
  assert.equal(flat.length, 8);
  assert.deepEqual(
    flat.map((g) => g.revealIndex),
    [0, 1, 2, 3, 4, 5, 6, 7]
  );

  for (let i = 1; i < flat.length; i += 1) {
    assert.ok(
      flat[i].delay > flat[i - 1].delay,
      `expected glyph ${i} delay (${flat[i].delay}) > previous (${flat[i - 1].delay})`
    );
  }

  assert.equal(flat[6].isEmoji, true);
  assert.equal(flat[7].isEmoji, true);
  assert.equal(flat[0].isEmoji, false);
});

test('getGreetingRevealTotalDuration returns completion time after last glyph', () => {
  const words = buildGreetingRevealWords(INTRO_GREETING_TEXT);
  const total = getGreetingRevealTotalDuration(words);
  const lastGlyph = words[words.length - 1].glyphs.slice(-1)[0];

  assert.equal(total, Number((lastGlyph.delay + lastGlyph.duration).toFixed(4)));
  assert.ok(total > 1 && total < 2.5);
});
