import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INTRO_GREETING_COPY,
  INTRO_TOTAL_REVEAL_MS,
  SCENE_ORDER,
  allCandlesExtinguished,
  buildCountdownSequence,
  canGoBack,
  computeIntroTypewriterState,
  createInitialCandles,
  extinguishAllCandles,
  extinguishCandle,
  formatTimer,
  getNextScene,
  getPrevScene,
  getSceneIndex,
  getSceneProgress,
  resolveInitialScene,
} from './sceneMachine';

test('SCENE_ORDER follows the exact requested sequence', () => {
  assert.deepEqual(SCENE_ORDER, [
    'intro',
    'security',
    'hero',
    'polaroids',
    'quiz',
    'magazine',
    'collage',
    'surprise',
    'idcard',
    'moon',
    'chat',
  ]);
});

test('getNextScene advances sequentially and loops from chat back to intro', () => {
  assert.equal(getNextScene('intro'), 'security');
  assert.equal(getNextScene('security'), 'hero');
  assert.equal(getNextScene('hero'), 'polaroids');
  assert.equal(getNextScene('polaroids'), 'quiz');
  assert.equal(getNextScene('quiz'), 'magazine');
  assert.equal(getNextScene('magazine'), 'collage');
  assert.equal(getNextScene('collage'), 'surprise');
  assert.equal(getNextScene('surprise'), 'idcard');
  assert.equal(getNextScene('idcard'), 'moon');
  assert.equal(getNextScene('moon'), 'chat');
  assert.equal(getNextScene('chat'), 'intro');
});

test('getPrevScene steps backward and clamps at intro', () => {
  assert.equal(getPrevScene('intro'), 'intro');
  assert.equal(getPrevScene('security'), 'intro');
  assert.equal(getPrevScene('hero'), 'security');
  assert.equal(getPrevScene('quiz'), 'polaroids');
  assert.equal(getPrevScene('magazine'), 'quiz');
  assert.equal(getPrevScene('idcard'), 'surprise');
  assert.equal(getPrevScene('moon'), 'idcard');
  assert.equal(getPrevScene('surprise'), 'collage');
  assert.equal(getPrevScene('chat'), 'moon');
  assert.equal(canGoBack('intro'), false);
  assert.equal(canGoBack('security'), true);
  assert.equal(canGoBack('hero'), true);
});

test('getSceneIndex and getSceneProgress compute accurate positions', () => {
  assert.equal(getSceneIndex('intro'), 0);
  assert.equal(getSceneIndex('security'), 1);
  assert.equal(getSceneIndex('hero'), 2);
  assert.equal(getSceneIndex('quiz'), 4);
  assert.equal(getSceneIndex('surprise'), 7);
  assert.equal(getSceneIndex('moon'), 9);
  assert.equal(getSceneIndex('chat'), 10);
  assert.equal(getSceneProgress('intro'), 1 / 11);
  assert.equal(getSceneProgress('security'), 2 / 11);
  assert.equal(getSceneProgress('quiz'), 5 / 11);
  assert.equal(getSceneProgress('moon'), 10 / 11);
  assert.equal(getSceneProgress('chat'), 1);
});

test('resolveInitialScene supports autostart and explicit scene query params', () => {
  assert.equal(resolveInitialScene(''), 'intro');
  assert.equal(resolveInitialScene('?autostart=1'), 'hero');
  assert.equal(resolveInitialScene('?scene=magazine'), 'magazine');
  assert.equal(resolveInitialScene('?scene=unknown&autostart=1'), 'hero');
  assert.equal(resolveInitialScene('?scene=invalid'), 'intro');
});

test('candle state helpers extinguish individual and all candles cleanly', () => {
  const initial = createInitialCandles(5);
  assert.equal(initial.length, 5);
  assert.equal(allCandlesExtinguished(initial), false);

  const oneOut = extinguishCandle(initial, 3);
  assert.equal(oneOut[2].lit, false);
  assert.equal(oneOut[0].lit, true);
  assert.equal(allCandlesExtinguished(oneOut), false);

  const allOut = extinguishAllCandles(oneOut);
  assert.equal(allCandlesExtinguished(allOut), true);
});

test('buildCountdownSequence starts at 72 and lands strictly descending on 20', () => {
  const seq = buildCountdownSequence(72, 20);
  assert.equal(seq[0], 72);
  assert.equal(seq[seq.length - 1], 20);
  for (let i = 1; i < seq.length; i += 1) {
    assert.ok(seq[i] < seq[i - 1], `expected ${seq[i]} < ${seq[i - 1]}`);
  }
});

test('formatTimer formats elapsed seconds as mm:ss', () => {
  assert.equal(formatTimer(0), '00:00');
  assert.equal(formatTimer(9), '00:09');
  assert.equal(formatTimer(74), '01:14');
});

test('computeIntroTypewriterState reveals 20 then each greeting line sequentially', () => {
  const start = computeIntroTypewriterState(0);
  assert.equal(start.typedNumber, '2');
  assert.equal(start.activeField, 'number');
  assert.equal(start.numberSettled, false);
  assert.equal(start.typedEyebrow, '');

  const settled = computeIntroTypewriterState(1100);
  assert.equal(settled.typedNumber, '20');
  assert.equal(settled.numberSettled, true);
  assert.equal(settled.activeField, 'eyebrow');
  assert.ok(settled.typedEyebrow.length > 0);
  assert.equal(settled.typedTitle, '');

  const midTitle = computeIntroTypewriterState(1900);
  assert.equal(midTitle.typedEyebrow, INTRO_GREETING_COPY.eyebrow);
  assert.equal(midTitle.activeField, 'title');
  assert.ok(midTitle.typedTitle.length > 0 && midTitle.typedTitle.length <= INTRO_GREETING_COPY.title.length);

  const done = computeIntroTypewriterState(INTRO_TOTAL_REVEAL_MS);
  assert.equal(done.typedNumber, INTRO_GREETING_COPY.number);
  assert.equal(done.typedEyebrow, INTRO_GREETING_COPY.eyebrow);
  assert.equal(done.typedTitle, INTRO_GREETING_COPY.title);
  assert.equal(done.typedSubtitle, INTRO_GREETING_COPY.subtitle);
  assert.equal(done.activeField, null);
  assert.equal(done.isComplete, true);
});

