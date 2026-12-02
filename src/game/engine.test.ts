import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceAfterFeedback,
  applyChoiceToState,
  createInitialGameState,
  evaluateMatchResult,
  normalizeBehavioralVector,
  validateRegistration,
} from './engine';
import { SPRINTS } from './sprints';
import { PERSONAS } from './personas';
import { buildSheetPayload } from '../utils/sheetSync';

test('SPRINTS dataset contains exactly 13 non-judgmental scenarios with gain and trade-off notes', () => {
  assert.equal(SPRINTS.length, 13);
  for (let i = 0; i < SPRINTS.length; i++) {
    assert.equal(SPRINTS[i].id, i + 1);
    assert.equal(SPRINTS[i].choices.length, 3);
    for (const c of SPRINTS[i].choices) {
      assert.ok(c.gainNote.length > 5);
      assert.ok(c.tradeoffNote.length > 5);
    }
  }
});

test('Registration validation enforces Persian-only full name and exact 9-digit student ID', () => {
  const empty = validateRegistration('', '');
  assert.equal(empty.valid, false);
  assert.ok(empty.fullNameError);
  assert.ok(empty.studentIdError);

  const englishName = validateRegistration('Arman Kiani', '401234567');
  assert.equal(englishName.valid, false);
  assert.ok(englishName.fullNameError);
  assert.equal(englishName.studentIdError, undefined);

  const singleWord = validateRegistration('آرمان', '401234567');
  assert.equal(singleWord.valid, false);
  assert.ok(singleWord.fullNameError);

  const digitsInName = validateRegistration('آرمان کیانی 2', '401234567');
  assert.equal(digitsInName.valid, false);
  assert.ok(digitsInName.fullNameError);

  const shortId = validateRegistration('سهیل نادری', '40123456');
  assert.equal(shortId.valid, false);
  assert.ok(shortId.studentIdError);

  const longId = validateRegistration('سهیل نادری', '4012345678');
  assert.equal(longId.valid, false);
  assert.ok(longId.studentIdError);

  const persianDigits = validateRegistration('  سهیل   نادری  ', '۴۰۱۲۳۴۵۶۷');
  assert.equal(persianDigits.valid, true);
  assert.equal(persianDigits.sanitizedFullName, 'سهیل نادری');
  assert.equal(persianDigits.sanitizedStudentId, '401234567');
});

test('Full 13-sprint playthrough produces valid MatchResult and Google Sheet payload', () => {
  let state = createInitialGameState(true, {
    fullName: 'سارا محمدی',
    studentId: '402998877',
    telegramOptIn: true,
    registeredAt: '2026-12-02T10:00:00.000Z',
  });

  for (let i = 0; i < SPRINTS.length; i++) {
    state = applyChoiceToState(state, SPRINTS[i].choices[1]);
    assert.equal(state.phase, 'feedback');
    state = advanceAfterFeedback(state);
  }

  assert.equal(state.phase, 'result');
  const match = evaluateMatchResult(state);
  const payload = buildSheetPayload(state, match);

  assert.equal(payload.fullName, 'سارا محمدی');
  assert.equal(payload.studentId, '402998877');
  assert.equal(payload.telegramOptIn, true);
  assert.ok(payload.matchedPersonaFa.length > 0);
  assert.equal(payload.choicesSequence.split(' | ').length, 13);
});

test('All-aggressive playthrough matches Elon Musk or Peter Thiel', () => {
  let state = createInitialGameState(true);
  for (const sprint of SPRINTS) {
    state = applyChoiceToState(state, sprint.choices[2]);
    state = advanceAfterFeedback(state);
  }
  const match = evaluateMatchResult(state);
  assert.ok(match.persona.id === 'musk' || match.persona.id === 'thiel');
  assert.ok(match.userVector.risk >= 80);
});

test('All-conservative playthrough matches Warren Buffett or Ray Dalio', () => {
  let state = createInitialGameState(true);
  for (const sprint of SPRINTS) {
    state = applyChoiceToState(state, sprint.choices[0]);
    state = advanceAfterFeedback(state);
  }
  const match = evaluateMatchResult(state);
  assert.ok(match.persona.id === 'buffett' || match.persona.id === 'dalio');
  assert.ok(match.userVector.risk <= 25);
});

test('PERSONAS dataset has 6 unique legends and normalization clamps safely', () => {
  assert.equal(PERSONAS.length, 6);
  const low = normalizeBehavioralVector({ risk: -999, independence: -999, horizon: -999, resilience: -999 });
  assert.deepEqual(low, { risk: 0, independence: 0, horizon: 0, resilience: 0 });
  const high = normalizeBehavioralVector({ risk: 999, independence: 999, horizon: 999, resilience: 999 });
  assert.deepEqual(high, { risk: 100, independence: 100, horizon: 100, resilience: 100 });
});
