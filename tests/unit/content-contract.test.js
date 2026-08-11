import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

const html = await readFile(new URL('../../index.html', import.meta.url), 'utf8');

describe('progressive case-file content', () => {
  it('renders the complete readable fallback with accessible controls', () => {
    expect(html.match(/<section/g)?.length).toBe(7);

    for (const id of ['iceCream', 'reels', 'bandariya']) {
      expect(html).toContain(`<fieldset data-question="${id}">`);
      expect(html).toContain(`<p data-response="${id}" aria-live="polite">`);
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

    expect(html).toContain('<div class="suspect-silhouette" role="img" aria-label="Redacted silhouette representing the suspect">');
    expect(html).toContain('Anamika, jokes apart');

    const closingLine = 'THE CASE IS CLOSED. THE FRIENDSHIP IS NOT.';
    const endingIndex = html.indexOf(closingLine);
    expect(endingIndex).toBeGreaterThan(-1);
    expect(html.slice(endingIndex + closingLine.length)).not.toMatch(/<(?:a|button|input|select|textarea)\b/i);
  });
});
