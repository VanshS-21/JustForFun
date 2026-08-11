import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

const html = await readFile(new URL('../../index.html', import.meta.url), 'utf8');

describe('document shell', () => {
  it('declares the private mobile case-file contract', () => {
    expect(html).toContain('<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">');
    expect(html).toContain('<meta name="robots" content="noindex, nofollow, noarchive">');
    expect(html).toContain('<title>Bandariya Investigation Bureau</title>');
    expect(html).toContain('id="sincere-ending"');
    expect(html).toContain('THE CASE IS CLOSED. THE FRIENDSHIP IS NOT.');
  });

  it('keeps the complete approved fallback readable and accessible without JavaScript', () => {
    expect(html.match(/<section id=/g)?.length).toBe(7);
    expect(html).toContain('<footer id="sincere-ending" class="sincere-ending" data-sincere-ending>');

    let previousRegionIndex = -1;
    for (const marker of [
      'id="case-cover"',
      'id="identity"',
      'id="allegations"',
      'id="ice-cream"',
      'id="jail-appeal"',
      'id="interrogation"',
      'id="verdict"',
      'id="sincere-ending"',
    ]) {
      const regionIndex = html.indexOf(marker);
      expect(regionIndex).toBeGreaterThan(previousRegionIndex);
      previousRegionIndex = regionIndex;
    }

    for (const hook of [
      'data-open-case',
      'data-phase',
      'data-question',
      'data-response',
      'data-jail-primary',
      'data-innocence',
      'data-verdict',
      'data-sincere-ending',
    ]) {
      expect(html).toContain(hook);
    }

    for (const [id, legend, responses] of [
      ['iceCream', 'Could you survive seven days without ice cream?', ['Confidence detected. Evidence not detected.', 'Finally, honest testimony.']],
      ['reels', 'Why do you send so many reels?', ['An unlicensed public service.', 'Accurate. Complaint withdrawn.', 'Reel dependence confirmed.']],
      ['bandariya', 'Are you actually a Bandariya?', ['Denial recorded.', 'Partial confession accepted.', 'Case closed early.']],
    ]) {
      expect(html).toContain(`<fieldset data-question="${id}"><legend>${legend}</legend>`);
      expect(html).toContain(`<p data-response="${id}" aria-live="polite">`);
      for (const response of responses) expect(html).toContain(response);
    }

    expect(html).toContain('<img class="suspect-photo" src="./bandriya.jpeg" alt="The very suspicious subject of this case file">');
    expect(html).toContain('GUILTY ON ALL COUNTS');
    expect(html).toContain('Continue sending reels for life, remain obsessed with ice cream, and tolerate being called Bandariyaaaaah forever.');

    const sincereEndingIndex = html.indexOf('id="sincere-ending"');
    const beforeSincereEnding = html.slice(0, sincereEndingIndex);
    expect(sincereEndingIndex).toBeGreaterThan(-1);
    expect(beforeSincereEnding).not.toContain('Anamika');
    expect(html.slice(sincereEndingIndex)).toContain('Anamika, jokes apart');
    expect(html.match(/Anamika/g)).toHaveLength(1);

    const closingLine = 'THE CASE IS CLOSED. THE FRIENDSHIP IS NOT.';
    const closingLineIndex = html.indexOf(closingLine);
    expect(closingLineIndex).toBeGreaterThan(sincereEndingIndex);
    expect(html.slice(closingLineIndex + closingLine.length)).not.toMatch(/<(?:a|button|input|select|textarea)\b/i);
  });
});
