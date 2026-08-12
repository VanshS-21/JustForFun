import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

const paths = ['tokens.css', 'base.css', 'case-file.css', 'responsive.css'];
const css = (await Promise.all(paths.map((file) => readFile(new URL(`../../src/styles/${file}`, import.meta.url), 'utf8')))).join('\n');

describe('design system CSS', () => {
  it('contains the approved dark tokens and mobile safety', () => {
    expect(css).toContain('--color-void: oklch(17% 0.014 40)');
    expect(css).toContain('--color-signal: oklch(64% 0.235 27)');
    expect(css).toContain('--color-caution: oklch(85% 0.17 92)');
    expect(css).toMatch(/html[^{]*\{[^}]*overflow-x:\s*clip/s);
    expect(css).toMatch(/body[^{]*\{[^}]*overflow-x:\s*clip/s);
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
  });

  it('rejects banned patterns', () => {
    expect(css).not.toMatch(/#000(?:000)?\b|#fff(?:fff)?\b/i);
    expect(css).not.toMatch(/background-clip:\s*text|backdrop-filter:\s*blur|transition:\s*all|overflow-x:\s*hidden/i);
  });

  /* Controls only ever sit on dark surfaces, which is what lets a single
   * bright focus ring clear 3:1 everywhere. The certificate is the one light
   * card and it deliberately holds nothing focusable. */
  it('keeps every focusable surface dark so one focus ring works everywhere', () => {
    expect(css).toContain('--color-focus: oklch(85% 0.18 95)');
    expect(css).toMatch(/:focus-visible\s*\{[^}]*outline:\s*3px solid var\(--color-focus\)/s);
    expect(css).toMatch(/fieldset\s*\{[^}]*background-color:\s*var\(--color-void-raised\)/s);
    expect(css).toMatch(/\.jail-actions,\s*\.protest-actions\s*\{[^}]*background-color:\s*var\(--color-void-raised\)/s);
    expect(css).toMatch(/\.evidence-sheet\s*\{[^}]*background-color:\s*var\(--color-void-raised\)/s);
  });

  it('reserves the mono face for readouts and stamps, never for body or controls', () => {
    expect(css).toContain('--font-outlier: "JetBrains Mono", "Cascadia Mono", monospace');
    expect(css).not.toContain('--font-label:');

    for (const selector of ['.security-banner', '.case-stamp', '.scan-readout', '.deliberation-lines']) {
      expect(css, selector).toMatch(
        new RegExp(`\\${selector}\\s*\\{[^}]*font-family:\\s*var\\(--font-outlier\\)`, 's'),
      );
    }

    expect(css).toMatch(/body\s*\{[^}]*font-family:\s*var\(--font-body\)/s);
    expect(css).toMatch(/^button\s*\{[^}]*font-family:\s*var\(--font-body\)/ms);
    expect(css).toMatch(/\.case-label\s*\{[^}]*font-family:\s*var\(--font-body\)/s);
  });

  it('numbers all seven narrative phases without duplicating the visible heading number', () => {
    const phaseNumbers = [
      ['identity', '01'],
      ['allegations', '02'],
      ['iceCream', '03'],
      ['spelling', '04'],
      ['jail', '05'],
      ['protest', '06'],
      ['interrogation', '07'],
    ];

    for (const [phase, number] of phaseNumbers) {
      expect(css, phase).toMatch(new RegExp(`\\[data-phase="${phase}"\\]::before\\s*\\{[^}]*content:\\s*"${number}"`, 's'));
    }

    expect(css).toMatch(/\.phase-heading\s*>\s*span\s*\{[^}]*display:\s*none/s);
    expect(css).toMatch(/\.case-phase:target::before\s*\{[^}]*var\(--color-signal\)/s);
    expect(css).toMatch(/\.case-phase\[data-complete="true"\]::before\s*\{[^}]*var\(--color-paper\)/s);
  });

  it('keeps the bureau mark touch-sized and visibly pressable', () => {
    expect(css).toMatch(/\.bureau-mark\s*\{[^}]*display:\s*inline-flex/s);
    expect(css).toMatch(/\.bureau-mark\s*\{[^}]*min-inline-size:\s*var\(--size-control\)/s);
    expect(css).toMatch(/\.bureau-mark\s*\{[^}]*min-block-size:\s*var\(--size-control\)/s);
    expect(css).toMatch(/\.bureau-mark\s*\{[^}]*align-items:\s*center/s);
    expect(css).toMatch(/\.bureau-mark\s*\{[^}]*justify-content:\s*center/s);
    expect(css).toMatch(/\.bureau-mark:active\s*\{[^}]*transform:/s);
    expect(css).toMatch(/@media \(hover: hover\) and \(pointer: fine\)[\s\S]*?\.bureau-mark:not\(\[aria-disabled="true"\]\):hover\s*\{[^}]*background-color:\s*var\(--color-void-raised\)/s);
  });

  it('reserves live-copy height in line-height units', () => {
    expect(css).toMatch(/\[data-response\]\s*\{[^}]*min-block-size:\s*[^;}]*\d+lh/s);
    expect(css).toMatch(/\[data-jail-status\]\s*\{[^}]*min-block-size:\s*[^;}]*\d+lh/s);
    expect(css).toMatch(/\[data-protest-status\]\s*\{[^}]*min-block-size:\s*[^;}]*\d+lh/s);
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
    expect(css).toMatch(/\.exhibit-strip img\s*\{[^}]*object-fit:\s*cover/s);
  });

  it('shares the safe-area inset between sticky and scroll geometry', () => {
    expect(css).toContain('--safe-area-top: env(safe-area-inset-top, 0px)');
    expect(css).toMatch(/html\s*\{[^}]*scroll-padding-block-start:[^;}]*var\(--safe-area-top\)/s);
    expect(css).toMatch(/\.bureau-header\s*\{[^}]*inset-block-start:\s*var\(--safe-area-top\)/s);
  });

  it('drives every new spectacle from a data attribute with a calm fallback', () => {
    expect(css).toMatch(/@keyframes scan-sweep/);
    expect(css).toMatch(/@keyframes stamp-slam/);
    expect(css).toMatch(/@keyframes quake/);
    expect(css).toMatch(/\.scan-frame\[data-scan="scanning"\] \.scan-line\s*\{[^}]*animation:\s*scan-sweep/s);
    expect(css).toMatch(/\.verdict-stamp\[data-slam="true"\]\s*\{[^}]*animation:\s*stamp-slam/s);
    expect(css).toMatch(/#case-file\[data-quake="true"\]\s*\{[^}]*animation:\s*quake/s);

    const reducedMotion = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
    for (const selector of ['.scan-line', '.verdict-stamp']) {
      expect(reducedMotion, selector).toContain(selector);
    }
    expect(reducedMotion).toMatch(/animation:\s*none\s*!important/);
  });

  it('hides redacted text behind a bar until its charge is declassified', () => {
    expect(css).toMatch(/\.redaction-text\s*\{[^}]*display:\s*none/s);
    expect(css).toMatch(/\.redaction\[data-state="shown"\] \.redaction-text\s*\{[^}]*display:\s*inline/s);
    expect(css).toMatch(/\.redaction\[data-state="shown"\] \.redaction-bar\s*\{[^}]*display:\s*none/s);
    expect(css).toMatch(/\.visually-hidden\s*\{[^}]*clip-path:\s*inset\(50%\)/s);
  });

  it('reveals progressive beats only once JavaScript has taken over', () => {
    expect(css).toMatch(/#case-file\[data-enhanced="true"\][^{]*\[data-scan-step\][\s\S]*?opacity:\s*0/);
    expect(css).toMatch(/\[data-revealed="true"\]\s*\{[^}]*opacity:\s*1/s);
  });
});
