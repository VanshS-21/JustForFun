import { expect, it, vi } from 'vitest';
import { INITIAL_STATE } from '../../src/state/case-state.js';
import { createCaseStore, loadCaseState, saveCaseState, STORAGE_KEY } from '../../src/state/storage.js';

it('falls back for corrupt or unavailable storage', () => {
  expect(loadCaseState({ getItem: () => '{broken' })).toEqual(INITIAL_STATE);
  const blocked = { getItem: vi.fn(() => { throw new Error('blocked'); }), setItem: vi.fn(() => { throw new Error('blocked'); }) };
  expect(loadCaseState(blocked)).toEqual(INITIAL_STATE);
  expect(() => saveCaseState(blocked, INITIAL_STATE)).not.toThrow();
});

it('persists normalized version-one state', () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };

  saveCaseState(storage, { ...INITIAL_STATE, caseOpened: true, jailAttempt: 20 });

  expect(JSON.parse(values.get(STORAGE_KEY))).toEqual({
    version: 1,
    state: { ...INITIAL_STATE, caseOpened: true, jailAttempt: 3 },
  });
  expect(loadCaseState(storage)).toEqual({ ...INITIAL_STATE, caseOpened: true, jailAttempt: 3 });
});

it('dispatches events, persists the resulting state, and notifies subscribers', () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const store = createCaseStore({ storage });
  const listener = vi.fn();
  const unsubscribe = store.subscribe(listener);

  store.dispatch({ type: 'OPEN_CASE' });
  unsubscribe();
  store.dispatch({ type: 'ADVANCE_JAIL' });

  expect(store.getState()).toMatchObject({ caseOpened: true, jailAttempt: 1 });
  expect(JSON.parse(values.get(STORAGE_KEY)).state).toMatchObject({ caseOpened: true, jailAttempt: 1 });
  expect(listener).toHaveBeenCalledTimes(1);
  expect(listener).toHaveBeenLastCalledWith(expect.objectContaining({ caseOpened: true }), { type: 'OPEN_CASE' });
});
