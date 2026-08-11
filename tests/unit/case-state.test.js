import { describe, expect, it } from 'vitest';
import { INITIAL_STATE, caseReducer, isVerdictUnlocked, normalizeState } from '../../src/state/case-state.js';

describe('case state', () => {
  it('unlocks only after every phase', () => {
    let state = caseReducer(INITIAL_STATE, { type: 'OPEN_CASE' });
    state = caseReducer(state, { type: 'ANSWER_ICE_CREAM', option: 'no-chance' });
    for (let index = 0; index < 3; index += 1) state = caseReducer(state, { type: 'ADVANCE_JAIL' });
    state = caseReducer(state, { type: 'ANSWER_REEL', option: 'love' });
    expect(isVerdictUnlocked(state)).toBe(false);
    state = caseReducer(state, { type: 'ANSWER_BANDARIYA', option: 'absolutely' });
    expect(isVerdictUnlocked(state)).toBe(true);
  });

  it('clamps untrusted progress', () => {
    expect(normalizeState({ jailAttempt: 99, innocenceDodges: -4 })).toMatchObject({ jailAttempt: 3, innocenceDodges: 0 });
  });

  it('caps appeals at three and dodges at two', () => {
    let state = INITIAL_STATE;
    for (let index = 0; index < 6; index += 1) state = caseReducer(state, { type: 'ADVANCE_JAIL' });
    for (let index = 0; index < 6; index += 1) state = caseReducer(state, { type: 'DODGE_INNOCENCE' });

    expect(state).toMatchObject({ jailAttempt: 3, innocenceDodges: 2 });
  });

  it('preserves earlier answers when later answers change', () => {
    const ice = caseReducer(INITIAL_STATE, { type: 'ANSWER_ICE_CREAM', option: 'obviously' });
    const reels = caseReducer(ice, { type: 'ANSWER_REEL', option: 'public-service' });

    expect(reels).toMatchObject({ iceCreamAnswer: 'obviously', reelAnswer: 'public-service' });
  });
});
