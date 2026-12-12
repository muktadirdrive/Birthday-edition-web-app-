import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENE_ORDER } from '../state/sceneMachine';
import {
  HIDDEN_SECRETS,
  TOTAL_HIDDEN_SECRETS,
  getHiddenSecret,
  getSecretProgressLabel,
  recordDiscoveredSecret,
} from './hiddenInteractions';

test('HIDDEN_SECRETS defines a secret note or poem for every scene in SCENE_ORDER', () => {
  assert.equal(Object.keys(HIDDEN_SECRETS).length, TOTAL_HIDDEN_SECRETS);

  for (const sceneId of SCENE_ORDER) {
    const secret = getHiddenSecret(sceneId);
    assert.equal(secret.id, sceneId);
    assert.ok(secret.title.length > 0);
    assert.ok(secret.lines.length >= 1);
  }

  const heroSecret = getHiddenSecret('hero');
  assert.equal(heroSecret.isPoem, true);
  assert.equal(heroSecret.lines.length, 4);
});

test('recordDiscoveredSecret appends uniquely without duplicating existing IDs', () => {
  const step1 = recordDiscoveredSecret([], 'hero');
  assert.deepEqual(step1, ['hero']);

  const step2 = recordDiscoveredSecret(step1, 'hero');
  assert.deepEqual(step2, ['hero']);

  const step3 = recordDiscoveredSecret(step2, 'idcard');
  assert.deepEqual(step3, ['hero', 'idcard']);
});

test('getSecretProgressLabel formats bounded discovery counts cleanly', () => {
  assert.equal(getSecretProgressLabel(0), '0 of 11 hidden notes discovered');
  assert.equal(getSecretProgressLabel(3), '3 of 11 hidden notes discovered');
  assert.equal(getSecretProgressLabel(99), '11 of 11 hidden notes discovered');
});
