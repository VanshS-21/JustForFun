import { describe, expect, it } from 'vitest';
import {
  INITIAL_STATE,
  MAX_INNOCENCE_DODGES,
  MAX_JAIL_ATTEMPTS,
  REDACTION_TOTAL,
  caseReducer,
  isVerdictUnlocked,
  normalizeState,
} from '../../src/state/case-state.js';

const completed = {
  caseOpened: true,
  scanComplete: true,
  redactionsRevealed: 0,
  iceCreamAnswer: 'no-chance',
  spellingAnswer: 'bandariya',
  jailAttempt: MAX_JAIL_ATTEMPTS,
  innocenceDodges: 0,
  protestRegistered: true,
  reelAnswer: 'love',
  wrongAnswer: 'always',
  bandariyaAnswer: 'absolutely',
  verdictDelivered: false,
};

describe('case state', () => {
  it('unlocks only after every gated phase', () => {
    expect(isVerdictUnlocked(INITIAL_STATE)).toBe(false);
    expect(isVerdictUnlocked(completed)).toBe(true);

    for (const key of [
      'caseOpened',
      'scanComplete',
      'iceCreamAnswer',
      'spellingAnswer',
      'protestRegistered',
      'reelAnswer',
      'wrongAnswer',
      'bandariyaAnswer',
    ]) {
      const missing = { ...completed, [key]: key.endsWith('Answer') ? null : false };
      expect(isVerdictUnlocked(missing), key).toBe(false);
    }

    expect(isVerdictUnlocked({ ...completed, jailAttempt: 2 })).toBe(false);
  });

  it('treats censor bars as bonus jokes that never gate the verdict', () => {
    expect(isVerdictUnlocked({ ...completed, redactionsRevealed: 0 })).toBe(true);
    expect(isVerdictUnlocked({ ...completed, redactionsRevealed: REDACTION_TOTAL })).toBe(true);
  });

  it('clamps untrusted progress', () => {
    const hostile = normalizeState({
      caseOpened: 'yes',
      scanComplete: 1,
      redactionsRevealed: 9999,
      iceCreamAnswer: 'nope',
      spellingAnswer: 'hacked',
      jailAttempt: 99,
      innocenceDodges: -5,
      protestRegistered: 'true',
      reelAnswer: '<script>',
      wrongAnswer: {},
      bandariyaAnswer: null,
      verdictDelivered: 'yes',
    });

    expect(hostile).toEqual({
      caseOpened: false,
      scanComplete: false,
      redactionsRevealed: REDACTION_TOTAL,
      iceCreamAnswer: null,
      spellingAnswer: null,
      jailAttempt: MAX_JAIL_ATTEMPTS,
      innocenceDodges: 0,
      protestRegistered: false,
      reelAnswer: null,
      wrongAnswer: null,
      bandariyaAnswer: null,
      verdictDelivered: false,
    });
  });

  it('refuses to restore a delivered verdict that the rest of the state cannot justify', () => {
    expect(normalizeState({ verdictDelivered: true }).verdictDelivered).toBe(false);
    expect(normalizeState({
      ...completed,
      bandariyaAnswer: null,
      verdictDelivered: true,
    }).verdictDelivered).toBe(false);

    expect(normalizeState({ ...completed, verdictDelivered: true }).verdictDelivered).toBe(true);
  });

  it('caps appeals, dodges, and censor bars', () => {
    let state = INITIAL_STATE;
    for (let index = 0; index < 10; index += 1) {
      state = caseReducer(state, { type: 'ADVANCE_JAIL' });
      state = caseReducer(state, { type: 'DODGE_INNOCENCE' });
      state = caseReducer(state, { type: 'REVEAL_REDACTION' });
    }

    expect(state.jailAttempt).toBe(MAX_JAIL_ATTEMPTS);
    expect(state.innocenceDodges).toBe(MAX_INNOCENCE_DODGES);
    expect(state.redactionsRevealed).toBe(REDACTION_TOTAL);
  });

  it('preserves earlier answers when later answers change', () => {
    let state = caseReducer(INITIAL_STATE, { type: 'ANSWER_ICE_CREAM', option: 'obviously' });
    state = caseReducer(state, { type: 'ANSWER_SPELLING', option: 'middle' });
    state = caseReducer(state, { type: 'ANSWER_REEL', option: 'love' });
    state = caseReducer(state, { type: 'ANSWER_REEL', option: 'bogus' });
    state = caseReducer(state, { type: 'ANSWER_WRONG', option: 'bad' });

    expect(state).toMatchObject({
      iceCreamAnswer: 'obviously',
      spellingAnswer: 'middle',
      reelAnswer: 'love',
      wrongAnswer: 'bad',
    });
  });

  it('refuses to deliver a verdict before every phase is cleared', () => {
    const early = caseReducer(INITIAL_STATE, { type: 'DELIVER_VERDICT' });
    expect(early.verdictDelivered).toBe(false);

    const delivered = caseReducer(completed, { type: 'DELIVER_VERDICT' });
    expect(delivered.verdictDelivered).toBe(true);
  });

  it('ignores unknown events', () => {
    expect(caseReducer(INITIAL_STATE, { type: 'NOT_A_REAL_EVENT' })).toBe(INITIAL_STATE);
  });
});
