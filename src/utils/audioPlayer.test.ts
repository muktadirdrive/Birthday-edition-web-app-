import { existsSync } from 'node:fs';
import { join } from 'node:path';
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

test('background song paths point to valid public audio assets for Tum Ho Toh', () => {
  assert.equal(BACKGROUND_SONG_PATH, '/audio/tum-ho-toh.m4a');
  assert.ok(PUBLIC_AUDIO_FALLBACK_PATH.startsWith('/assets/aistudio/'));
  assert.ok(PUBLIC_AUDIO_FALLBACK_PATH.endsWith('.m4a'));
  assert.ok(PUBLIC_AUDIO_FALLBACK_PATH.includes('Tum-Ho-Toh'));
  assert.equal(BACKGROUND_SONG_META.title, 'Tum Ho Toh');
  assert.equal(
    existsSync(join(process.cwd(), 'public', BACKGROUND_SONG_PATH)),
    true
  );
  assert.equal(
    existsSync(join(process.cwd(), 'public', PUBLIC_AUDIO_FALLBACK_PATH)),
    true
  );
});

test('computeTrackProgressPercent bounds playback progress safely to [0, 100]', () => {
  assert.equal(computeTrackProgressPercent(0, 0), 0);
  assert.equal(computeTrackProgressPercent(NaN, 120), 0);
  assert.equal(computeTrackProgressPercent(60, 240), 25);
  assert.equal(computeTrackProgressPercent(300, 240), 100);
});
