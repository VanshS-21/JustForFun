import { expect, it } from 'vitest';
import { bootstrap } from '../../src/app.js';

function createEventNode() {
  const listeners = new Map();

  return {
    dataset: {},
    hidden: false,
    addEventListener(type, listener) {
      listeners.set(type, listener);
    },
    removeEventListener(type, listener) {
      if (listeners.get(type) === listener) listeners.delete(type);
    },
    emit(type, event = {}) {
      listeners.get(type)?.(event);
    },
  };
}

it('removes the open-case listener when the app is disposed', () => {
  const openCase = createEventNode();
  const root = {
    dataset: {},
    querySelectorAll: () => [],
    querySelector(selector) {
      return {
        '[data-open-case]': openCase,
        '[data-phase="identity"]': createEventNode(),
        '[data-phase="allegations"]': createEventNode(),
        '[data-phase="iceCream"]': createEventNode(),
        '[data-phase="jail"]': createEventNode(),
        '[data-phase="interrogation"]': createEventNode(),
        '[data-verdict]': createEventNode(),
        '[data-sincere-ending]': createEventNode(),
      }[selector] ?? null;
    },
  };
  const previousWindow = globalThis.window;
  globalThis.window = { sessionStorage: { getItem: () => null, setItem: () => {} } };

  try {
    const { store, dispose } = bootstrap(root);
    dispose();
    openCase.emit('click');

    expect(store.getState().caseOpened).toBe(false);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});
