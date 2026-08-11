import { expect, it } from 'vitest';
import { bootstrap } from '../../src/app.js';

function createEventNode({ afterAddError, onHidden } = {}) {
  const listeners = new Map();
  const history = new Map();
  let hidden = false;

  return {
    dataset: {},
    get hidden() {
      return hidden;
    },
    set hidden(value) {
      hidden = value;
      onHidden?.(value);
    },
    textContent: '',
    addEventListener(type, listener) {
      listeners.set(type, listener);
      history.set(type, listener);
      if (afterAddError) throw afterAddError;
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
    lastListener(type) {
      return history.get(type);
    },
  };
}

function radio(value) {
  return { value, matches: (selector) => selector === 'input[type="radio"]' };
}

function createRoot({ question, response, openCase, iceCream, jailPrimary, innocence, jailStatus } = {}) {
  const nodes = {
    identity: createEventNode(),
    allegations: createEventNode(),
    iceCream: iceCream ?? createEventNode(),
    jail: createEventNode(),
    interrogation: createEventNode(),
    verdict: createEventNode(),
    ending: createEventNode(),
    jailPrimary: jailPrimary ?? createEventNode(),
    innocence: innocence ?? createEventNode(),
    jailStatus: jailStatus ?? createEventNode(),
  };

  return {
    root: {
      dataset: {},
      querySelectorAll: (selector) => (selector === '[data-question]' && question ? [question] : []),
      querySelector(selector) {
        return {
          '[data-open-case]': openCase,
          '[data-response="iceCream"]': response,
          '[data-phase="identity"]': nodes.identity,
          '[data-phase="allegations"]': nodes.allegations,
          '[data-phase="iceCream"]': nodes.iceCream,
          '[data-phase="jail"]': nodes.jail,
          '[data-phase="interrogation"]': nodes.interrogation,
          '[data-verdict]': nodes.verdict,
          '[data-sincere-ending]': nodes.ending,
          '[data-jail-primary]': nodes.jailPrimary,
          '[data-innocence]': nodes.innocence,
          '[data-jail-status]': nodes.jailStatus,
        }[selector] ?? null;
      },
    },
    nodes,
  };
}

function withWindow(value, run) {
  const hadWindow = Object.hasOwn(globalThis, 'window');
  const previousWindow = globalThis.window;
  globalThis.window = value;

  try {
    return run();
  } finally {
    if (hadWindow) globalThis.window = previousWindow;
    else delete globalThis.window;
  }
}

const memoryStorage = { getItem: () => null, setItem: () => {} };

it('continues with in-memory state when sessionStorage access throws', () => {
  const openCase = createEventNode();
  const { root } = createRoot({ openCase });
  const blockedWindow = {};
  Object.defineProperty(blockedWindow, 'sessionStorage', {
    configurable: true,
    get() {
      throw new Error('storage access blocked');
    },
  });

  withWindow(blockedWindow, () => {
    const { store, dispose } = bootstrap(root);

    expect(root.dataset.enhanced).toBe('true');
    openCase.emit('click');
    expect(store.getState().caseOpened).toBe(true);
    dispose();
  });
});

it('uses a reduced-motion-safe fallback when matchMedia is unavailable', () => {
  const openCase = createEventNode();
  const { root, nodes } = createRoot({ openCase });

  withWindow({ sessionStorage: memoryStorage }, () => {
    const { store, dispose } = bootstrap(root);

    expect(root.dataset.enhanced).toBe('true');
    nodes.jailPrimary.emit('click');
    expect(store.getState().jailAttempt).toBe(1);
    dispose();
  });
});

it('unwinds every installed resource when open-case listener setup fails', () => {
  const question = createEventNode();
  question.dataset.question = 'iceCream';
  const response = createEventNode({});
  const openCase = createEventNode({ afterAddError: new Error('open listener setup failed') });
  const iceCream = createEventNode({ onHidden: () => { throw new Error('stale subscription rendered'); } });
  const { root, nodes } = createRoot({ question, response, openCase, iceCream });

  withWindow({ sessionStorage: memoryStorage }, () => {
    expect(() => bootstrap(root)).toThrow('open listener setup failed');

    expect(question.listenerCount('change')).toBe(0);
    expect(nodes.jailPrimary.listenerCount('click')).toBe(0);
    expect(nodes.innocence.listenerCount('pointerdown')).toBe(0);
    expect(nodes.innocence.listenerCount('click')).toBe(0);
    expect(openCase.listenerCount('click')).toBe(0);
    question.emit('change', { target: radio('obviously') });
    expect(response.textContent).toBe('');
    expect(() => question.lastListener('change')({ target: radio('obviously') })).not.toThrow();
  });
});

it('unwinds every installed resource when the initial progression render fails', () => {
  const question = createEventNode();
  question.dataset.question = 'iceCream';
  const response = createEventNode({});
  const openCase = createEventNode();
  const iceCream = createEventNode({ onHidden: () => { throw new Error('initial progression render failed'); } });
  const { root, nodes } = createRoot({ question, response, openCase, iceCream });

  withWindow({ sessionStorage: memoryStorage }, () => {
    expect(() => bootstrap(root)).toThrow('initial progression render failed');

    expect(root.dataset.enhanced).toBeUndefined();
    expect(question.listenerCount('change')).toBe(0);
    expect(nodes.jailPrimary.listenerCount('click')).toBe(0);
    expect(nodes.innocence.listenerCount('pointerdown')).toBe(0);
    expect(nodes.innocence.listenerCount('click')).toBe(0);
    expect(openCase.listenerCount('click')).toBe(0);
    question.emit('change', { target: radio('obviously') });
    expect(response.textContent).toBe('');
    expect(() => question.lastListener('change')({ target: radio('obviously') })).not.toThrow();
  });
});

it('idempotently disposes question, store, and open-case handlers', () => {
  let hiddenWrites = 0;
  const question = createEventNode();
  question.dataset.question = 'iceCream';
  const response = createEventNode();
  const openCase = createEventNode();
  const iceCream = createEventNode({ onHidden: () => { hiddenWrites += 1; } });
  const { root, nodes } = createRoot({ question, response, openCase, iceCream });

  withWindow({ sessionStorage: memoryStorage }, () => {
    const { store, dispose } = bootstrap(root);
    dispose();
    const writesAfterDispose = hiddenWrites;
    dispose();

    expect(hiddenWrites).toBe(writesAfterDispose);
    expect(question.listenerCount('change')).toBe(0);
    expect(nodes.jailPrimary.listenerCount('click')).toBe(0);
    expect(nodes.innocence.listenerCount('pointerdown')).toBe(0);
    expect(nodes.innocence.listenerCount('click')).toBe(0);
    expect(openCase.listenerCount('click')).toBe(0);

    question.emit('change', { target: radio('obviously') });
    openCase.emit('click');
    expect(store.getState()).toMatchObject({ caseOpened: false, iceCreamAnswer: null });
    expect(response.textContent).toBe('');

    store.dispatch({ type: 'OPEN_CASE' });
    expect(hiddenWrites).toBe(writesAfterDispose);
  });
});
