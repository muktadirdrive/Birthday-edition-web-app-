import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BACKGROUND_SONG_META,
  BACKGROUND_SONG_PATH,
  MELODY_STEP_FREQS_HZ,
  PUBLIC_AUDIO_FALLBACK_PATH,
  computeTrackProgressPercent,
  getNextNoteFrequency,
} from './audioPlayer';

test('getNextNoteFrequency wraps cleanly around melody scale', () => {
  assert.equal(getNextNoteFrequency(0), MELODY_STEP_FREQS_HZ[0]);
  assert.equal(
    getNextNoteFrequency(MELODY_STEP_FREQS_HZ.length),
    MELODY_STEP_FREQS_HZ[0]
  );
  assert.equal(
    getNextNoteFrequency(-1),
    MELODY_STEP_FREQS_HZ[MELODY_STEP_FREQS_HZ.length - 1]
  );
});

test('background song paths point to valid public audio assets', () => {
  assert.ok(BACKGROUND_SONG_PATH.startsWith('/assets/aistudio/'));
  assert.ok(BACKGROUND_SONG_PATH.endsWith('.m4a'));
  assert.equal(PUBLIC_AUDIO_FALLBACK_PATH, '/audio/tum-ho-toh.m4a');
  assert.equal(BACKGROUND_SONG_META.title, 'Tum Ho Toh');
});

test('computeTrackProgressPercent bounds playback progress safely to [0, 100]', () => {
  assert.equal(computeTrackProgressPercent(0, 0), 0);
  assert.equal(computeTrackProgressPercent(NaN, 120), 0);
  assert.equal(computeTrackProgressPercent(60, 240), 25);
  assert.equal(computeTrackProgressPercent(300, 240), 100);
});
