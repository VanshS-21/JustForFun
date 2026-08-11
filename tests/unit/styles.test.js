import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

const paths = ['tokens.css', 'base.css', 'case-file.css', 'responsive.css'];
const css = (await Promise.all(paths.map((file) => readFile(new URL(`../../src/styles/${file}`, import.meta.url), 'utf8')))).join('\n');

describe('design system CSS', () => {
  it('contains approved tokens and mobile safety', () => {
    expect(css).toContain('--color-paper: oklch(94% 0.028 80)');
    expect(css).toContain('--color-signal: oklch(61% 0.18 28)');
    expect(css).toMatch(/html[^{]*\{[^}]*overflow-x:\s*clip/s);
    expect(css).toMatch(/body[^{]*\{[^}]*overflow-x:\s*clip/s);
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
  });

  it('rejects banned patterns', () => {
    expect(css).not.toMatch(/#000(?:000)?\b|#fff(?:fff)?\b/i);
    expect(css).not.toMatch(/background-clip:\s*text|backdrop-filter:\s*blur|transition:\s*all|overflow-x:\s*hidden/i);
  });
});
