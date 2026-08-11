export const INITIAL_STATE = Object.freeze({
  caseOpened: false,
  iceCreamAnswer: null,
  jailAttempt: 0,
  innocenceDodges: 0,
  reelAnswer: null,
  bandariyaAnswer: null,
});

const ICE = new Set(['obviously', 'no-chance']);
const REELS = new Set(['public-service', 'love', 'cannot-stop']);
const BANDARIYA = new Set(['no', 'maybe', 'absolutely']);
const clamp = (value, min, max) => Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));

export function normalizeState(value = {}) {
  return {
    caseOpened: value.caseOpened === true,
    iceCreamAnswer: ICE.has(value.iceCreamAnswer) ? value.iceCreamAnswer : null,
    jailAttempt: clamp(value.jailAttempt, 0, 3),
    innocenceDodges: clamp(value.innocenceDodges, 0, 2),
    reelAnswer: REELS.has(value.reelAnswer) ? value.reelAnswer : null,
    bandariyaAnswer: BANDARIYA.has(value.bandariyaAnswer) ? value.bandariyaAnswer : null,
  };
}

export function caseReducer(state, event) {
  switch (event.type) {
    case 'OPEN_CASE': return { ...state, caseOpened: true };
    case 'ANSWER_ICE_CREAM': return { ...state, iceCreamAnswer: ICE.has(event.option) ? event.option : state.iceCreamAnswer };
    case 'ADVANCE_JAIL': return { ...state, jailAttempt: clamp(state.jailAttempt + 1, 0, 3) };
    case 'DODGE_INNOCENCE': return { ...state, innocenceDodges: clamp(state.innocenceDodges + 1, 0, 2) };
    case 'ANSWER_REEL': return { ...state, reelAnswer: REELS.has(event.option) ? event.option : state.reelAnswer };
    case 'ANSWER_BANDARIYA': return { ...state, bandariyaAnswer: BANDARIYA.has(event.option) ? event.option : state.bandariyaAnswer };
    default: return state;
  }
}

export const isVerdictUnlocked = (state) => Boolean(
  state.caseOpened
  && state.iceCreamAnswer
  && state.jailAttempt === 3
  && state.reelAnswer
  && state.bandariyaAnswer,
);
