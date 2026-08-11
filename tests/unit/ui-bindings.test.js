import { describe, expect, it } from 'vitest';
import { INITIAL_STATE } from '../../src/state/case-state.js';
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
  it('writes the mapped response and dispatches the selected radio option', () => {
    const question = createEventNode({ dataset: { question: 'iceCream' } });
    const response = createEventNode({ hidden: true });
    const events = [];
    const root = createRoot({ questions: [question], nodes: { '[data-response="iceCream"]': response } });

    bindInterrogation({ root, store: { dispatch: (event) => events.push(event) } });
    question.emit('change', { target: radio('obviously') });

    expect(response).toMatchObject({ textContent: 'Confidence detected. Evidence not detected.', hidden: false });
    expect(events).toEqual([{ type: 'ANSWER_ICE_CREAM', option: 'obviously' }]);
  });

  it('ignores unrelated events and non-radio change targets', () => {
    const question = createEventNode({ dataset: { question: 'iceCream' } });
    const response = createEventNode({ hidden: true });
    const events = [];
    const root = createRoot({ questions: [question], nodes: { '[data-response="iceCream"]': response } });

    bindInterrogation({ root, store: { dispatch: (event) => events.push(event) } });
    question.emit('click', { target: radio('obviously') });
    question.emit('change', { target: { matches: () => false, value: 'obviously' } });

    expect(response).toMatchObject({ textContent: '', hidden: true });
    expect(events).toEqual([]);
  });

  it('removes its change handlers when disposed', () => {
    const question = createEventNode({ dataset: { question: 'iceCream' } });
    const response = createEventNode({ hidden: true });
    const events = [];
    const root = createRoot({ questions: [question], nodes: { '[data-response="iceCream"]': response } });

    const dispose = bindInterrogation({ root, store: { dispatch: (event) => events.push(event) } });
    dispose();
    question.emit('change', { target: radio('no-chance') });

    expect(response).toMatchObject({ textContent: '', hidden: true });
    expect(events).toEqual([]);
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
