import { describe, expect, it } from 'vitest';
import { QUESTIONS } from '../../src/content/case-copy.js';
import { INITIAL_STATE, MAX_JAIL_ATTEMPTS } from '../../src/state/case-state.js';
import { createCaseStore } from '../../src/state/storage.js';
import { bindInterrogation } from '../../src/ui/interrogation.js';
import { createProgression } from '../../src/ui/progression.js';
import { createCaseRoot, createEventNode, radio } from './helpers/dom.js';

function questionNode(id) {
  return createEventNode({ dataset: { question: id } });
}

describe('interrogation binding', () => {
  it('maps every radio question through the real case store', () => {
    const questions = {
      iceCream: questionNode('iceCream'),
      spelling: questionNode('spelling'),
      reels: questionNode('reels'),
      wrong: questionNode('wrong'),
      bandariya: questionNode('bandariya'),
    };
    const { root, nodes } = createCaseRoot({ questions: Object.values(questions) });
    const store = createCaseStore({ storage: undefined });

    bindInterrogation({ root, store });
    questions.iceCream.emit('change', { target: radio('obviously') });
    questions.spelling.emit('change', { target: radio('bandariya') });
    questions.reels.emit('change', { target: radio('public-service') });
    questions.wrong.emit('change', { target: radio('always') });
    questions.bandariya.emit('change', { target: radio('absolutely') });

    expect(nodes.response_iceCream).toMatchObject({
      textContent: QUESTIONS.iceCream.responses.obviously,
      hidden: false,
    });
    expect(nodes.response_spelling.textContent).toBe(QUESTIONS.spelling.responses.bandariya);
    expect(nodes.response_reels.textContent).toBe(QUESTIONS.reels.responses['public-service']);
    expect(nodes.response_wrong.textContent).toBe(QUESTIONS.wrong.responses.always);
    expect(nodes.response_bandariya.textContent).toBe(QUESTIONS.bandariya.responses.absolutely);

    expect(store.getState()).toMatchObject({
      iceCreamAnswer: 'obviously',
      spellingAnswer: 'bandariya',
      reelAnswer: 'public-service',
      wrongAnswer: 'always',
      bandariyaAnswer: 'absolutely',
    });
  });

  it('ignores unrelated events and non-radio change targets', () => {
    const question = questionNode('iceCream');
    const { root, nodes } = createCaseRoot({ questions: [question] });
    const store = createCaseStore({ storage: undefined });

    bindInterrogation({ root, store });
    question.emit('click', { target: radio('obviously') });
    question.emit('change', { target: { matches: () => false, value: 'obviously' } });

    expect(nodes.response_iceCream).toMatchObject({ textContent: '', hidden: true });
    expect(store.getState()).toEqual(INITIAL_STATE);
  });

  it('removes its change handlers when disposed', () => {
    const question = questionNode('iceCream');
    const { root, nodes } = createCaseRoot({ questions: [question] });
    const store = createCaseStore({ storage: undefined });

    const dispose = bindInterrogation({ root, store });
    dispose();
    dispose();
    question.emit('change', { target: radio('no-chance') });

    expect(question.listenerCount('change')).toBe(0);
    expect(nodes.response_iceCream).toMatchObject({ textContent: '', hidden: true });
    expect(store.getState()).toEqual(INITIAL_STATE);
  });

  it('unwinds earlier bindings when a later fieldset cannot be registered', () => {
    const iceCream = questionNode('iceCream');
    const reels = questionNode('reels');
    const iceCreamResponse = createEventNode({ hidden: true });
    const selectors = { '[data-response="iceCream"]': iceCreamResponse };
    Object.defineProperty(selectors, '[data-response="reels"]', {
      enumerable: true,
      get() {
        throw new Error('reels response lookup failed');
      },
    });

    const { root } = createCaseRoot({ questions: [iceCream, reels], overrides: { selectors } });
    const store = createCaseStore({ storage: undefined });

    expect(() => bindInterrogation({ root, store })).toThrow('reels response lookup failed');
    expect(iceCream.listenerCount('change')).toBe(0);

    iceCream.emit('change', { target: radio('obviously') });
    expect(iceCreamResponse).toMatchObject({ textContent: '', hidden: true });
    expect(store.getState()).toEqual(INITIAL_STATE);
  });
});

describe('progression gating', () => {
  it('opens each phase only once the previous one is cleared', () => {
    const { root, nodes } = createCaseRoot();
    const progression = createProgression({ root });

    progression.enable(INITIAL_STATE);
    expect(root.dataset.enhanced).toBe('true');
    for (const phase of ['allegations', 'iceCream', 'spelling', 'jail', 'protest', 'interrogation']) {
      expect(nodes[phase].hidden, phase).toBe(true);
    }
    expect(nodes.deliberation.hidden).toBe(true);
    expect(nodes.verdict.hidden).toBe(true);
    expect(nodes.certificate.hidden).toBe(true);
    expect(nodes.ending.hidden).toBe(true);

    const scanned = { ...INITIAL_STATE, caseOpened: true, scanComplete: true };
    progression.render(scanned);
    expect(nodes.allegations.hidden).toBe(false);
    expect(nodes.iceCream.hidden).toBe(false);
    expect(nodes.spelling.hidden).toBe(true);
    expect(nodes.identity.dataset.complete).toBe('true');

    const iceCreamAnswered = { ...scanned, iceCreamAnswer: 'obviously' };
    progression.render(iceCreamAnswered);
    expect(nodes.spelling.hidden).toBe(false);
    expect(nodes.jail.hidden).toBe(true);
    expect(nodes.iceCream.dataset.complete).toBe('true');

    const spelled = { ...iceCreamAnswered, spellingAnswer: 'bandariya' };
    progression.render(spelled);
    expect(nodes.jail.hidden).toBe(false);
    expect(nodes.protest.hidden).toBe(true);

    const released = { ...spelled, jailAttempt: MAX_JAIL_ATTEMPTS };
    progression.render(released);
    expect(nodes.protest.hidden).toBe(false);
    expect(nodes.interrogation.hidden).toBe(true);
    expect(nodes.jail.dataset.complete).toBe('true');

    const protested = { ...released, protestRegistered: true };
    progression.render(protested);
    expect(nodes.interrogation.hidden).toBe(false);
    expect(nodes.protest.dataset.complete).toBe('true');

    const answered = { ...protested, reelAnswer: 'love', wrongAnswer: 'always', bandariyaAnswer: 'absolutely' };
    progression.render(answered);
    expect(nodes.interrogation.dataset.complete).toBe('true');
    /* Calculation panel shows only in the gap before the stamp lands. */
    expect(nodes.deliberation.hidden).toBe(false);
    expect(nodes.verdict.hidden).toBe(true);

    progression.render({ ...answered, verdictDelivered: true });
    expect(nodes.deliberation.hidden).toBe(true);
    expect(nodes.verdict.hidden).toBe(false);
    expect(nodes.certificate.hidden).toBe(false);
    expect(nodes.ending.hidden).toBe(false);
  });

  it('fails open and reveals all gated content when disabled', () => {
    const { root, nodes } = createCaseRoot();
    const progression = createProgression({ root });

    progression.enable(INITIAL_STATE);
    progression.disable();

    expect(root.dataset.enhanced).toBeUndefined();
    for (const key of ['allegations', 'iceCream', 'spelling', 'jail', 'protest', 'interrogation', 'deliberation', 'verdict', 'certificate', 'ending']) {
      expect(nodes[key].hidden, key).toBe(false);
    }
  });
});
