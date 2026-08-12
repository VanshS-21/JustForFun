import { describe, expect, it } from 'vitest';
import { QUESTIONS } from '../../src/content/case-copy.js';
import { INITIAL_STATE } from '../../src/state/case-state.js';
import { createCaseStore } from '../../src/state/storage.js';
import { bindCertificate, summarizeAnswers } from '../../src/ui/certificate.js';
import { createCaseRoot } from './helpers/dom.js';

const answered = {
  ...INITIAL_STATE,
  iceCreamAnswer: 'no-chance',
  reelAnswer: 'love',
  bandariyaAnswer: 'absolutely',
};

describe('verdict certificate', () => {
  it('reads her own answers back to her', () => {
    const summary = summarizeAnswers(answered);

    expect(summary).toContain(QUESTIONS.iceCream.options['no-chance']);
    expect(summary).toContain(QUESTIONS.reels.options.love);
    expect(summary).toContain(QUESTIONS.bandariya.options.absolutely);
  });

  it('lists only the questions she actually answered', () => {
    const partial = { ...INITIAL_STATE, reelAnswer: 'cannot-stop' };
    expect(summarizeAnswers(partial)).toBe(QUESTIONS.reels.options['cannot-stop']);
  });

  it('stays readable when nothing has been answered', () => {
    expect(summarizeAnswers(INITIAL_STATE)).toBe('Koi bayaan darj nahi');
  });

  it('stamps a formatted date onto the card', () => {
    const { root, nodes } = createCaseRoot();
    const store = createCaseStore({ storage: undefined });

    bindCertificate({ root, store, now: () => new Date('2026-08-12T00:00:00Z') });

    expect(nodes.certificateDate.textContent).toMatch(/2026/);
    expect(nodes.certificateDate.textContent).not.toBe('Aaj');
  });

  it('refreshes the confession line as answers land', () => {
    const { root, nodes } = createCaseRoot();
    const store = createCaseStore({ storage: undefined });
    const certificate = bindCertificate({ root, store });

    expect(nodes.certificateAnswers.textContent).toBe('Koi bayaan darj nahi');

    certificate.sync(answered);
    expect(nodes.certificateAnswers.textContent).toContain(QUESTIONS.bandariya.options.absolutely);
  });

  it('stops writing after disposal', () => {
    const { root, nodes } = createCaseRoot();
    const store = createCaseStore({ storage: undefined });
    const certificate = bindCertificate({ root, store });

    certificate.dispose();
    certificate.sync(answered);

    expect(nodes.certificateAnswers.textContent).toBe('Koi bayaan darj nahi');
  });
});
