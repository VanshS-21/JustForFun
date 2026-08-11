import { describe, expect, it } from 'vitest';
import { INITIAL_STATE } from '../../src/state/case-state.js';
import { createCaseStore } from '../../src/state/storage.js';
import { bindInterrogation } from '../../src/ui/interrogation.js';
import { createProgression } from '../../src/ui/progression.js';

function createEventNode({ dataset = {}, hidden = false } = {}) {
  const listeners = new Map();

  return {
    dataset: { ...dataset },
    hidden,
    textContent: '',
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

function createRoot({ questions = [], nodes = {} } = {}) {
  return {
    dataset: {},
    querySelectorAll(selector) {
      return selector === '[data-question]' ? questions : [];
    },
    querySelector(selector) {
      return nodes[selector] ?? null;
    },
  };
}

function radio(value) {
  return { value, matches: (selector) => selector === 'input[type="radio"]' };
}

describe('interrogation binding', () => {
  it('maps every radio question through the real case store', () => {
    const questions = {
      iceCream: createEventNode({ dataset: { question: 'iceCream' } }),
      reels: createEventNode({ dataset: { question: 'reels' } }),
      bandariya: createEventNode({ dataset: { question: 'bandariya' } }),
    };
    const responses = {
      iceCream: createEventNode({ hidden: true }),
      reels: createEventNode({ hidden: true }),
      bandariya: createEventNode({ hidden: true }),
    };
    const root = createRoot({
      questions: Object.values(questions),
      nodes: {
        '[data-response="iceCream"]': responses.iceCream,
        '[data-response="reels"]': responses.reels,
        '[data-response="bandariya"]': responses.bandariya,
      },
    });
    const store = createCaseStore({ storage: undefined });

    bindInterrogation({ root, store });
    questions.iceCream.emit('change', { target: radio('obviously') });
    questions.reels.emit('change', { target: radio('public-service') });
    questions.bandariya.emit('change', { target: radio('absolutely') });

    expect(responses.iceCream).toMatchObject({ textContent: 'Confidence detected. Evidence not detected.', hidden: false });
    expect(responses.reels).toMatchObject({ textContent: 'An unlicensed public service.', hidden: false });
    expect(responses.bandariya).toMatchObject({ textContent: 'Case closed early.', hidden: false });
    expect(store.getState()).toMatchObject({
      iceCreamAnswer: 'obviously',
      reelAnswer: 'public-service',
      bandariyaAnswer: 'absolutely',
    });
  });

  it('ignores unrelated events and non-radio change targets', () => {
    const question = createEventNode({ dataset: { question: 'iceCream' } });
    const response = createEventNode({ hidden: true });
    const root = createRoot({ questions: [question], nodes: { '[data-response="iceCream"]': response } });
    const store = createCaseStore({ storage: undefined });

    bindInterrogation({ root, store });
    question.emit('click', { target: radio('obviously') });
    question.emit('change', { target: { matches: () => false, value: 'obviously' } });

    expect(response).toMatchObject({ textContent: '', hidden: true });
    expect(store.getState()).toEqual(INITIAL_STATE);
  });

  it('removes its change handlers when disposed', () => {
    const question = createEventNode({ dataset: { question: 'iceCream' } });
    const response = createEventNode({ hidden: true });
    const root = createRoot({ questions: [question], nodes: { '[data-response="iceCream"]': response } });
    const store = createCaseStore({ storage: undefined });

    const dispose = bindInterrogation({ root, store });
    dispose();
    dispose();
    question.emit('change', { target: radio('no-chance') });

    expect(question.listenerCount('change')).toBe(0);
    expect(response).toMatchObject({ textContent: '', hidden: true });
    expect(store.getState()).toEqual(INITIAL_STATE);
  });

  it('unwinds earlier bindings when a later fieldset cannot be registered', () => {
    const iceCream = createEventNode({ dataset: { question: 'iceCream' } });
    const reels = createEventNode({ dataset: { question: 'reels' } });
    const iceCreamResponse = createEventNode({ hidden: true });
    const nodes = { '[data-response="iceCream"]': iceCreamResponse };
    Object.defineProperty(nodes, '[data-response="reels"]', {
      get() {
        throw new Error('reels response lookup failed');
      },
    });
    const root = createRoot({ questions: [iceCream, reels], nodes });
    const store = createCaseStore({ storage: undefined });

    expect(() => bindInterrogation({ root, store })).toThrow('reels response lookup failed');
    expect(iceCream.listenerCount('change')).toBe(0);

    iceCream.emit('change', { target: radio('obviously') });
    expect(iceCreamResponse).toMatchObject({ textContent: '', hidden: true });
    expect(store.getState()).toEqual(INITIAL_STATE);
  });
});

describe('progression gating', () => {
  it('renders each phase from the current enhanced state', () => {
    const nodes = {
      identity: createEventNode(),
      allegations: createEventNode(),
      iceCream: createEventNode(),
      jail: createEventNode(),
      interrogation: createEventNode(),
      verdict: createEventNode(),
      ending: createEventNode(),
    };
    const root = createRoot({
      nodes: {
        '[data-phase="identity"]': nodes.identity,
        '[data-phase="allegations"]': nodes.allegations,
        '[data-phase="iceCream"]': nodes.iceCream,
        '[data-phase="jail"]': nodes.jail,
        '[data-phase="interrogation"]': nodes.interrogation,
        '[data-verdict]': nodes.verdict,
        '[data-sincere-ending]': nodes.ending,
      },
    });
    const progression = createProgression({ root });

    progression.enable(INITIAL_STATE);
    expect(root.dataset.enhanced).toBe('true');
    expect(nodes.iceCream.hidden).toBe(true);
    expect(nodes.jail.hidden).toBe(true);
    expect(nodes.interrogation.hidden).toBe(true);
    expect(nodes.verdict.hidden).toBe(true);
    expect(nodes.ending.hidden).toBe(true);

    const opened = { ...INITIAL_STATE, caseOpened: true };
    progression.render(opened);
    expect(nodes.iceCream.hidden).toBe(false);
    expect(nodes.jail.hidden).toBe(true);
    expect(nodes.identity.dataset.complete).toBe('true');
    expect(nodes.allegations.dataset.complete).toBe('true');

    const iceCreamAnswered = { ...opened, iceCreamAnswer: 'obviously' };
    progression.render(iceCreamAnswered);
    expect(nodes.jail.hidden).toBe(false);
    expect(nodes.iceCream.dataset.complete).toBe('true');

    const jailReleased = { ...iceCreamAnswered, jailAttempt: 3 };
    progression.render(jailReleased);
    expect(nodes.interrogation.hidden).toBe(false);
    expect(nodes.jail.dataset.complete).toBe('true');

    progression.render({ ...jailReleased, reelAnswer: 'love', bandariyaAnswer: 'absolutely' });
    expect(nodes.verdict.hidden).toBe(false);
    expect(nodes.ending.hidden).toBe(false);
    expect(nodes.interrogation.dataset.complete).toBe('true');
  });

  it('fails open and reveals all gated content when disabled', () => {
    const nodes = {
      iceCream: createEventNode({ hidden: true }),
      jail: createEventNode({ hidden: true }),
      interrogation: createEventNode({ hidden: true }),
      verdict: createEventNode({ hidden: true }),
      ending: createEventNode({ hidden: true }),
    };
    const root = createRoot({
      nodes: {
        '[data-phase="iceCream"]': nodes.iceCream,
        '[data-phase="jail"]': nodes.jail,
        '[data-phase="interrogation"]': nodes.interrogation,
        '[data-verdict]': nodes.verdict,
        '[data-sincere-ending]': nodes.ending,
      },
    });
    const progression = createProgression({ root });

    progression.enable(INITIAL_STATE);
    progression.disable();

    expect(root.dataset.enhanced).toBeUndefined();
    expect(Object.values(nodes).every((node) => node.hidden === false)).toBe(true);
  });
});
