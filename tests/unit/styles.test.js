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

  it('reserves the third typeface for the breach banner and suspicion stamp only', () => {
    expect(css).toContain('--font-outlier: "JetBrains Mono", "Cascadia Mono", monospace');
    expect(css).not.toContain('--font-label:');
    expect(css.match(/font-family:\s*var\(--font-outlier\)/g) ?? []).toHaveLength(2);
    expect(css).toMatch(/\.security-banner\s*\{[^}]*font-family:\s*var\(--font-outlier\)/s);
    expect(css).toMatch(/\.case-stamp\s*\{[^}]*font-family:\s*var\(--font-outlier\)/s);
  });

  it('numbers every narrative phase without duplicating its visible heading number', () => {
    const phaseNumbers = [
      ['identity', '01'],
      ['allegations', '02'],
      ['iceCream', '03'],
      ['jail', '04'],
      ['interrogation', '05'],
    ];

    for (const [phase, number] of phaseNumbers) {
      expect(css).toMatch(new RegExp(`\\[data-phase="${phase}"\\]::before\\s*\\{[^}]*content:\\s*"${number}"`, 's'));
    }

    expect(css).toMatch(/\.phase-heading\s*>\s*span\s*\{[^}]*display:\s*none/s);
    expect(css).toMatch(/\.case-phase:target::before\s*\{[^}]*var\(--color-signal\)/s);
    expect(css).toMatch(/\.case-phase\[data-complete="true"\]::before\s*\{[^}]*var\(--color-ink\)/s);
  });

  it('keeps the bureau mark touch-sized and visibly pressable', () => {
    expect(css).toMatch(/\.bureau-mark\s*\{[^}]*display:\s*inline-flex/s);
    expect(css).toMatch(/\.bureau-mark\s*\{[^}]*min-inline-size:\s*var\(--size-control\)/s);
    expect(css).toMatch(/\.bureau-mark\s*\{[^}]*min-block-size:\s*var\(--size-control\)/s);
    expect(css).toMatch(/\.bureau-mark\s*\{[^}]*align-items:\s*center/s);
    expect(css).toMatch(/\.bureau-mark\s*\{[^}]*justify-content:\s*center/s);
    expect(css).toMatch(/\.bureau-mark:active\s*\{[^}]*transform:/s);
    expect(css).toMatch(/@media \(hover: hover\) and \(pointer: fine\)[\s\S]*?\.bureau-mark:not\(\[aria-disabled="true"\]\):hover\s*\{[^}]*background-color:\s*var\(--color-paper-deep\)/s);
  });

  it('reserves live-copy height in line-height units', () => {
    expect(css).toMatch(/\[data-response\]\s*\{[^}]*min-block-size:\s*[^;}]*\d+lh/s);
    expect(css).toMatch(/\[data-jail-status\]\s*\{[^}]*min-block-size:\s*[^;}]*\d+lh/s);
  });

  it('uses dedicated high-contrast tokens for disabled controls', () => {
    expect(css).toContain('--color-disabled-foreground:');
    expect(css).toContain('--color-disabled-surface:');
    expect(css).toContain('--color-disabled-border:');
    expect(css).toMatch(/button:disabled[^{]*\{[^}]*color:\s*var\(--color-disabled-foreground\)/s);
    expect(css).toMatch(/button:disabled[^{]*\{[^}]*background:\s*var\(--color-disabled-surface\)/s);
    expect(css).toMatch(/button:disabled[^{]*\{[^}]*border-color:\s*var\(--color-disabled-border\)/s);
    expect(css).toMatch(/\.action\[aria-disabled="true"\]\s*\{[^}]*color:\s*var\(--color-disabled-foreground\)/s);
    expect(css).toMatch(/label:has\(input:disabled\)\s*\{[^}]*background-color:\s*var\(--color-disabled-surface\)/s);
    expect(css).not.toMatch(/(?:button:disabled|\[aria-disabled="true"\]|:has\(input:disabled\)|input\[type="radio"\]:disabled)[^{]*\{[^}]*opacity:/s);
  });

  it('caps the single-column evidence visual before the desktop split', () => {
    expect(css).toMatch(/\.suspect-photo\s*\{[^}]*max-inline-size:\s*var\(/s);
    expect(css).toMatch(/\.suspect-photo\s*\{[^}]*margin-inline:\s*auto/s);
    expect(css).toMatch(/\.suspect-photo\s*\{[^}]*object-fit:\s*cover/s);
  });

  it('shares the safe-area inset between sticky and scroll geometry', () => {
    expect(css).toContain('--safe-area-top: env(safe-area-inset-top, 0px)');
    expect(css).toMatch(/html\s*\{[^}]*scroll-padding-block-start:[^;}]*var\(--safe-area-top\)/s);
    expect(css).toMatch(/\.bureau-header\s*\{[^}]*inset-block-start:\s*var\(--safe-area-top\)/s);
  });
});
