import { expect, it } from 'vitest';
import { bootstrap } from '../../src/app.js';
import { createCaseRoot, createEventNode, memoryStorage, radio, withWindow } from './helpers/dom.js';

function setupRoot(overrides = {}) {
  const question = createEventNode({ dataset: { question: 'iceCream' } });
  const { root, nodes } = createCaseRoot({ questions: [question], overrides });
  return { question, root, nodes };
}

function expectNoListeners(nodes, question) {
  expect(question.listenerCount('change')).toBe(0);
  expect(nodes.jailPrimary.listenerCount('click')).toBe(0);
  expect(nodes.innocence.listenerCount('pointerdown')).toBe(0);
  expect(nodes.innocence.listenerCount('click')).toBe(0);
  expect(nodes.protestButton.listenerCount('click')).toBe(0);
  expect(nodes.openCase.listenerCount('click')).toBe(0);
}

it('continues with in-memory state when sessionStorage access throws', () => {
  const { root, nodes } = setupRoot();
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
    nodes.openCase.emit('click');
    expect(store.getState().caseOpened).toBe(true);
    dispose();
  });
});

it('uses a reduced-motion-safe fallback when matchMedia is unavailable', () => {
  const { root, nodes } = setupRoot();

  withWindow({ sessionStorage: memoryStorage }, () => {
    const { store, dispose } = bootstrap(root);

    expect(root.dataset.enhanced).toBe('true');
    nodes.jailPrimary.emit('click');
    expect(store.getState().jailAttempt).toBe(1);
    dispose();
  });
});

it('wires every phase through one store', () => {
  const { root, nodes } = setupRoot();

  withWindow({ sessionStorage: memoryStorage }, () => {
    const { store, dispose } = bootstrap(root);

    nodes.openCase.emit('click');
    /* Reduced motion is assumed without matchMedia, so the scan settles at once. */
    expect(store.getState().scanComplete).toBe(true);
    expect(nodes.scanFrame.dataset.scan).toBe('done');

    nodes.protestButton.emit('click');
    expect(store.getState().protestRegistered).toBe(true);

    dispose();
  });
});

it('unwinds every installed resource when open-case listener setup fails', () => {
  const openCase = createEventNode({ afterAddError: new Error('open listener setup failed') });
  const iceCream = createEventNode({ onHidden: () => { throw new Error('stale subscription rendered'); } });
  const { question, root, nodes } = setupRoot({ openCase, iceCream });

  withWindow({ sessionStorage: memoryStorage }, () => {
    expect(() => bootstrap(root)).toThrow('open listener setup failed');

    expectNoListeners(nodes, question);
    question.emit('change', { target: radio('obviously') });
    expect(nodes.response_iceCream.textContent).toBe('');
    expect(() => question.lastListener('change')({ target: radio('obviously') })).not.toThrow();
  });
});

it('unwinds every installed resource when the initial progression render fails', () => {
  const iceCream = createEventNode({ onHidden: () => { throw new Error('initial progression render failed'); } });
  const { question, root, nodes } = setupRoot({ iceCream });

  withWindow({ sessionStorage: memoryStorage }, () => {
    expect(() => bootstrap(root)).toThrow('initial progression render failed');

    expect(root.dataset.enhanced).toBeUndefined();
    expectNoListeners(nodes, question);
    question.emit('change', { target: radio('obviously') });
    expect(nodes.response_iceCream.textContent).toBe('');
  });
});

it('idempotently disposes every handler and stops rendering', () => {
  let hiddenWrites = 0;
  const iceCream = createEventNode({ onHidden: () => { hiddenWrites += 1; } });
  const { question, root, nodes } = setupRoot({ iceCream });

  withWindow({ sessionStorage: memoryStorage }, () => {
    const { store, dispose } = bootstrap(root);
    dispose();
    const writesAfterDispose = hiddenWrites;
    dispose();

    expect(hiddenWrites).toBe(writesAfterDispose);
    expectNoListeners(nodes, question);

    question.emit('change', { target: radio('obviously') });
    nodes.openCase.emit('click');
    expect(store.getState()).toMatchObject({ caseOpened: false, iceCreamAnswer: null });
    expect(nodes.response_iceCream.textContent).toBe('');

    store.dispatch({ type: 'OPEN_CASE' });
    expect(hiddenWrites).toBe(writesAfterDispose);
  });
});
