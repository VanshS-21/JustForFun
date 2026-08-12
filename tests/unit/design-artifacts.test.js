import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

const design = await readFile(new URL('../../DESIGN.md', import.meta.url), 'utf8');
const sidecar = JSON.parse(await readFile(new URL('../../.impeccable/design.json', import.meta.url), 'utf8'));
const tokens = await readFile(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');

const declaredTokens = new Map(
  [...tokens.matchAll(/--color-([a-z-]+):\s*(oklch\([^)]*\))/g)].map((match) => [match[1], match[2]]),
);

describe('documented design artifacts', () => {
  /* The generated sidecar and the human-readable doc drift apart the moment
   * anyone edits one of them, so every shared fact is cross-checked. */
  it('documents exactly the colors the stylesheet actually declares', () => {
    expect(declaredTokens.size).toBeGreaterThan(0);
    expect(Object.keys(sidecar.extensions.colorMeta).sort()).toEqual([...declaredTokens.keys()].sort());

    for (const [name, meta] of Object.entries(sidecar.extensions.colorMeta)) {
      expect(meta.canonical, name).toBe(declaredTokens.get(name));
      expect(design, `DESIGN.md ${name}`).toContain(`  ${name}: "${declaredTokens.get(name)}"`);
    }
  });

  it('keeps every narrative rule identical in both artifacts', () => {
    expect(sidecar.narrative.rules.length).toBeGreaterThan(0);

    for (const rule of sidecar.narrative.rules) {
      const documented = design.match(
        new RegExp(`\\*\\*${rule.name.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')}\\.\\*\\* ([^\\r\\n]+)`),
      )?.[1];
      expect(documented, `${rule.name} missing from DESIGN.md`).toBeDefined();
      expect(documented, rule.name).toBe(rule.body);
    }
  });

  it('references only tokens that exist in every component snippet', () => {
    const referenced = new Set(
      sidecar.components.flatMap((component) => (
        [...component.css.matchAll(/var\(--color-([a-z-]+)\)/g)].map((match) => match[1])
      )),
    );
    const unresolved = [...referenced].filter((name) => !declaredTokens.has(name));
    expect(unresolved).toEqual([]);
  });

  it('describes the mono face as the machine voice in both artifacts', () => {
    expect(sidecar.extensions.typographyMeta.outlier).toMatchObject({
      displayName: 'Terminal Face',
    });
    expect(sidecar.extensions.typographyMeta.outlier.purpose).toContain('readout');
    expect(sidecar.extensions.typographyMeta.label).toMatchObject({
      displayName: 'Interface Label',
      purpose: 'Compact metadata and controls in the body family.',
    });

    expect(design).toMatch(/typography:\s*[\s\S]*?  label:\s*[\s\S]*?fontFamily: "Geist, Aptos, sans-serif"/);
    expect(design).toMatch(/typography:\s*[\s\S]*?  outlier:\s*[\s\S]*?fontFamily: "JetBrains Mono, Cascadia Mono, monospace"/);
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
