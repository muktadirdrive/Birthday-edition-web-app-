import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTO_TYPED_REPLIES,
  CORE_BIRTHDAY_MESSAGES,
  buildInitialChatSequence,
  createFloatingHearts,
  getNextTypingSlice,
} from './chatScript';

test('buildInitialChatSequence ends with the hug message flagged for Read receipt & heart reaction', () => {
  const seq = buildInitialChatSequence();
  assert.ok(seq.length >= CORE_BIRTHDAY_MESSAGES.length);
  const last = seq[seq.length - 1];
  assert.equal(last.text, 'Happpyeee birthday Ayshaaaa 🫶');
  assert.equal(last.showReceiptAndHeart, true);
  assert.equal(seq[seq.length - 2].showReceiptAndHeart, false);
});

test('AUTO_TYPED_REPLIES begins with the exact requested birthday line and includes a second reply', () => {
  assert.equal(AUTO_TYPED_REPLIES[0], 'Happpyyeee birthday My Girl 💖');
  assert.equal(AUTO_TYPED_REPLIES.length, 2);
});

test('getNextTypingSlice bounds character slices cleanly', () => {
  assert.equal(getNextTypingSlice('Sweety', -3), '');
  assert.equal(getNextTypingSlice('Sweety', 3), 'Swe');
  assert.equal(getNextTypingSlice('Sweety', 99), 'Sweety');
});

test('createFloatingHearts produces bounded romantic heart configs', () => {
  const hearts = createFloatingHearts(16);
  assert.equal(hearts.length, 16);
  for (const heart of hearts) {
    assert.ok(heart.leftPercent >= 4 && heart.leftPercent <= 95);
    assert.ok(heart.durationSec >= 9);
    assert.ok(heart.peakOpacity > 0 && heart.peakOpacity <= 0.6);
    assert.ok(heart.sizePx >= 14 && heart.sizePx <= 32);
  }
});
