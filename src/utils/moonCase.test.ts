import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  MOON_CASE_COPY,
  MOON_COMMENTS,
  MOON_PHOTOS,
  NASA_LOGO_IMAGE,
  advanceCommentIndex,
  buildNightSkyStars,
  isLastCommentShown,
  playStampThudSound,
  stepCarouselIndex,
} from './moonCase';

test('MOON_CASE_COPY contains exact 3-screen safety, NASA post, and resolved copy strings', () => {
  assert.equal(MOON_CASE_COPY.safetyLabel, 'CASE #20 · ACCOUNT SAFETY');
  assert.equal(MOON_CASE_COPY.safetyHeading, 'Unusual activity detected');
  assert.equal(
    MOON_CASE_COPY.safetyBody,
    'Someone is using your photo as their profile picture. Do you know about this?'
  );
  assert.equal(MOON_CASE_COPY.safetyNote, 'Reviewer note: Friendly suspect 😌');
  assert.deepEqual(MOON_CASE_COPY.safetyButtons, [
    'Yes 👀',
    'No idea 😳',
    'Who is it?!',
  ]);
  assert.equal(MOON_CASE_COPY.postUsername, 'nasa');
  assert.equal(MOON_CASE_COPY.likedText, 'Liked by Aysha and 1 other');
  assert.equal(MOON_CASE_COPY.commentAuthor, '@moon.keeper');
  assert.equal(MOON_CASE_COPY.commentHint, 'Tap for next comment');
  assert.equal(MOON_CASE_COPY.continueButton, 'Continue');
  assert.equal(MOON_CASE_COPY.closedLabel, 'CASE #20 · RESOLVED');
  assert.equal(MOON_CASE_COPY.closedStamp, 'CASE CLOSED');
  assert.deepEqual(MOON_CASE_COPY.closedLines, [
    'Suspect: The Moon 🌙',
    "Crime: Using Aysha's glow as its profile picture",
    'Reported by: Muktadir',
  ]);
  assert.equal(
    MOON_CASE_COPY.footerCredit,
    'Moon images: NASA · Fan-made mockup, not affiliated with NASA'
  );
});

test('MOON_PHOTOS and NASA logo exist on disk and match exact captions', () => {
  assert.equal(MOON_PHOTOS.length, 4);
  assert.deepEqual(
    MOON_PHOTOS.map((p) => p.caption),
    [
      'Red Moon over Louisiana',
      'Full Moon',
      'Waning crescent Moon',
      'Harvest Moon rising',
    ]
  );

  const logoPath = path.resolve(process.cwd(), 'public', NASA_LOGO_IMAGE.replace(/^\//, ''));
  assert.equal(fs.existsSync(logoPath), true, `Missing NASA logo ${logoPath}`);

  for (const photo of MOON_PHOTOS) {
    const diskPath = path.resolve(process.cwd(), 'public', photo.src.replace(/^\//, ''));
    assert.equal(fs.existsSync(diskPath), true, `Missing moon file ${diskPath}`);
  }
});

test('MOON_COMMENTS contains all four exact @moon.keeper comments', () => {
  assert.deepEqual(MOON_COMMENTS, [
    'Every night I check the moon. It always reminds me of someone.',
    'NASA has thousands of moon photos. I only needed this one.',
    'The moon has craters. You have drama. I like yours better.',
    'The moon only shines at night. Your smile does it all day.',
  ]);
});

test('stepCarouselIndex wraps cleanly across moon1 to moon4', () => {
  assert.equal(stepCarouselIndex(0, 1), 1);
  assert.equal(stepCarouselIndex(3, 1), 0);
  assert.equal(stepCarouselIndex(0, -1), 3);
  assert.equal(stepCarouselIndex(2, -1), 1);
});

test('advanceCommentIndex steps one comment at a time and detects final comment', () => {
  assert.equal(isLastCommentShown(0), false);
  assert.equal(advanceCommentIndex(0), 1);
  assert.equal(advanceCommentIndex(1), 2);
  assert.equal(advanceCommentIndex(2), 3);
  assert.equal(advanceCommentIndex(3), 3);
  assert.equal(isLastCommentShown(3), true);
});

test('buildNightSkyStars caps subtle sparse stars cleanly', () => {
  const stars = buildNightSkyStars(16);
  assert.equal(stars.length, 16);
  for (const s of stars) {
    assert.ok(s.leftPct >= 0 && s.leftPct <= 100);
    assert.ok(s.topPct >= 0 && s.topPct <= 100);
    assert.ok(s.opacity > 0 && s.opacity < 0.6);
  }
});

test('playStampThudSound skips cleanly outside browser or when muted', () => {
  assert.equal(playStampThudSound(true), false);
  assert.equal(playStampThudSound(false), false);
});
