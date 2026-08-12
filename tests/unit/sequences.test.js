import { afterEach, describe, expect, it, vi } from 'vitest';
import { createCaseStore } from '../../src/state/storage.js';
import { bindEnding } from '../../src/ui/ending.js';
import { bindForensics } from '../../src/ui/forensics.js';
import { bindVerdict } from '../../src/ui/verdict.js';
import { createCaseRoot, createEventNode } from './helpers/dom.js';

const CALM = { matches: true };
const ANIMATED = { matches: false };

const completedState = {
  caseOpened: true,
  scanComplete: true,
  redactionsRevealed: 0,
  iceCreamAnswer: 'no-chance',
  spellingAnswer: 'bandariya',
  jailAttempt: 3,
  innocenceDodges: 0,
  protestRegistered: true,
  reelAnswer: 'love',
  wrongAnswer: 'always',
  bandariyaAnswer: 'absolutely',
  verdictDelivered: false,
};

function steps(count) {
  return Array.from({ length: count }, () => createEventNode());
}

function storeFrom(state) {
  return createCaseStore({
    storage: {
      getItem: () => JSON.stringify({ version: 1, state }),
      setItem: () => {},
    },
  });
}

afterEach(() => {
  vi.useRealTimers();
});

describe('forensics scan', () => {
  it('holds every readout line back until the case is opened', () => {
    const scanSteps = steps(3);
    const { root, nodes } = createCaseRoot({ lists: { scanSteps } });
    const store = createCaseStore({ storage: undefined });

    bindForensics({ root, store, reducedMotion: CALM });

    expect(nodes.scanFrame.dataset.scan).toBe('idle');
    expect(scanSteps.every((step) => step.dataset.revealed === undefined)).toBe(true);
    expect(store.getState().scanComplete).toBe(false);
  });

  it('plays the whole readout at once under reduced motion', () => {
    const scanSteps = steps(3);
    const { root, nodes } = createCaseRoot({ lists: { scanSteps } });
    const store = createCaseStore({ storage: undefined });
    const forensics = bindForensics({ root, store, reducedMotion: CALM });

    forensics.sync({ caseOpened: true, scanComplete: false });

    expect(scanSteps.every((step) => step.dataset.revealed === 'true')).toBe(true);
    expect(nodes.scanVerdict.dataset.revealed).toBe('true');
    expect(nodes.scanFrame.dataset.scan).toBe('done');
    expect(store.getState().scanComplete).toBe(true);
  });

  it('types the readout one line at a time when motion is allowed', () => {
    vi.useFakeTimers();
    const scanSteps = steps(3);
    const { root, nodes } = createCaseRoot({ lists: { scanSteps } });
    const store = createCaseStore({ storage: undefined });
    const forensics = bindForensics({ root, store, reducedMotion: ANIMATED });

    forensics.sync({ caseOpened: true, scanComplete: false });
    expect(nodes.scanFrame.dataset.scan).toBe('scanning');
    expect(scanSteps[0].dataset.revealed).toBeUndefined();

    vi.advanceTimersByTime(420);
    expect(scanSteps[0].dataset.revealed).toBe('true');
    expect(scanSteps[1].dataset.revealed).toBeUndefined();

    vi.advanceTimersByTime(5000);
    expect(scanSteps.every((step) => step.dataset.revealed === 'true')).toBe(true);
    expect(store.getState().scanComplete).toBe(true);
  });

  it('restores a finished scan without replaying it', () => {
    vi.useFakeTimers();
    const scanSteps = steps(3);
    const { root, nodes } = createCaseRoot({ lists: { scanSteps } });
    const store = storeFrom({ caseOpened: true, scanComplete: true });

    bindForensics({ root, store, reducedMotion: ANIMATED });

    expect(nodes.scanFrame.dataset.scan).toBe('done');
    expect(scanSteps.every((step) => step.dataset.revealed === 'true')).toBe(true);
  });

  it('cancels pending beats on dispose', () => {
    vi.useFakeTimers();
    const scanSteps = steps(3);
    const { root } = createCaseRoot({ lists: { scanSteps } });
    const store = createCaseStore({ storage: undefined });
    const forensics = bindForensics({ root, store, reducedMotion: ANIMATED });

    forensics.sync({ caseOpened: true, scanComplete: false });
    forensics.dispose();
    forensics.dispose();
    vi.advanceTimersByTime(10_000);

    expect(scanSteps.every((step) => step.dataset.revealed === undefined)).toBe(true);
    expect(store.getState().scanComplete).toBe(false);
  });
});

describe('verdict theatre', () => {
  it('runs the deliberation lines then delivers the verdict', () => {
    const deliberationSteps = steps(4);
    const { root, nodes } = createCaseRoot({ lists: { deliberationSteps } });
    const store = storeFrom(completedState);
    const verdict = bindVerdict({ root, store, reducedMotion: CALM });

    verdict.sync(store.getState());

    expect(deliberationSteps.every((step) => step.dataset.revealed === 'true')).toBe(true);
    expect(store.getState().verdictDelivered).toBe(true);
    expect(nodes.verdictStamp.dataset.slam).toBe('true');
  });

  it('will not deliver a verdict before every phase is cleared', () => {
    const deliberationSteps = steps(4);
    const { root, nodes } = createCaseRoot({ lists: { deliberationSteps } });
    const store = storeFrom({ ...completedState, bandariyaAnswer: null });
    const verdict = bindVerdict({ root, store, reducedMotion: CALM });

    verdict.sync(store.getState());

    expect(store.getState().verdictDelivered).toBe(false);
    expect(nodes.verdictStamp.dataset.slam).toBeUndefined();
  });

  it('shakes the page once and then clears the marker', () => {
    vi.useFakeTimers();
    const deliberationSteps = steps(2);
    const { root, nodes } = createCaseRoot({ lists: { deliberationSteps } });
    const store = storeFrom(completedState);
    const verdict = bindVerdict({ root, store, reducedMotion: ANIMATED });
    /* app.js re-syncs every binding on each dispatch; mirror that here. */
    store.subscribe((state) => verdict.sync(state));

    /* Land the verdict but stop short of the 420ms quake auto-clear. */
    vi.advanceTimersByTime(1500);
    expect(nodes.verdictStamp.dataset.slam).toBe('true');
    expect(root.dataset.quake).toBe('true');

    vi.advanceTimersByTime(500);
    expect(root.dataset.quake).toBeUndefined();
  });

  it('never shakes the page under reduced motion', () => {
    const { root } = createCaseRoot({ lists: { deliberationSteps: steps(2) } });
    const store = storeFrom(completedState);
    const verdict = bindVerdict({ root, store, reducedMotion: CALM });

    verdict.sync(store.getState());
    expect(root.dataset.quake).toBeUndefined();
  });

  it('slams only once even if state resyncs', () => {
    const { root, nodes } = createCaseRoot({ lists: { deliberationSteps: steps(2) } });
    const store = storeFrom({ ...completedState, verdictDelivered: true });
    const verdict = bindVerdict({ root, store, reducedMotion: CALM });

    let slamWrites = 0;
    Object.defineProperty(nodes.verdictStamp.dataset, 'slam', {
      configurable: true,
      set() { slamWrites += 1; },
      get() { return 'true'; },
    });

    verdict.sync(store.getState());
    verdict.sync(store.getState());
    expect(slamWrites).toBe(0);
  });
});

describe('staged ending', () => {
  it('stays sealed until the verdict is delivered', () => {
    const endingSteps = steps(4);
    const { root } = createCaseRoot({ lists: { endingSteps } });
    const store = createCaseStore({ storage: undefined });

    bindEnding({ root, store, reducedMotion: CALM });
    expect(endingSteps.every((step) => step.dataset.revealed === undefined)).toBe(true);
  });

  it('shows the complete message at once under reduced motion', () => {
    const endingSteps = steps(4);
    const { root } = createCaseRoot({ lists: { endingSteps } });
    const store = storeFrom({ ...completedState, verdictDelivered: true });

    bindEnding({ root, store, reducedMotion: CALM });
    expect(endingSteps.every((step) => step.dataset.revealed === 'true')).toBe(true);
  });

  it('reveals one line at a time at reading pace', () => {
    vi.useFakeTimers();
    const endingSteps = steps(4);
    const { root } = createCaseRoot({ lists: { endingSteps } });
    const store = storeFrom({ ...completedState, verdictDelivered: true });

    bindEnding({ root, store, reducedMotion: ANIMATED });
    expect(endingSteps[0].dataset.revealed).toBeUndefined();

    vi.advanceTimersByTime(500);
    expect(endingSteps[0].dataset.revealed).toBe('true');
    expect(endingSteps[1].dataset.revealed).toBeUndefined();

    vi.advanceTimersByTime(1000);
    expect(endingSteps[1].dataset.revealed).toBe('true');

    vi.advanceTimersByTime(10_000);
    expect(endingSteps.every((step) => step.dataset.revealed === 'true')).toBe(true);
  });

  it('cancels the reveal on dispose', () => {
    vi.useFakeTimers();
    const endingSteps = steps(4);
    const { root } = createCaseRoot({ lists: { endingSteps } });
    const store = storeFrom({ ...completedState, verdictDelivered: true });

    const ending = bindEnding({ root, store, reducedMotion: ANIMATED });
    ending.dispose();
    vi.advanceTimersByTime(20_000);

    expect(endingSteps.every((step) => step.dataset.revealed === undefined)).toBe(true);
  });
});
