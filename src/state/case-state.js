import { CHARGES } from '../content/case-copy.js';

/* Derived from the copy so adding a censor bar never desyncs the state cap. */
export const REDACTION_TOTAL = CHARGES.reduce(
  (total, charge) => total + charge.parts.filter((part) => part.redacted).length,
  0,
);

export const MAX_JAIL_ATTEMPTS = 3;
export const MAX_INNOCENCE_DODGES = 2;

export const INITIAL_STATE = Object.freeze({
  caseOpened: false,
  scanComplete: false,
  redactionsRevealed: 0,
  iceCreamAnswer: null,
  spellingAnswer: null,
  jailAttempt: 0,
  innocenceDodges: 0,
  protestRegistered: false,
  reelAnswer: null,
  wrongAnswer: null,
  bandariyaAnswer: null,
  verdictDelivered: false,
});

const ICE = new Set(['obviously', 'no-chance']);
const SPELLING = new Set(['correct', 'bandariya', 'middle']);
const REELS = new Set(['public-service', 'love', 'cannot-stop']);
const WRONG = new Set(['right', 'always', 'bad']);
const BANDARIYA = new Set(['no', 'maybe', 'absolutely']);
const clamp = (value, min, max) => Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));

export function normalizeState(value = {}) {
  const state = {
    caseOpened: value.caseOpened === true,
    scanComplete: value.scanComplete === true,
    redactionsRevealed: clamp(value.redactionsRevealed, 0, REDACTION_TOTAL),
    iceCreamAnswer: ICE.has(value.iceCreamAnswer) ? value.iceCreamAnswer : null,
    spellingAnswer: SPELLING.has(value.spellingAnswer) ? value.spellingAnswer : null,
    jailAttempt: clamp(value.jailAttempt, 0, MAX_JAIL_ATTEMPTS),
    innocenceDodges: clamp(value.innocenceDodges, 0, MAX_INNOCENCE_DODGES),
    protestRegistered: value.protestRegistered === true,
    reelAnswer: REELS.has(value.reelAnswer) ? value.reelAnswer : null,
    wrongAnswer: WRONG.has(value.wrongAnswer) ? value.wrongAnswer : null,
    bandariyaAnswer: BANDARIYA.has(value.bandariyaAnswer) ? value.bandariyaAnswer : null,
    verdictDelivered: false,
  };

  /* A delivered verdict is only ever a consequence of the phases below it.
   * Restoring it on its own would let edited storage skip the whole case and
   * jump straight to the ending. */
  return { ...state, verdictDelivered: value.verdictDelivered === true && isVerdictUnlocked(state) };
}

export function caseReducer(state, event) {
  switch (event.type) {
    case 'OPEN_CASE': return { ...state, caseOpened: true };
    case 'COMPLETE_SCAN': return { ...state, scanComplete: true };
    case 'REVEAL_REDACTION': return { ...state, redactionsRevealed: clamp(state.redactionsRevealed + 1, 0, REDACTION_TOTAL) };
    case 'ANSWER_ICE_CREAM': return { ...state, iceCreamAnswer: ICE.has(event.option) ? event.option : state.iceCreamAnswer };
    case 'ANSWER_SPELLING': return { ...state, spellingAnswer: SPELLING.has(event.option) ? event.option : state.spellingAnswer };
    case 'ADVANCE_JAIL': return { ...state, jailAttempt: clamp(state.jailAttempt + 1, 0, MAX_JAIL_ATTEMPTS) };
    case 'DODGE_INNOCENCE': return { ...state, innocenceDodges: clamp(state.innocenceDodges + 1, 0, MAX_INNOCENCE_DODGES) };
    case 'REGISTER_PROTEST': return { ...state, protestRegistered: true };
    case 'ANSWER_REEL': return { ...state, reelAnswer: REELS.has(event.option) ? event.option : state.reelAnswer };
    case 'ANSWER_WRONG': return { ...state, wrongAnswer: WRONG.has(event.option) ? event.option : state.wrongAnswer };
    case 'ANSWER_BANDARIYA': return { ...state, bandariyaAnswer: BANDARIYA.has(event.option) ? event.option : state.bandariyaAnswer };
    case 'DELIVER_VERDICT': return isVerdictUnlocked(state) ? { ...state, verdictDelivered: true } : state;
    default: return state;
  }
}

/* Every phase the suspect must actually clear. Censor bars are bonus jokes,
 * so they deliberately do not gate the verdict. */
export const isVerdictUnlocked = (state) => Boolean(
  state.caseOpened
  && state.scanComplete
  && state.iceCreamAnswer
  && state.spellingAnswer
  && state.jailAttempt === MAX_JAIL_ATTEMPTS
  && state.protestRegistered
  && state.reelAnswer
  && state.wrongAnswer
  && state.bandariyaAnswer,
);
