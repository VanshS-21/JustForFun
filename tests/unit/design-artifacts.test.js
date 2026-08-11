import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

const design = await readFile(new URL('../../DESIGN.md', import.meta.url), 'utf8');
const sidecar = JSON.parse(await readFile(new URL('../../.impeccable/design.json', import.meta.url), 'utf8'));

describe('documented design artifacts', () => {
  it('documents the third face as a two-slot outlier rather than a general label role', () => {
    expect(design).toMatch(/typography:\s*[\s\S]*?  label:\s*[\s\S]*?fontFamily: "Geist, Aptos, sans-serif"/);
    expect(design).toMatch(/typography:\s*[\s\S]*?  outlier:\s*[\s\S]*?fontFamily: "JetBrains Mono, Cascadia Mono, monospace"/);
    expect(design).toContain('**The Signature Outlier Rule.**');
    expect(sidecar.extensions.typographyMeta.label).toMatchObject({
      displayName: 'Interface Label',
      purpose: 'Compact metadata and controls in the body family.',
    });
    expect(sidecar.extensions.typographyMeta.outlier).toMatchObject({
      displayName: 'Signature Stamp',
      purpose: 'JetBrains Mono reserved for the security breach banner and suspicion stamp only.',
    });

    const designRuleBody = design.match(/\*\*The Signature Outlier Rule\.\*\* ([^\r\n]+)/)?.[1];
    const sidecarRuleBody = sidecar.narrative.rules.find(
      (rule) => rule.name === 'The Signature Outlier Rule',
    )?.body;
    expect(designRuleBody).toBeDefined();
    expect(sidecarRuleBody).toBe(designRuleBody);
  });

  it.each([
    ['Testimony Choice', 'ds-choice'],
    ['Selected Testimony Choice', 'ds-choice-selected'],
  ])('%s snippet scopes focus and disabled treatment to its native radio', (name, className) => {
    const component = sidecar.components.find((candidate) => candidate.name === name);
    expect(component).toBeDefined();

    const { css } = component;
    expect(css).toContain(`.${className}:has(input:focus-visible)`);
    expect(css).not.toContain(':focus-within');
    expect(css).toContain(`.${className}:has(input:disabled)`);
    expect(css).toContain('border-color: var(--color-disabled-border)');
    expect(css).toContain('background: var(--color-disabled-surface)');
    expect(css).toContain('color: var(--color-disabled-foreground)');
    expect(css).toContain('cursor: not-allowed');
    expect(css).toContain(`.${className} input:disabled`);
    expect(css).toContain('accent-color: var(--color-disabled-border)');
    expect(css).not.toMatch(/:disabled[^}]*opacity:/);
  });
});
