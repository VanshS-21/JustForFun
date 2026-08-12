import { describe, expect, it } from 'vitest';
import {
  CERTIFICATE,
  CHARGES,
  DELIBERATION,
  ENDING,
  FORENSICS,
  JAIL,
  PROTEST,
  QUESTIONS,
  SPELLING,
  SUSPECT,
  VERDICT,
} from '../../src/content/case-copy.js';
import { REDACTION_TOTAL } from '../../src/state/case-state.js';

describe('case copy', () => {
  it('locks every response path and the ending', () => {
    for (const [id, question] of Object.entries(QUESTIONS)) {
      const options = Object.keys(question.options);
      expect(options.length, id).toBeGreaterThanOrEqual(2);
      expect(Object.keys(question.responses).sort(), id).toEqual([...options].sort());
      for (const response of Object.values(question.responses)) {
        expect(response.length, `${id} response`).toBeGreaterThan(0);
      }
    }

    expect(JAIL.labels).toHaveLength(3);
    expect(JAIL.messages).toHaveLength(3);
    expect(DELIBERATION.length).toBeGreaterThanOrEqual(3);
    expect(ENDING.address).toContain(SUSPECT.name);
    expect(ENDING.close).toBe('Case closed. Dosti closed nahi.');
  });

  it('counts every censor bar the state machine has to cap', () => {
    const bars = CHARGES.flatMap((charge) => charge.parts.filter((part) => part.redacted));
    expect(bars.length).toBe(REDACTION_TOTAL);
    expect(REDACTION_TOTAL).toBeGreaterThan(0);
  });

  it('gives every charge a code, a title, and readable prose without JavaScript', () => {
    const codes = CHARGES.map((charge) => charge.code);
    expect(new Set(codes).size).toBe(codes.length);

    for (const charge of CHARGES) {
      expect(charge.code).toMatch(/^A-\d{2}$/);
      expect(charge.title.length).toBeGreaterThan(0);
      const prose = charge.parts.map((part) => part.text).join('');
      expect(prose.length, charge.code).toBeGreaterThan(40);
    }
  });

  it('keeps the certificate in the convict own spelling', () => {
    /* If someone "corrects" these the punchline dies, so they are pinned. */
    expect(CERTIFICATE.heading).toBe('Parman Pattr');
    expect(CERTIFICATE.fields.name).toBe('Doshee');
    expect(CERTIFICATE.sentenceValue).toContain('Zindagi bhar');
    expect(CERTIFICATE.disclaimer).toContain('spelling');
  });

  it('keeps the rigged questions rigged', () => {
    /* Every "wrong" answer still concedes she was right — that is the joke. */
    for (const response of Object.values(QUESTIONS.wrong.responses)) {
      expect(response.toLowerCase()).not.toContain('galat thi');
    }
    /* Only her own spelling is accepted as correct. */
    expect(QUESTIONS.spelling.responses.correct).toContain('Galat');
    expect(QUESTIONS.spelling.responses.bandariya).toContain('Sahi');
    expect(QUESTIONS.spelling.options.bandariya).toBe(SPELLING.exhibits[0].bandariya);
  });

  it('keeps interactive labels short enough to stay on one line at 320px', () => {
    const labels = [
      ...Object.values(QUESTIONS).flatMap((question) => Object.values(question.options)),
      ...JAIL.labels,
      JAIL.finalLabel,
      JAIL.innocenceLabel,
      PROTEST.buttonLabel,
      PROTEST.permissionLabel,
    ];

    for (const label of labels) {
      expect(label.length, `"${label}" is too long for a 320px control`).toBeLessThanOrEqual(26);
    }
  });

  it('names the suspect and her alias consistently', () => {
    expect(SUSPECT.alias).toBe('BANDARIYAAAAAH');
    expect(FORENSICS.identified.toUpperCase()).toContain(SUSPECT.alias);
    expect(VERDICT.sentence).toContain('Bandariyaaaaah');
  });
});
