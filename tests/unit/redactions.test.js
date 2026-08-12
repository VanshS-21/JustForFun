import { afterEach, describe, expect, it, vi } from 'vitest';
import { createCaseStore } from '../../src/state/storage.js';
import { bindRedactions } from '../../src/ui/redactions.js';
import { createCaseRoot, createEventNode, fakeDocument } from './helpers/dom.js';

function createCharge(code, barTexts) {
  const bars = barTexts.map((text) => {
    const bar = createEventNode({ textContent: text });
    bar.classList = { add() {} };
    return bar;
  });
  const charge = createEventNode({ dataset: { charge: code } });
  charge.querySelectorAll = (selector) => (selector === '[data-redaction]' ? bars : []);
  return { charge, bars };
}

function setup({ reducedMotion } = {}) {
  const first = createCharge('A-01', ['ek chhoti si scoop', 'favourite flavour poocha hi nahi']);
  const second = createCharge('A-02', ['50 se zyada']);
  const { root } = createCaseRoot({ charges: [first.charge, second.charge] });
  const store = createCaseStore({ storage: undefined });
  const dispose = bindRedactions({ root, store, reducedMotion, doc: fakeDocument });
  return { first, second, store, dispose };
}

afterEach(() => {
  vi.useRealTimers();
});

describe('redaction bars', () => {
  it('covers each marked span and hands the charge a single full-size control', () => {
    const { first } = setup({ reducedMotion: { matches: true } });

    for (const bar of first.bars) {
      expect(bar.dataset.state).toBe('hidden');
      /* Text moves into a child span so the bar itself renders empty. */
      expect(bar.textContent).toBe('');
      expect(bar.children).toHaveLength(2);
    }

    /* One button per charge, not one per bar — keeps every target at 44px. */
    const buttons = first.charge.children.filter((child) => child.type === 'button');
    expect(buttons).toHaveLength(1);
    expect(buttons[0].textContent).toBe('Declassify');
  });

  it('announces the covered word to assistive tech before it is revealed', () => {
    const { first } = setup({ reducedMotion: { matches: true } });
    const [cover] = first.bars[0].children;

    expect(cover.className).toBe('redaction-bar');
    expect(cover.children[0].className).toBe('visually-hidden');
    expect(cover.children[0].textContent).toBe('redacted');
  });

  it('reveals every bar in the charge and counts each one once', () => {
    const { first, store } = setup({ reducedMotion: { matches: true } });
    const button = first.charge.children.find((child) => child.type === 'button');

    button.emit('click');

    expect(first.bars.every((bar) => bar.dataset.state === 'shown')).toBe(true);
    expect(store.getState().redactionsRevealed).toBe(2);
    expect(button.disabled).toBe(true);
    expect(button.textContent).toBe('Declassified');
  });

  it('ignores repeat presses so the counter cannot be inflated', () => {
    const { first, store } = setup({ reducedMotion: { matches: true } });
    const button = first.charge.children.find((child) => child.type === 'button');

    button.emit('click');
    button.emit('click');
    button.emit('click');

    expect(store.getState().redactionsRevealed).toBe(2);
  });

  it('staggers the reveal when motion is allowed', () => {
    vi.useFakeTimers();
    const { first, store } = setup({ reducedMotion: { matches: false } });
    const button = first.charge.children.find((child) => child.type === 'button');

    button.emit('click');
    expect(first.bars[0].dataset.state).toBe('shown');
    expect(first.bars[1].dataset.state).toBe('hidden');

    vi.advanceTimersByTime(200);
    expect(first.bars[1].dataset.state).toBe('shown');
    expect(store.getState().redactionsRevealed).toBe(2);
  });

  it('cancels pending reveals and removes handlers on dispose', () => {
    vi.useFakeTimers();
    const { first, store, dispose } = setup({ reducedMotion: { matches: false } });
    const button = first.charge.children.find((child) => child.type === 'button');

    button.emit('click');
    dispose();
    dispose();
    vi.advanceTimersByTime(1000);

    expect(first.bars[1].dataset.state).toBe('hidden');
    expect(store.getState().redactionsRevealed).toBe(1);
    expect(button.listenerCount('click')).toBe(0);
  });
});
