import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import {
  CERTIFICATE,
  CHARGES,
  COVER,
  DELIBERATION,
  ENDING,
  FORENSICS,
  JAIL,
  PROTEST,
  QUESTIONS,
  SPELLING,
  VERDICT,
} from '../../src/content/case-copy.js';

const html = await readFile(new URL('../../index.html', import.meta.url), 'utf8');
const copySource = await readFile(new URL('../../src/content/case-copy.js', import.meta.url), 'utf8');

describe('document shell', () => {
  it('declares the private mobile case-file contract', () => {
    expect(html).toContain('<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">');
    expect(html).toContain('<meta name="robots" content="noindex, nofollow, noarchive">');
    expect(html).toContain('<title>Bandariya Investigation Bureau</title>');
    /* Without this the browser requests /favicon.ico and gets a 404. */
    expect(html).toMatch(/<link rel="icon" href="data:image\/svg\+xml,/);
    expect(html).toContain('id="sincere-ending"');
    expect(html).toContain(ENDING.close);
  });

  it('orders every narrative region and exposes each behaviour hook', () => {
    expect(html).toContain('<footer id="sincere-ending" class="sincere-ending" data-sincere-ending>');

    let previousRegionIndex = -1;
    for (const marker of [
      'id="case-cover"',
      'id="identity"',
      'id="allegations"',
      'id="ice-cream"',
      'id="spelling"',
      'id="jail-appeal"',
      'id="protest"',
      'id="interrogation"',
      'id="deliberation"',
      'id="verdict"',
      'id="certificate"',
      'id="sincere-ending"',
    ]) {
      const regionIndex = html.indexOf(marker);
      expect(regionIndex, marker).toBeGreaterThan(previousRegionIndex);
      previousRegionIndex = regionIndex;
    }

    for (const hook of [
      'data-open-case',
      'data-phase',
      'data-question',
      'data-response',
      'data-scan-frame',
      'data-scan-step',
      'data-scan-verdict',
      'data-redaction',
      'data-charge',
      'data-jail-primary',
      'data-innocence',
      'data-protest-button',
      'data-protest-status',
      'data-deliberation-step',
      'data-verdict',
      'data-verdict-stamp',
      'data-certificate',
      'data-certificate-date',
      'data-certificate-answers',
      'data-ending-step',
      'data-sincere-ending',
    ]) {
      expect(html, hook).toContain(hook);
    }
  });

  /* The progressively revealed beats live in the markup, not in JavaScript, so
   * the no-JS document stays complete. These assertions stop the two copies
   * from drifting apart. */
  it('keeps every copy constant present in the served markup', () => {
    /* The cover action doubles as the locator every e2e spec opens the case
     * with, so a silent rename here costs a suite of timeouts. */
    expect(html).toContain(`data-open-case>${COVER.action} `);
    expect(html).toContain(COVER.label);
    expect(html).toContain(COVER.deck);
    expect(html).toContain(COVER.stamp);

    for (const line of FORENSICS.lines) expect(html, line).toContain(line);
    expect(html).toContain(FORENSICS.identified);
    for (const entry of FORENSICS.dossier) {
      expect(html, entry.term).toContain(`<dt>${entry.term}</dt>`);
    }

    for (const charge of CHARGES) {
      expect(html, charge.code).toContain(`data-charge="${charge.code}"`);
      expect(html, charge.title).toContain(charge.title);
      for (const part of charge.parts) {
        if (part.redacted) expect(html, part.text).toContain(`<span data-redaction>${part.text}</span>`);
      }
    }

    for (const exhibit of SPELLING.exhibits) {
      expect(html, exhibit.bandariya).toContain(exhibit.bandariya);
    }

    for (const [id, question] of Object.entries(QUESTIONS)) {
      expect(html, id).toContain(`<fieldset data-question="${id}">`);
      expect(html, question.prompt).toContain(`<legend>${question.prompt}</legend>`);
      expect(html).toContain(`<p data-response="${id}" aria-live="polite">`);
      for (const label of Object.values(question.options)) expect(html, label).toContain(label);
      for (const response of Object.values(question.responses)) expect(html, response).toContain(response);
    }

    for (const message of JAIL.messages) expect(html, message).toContain(message);
    expect(html).toContain(JAIL.revocation);
    expect(html).toContain(JAIL.labels[0]);
    expect(html).toContain(JAIL.innocenceLabel);

    expect(html).toContain(PROTEST.buttonLabel);
    expect(html).toContain(PROTEST.registered);

    for (const line of DELIBERATION) expect(html, line).toContain(line);

    expect(html).toContain(VERDICT.heading);
    expect(html).toContain(VERDICT.sentence);
    expect(html).toContain(CERTIFICATE.heading);
    expect(html).toContain(CERTIFICATE.disclaimer);

    for (const line of ENDING.lines) expect(html, line).toContain(line);
    expect(html).toContain(ENDING.headline);
    expect(html).toContain(ENDING.message);
  });

  it('holds the sincere turn back until after the verdict and ends with no controls', () => {
    const verdictIndex = html.indexOf('id="verdict"');
    expect(html.slice(0, verdictIndex)).not.toContain('Anamika');

    const closingIndex = html.indexOf(ENDING.close);
    expect(closingIndex).toBeGreaterThan(html.indexOf('id="sincere-ending"'));
    expect(html.slice(closingIndex + ENDING.close.length)).not.toMatch(/<(?:a|button|input|select|textarea)\b/i);
  });
});

/* The one rule in this project that is not about taste. The suspect lost both
 * parents in a car accident; no joke may go anywhere near it. Encoded as a
 * test so it survives every future copy edit. */
describe('hard content boundaries', () => {
  const FORBIDDEN = [
    'parent', 'parents', 'mummy', 'papa', 'mom', 'dad', 'maa', 'pita',
    'family', 'ghar', 'orphan', 'accident', 'car', 'gaadi', 'drive', 'driving',
  ];

  /* `<head>` carries the Google Fonts URL (…?family=Barlow+Condensed), which is
   * infrastructure rather than copy, so only the body and the copy module are
   * scanned. */
  const body = html.slice(html.indexOf('<body>'));

  /* The rules themselves are written in the copy module's header comment, so
   * it is stripped before scanning or the guard would flag its own wording. */
  const stripHeader = (source) => source.replace(/^\/\*[\s\S]*?\*\//, '');

  it.each([['index.html body', body], ['case-copy.js', copySource]])(
    '%s never references family, home, or road travel',
    (_label, source) => {
      const prose = stripHeader(source);
      const hits = FORBIDDEN.filter((word) => new RegExp(`\\b${word}\\b`, 'i').test(prose));
      expect(hits).toEqual([]);
    },
  );

  /* She is not a tech person and does not read formal Hindi. A joke she has to
   * decode is not a joke, so the Sanskritised vocabulary that made the first
   * draft unreadable is banned outright. Write the Hinglish people text in. */
  const TOO_FORMAL = [
    'vishleshan', 'iqbal', 'pramanik', 'dastavej', 'anusandhan', 'atyant',
    'atyadhik', 'vidambana', 'spashtikaran', 'sweekar', 'khaarij', 'prasaar',
    'vaigyanik', 'nivaas', 'aanshik', 'bhaugolik', 'laapravahi', 'saavdhani',
    'chetavni', 'dhanyavaad', 'gopniya', 'sandigdh', 'tippani', 'vyarth',
    'sthiti', 'maatra', 'aarop', 'likhawat', 'paarangat', 'uplabdh',
  ];

  it.each([['index.html body', body], ['case-copy.js', copySource]])(
    '%s stays in everyday Hinglish',
    (_label, source) => {
      const prose = stripHeader(source);
      const hits = TOO_FORMAL.filter((word) => new RegExp(`\\b${word}\\b`, 'i').test(prose));
      expect(hits).toEqual([]);
    },
  );

  it('never jokes about appearance', () => {
    const hits = ['pretty', 'ugly', 'fat', 'thin', 'skin', 'shakal', 'chehra', 'moti', 'patli']
      .filter((word) => new RegExp(`\\b${word}\\b`, 'i').test(html));
    expect(hits).toEqual([]);
  });
});
