import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COLLAGE_CROSSFADE_DURATION_SEC,
  MASONRY_TILES,
  distributeMasonryColumns,
  getCollageCrossfadeConfig,
  stepCollageIndex,
  tokenizeHeadlineLetters,
} from './masonryCollage';

test('MASONRY_TILES contains 12 unique matched Sweety photos with alt texts', () => {
  assert.equal(MASONRY_TILES.length, 12);
  assert.equal(new Set(MASONRY_TILES.map((tile) => tile.photo)).size, 12);
  assert.equal(
    MASONRY_TILES[0].photo,
    '/assets/aistudio/806350547_17988345156116111_3074326452183487169_n_e13b62b6.webp'
  );
  assert.equal(MASONRY_TILES[11].photo, '/photos/p3.jpg');
  for (const tile of MASONRY_TILES) {
    assert.ok(tile.alt.trim().length > 15, `tile ${tile.id} should have descriptive alt`);
  }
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

test('stepCollageIndex wraps cleanly across photo bounds', () => {
  assert.equal(stepCollageIndex(0, 1, 12), 1);
  assert.equal(stepCollageIndex(11, 1, 12), 0);
  assert.equal(stepCollageIndex(0, -1, 12), 11);
  assert.equal(stepCollageIndex(5, -1, 12), 4);
});

test('getCollageCrossfadeConfig adapts cleanly for standard and reduced motion', () => {
  const standard = getCollageCrossfadeConfig(false);
  assert.equal(standard.duration, COLLAGE_CROSSFADE_DURATION_SEC);
  assert.ok(standard.initialScale > 1);
  assert.ok(standard.exitScale < 1);

  const reduced = getCollageCrossfadeConfig(true);
  assert.ok(reduced.duration < standard.duration);
  assert.equal(reduced.initialScale, 1);
  assert.equal(reduced.exitScale, 1);
});

