import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MASONRY_TILES,
  distributeMasonryColumns,
  tokenizeHeadlineLetters,
} from './masonryCollage';

test('MASONRY_TILES contains all 12 Sweety photos', () => {
  assert.equal(MASONRY_TILES.length, 12);
  assert.equal(MASONRY_TILES[0].photo, '/photos/p1.jpg');
  assert.equal(MASONRY_TILES[11].photo, '/photos/p12.jpg');
});

test('distributeMasonryColumns balances tiles across columns without losing items', () => {
  const fourCols = distributeMasonryColumns(MASONRY_TILES, 4);
  assert.equal(fourCols.length, 4);
  assert.equal(
    fourCols.reduce((sum, col) => sum + col.length, 0),
    12
  );

  const twoCols = distributeMasonryColumns(MASONRY_TILES, 2);
  assert.equal(twoCols.length, 2);
  assert.equal(twoCols[0].length, 6);
  assert.equal(twoCols[1].length, 6);
});

test('tokenizeHeadlineLetters indexes every character sequentially per word', () => {
  const tokens = tokenizeHeadlineLetters('Happy Birthday');
  assert.equal(tokens.length, 2);
  assert.equal(tokens[0].word, 'Happy');
  assert.equal(tokens[1].word, 'Birthday');
  assert.deepEqual(
    tokens[0].letters.map((l) => l.index),
    [0, 1, 2, 3, 4]
  );
  assert.deepEqual(
    tokens[1].letters.map((l) => l.index),
    [5, 6, 7, 8, 9, 10, 11, 12]
  );
});
