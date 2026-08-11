import { afterEach, describe, expect, it, vi } from 'vitest';
import { JAIL_MESSAGES } from '../../src/content/case-copy.js';
import { createCaseStore } from '../../src/state/storage.js';
import { bindJailAppeal } from '../../src/ui/jail-appeal.js';

const REVOCATION = 'Release revoked: ice cream discovered in possession.';

function createEventNode({ textContent = '' } = {}) {
  const listeners = new Map();
  const properties = new Map();

  return {
    textContent,
    disabled: false,
    style: {
      setProperty(name, value) {
        properties.set(name, value);
      },
      getPropertyValue(name) {
        return properties.get(name) ?? '';
      },
    },
    addEventListener(type, listener) {
      listeners.set(type, listener);
    },
    removeEventListener(type, listener) {
      if (listeners.get(type) === listener) listeners.delete(type);
    },
    emit(type, event = {}) {
      listeners.get(type)?.(event);
    },
    listenerCount(type) {
      return listeners.has(type) ? 1 : 0;
    },
  };
}

function createJailRoot() {
  const primary = createEventNode();
  const innocence = createEventNode();
  const status = createEventNode({ textContent: 'Three reviews stand between the suspect and freedom.' });
  const nodes = {
    '[data-jail-primary]': primary,
    '[data-innocence]': innocence,
    '[data-jail-status]': status,
  };

  return {
    root: { querySelector: (selector) => nodes[selector] },
    primary,
    innocence,
    status,
  };
}

function restoredStore(jailAttempt) {
  return createCaseStore({
    storage: {
      getItem: () => JSON.stringify({ version: 1, state: { jailAttempt } }),
      setItem: () => {},
    },
  });
}

afterEach(() => {
  vi.useRealTimers();
});

describe('jail appeal binding', () => {
  it('advances through the approved appeal copy, then revokes release and ignores extra clicks', () => {
    vi.useFakeTimers();
    const { root, primary, status } = createJailRoot();
    const store = createCaseStore({ storage: undefined });
    bindJailAppeal({ root, store, reducedMotion: { matches: false } });

    expect(primary.textContent).toBe('Apply for release');

    primary.emit('click');
    expect(store.getState().jailAttempt).toBe(1);
    expect(status.textContent).toBe(JAIL_MESSAGES[0]);
    expect(primary.textContent).toBe('File appeal');

    primary.emit('click');
    expect(store.getState().jailAttempt).toBe(2);
    expect(status.textContent).toBe(JAIL_MESSAGES[1]);
    expect(primary.textContent).toBe('Request final review');

    primary.emit('click');
    expect(store.getState().jailAttempt).toBe(3);
    expect(status.textContent).toBe(JAIL_MESSAGES[2]);
    expect(primary).toMatchObject({ textContent: 'Final review complete', disabled: true });

    primary.emit('click');
    expect(store.getState().jailAttempt).toBe(3);
    expect(status.textContent).toBe(JAIL_MESSAGES[2]);

    vi.advanceTimersByTime(599);
    expect(status.textContent).toBe(JAIL_MESSAGES[2]);
    vi.advanceTimersByTime(1);
    expect(status.textContent).toBe(REVOCATION);
  });

  it('suppresses only the pointer-origin clicks that follow the first two dodges', () => {
    const { root, innocence, status } = createJailRoot();
    const store = createCaseStore({ storage: undefined });
    bindJailAppeal({ root, store, reducedMotion: { matches: false } });

    const firstPointer = { preventDefault: vi.fn(), stopPropagation: vi.fn() };
    innocence.emit('pointerdown', firstPointer);
    expect(firstPointer.preventDefault).toHaveBeenCalledOnce();
    expect(innocence.style.getPropertyValue('--dodge-x')).toBe('16px');
    expect(innocence.style.getPropertyValue('--dodge-y')).toBe('-8px');
    expect(store.getState().innocenceDodges).toBe(1);
    const firstClick = { detail: 1, preventDefault: vi.fn(), stopPropagation: vi.fn() };
    innocence.emit('click', firstClick);
    expect(firstClick.preventDefault).toHaveBeenCalledOnce();
    expect(firstClick.stopPropagation).toHaveBeenCalledOnce();
    expect(status.textContent).toBe('Three reviews stand between the suspect and freedom.');

    const secondPointer = { preventDefault: vi.fn(), stopPropagation: vi.fn() };
    innocence.emit('pointerdown', secondPointer);
    expect(secondPointer.preventDefault).toHaveBeenCalledOnce();
    expect(innocence.style.getPropertyValue('--dodge-x')).toBe('-12px');
    expect(innocence.style.getPropertyValue('--dodge-y')).toBe('10px');
    expect(store.getState().innocenceDodges).toBe(2);
    const secondClick = { detail: 1, preventDefault: vi.fn(), stopPropagation: vi.fn() };
    innocence.emit('click', secondClick);
    expect(secondClick.preventDefault).toHaveBeenCalledOnce();
    expect(secondClick.stopPropagation).toHaveBeenCalledOnce();
    expect(status.textContent).toBe('Three reviews stand between the suspect and freedom.');

    const thirdPointer = { preventDefault: vi.fn(), stopPropagation: vi.fn() };
    innocence.emit('pointerdown', thirdPointer);
    expect(thirdPointer.preventDefault).not.toHaveBeenCalled();
    expect(innocence.style.getPropertyValue('--dodge-x')).toBe('-12px');
    expect(innocence.style.getPropertyValue('--dodge-y')).toBe('10px');
    expect(store.getState().innocenceDodges).toBe(2);

    const thirdClick = { detail: 1, preventDefault: vi.fn(), stopPropagation: vi.fn() };
    innocence.emit('click', thirdClick);
    expect(thirdClick.preventDefault).not.toHaveBeenCalled();
    expect(thirdClick.stopPropagation).not.toHaveBeenCalled();
    expect(status.textContent).toBe('Nice try. Denial has been added to the evidence.');

    const keyboardRoot = createJailRoot();
    const keyboardStore = createCaseStore({ storage: undefined });
    bindJailAppeal({ root: keyboardRoot.root, store: keyboardStore, reducedMotion: { matches: false } });
    keyboardRoot.innocence.emit('pointerdown', { preventDefault: vi.fn(), stopPropagation: vi.fn() });
    const keyboardClick = { detail: 0, preventDefault: vi.fn(), stopPropagation: vi.fn() };
    keyboardRoot.innocence.emit('click', keyboardClick);
    expect(keyboardClick.preventDefault).not.toHaveBeenCalled();
    expect(keyboardClick.stopPropagation).not.toHaveBeenCalled();
    expect(keyboardRoot.innocence.style.getPropertyValue('--dodge-x')).toBe('16px');
    expect(keyboardRoot.innocence.style.getPropertyValue('--dodge-y')).toBe('-8px');
    expect(keyboardStore.getState().innocenceDodges).toBe(1);
    expect(keyboardRoot.status.textContent).toBe('Nice try. Denial has been added to the evidence.');
  });

  it('clears a missed suppression before keyboard and third-attempt pointer activation', () => {
    const keyboardRoot = createJailRoot();
    bindJailAppeal({
      root: keyboardRoot.root,
      store: createCaseStore({ storage: undefined }),
      reducedMotion: { matches: false },
    });

    keyboardRoot.innocence.emit('pointerdown', { preventDefault: vi.fn() });
    const keyboardClick = { detail: 0, preventDefault: vi.fn(), stopPropagation: vi.fn() };
    keyboardRoot.innocence.emit('click', keyboardClick);
    const laterPointerClick = { detail: 1, preventDefault: vi.fn(), stopPropagation: vi.fn() };
    keyboardRoot.innocence.emit('click', laterPointerClick);

    expect(keyboardClick.preventDefault).not.toHaveBeenCalled();
    expect(keyboardClick.stopPropagation).not.toHaveBeenCalled();
    expect(laterPointerClick.preventDefault).not.toHaveBeenCalled();
    expect(laterPointerClick.stopPropagation).not.toHaveBeenCalled();

    const thirdAttemptRoot = createJailRoot();
    const thirdAttemptStore = createCaseStore({ storage: undefined });
    bindJailAppeal({ root: thirdAttemptRoot.root, store: thirdAttemptStore, reducedMotion: { matches: false } });
    thirdAttemptRoot.innocence.emit('pointerdown', { preventDefault: vi.fn() });
    thirdAttemptRoot.innocence.emit('pointerdown', { preventDefault: vi.fn() });
    thirdAttemptRoot.innocence.emit('pointerdown', { preventDefault: vi.fn() });
    const thirdClick = { detail: 1, preventDefault: vi.fn(), stopPropagation: vi.fn() };
    thirdAttemptRoot.innocence.emit('click', thirdClick);

    expect(thirdAttemptStore.getState().innocenceDodges).toBe(2);
    expect(thirdClick.preventDefault).not.toHaveBeenCalled();
    expect(thirdClick.stopPropagation).not.toHaveBeenCalled();
    expect(thirdAttemptRoot.status.textContent).toBe('Nice try. Denial has been added to the evidence.');
  });

  it('uses reduced-motion safe behavior and resolves the final status without delay', () => {
    vi.useFakeTimers();
    const { root, primary, innocence, status } = createJailRoot();
    const store = createCaseStore({ storage: undefined });
    bindJailAppeal({ root, store, reducedMotion: { matches: true } });

    const pointer = { preventDefault: vi.fn() };
    innocence.emit('pointerdown', pointer);
    expect(pointer.preventDefault).not.toHaveBeenCalled();
    expect(innocence.style.getPropertyValue('--dodge-x')).toBe('');
    expect(store.getState().innocenceDodges).toBe(0);

    primary.emit('click');
    primary.emit('click');
    primary.emit('click');
    expect(status.textContent).toBe(JAIL_MESSAGES[2]);
    vi.advanceTimersByTime(0);
    expect(status.textContent).toBe(REVOCATION);
  });

  it('removes handlers and clears a pending revocation during disposal', () => {
    vi.useFakeTimers();
    const { root, primary, innocence, status } = createJailRoot();
    const store = createCaseStore({ storage: undefined });
    const dispose = bindJailAppeal({ root, store, reducedMotion: { matches: false } });

    primary.emit('click');
    primary.emit('click');
    primary.emit('click');
    dispose();
    dispose();

    expect(primary.listenerCount('click')).toBe(0);
    expect(innocence.listenerCount('pointerdown')).toBe(0);
    expect(innocence.listenerCount('click')).toBe(0);
    vi.advanceTimersByTime(600);
    expect(status.textContent).toBe(JAIL_MESSAGES[2]);

    primary.emit('click');
    innocence.emit('pointerdown', { preventDefault: vi.fn() });
    innocence.emit('click');
    expect(store.getState()).toMatchObject({ jailAttempt: 3, innocenceDodges: 0 });
    expect(status.textContent).toBe(JAIL_MESSAGES[2]);
  });

  it.each([
    [1, JAIL_MESSAGES[0], 'File appeal', false],
    [2, JAIL_MESSAGES[1], 'Request final review', false],
    [3, REVOCATION, 'Final review complete', true],
  ])('restores attempt %i with its matching status and control state', (jailAttempt, message, label, disabled) => {
    const { root, primary, status } = createJailRoot();
    bindJailAppeal({ root, store: restoredStore(jailAttempt), reducedMotion: { matches: false } });

    expect(status.textContent).toBe(message);
    expect(primary).toMatchObject({ textContent: label, disabled });
  });
});
