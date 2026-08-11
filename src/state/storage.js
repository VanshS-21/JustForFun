import { INITIAL_STATE, caseReducer, normalizeState } from './case-state.js';

export const STORAGE_KEY = 'bib-case-v1';

export function loadCaseState(storage) {
  try {
    const parsed = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null');
    return parsed?.version === 1 ? normalizeState(parsed.state) : INITIAL_STATE;
  } catch {
    return INITIAL_STATE;
  }
}

export function saveCaseState(storage, state) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify({ version: 1, state: normalizeState(state) }));
  } catch {
    // Persistence is optional.
  }
}

export function createCaseStore({ storage }) {
  let state = loadCaseState(storage);
  const listeners = new Set();

  return {
    getState: () => state,
    dispatch(event) {
      state = caseReducer(state, event);
      saveCaseState(storage, state);
      listeners.forEach((fn) => fn(state, event));
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
