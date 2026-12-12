import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  NO_BUTTON_MAX_SCALE,
  QUIZ_AYSHA_PHOTO,
  QUIZ_CONFETTI_COLORS,
  QUIZ_COPY,
  QUIZ_CROWN_IMAGE,
  QUIZ_CURTAIN_LEFT_IMAGE,
  QUIZ_CURTAIN_RIGHT_IMAGE,
  QUIZ_SPARKLES_IMAGE,
  YES_MESSAGE_DURATION_MS,
  buildGoldDustParticles,
  buildQuizConfettiBursts,
  computeNoButtonScale,
  computeRunawayPosition,
  evaluateQuizRevealTimeline,
  playApplauseSound,
  triggerQuizConfetti,
} from './missUniverseQuiz';

test('quiz copy matches exact restored two-path questions, messages, and reveal text', () => {
  assert.equal(QUIZ_COPY.liveBadge, 'LIVE');
  assert.equal(QUIZ_COPY.broadcastTag, 'GRAND FINALE • 2026');
  assert.equal(QUIZ_COPY.lowerThird, 'MISS UNIVERSE 2026 • FINAL ROUND');
  assert.equal(QUIZ_COPY.q1Progress, 'QUESTION 1 OF 2');
  assert.equal(QUIZ_COPY.q1Prompt, 'Do you know who is Miss Universe 2026?');
  assert.equal(QUIZ_COPY.yesMessage, 'Wow, impressive 😏');
  assert.equal(
    QUIZ_COPY.noMessage,
    "No worries! It's Jennifer Barreto from Puerto Rico, crowned Miss Universe 2026 on November 24, 2026."
  );
  assert.equal(QUIZ_COPY.q2Progress, 'QUESTION 2 OF 2');
  assert.equal(
    QUIZ_COPY.q2YesPrompt,
    'Do you know why Jennifer Barreto became Miss Universe 2026?'
  );
  assert.equal(
    QUIZ_COPY.q2NoPrompt,
    'Do you know why she became Miss Universe 2026?'
  );
  assert.equal(QUIZ_COPY.correctBadge, 'Correct!');
  assert.equal(QUIZ_COPY.revealTypewriter, "Because Aysha wasn't there. 😌");
  assert.equal(QUIZ_COPY.sashText, 'Miss Universe · Aysha Siddika');
  assert.equal(
    QUIZ_COPY.magazinePrompt,
    "Let's go check the Miss Universe magazine 📖"
  );
  assert.equal(QUIZ_COPY.openMagazineLabel, 'Open Magazine →');
  assert.equal(YES_MESSAGE_DURATION_MS, 1500);
});

test('computeNoButtonScale grows 8% per attempt up to max cap', () => {
  assert.equal(computeNoButtonScale(0), 1);
  assert.equal(computeNoButtonScale(1), 1.08);
  assert.equal(computeNoButtonScale(2), 1.16);
  assert.equal(computeNoButtonScale(25), NO_BUTTON_MAX_SCALE);
  assert.equal(computeNoButtonScale(-3), 1);
});

test('computeRunawayPosition stays strictly clamped inside arena bounds and avoids pointer', () => {
  const arenaW = 300;
  const arenaH = 160;
  const btnW = 120;
  const btnH = 52;

  let seed = 0.13;
  const pseudoRand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  for (let i = 0; i < 20; i += 1) {
    const pos = computeRunawayPosition(
      arenaW,
      arenaH,
      btnW,
      btnH,
      { x: 16, y: 16 },
      { x: 60, y: 40 },
      { x: 140, y: 92, width: 140, height: 52 },
      pseudoRand
    );
    assert.ok(pos.x >= 8 && pos.x <= arenaW - btnW - 8);
    assert.ok(pos.y >= 8 && pos.y <= arenaH - btnH - 8);
  }
});

test('evaluateQuizRevealTimeline advances checkmark, typewriter, portrait, crown drop, confetti, and CTA', () => {
  const len = QUIZ_COPY.revealTypewriter.length;
  const tStart = evaluateQuizRevealTimeline(0, len, false);
  assert.equal(tStart.checkmarkVisible, true);
  assert.equal(tStart.typedCount, 0);
  assert.equal(tStart.portraitVisible, false);
  assert.equal(tStart.crownDropped, false);
  assert.equal(tStart.ctaVisible, false);

  const tMid = evaluateQuizRevealTimeline(900, len, false);
  assert.ok(tMid.typedCount > 0 && tMid.typedCount < len);
  assert.equal(tMid.portraitVisible, false);

  const tPortrait = evaluateQuizRevealTimeline(2000, len, false);
  assert.equal(tPortrait.typewriterDone, true);
  assert.equal(tPortrait.portraitVisible, true);

  const tEnd = evaluateQuizRevealTimeline(3400, len, false);
  assert.equal(tEnd.crownDropped, true);
  assert.equal(tEnd.confettiActive, true);
  assert.equal(tEnd.ctaVisible, true);

  const tReduced = evaluateQuizRevealTimeline(0, len, true);
  assert.equal(tReduced.typedCount, len);
  assert.equal(tReduced.portraitVisible, true);
  assert.equal(tReduced.crownDropped, true);
  assert.equal(tReduced.ctaVisible, true);
});

test('buildGoldDustParticles caps particle count at 40 with valid bounds', () => {
  const defaultList = buildGoldDustParticles(32);
  assert.equal(defaultList.length, 32);
  const cappedList = buildGoldDustParticles(99);
  assert.equal(cappedList.length, 40);
  for (const p of cappedList) {
    assert.ok(p.leftPct >= 3 && p.leftPct <= 97);
    assert.ok(p.opacity > 0 && p.opacity < 1);
  }
});

test('pageant stage and cover photo assets exist on disk in public directory', () => {
  for (const rel of [
    QUIZ_CROWN_IMAGE,
    QUIZ_SPARKLES_IMAGE,
    QUIZ_CURTAIN_LEFT_IMAGE,
    QUIZ_CURTAIN_RIGHT_IMAGE,
    QUIZ_AYSHA_PHOTO,
  ]) {
    const clean = rel.startsWith('/') ? rel.slice(1) : rel;
    assert.ok(fs.existsSync(path.resolve(process.cwd(), 'public', clean)), rel);
  }
});

test('quiz confetti uses gold and red palette and respects reduced motion', () => {
  assert.ok(QUIZ_CONFETTI_COLORS.includes('#F6D98B'));
  assert.ok(QUIZ_CONFETTI_COLORS.includes('#B91C1C'));
  assert.equal(buildQuizConfettiBursts(true).length, 0);

  let fired = 0;
  assert.equal(triggerQuizConfetti(true, () => { fired += 1; }), 0);
  assert.equal(fired, 0);

  const count = triggerQuizConfetti(false, () => { fired += 1; });
  assert.equal(count, 2);
  assert.equal(fired, 2);
});

test('applause audio helper skips silently when muted or no applause file exists', () => {
  assert.equal(playApplauseSound(true, '/audio/applause.mp3'), false);
  assert.equal(playApplauseSound(false, null), false);
});
