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
});
