# Bandariya Investigation Bureau Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved mobile-first Bandariya Investigation Bureau as a polished static website with progressive enhancement, deterministic trolling interactions, session recovery, and a sincere final message for Anamika.

**Architecture:** Use a single semantic HTML document as the complete no-JavaScript fallback. Small vanilla JavaScript modules provide a reducer-backed state store, versioned `sessionStorage`, interrogation responses, jail-appeal behavior, and gated progression. Vite builds the static site, Vitest covers pure logic and static contracts, and Playwright covers the complete experience, accessibility, responsive widths, reduced motion, JavaScript-disabled fallback, and visual screenshots.

**Tech Stack:** Node.js 22.12 or newer, Vite 8.1, vanilla ES modules, CSS with OKLCH tokens, Vitest 4, Playwright Test with Chromium, `@axe-core/playwright`, and `html-validate`.

## Global Constraints

- Treat `docs/superpowers/specs/2026-08-11-bandariya-investigation-bureau-design.md` as the source of truth.
- Intended visitor: Anamika. Roasts use "Bandariyaaaaah"; her real name appears only in the sincere ending.
- Use static HTML, modular CSS, and vanilla JavaScript. Do not add React, Next.js, a backend, database, animation framework, analytics, cookies, or icon package.
- Preserve the complete story when JavaScript is disabled or bootstrap fails.
- Store only versioned progress in `sessionStorage`; transmit no personal or interaction data.
- Use the exact approved copy from specification section 4. Add no appearance-based, sexual, romantic, hardship-based, or genuinely private jokes.
- Use Barlow Condensed for display, Geist for body, and JetBrains Mono for evidence labels.
- Use the approved OKLCH palette. Signal coral is limited to warnings, stamps, selection, focus, and verdict emphasis.
- Every touch target is at least 44 by 44 CSS pixels. Interactive labels never wrap.
- Verify 320, 375, 414, 768, and 960 CSS-pixel widths.
- `html` and `body` use `overflow-x: clip`, never `hidden`.
- Support `prefers-reduced-motion`; spatial motion becomes an opacity change of at most 150 milliseconds.
- Animate only `transform` and `opacity`. Focus rings appear instantly.
- No autoplay audio, flashing, parallax, cursor effects, scroll hijacking, infinite decorative animation, gradient text, glassmorphism, or repeated identical card grids.
- Nothing interactive appears after "THE CASE IS CLOSED. THE FRIENDSHIP IS NOT."
- Use Windows-friendly commands: `npm.cmd`, `npx.cmd`, and `git`.

## File Structure

```text
index.html                          Complete semantic case file and no-JS fallback
package.json                        Scripts, Node floor, dependencies
vite.config.js                      Vite and Vitest configuration
playwright.config.js                Browser server and artifact settings
html-validate.json                  HTML validation rules
src/app.js                          Fail-open bootstrap and store wiring
src/content/case-copy.js            Exact approved copy and response maps
src/state/case-state.js             State, reducer, normalization, unlock rules
src/state/storage.js                Versioned sessionStorage adapter
src/ui/progression.js               Phase locking and rendering
src/ui/interrogation.js             Accessible radio response binding
src/ui/jail-appeal.js               Three appeals and bounded dodge
src/styles/tokens.css               Hallmark stamp and locked tokens
src/styles/base.css                 Reset, type, focus, fallbacks
src/styles/case-file.css            Dossier components and sections
src/styles/responsive.css           Mobile-first enhancements
tests/unit/*.test.js                Pure logic and static contracts
tests/e2e/*.spec.js                 Experience, a11y, fallbacks, responsive
README.md                           Run, verify, privacy boundary
DESIGN.md                           Impeccable scan output
.impeccable/design.json             Impeccable sidecar
.hallmark/log.json                  Hallmark diversification record
```

---

### Task 1: Establish the toolchain and semantic shell

**Files:**
- Create: `package.json`
- Create: `package-lock.json`
- Create: `vite.config.js`
- Create: `html-validate.json`
- Create: `index.html`
- Create: `tests/unit/shell.test.js`

**Interfaces:**
- Produces: all `npm` scripts and stable IDs `case-cover`, `identity`, `allegations`, `ice-cream`, `jail-appeal`, `interrogation`, `verdict`, and `sincere-ending`.

- [ ] **Step 1: Write the failing shell contract**

```js
// tests/unit/shell.test.js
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
```

- [ ] **Step 2: Create the package manifest and install tooling**

```json
{
  "name": "bandariya-investigation-bureau",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "engines": { "node": ">=22.12.0" },
  "scripts": {
    "dev": "vite --host 127.0.0.1",
    "build": "vite build",
    "preview": "vite preview --host 127.0.0.1",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "validate:html": "html-validate index.html",
    "check": "npm run validate:html && npm run test && npm run build && npm run test:e2e"
  }
}
```

Run:

```powershell
npm.cmd install --save-dev vite@^8.1 vitest@^4 @playwright/test @axe-core/playwright html-validate
npx.cmd playwright install chromium
```

Expected: `package-lock.json` is created and Chromium installs.

- [ ] **Step 3: Add configuration**

```js
// vite.config.js
import { defineConfig } from 'vitest/config';
export default defineConfig({
  build: { target: 'baseline-widely-available' },
  test: { environment: 'node', include: ['tests/unit/**/*.test.js'], restoreMocks: true },
});
```

```json
// html-validate.json
{
  "extends": ["html-validate:recommended"],
  "rules": { "no-inline-style": "error", "wcag/h30": "error", "wcag/h32": "error", "wcag/h37": "error" }
}
```

- [ ] **Step 4: Run the test and verify it fails**

Run: `npm.cmd test -- tests/unit/shell.test.js`

Expected: FAIL because `index.html` is missing.

- [ ] **Step 5: Create the minimal document shell**

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="robots" content="noindex, nofollow, noarchive">
  <meta name="theme-color" content="#efe6c9">
  <title>Bandariya Investigation Bureau</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800;900&family=Geist:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/src/styles/tokens.css">
  <link rel="stylesheet" href="/src/styles/base.css">
  <link rel="stylesheet" href="/src/styles/case-file.css">
  <link rel="stylesheet" href="/src/styles/responsive.css">
  <script type="module" src="/src/app.js"></script>
</head>
<body>
  <main id="case-file">
    <section id="case-cover"><h1>CASE FILE: BANDARIYAAAAAH</h1></section>
    <section id="identity"><h2>Identify the suspect</h2></section>
    <section id="allegations"><h2>Review the allegations</h2></section>
    <section id="ice-cream"><h2>Ice-cream testimony</h2></section>
    <section id="jail-appeal"><h2>Jail appeal</h2></section>
    <section id="interrogation"><h2>Rigged interrogation</h2></section>
    <section id="verdict"><h2>GUILTY ON ALL COUNTS</h2></section>
    <footer id="sincere-ending"><p>THE CASE IS CLOSED. THE FRIENDSHIP IS NOT.</p></footer>
  </main>
</body>
</html>
```

- [ ] **Step 6: Verify and commit**

Run: `npm.cmd test -- tests/unit/shell.test.js`

Expected: PASS.

Run: `npm.cmd run validate:html`

Expected: PASS.

```powershell
git add package.json package-lock.json vite.config.js html-validate.json index.html tests/unit/shell.test.js
git commit -m "chore: establish static case-file shell"
```

---

### Task 2: Implement deterministic state and storage

**Files:**
- Create: `src/state/case-state.js`
- Create: `src/state/storage.js`
- Create: `tests/unit/case-state.test.js`
- Create: `tests/unit/storage.test.js`

**Interfaces:**
- Produces: `INITIAL_STATE`, `normalizeState(value)`, `caseReducer(state, event)`, `isVerdictUnlocked(state)`, `loadCaseState(storage)`, `saveCaseState(storage, state)`, and `createCaseStore({ storage })`.

- [ ] **Step 1: Write failing state tests**

```js
import { describe, expect, it } from 'vitest';
import { INITIAL_STATE, caseReducer, isVerdictUnlocked, normalizeState } from '../../src/state/case-state.js';

it('unlocks only after every phase', () => {
  let state = caseReducer(INITIAL_STATE, { type: 'OPEN_CASE' });
  state = caseReducer(state, { type: 'ANSWER_ICE_CREAM', option: 'no-chance' });
  for (let index = 0; index < 3; index += 1) state = caseReducer(state, { type: 'ADVANCE_JAIL' });
  state = caseReducer(state, { type: 'ANSWER_REEL', option: 'love' });
  expect(isVerdictUnlocked(state)).toBe(false);
  state = caseReducer(state, { type: 'ANSWER_BANDARIYA', option: 'absolutely' });
  expect(isVerdictUnlocked(state)).toBe(true);
});

it('clamps untrusted progress', () => {
  expect(normalizeState({ jailAttempt: 99, innocenceDodges: -4 })).toMatchObject({ jailAttempt: 3, innocenceDodges: 0 });
});
```

- [ ] **Step 2: Verify the tests fail**

Run: `npm.cmd test -- tests/unit/case-state.test.js`

Expected: FAIL because the module does not exist.

- [ ] **Step 3: Implement the reducer**

```js
export const INITIAL_STATE = Object.freeze({ caseOpened: false, iceCreamAnswer: null, jailAttempt: 0, innocenceDodges: 0, reelAnswer: null, bandariyaAnswer: null });
const ICE = new Set(['obviously', 'no-chance']);
const REELS = new Set(['public-service', 'love', 'cannot-stop']);
const BANDARIYA = new Set(['no', 'maybe', 'absolutely']);
const clamp = (value, min, max) => Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));

export function normalizeState(value = {}) {
  return {
    caseOpened: value.caseOpened === true,
    iceCreamAnswer: ICE.has(value.iceCreamAnswer) ? value.iceCreamAnswer : null,
    jailAttempt: clamp(value.jailAttempt, 0, 3),
    innocenceDodges: clamp(value.innocenceDodges, 0, 2),
    reelAnswer: REELS.has(value.reelAnswer) ? value.reelAnswer : null,
    bandariyaAnswer: BANDARIYA.has(value.bandariyaAnswer) ? value.bandariyaAnswer : null,
  };
}

export function caseReducer(state, event) {
  switch (event.type) {
    case 'OPEN_CASE': return { ...state, caseOpened: true };
    case 'ANSWER_ICE_CREAM': return { ...state, iceCreamAnswer: ICE.has(event.option) ? event.option : state.iceCreamAnswer };
    case 'ADVANCE_JAIL': return { ...state, jailAttempt: clamp(state.jailAttempt + 1, 0, 3) };
    case 'DODGE_INNOCENCE': return { ...state, innocenceDodges: clamp(state.innocenceDodges + 1, 0, 2) };
    case 'ANSWER_REEL': return { ...state, reelAnswer: REELS.has(event.option) ? event.option : state.reelAnswer };
    case 'ANSWER_BANDARIYA': return { ...state, bandariyaAnswer: BANDARIYA.has(event.option) ? event.option : state.bandariyaAnswer };
    default: return state;
  }
}

export const isVerdictUnlocked = (state) => Boolean(state.caseOpened && state.iceCreamAnswer && state.jailAttempt === 3 && state.reelAnswer && state.bandariyaAnswer);
```

- [ ] **Step 4: Write failing storage tests**

```js
import { expect, it, vi } from 'vitest';
import { INITIAL_STATE } from '../../src/state/case-state.js';
import { loadCaseState, saveCaseState } from '../../src/state/storage.js';

it('falls back for corrupt or unavailable storage', () => {
  expect(loadCaseState({ getItem: () => '{broken' })).toEqual(INITIAL_STATE);
  const blocked = { getItem: vi.fn(() => { throw new Error('blocked'); }), setItem: vi.fn(() => { throw new Error('blocked'); }) };
  expect(loadCaseState(blocked)).toEqual(INITIAL_STATE);
  expect(() => saveCaseState(blocked, INITIAL_STATE)).not.toThrow();
});
```

- [ ] **Step 5: Implement versioned persistence and store**

```js
import { INITIAL_STATE, caseReducer, normalizeState } from './case-state.js';
export const STORAGE_KEY = 'bib-case-v1';

export function loadCaseState(storage) {
  try {
    const parsed = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null');
    return parsed?.version === 1 ? normalizeState(parsed.state) : INITIAL_STATE;
  } catch { return INITIAL_STATE; }
}

export function saveCaseState(storage, state) {
  try { storage?.setItem(STORAGE_KEY, JSON.stringify({ version: 1, state: normalizeState(state) })); } catch { /* optional persistence */ }
}

export function createCaseStore({ storage }) {
  let state = loadCaseState(storage);
  const listeners = new Set();
  return {
    getState: () => state,
    dispatch(event) { state = caseReducer(state, event); saveCaseState(storage, state); listeners.forEach((fn) => fn(state, event)); },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
}
```

- [ ] **Step 6: Verify and commit**

Run: `npm.cmd test -- tests/unit/case-state.test.js tests/unit/storage.test.js`

Expected: PASS.

```powershell
git add src/state tests/unit/case-state.test.js tests/unit/storage.test.js
git commit -m "feat: add deterministic case state"
```

---

### Task 3: Lock approved copy as immutable data

**Files:**
- Create: `src/content/case-copy.js`
- Create: `tests/unit/case-copy.test.js`

**Interfaces:**
- Produces: `CHARGES`, `QUESTIONS`, `JAIL_MESSAGES`, `VERDICT`, and `SINCERE_ENDING`.

- [ ] **Step 1: Write failing copy tests**

```js
import { expect, it } from 'vitest';
import { CHARGES, JAIL_MESSAGES, QUESTIONS, SINCERE_ENDING, VERDICT } from '../../src/content/case-copy.js';

it('locks all response paths and the ending', () => {
  expect(QUESTIONS.iceCream.responses.obviously).toBe('Confidence detected. Evidence not detected.');
  expect(QUESTIONS.reels.responses.love).toBe('Accurate. Complaint withdrawn.');
  expect(QUESTIONS.bandariya.responses.absolutely).toBe('Case closed early.');
  expect(JAIL_MESSAGES).toHaveLength(3);
  expect(JSON.stringify(CHARGES)).not.toContain('Anamika');
  expect(SINCERE_ENDING.message).toContain('Anamika, jokes apart');
  expect(SINCERE_ENDING.close).toBe('THE CASE IS CLOSED. THE FRIENDSHIP IS NOT.');
  expect(VERDICT.heading).toBe('GUILTY ON ALL COUNTS');
});
```

- [ ] **Step 2: Verify the test fails**

Run: `npm.cmd test -- tests/unit/case-copy.test.js`

Expected: FAIL because the module does not exist.

- [ ] **Step 3: Implement exact copy data**

Create `case-copy.js` with the exact strings in specification sections 4 and 8. Use this immutable shape:

```js
export const CHARGES = Object.freeze([
  { code: 'A-01', title: 'Possession of suspicious quantities of ice cream', detail: 'Claims it was “just one scoop.” Investigators remain unconvinced.' },
  { code: 'A-02', title: 'Operating an unlicensed reel distribution network', detail: 'Frequency: yes. Operating hours: whenever I unlock my phone. Retirement plan: send even more reels.', disclosure: 'Investigator complaint status: secretly loves it.' },
  { code: 'A-03', title: 'Repeated Bandariya behavior', detail: 'Evidence is overwhelming. Further explanation would be redundant.' },
]);

export const QUESTIONS = Object.freeze({
  iceCream: { prompt: 'Could you survive seven days without ice cream?', options: { obviously: 'Obviously', 'no-chance': 'No chance' }, responses: { obviously: 'Confidence detected. Evidence not detected.', 'no-chance': 'Finally, honest testimony.' } },
  reels: { prompt: 'Why do you send so many reels?', options: { 'public-service': 'Public service', love: 'Because you love them', 'cannot-stop': 'I cannot stop' }, responses: { 'public-service': 'An unlicensed public service.', love: 'Accurate. Complaint withdrawn.', 'cannot-stop': 'Reel dependence confirmed.' } },
  bandariya: { prompt: 'Are you actually a Bandariya?', options: { no: 'No', maybe: 'Maybe', absolutely: 'Absolutely' }, responses: { no: 'Denial recorded.', maybe: 'Partial confession accepted.', absolutely: 'Case closed early.' } },
});

export const JAIL_MESSAGES = Object.freeze(['Rejected: excessive Bandariya activity.', 'Appeal reviewed by the same biased investigator. Rejected again.', 'Release approved.']);
export const VERDICT = Object.freeze({ heading: 'GUILTY ON ALL COUNTS', sentence: 'Continue sending reels for life, remain obsessed with ice cream, and tolerate being called Bandariyaaaaah forever.' });
export const SINCERE_ENDING = Object.freeze({ warning: 'WARNING · SINCERITY DETECTED · SYSTEM MALFUNCTION', troll: 'Unfortunately, being this annoying is not grounds for ending a friendship.', message: 'Anamika, jokes apart, I’m genuinely grateful for every reel, every ridiculous conversation, and all the chaos you bring into my life. You’ll always be my Bandariyaaaaah, and I’m lucky to call you my best friend.', close: 'THE CASE IS CLOSED. THE FRIENDSHIP IS NOT.' });
```

- [ ] **Step 4: Verify and commit**

Run: `npm.cmd test -- tests/unit/case-copy.test.js`

Expected: PASS.

```powershell
git add src/content tests/unit/case-copy.test.js
git commit -m "feat: lock approved investigation copy"
```

---

### Task 4: Build the complete progressive-enhancement document

**Files:**
- Modify: `index.html`
- Modify: `tests/unit/shell.test.js`

**Interfaces:**
- Produces: hooks `[data-open-case]`, `[data-phase]`, `[data-question]`, `[data-response]`, `[data-jail-primary]`, `[data-innocence]`, `[data-verdict]`, and `[data-sincere-ending]`.

- [ ] **Step 1: Extend the shell test**

```js
it('contains the complete fallback and accessible controls', () => {
  expect(html.match(/<section/g)?.length).toBeGreaterThanOrEqual(8);
  for (const id of ['iceCream', 'reels', 'bandariya']) expect(html).toContain(`<fieldset data-question="${id}">`);
  expect(html).toContain('aria-live="polite"');
  expect(html).toContain('data-jail-primary');
  expect(html).toContain('data-innocence');
  expect(html).toContain('Anamika, jokes apart');
});
```

- [ ] **Step 2: Verify the new assertions fail**

Run: `npm.cmd test -- tests/unit/shell.test.js`

Expected: FAIL against the minimal shell.

- [ ] **Step 3: Replace the body with complete semantic markup**

Render all approved sections in document order. Required structure:

```html
<body>
  <div class="security-banner"><span>UNAUTHORIZED ACCESS DETECTED</span><span>CASE 001</span></div>
  <header class="bureau-header"><a href="#case-cover" class="bureau-mark">B.I.B.</a><span class="case-status">Suspect online</span></header>
  <main id="case-file">
    <section id="case-cover" class="case-cover" data-phase="cover" aria-labelledby="case-title">
      <p class="case-label">Bandariya Investigation Bureau · private file</p>
      <h1 id="case-title">CASE FILE: <span>BANDARIYAAAAAH</span></h1>
      <p>A confidential investigation into suspicious ice-cream activity, industrial-scale reel distribution, and one highly questionable jail resident.</p>
      <span class="case-stamp" aria-hidden="true">Extremely suspicious</span>
      <a href="#identity" class="action action--primary" data-open-case>Open evidence <span aria-hidden="true">↓</span></a>
    </section>
    <section id="identity" class="case-phase" data-phase="identity" aria-labelledby="identity-title">
      <header class="phase-heading"><span aria-hidden="true">01</span><div><h2 id="identity-title">Identify the suspect</h2><p>Approach carefully. May demand ice cream without warning.</p></div></header>
      <article class="evidence-sheet"><div class="suspect-silhouette" role="img" aria-label="Redacted silhouette representing the suspect"><span aria-hidden="true"></span></div><dl><div><dt>Alias</dt><dd>Bandariyaaaaah</dd></div><div><dt>Real identity</dt><dd>Classified until final disclosure</dd></div><div><dt>Residence</dt><dd>Maximum-security “jail”</dd></div><div><dt>Known weakness</dt><dd>Ice cream</dd></div><div><dt>Threat level</dt><dd>Adorable, but concerning</dd></div></dl></article>
    </section>
    <section id="allegations" class="case-phase" data-phase="allegations" aria-labelledby="allegations-title">
      <header class="phase-heading"><span aria-hidden="true">02</span><div><h2 id="allegations-title">Review the allegations</h2><p>All evidence was collected through extremely biased methods.</p></div></header>
      <div class="charges"><article><span>A-01</span><h3>Possession of suspicious quantities of ice cream</h3><p>Claims it was “just one scoop.” Investigators remain unconvinced.</p></article><article><span>A-02</span><h3>Operating an unlicensed reel distribution network</h3><p>Frequency: yes. Operating hours: whenever I unlock my phone. Retirement plan: send even more reels.</p><p>Investigator complaint status: secretly loves it.</p></article><article><span>A-03</span><h3>Repeated Bandariya behavior</h3><p>Evidence is overwhelming. Further explanation would be redundant.</p></article></div>
    </section>
    <section id="ice-cream" class="case-phase" data-phase="iceCream">
      <fieldset data-question="iceCream"><legend>Could you survive seven days without ice cream?</legend><label><input type="radio" name="iceCream" value="obviously"> <span>Obviously</span></label><label><input type="radio" name="iceCream" value="no-chance"> <span>No chance</span></label></fieldset>
      <p data-response="iceCream" aria-live="polite">Choose an answer to add testimony.</p><ul class="fallback-only"><li>Obviously: Confidence detected. Evidence not detected.</li><li>No chance: Finally, honest testimony.</li></ul>
    </section>
    <section id="jail-appeal" class="case-phase" data-phase="jail"><p data-jail-status aria-live="polite">Three reviews stand between the suspect and freedom.</p><div class="jail-actions"><button type="button" data-jail-primary>Apply for release</button><button type="button" data-innocence>I am innocent</button></div></section>
    <section id="interrogation" class="case-phase" data-phase="interrogation" aria-labelledby="interrogation-title">
      <h2 id="interrogation-title">Rigged interrogation</h2>
      <fieldset data-question="reels"><legend>Why do you send so many reels?</legend><label><input type="radio" name="reels" value="public-service"> <span>Public service</span></label><label><input type="radio" name="reels" value="love"> <span>Because you love them</span></label><label><input type="radio" name="reels" value="cannot-stop"> <span>I cannot stop</span></label></fieldset>
      <p data-response="reels" aria-live="polite">Choose an answer to add testimony.</p><ul class="fallback-only"><li>Public service: An unlicensed public service.</li><li>Because you love them: Accurate. Complaint withdrawn.</li><li>I cannot stop: Reel dependence confirmed.</li></ul>
      <fieldset data-question="bandariya"><legend>Are you actually a Bandariya?</legend><label><input type="radio" name="bandariya" value="no"> <span>No</span></label><label><input type="radio" name="bandariya" value="maybe"> <span>Maybe</span></label><label><input type="radio" name="bandariya" value="absolutely"> <span>Absolutely</span></label></fieldset>
      <p data-response="bandariya" aria-live="polite">Choose an answer to add testimony.</p><ul class="fallback-only"><li>No: Denial recorded.</li><li>Maybe: Partial confession accepted.</li><li>Absolutely: Case closed early.</li></ul>
    </section>
    <section id="verdict" class="verdict" data-verdict aria-labelledby="verdict-title"><p>FINAL DETERMINATION · NO APPEAL AVAILABLE</p><h2 id="verdict-title">GUILTY ON ALL COUNTS</h2><p>Continue sending reels for life, remain obsessed with ice cream, and tolerate being called Bandariyaaaaah forever.</p></section>
    <footer id="sincere-ending" class="sincere-ending" data-sincere-ending><p>WARNING · SINCERITY DETECTED · SYSTEM MALFUNCTION</p><h2>Unfortunately, being this annoying is not grounds for ending a friendship.</h2><p>Anamika, jokes apart, I’m genuinely grateful for every reel, every ridiculous conversation, and all the chaos you bring into my life. You’ll always be my Bandariyaaaaah, and I’m lucky to call you my best friend.</p><p>THE CASE IS CLOSED. THE FRIENDSHIP IS NOT.</p></footer>
  </main>
</body>
```

Keep the markup above verbatim unless HTML validation requires a semantic wrapper adjustment. All three questions use `fieldset` and `legend`; each response has its own `aria-live="polite"` paragraph. The `.fallback-only` lists remain readable without enhancement and are hidden only after successful bootstrap.

- [ ] **Step 4: Verify and commit**

Run: `npm.cmd test -- tests/unit/shell.test.js`

Expected: PASS.

Run: `npm.cmd run validate:html`

Expected: PASS.

```powershell
git add index.html tests/unit/shell.test.js
git commit -m "feat: add complete semantic case file"
```

---

### Task 5: Implement the Hallmark visual system mobile-first

**Files:**
- Create: `src/styles/tokens.css`
- Create: `src/styles/base.css`
- Create: `src/styles/case-file.css`
- Create: `src/styles/responsive.css`
- Create: `tests/unit/styles.test.js`

**Interfaces:**
- Consumes: class names and data hooks from Task 4.
- Produces: all named CSS tokens and responsive component styles.

- [ ] **Step 1: Write failing CSS contract tests**

```js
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
```

- [ ] **Step 2: Verify the CSS test fails**

Run: `npm.cmd test -- tests/unit/styles.test.js`

Expected: FAIL because the stylesheets do not exist.

- [ ] **Step 3: Create locked tokens**

```css
/* Hallmark · macrostructure: Narrative Workflow · F4 knobs: numbering=case-phases, layout=vertical-stack, connector=solid-rail
 * theme: custom · vibe: "classified dossier, affectionate chaos" · paper: oklch(94% 0.028 80) · accent: oklch(61% 0.18 28)
 * display: Barlow Condensed · body: Geist · axes: light / display-condensed-bold / chromatic-terracotta
 * genre: playful · nav: N7 Brutal Slab · footer: Ft5 Statement · studied: no · context: explicit
 */
:root {
  --color-paper: oklch(94% 0.028 80);
  --color-paper-deep: oklch(90% 0.035 78);
  --color-paper-light: oklch(97% 0.018 82);
  --color-ink: oklch(20% 0.018 55);
  --color-ink-soft: oklch(36% 0.018 55);
  --color-muted: oklch(50% 0.022 60);
  --color-rule: oklch(72% 0.025 75);
  --color-signal: oklch(61% 0.18 28);
  --color-signal-deep: oklch(48% 0.16 28);
  --color-focus: oklch(58% 0.21 28);
  --font-display: "Barlow Condensed", "Arial Narrow", sans-serif;
  --font-body: "Geist", "Aptos", sans-serif;
  --font-label: "JetBrains Mono", "Cascadia Mono", monospace;
  --space-2xs: .25rem; --space-xs: .5rem; --space-sm: .75rem; --space-md: 1rem;
  --space-lg: 1.5rem; --space-xl: 2.5rem; --space-2xl: 4rem; --space-3xl: 6rem;
  --text-body: 1rem; --text-title: clamp(2rem, 10vw, 3.15rem); --text-display: clamp(3.5rem, 19vw, 6.5rem);
  --radius-control: .25rem;
  --ease-out: cubic-bezier(.16, 1, .3, 1); --ease-in: cubic-bezier(.7, 0, .84, 0); --ease-in-out: cubic-bezier(.65, 0, .35, 1);
  --dur-micro: 120ms; --dur-short: 220ms; --dur-long: 420ms; --z-sticky: 200;
}
```

- [ ] **Step 4: Implement base and component styles**

`base.css` must define the global box model, manila paper, type assignments, 3-pixel focus ring, 44-pixel controls, progressive classes, and reduced motion. `case-file.css` must implement the security banner, brutal slab header, case cover, vertical phase rail, rotated evidence sheet, CSS silhouette, charge rows, fieldsets, physical buttons, dark verdict, and calm sincerity footer. Use only named tokens.

Required invariants:

```css
html, body { overflow-x: clip; }
.action, button, label { min-height: 44px; }
.action, button, .bureau-mark { white-space: nowrap; }
h1, h2 { min-width: 0; overflow-wrap: anywhere; font-style: normal; }
.evidence-sheet { transform: rotate(-.6deg); }
[data-innocence] { transform: translate(var(--dodge-x, 0), var(--dodge-y, 0)); }
:focus-visible { outline: 3px solid var(--color-focus); outline-offset: 3px; }
@media (hover: hover) and (pointer: fine) { .action:hover { transform: translateY(-1px); } }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 150ms !important; animation-iteration-count: 1 !important; transition-duration: 150ms !important; }
  [data-innocence] { transform: none !important; }
}
```

- [ ] **Step 5: Implement responsive enhancements**

```css
@media (min-width: 40rem) { .evidence-sheet { transform: rotate(-1.2deg); } }
@media (min-width: 60rem) {
  #case-file { max-width: 72rem; margin-inline: auto; }
  .case-cover { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(16rem, .85fr); align-items: end; column-gap: var(--space-2xl); }
  .evidence-sheet { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); gap: var(--space-xl); }
}
@media (min-width: 90rem) {
  #case-file { max-width: 80rem; }
  .case-phase { padding-block: var(--space-3xl); }
  .case-phase p { max-width: 65ch; }
}
```

Do not create desktop-only controls or change section order.

- [ ] **Step 6: Verify and commit**

Run: `npm.cmd test -- tests/unit/styles.test.js`

Expected: PASS.

Run: `npm.cmd run validate:html`

Expected: PASS.

Run: `npm.cmd run build`

Expected: PASS and `dist/index.html` exists.

```powershell
git add src/styles tests/unit/styles.test.js index.html
git commit -m "feat: add classified dossier visual system"
```

---

### Task 6: Bind interrogation and progressive gating

**Files:**
- Create: `src/ui/interrogation.js`
- Create: `src/ui/progression.js`
- Create: `src/app.js`
- Modify: `tests/unit/case-state.test.js`

**Interfaces:**
- Produces: `bindInterrogation({ root, store })`, `createProgression({ root })`, and `bootstrap(root)`.

- [ ] **Step 1: Add a failing state-preservation test**

```js
it('preserves earlier answers when later answers change', () => {
  const ice = caseReducer(INITIAL_STATE, { type: 'ANSWER_ICE_CREAM', option: 'obviously' });
  const reels = caseReducer(ice, { type: 'ANSWER_REEL', option: 'public-service' });
  expect(reels).toMatchObject({ iceCreamAnswer: 'obviously', reelAnswer: 'public-service' });
});
```

- [ ] **Step 2: Implement accessible interrogation binding**

```js
import { QUESTIONS } from '../content/case-copy.js';
const EVENTS = Object.freeze({ iceCream: 'ANSWER_ICE_CREAM', reels: 'ANSWER_REEL', bandariya: 'ANSWER_BANDARIYA' });

export function bindInterrogation({ root, store }) {
  const disposers = [];
  root.querySelectorAll('[data-question]').forEach((fieldset) => {
    const id = fieldset.dataset.question;
    const response = root.querySelector(`[data-response="${id}"]`);
    const onChange = (event) => {
      if (!event.target.matches('input[type="radio"]')) return;
      response.textContent = QUESTIONS[id].responses[event.target.value];
      response.hidden = false;
      store.dispatch({ type: EVENTS[id], option: event.target.value });
    };
    fieldset.addEventListener('change', onChange);
    disposers.push(() => fieldset.removeEventListener('change', onChange));
  });
  return () => disposers.forEach((dispose) => dispose());
}
```

- [ ] **Step 3: Implement fail-open progression**

```js
import { isVerdictUnlocked } from '../state/case-state.js';

export function createProgression({ root }) {
  const nodes = {
    iceCream: root.querySelector('[data-phase="iceCream"]'),
    jail: root.querySelector('[data-phase="jail"]'),
    interrogation: root.querySelector('[data-phase="interrogation"]'),
    verdict: root.querySelector('[data-verdict]'),
    ending: root.querySelector('[data-sincere-ending]'),
  };
  return {
    enable(state) { root.dataset.enhanced = 'true'; this.render(state); },
    disable() { delete root.dataset.enhanced; Object.values(nodes).forEach((node) => { node.hidden = false; }); },
    render(state) {
      nodes.iceCream.hidden = !state.caseOpened;
      nodes.jail.hidden = !state.iceCreamAnswer;
      nodes.interrogation.hidden = state.jailAttempt < 3;
      const unlocked = isVerdictUnlocked(state);
      nodes.verdict.hidden = !unlocked;
      nodes.ending.hidden = !unlocked;
    },
  };
}
```

- [ ] **Step 4: Bootstrap only after binding succeeds**

```js
import { createCaseStore } from './state/storage.js';
import { bindInterrogation } from './ui/interrogation.js';
import { createProgression } from './ui/progression.js';

export function bootstrap(root = document.querySelector('#case-file')) {
  const store = createCaseStore({ storage: window.sessionStorage });
  const progression = createProgression({ root });
  const disposeQuestions = bindInterrogation({ root, store });
  const unsubscribe = store.subscribe((state) => progression.render(state));
  root.querySelector('[data-open-case]').addEventListener('click', () => store.dispatch({ type: 'OPEN_CASE' }));
  progression.enable(store.getState());
  return { store, dispose: () => { disposeQuestions(); unsubscribe(); progression.disable(); } };
}

try { bootstrap(); } catch (error) {
  console.error('Interactive case file disabled:', error);
  document.querySelector('#case-file')?.removeAttribute('data-enhanced');
  document.querySelectorAll('#case-file [hidden]').forEach((node) => { node.hidden = false; });
}
```

- [ ] **Step 5: Verify and commit**

Run: `npm.cmd test`

Expected: PASS.

Run: `npm.cmd run build`

Expected: PASS.

```powershell
git add src/app.js src/ui tests/unit/case-state.test.js
git commit -m "feat: add accessible case progression"
```

---

### Task 7: Implement jail appeals and bounded innocence dodge

**Files:**
- Create: `src/ui/jail-appeal.js`
- Modify: `src/app.js`
- Modify: `src/styles/case-file.css`
- Modify: `tests/unit/case-state.test.js`

**Interfaces:**
- Produces: `bindJailAppeal({ root, store, reducedMotion })`.

- [ ] **Step 1: Add a failing clamp test**

```js
it('caps appeals at three and dodges at two', () => {
  let state = INITIAL_STATE;
  for (let index = 0; index < 6; index += 1) state = caseReducer(state, { type: 'ADVANCE_JAIL' });
  for (let index = 0; index < 6; index += 1) state = caseReducer(state, { type: 'DODGE_INNOCENCE' });
  expect(state).toMatchObject({ jailAttempt: 3, innocenceDodges: 2 });
});
```

- [ ] **Step 2: Implement deterministic jail behavior**

```js
import { JAIL_MESSAGES } from '../content/case-copy.js';
const OFFSETS = Object.freeze([{ x: 16, y: -8 }, { x: -12, y: 10 }]);
const LABELS = Object.freeze(['Apply for release', 'File appeal', 'Request final review']);

export function bindJailAppeal({ root, store, reducedMotion }) {
  const primary = root.querySelector('[data-jail-primary]');
  const innocence = root.querySelector('[data-innocence]');
  const status = root.querySelector('[data-jail-status]');
  const onPrimary = () => {
    if (store.getState().jailAttempt >= 3) return;
    store.dispatch({ type: 'ADVANCE_JAIL' });
    const attempt = store.getState().jailAttempt;
    status.textContent = JAIL_MESSAGES[attempt - 1];
    primary.textContent = LABELS[attempt] ?? 'Final review complete';
    if (attempt === 3) {
      primary.disabled = true;
      window.setTimeout(() => { status.textContent = 'Release revoked: ice cream discovered in possession.'; }, reducedMotion.matches ? 0 : 600);
    }
  };
  const onPointerDown = (event) => {
    const { innocenceDodges } = store.getState();
    if (reducedMotion.matches || innocenceDodges >= 2) return;
    event.preventDefault();
    const offset = OFFSETS[innocenceDodges];
    innocence.style.setProperty('--dodge-x', `${offset.x}px`);
    innocence.style.setProperty('--dodge-y', `${offset.y}px`);
    store.dispatch({ type: 'DODGE_INNOCENCE' });
  };
  const onInnocence = () => { status.textContent = 'Nice try. Denial has been added to the evidence.'; };
  primary.addEventListener('click', onPrimary);
  innocence.addEventListener('pointerdown', onPointerDown);
  innocence.addEventListener('click', onInnocence);
  return () => {
    primary.removeEventListener('click', onPrimary);
    innocence.removeEventListener('pointerdown', onPointerDown);
    innocence.removeEventListener('click', onInnocence);
  };
}
```

- [ ] **Step 3: Wire and verify**

In `bootstrap()`, bind with `window.matchMedia('(prefers-reduced-motion: reduce)')`; include its disposer in teardown. Do not create another store.

Run: `npm.cmd test -- tests/unit/case-state.test.js`

Expected: PASS.

Run: `npm.cmd run build`

Expected: PASS.

- [ ] **Step 4: Commit**

```powershell
git add src/ui/jail-appeal.js src/app.js src/styles/case-file.css tests/unit/case-state.test.js
git commit -m "feat: add bounded jail appeal trolling"
```

---

### Task 8: Add complete-path browser coverage

**Files:**
- Create: `playwright.config.js`
- Create: `tests/e2e/experience.spec.js`

**Interfaces:**
- Consumes: public roles, labels, and stable section IDs.
- Produces: repeatable Chromium integration coverage.

- [ ] **Step 1: Configure Playwright**

```js
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  use: { baseURL: 'http://127.0.0.1:4173', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: { command: 'npm.cmd run dev -- --port 4173 --strictPort', url: 'http://127.0.0.1:4173', reuseExistingServer: true },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
```

- [ ] **Step 2: Write the complete-path test**

```js
import { expect, test } from '@playwright/test';

test('Anamika can reach the sincere ending', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /open evidence/i }).click();
  await page.getByRole('radio', { name: 'No chance' }).check();
  await expect(page.getByText('Finally, honest testimony.')).toBeVisible();
  await page.getByRole('button', { name: 'Apply for release' }).click();
  await page.getByRole('button', { name: 'File appeal' }).click();
  await page.getByRole('button', { name: 'Request final review' }).click();
  await expect(page.getByText('Release revoked: ice cream discovered in possession.')).toBeVisible();
  await page.getByRole('radio', { name: 'Because you love them' }).check();
  await page.getByRole('radio', { name: 'Absolutely' }).check();
  await expect(page.getByRole('heading', { name: 'GUILTY ON ALL COUNTS' })).toBeVisible();
  await expect(page.getByText('Anamika, jokes apart', { exact: false })).toBeVisible();
  await expect(page.getByText('THE CASE IS CLOSED. THE FRIENDSHIP IS NOT.')).toBeVisible();
});

test('refresh restores valid progress and rejects corrupt state', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /open evidence/i }).click();
  await page.getByRole('radio', { name: 'Obviously' }).check();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Apply for release' })).toBeVisible();
  await page.evaluate(() => sessionStorage.setItem('bib-case-v1', '{broken'));
  await page.reload();
  await expect(page.getByRole('link', { name: /open evidence/i })).toBeVisible();
});
```

- [ ] **Step 3: Run and commit**

Run: `npm.cmd run test:e2e -- tests/e2e/experience.spec.js`

Expected: PASS.

```powershell
git add playwright.config.js tests/e2e/experience.spec.js src
git commit -m "test: cover complete investigation flow"
```

---

### Task 9: Verify fallbacks, accessibility, and reduced motion

**Files:**
- Create: `tests/e2e/progressive.spec.js`
- Create: `tests/e2e/accessibility.spec.js`
- Modify: `index.html`
- Modify: `src/app.js`
- Modify: `src/styles/base.css`

**Interfaces:**
- Consumes: completed experience.
- Produces: automated no-JS, failed-font, Axe, keyboard, live-region, and reduced-motion proof.

- [ ] **Step 1: Write the no-JavaScript test**

```js
import { expect, test } from '@playwright/test';
test.use({ javaScriptEnabled: false });

test('the complete story remains readable without JavaScript', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'GUILTY ON ALL COUNTS' })).toBeVisible();
  await expect(page.getByText('Anamika, jokes apart', { exact: false })).toBeVisible();
  await expect(page.getByText('THE CASE IS CLOSED. THE FRIENDSHIP IS NOT.')).toBeVisible();
});
```

- [ ] **Step 2: Write Axe, keyboard, and reduced-motion tests**

```js
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('initial and interactive states have no serious Axe violations', async ({ page }) => {
  await page.goto('/');
  let results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((item) => ['critical', 'serious'].includes(item.impact))).toEqual([]);
  await page.getByRole('link', { name: /open evidence/i }).click();
  await page.getByRole('radio', { name: 'No chance' }).check();
  results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((item) => ['critical', 'serious'].includes(item.impact))).toEqual([]);
});

test('keyboard activation never moves the innocence control', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /open evidence/i }).click();
  await page.getByRole('radio', { name: 'No chance' }).check();
  const button = page.getByRole('button', { name: 'I am innocent' });
  await button.focus();
  const before = await button.boundingBox();
  await page.keyboard.press('Enter');
  expect(await button.boundingBox()).toEqual(before);
});

test('reduced motion disables the spatial dodge', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('link', { name: /open evidence/i }).click();
  await page.getByRole('radio', { name: 'No chance' }).check();
  const button = page.getByRole('button', { name: 'I am innocent' });
  const before = await button.boundingBox();
  await button.click();
  expect(await button.boundingBox()).toEqual(before);
});
```

- [ ] **Step 3: Add a failed-font test**

```js
test.describe('font fallback', () => {
  test('layout remains readable when web fonts fail', async ({ page }) => {
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
    await page.goto('/');
    for (const locator of [page.getByRole('heading', { name: /case file/i }), page.getByRole('link', { name: /open evidence/i }), page.getByText('THE CASE IS CLOSED. THE FRIENDSHIP IS NOT.')]) {
      const box = await locator.boundingBox();
      expect(box?.width).toBeGreaterThan(0);
      expect(box?.height).toBeGreaterThan(0);
    }
  });
});
```

- [ ] **Step 4: Run the resilience suite**

Run: `npm.cmd run test:e2e -- tests/e2e/progressive.spec.js tests/e2e/accessibility.spec.js`

Expected: PASS with no serious or critical Axe violations.

- [ ] **Step 5: Commit**

```powershell
git add tests/e2e/progressive.spec.js tests/e2e/accessibility.spec.js index.html src/app.js src/styles/base.css
git commit -m "test: verify accessible progressive fallback"
```

---

### Task 10: Prove responsive behavior and visual baselines

**Files:**
- Create: `tests/e2e/responsive.spec.js`
- Create: `tests/e2e/responsive.spec.js-snapshots/*-chromium-win32.png`
- Modify if findings require: `src/styles/case-file.css`
- Modify if findings require: `src/styles/responsive.css`

**Interfaces:**
- Produces: overflow, hit-target, label-wrap, sticky-header, and screenshot contracts for every required width.

- [ ] **Step 1: Write responsive invariant tests**

```js
import { expect, test } from '@playwright/test';

for (const width of [320, 375, 414, 768, 960]) {
  test(`${width}px satisfies mobile invariants`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const dimensions = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client);

    for (const element of await page.locator('a, button, label').all()) {
      if (!(await element.isVisible())) continue;
      const box = await element.boundingBox();
      if (box) expect(box.height).toBeGreaterThanOrEqual(44);
    }

    for (const control of await page.locator('.action, button, .bureau-mark').all()) {
      if (!(await control.isVisible())) continue;
      expect(await control.evaluate((node) => node.scrollHeight > node.clientHeight + 1)).toBe(false);
    }
  });
}
```

- [ ] **Step 2: Add deterministic screenshots**

Complete the experience through a shared helper, wait for `document.fonts.ready`, disable animations, then assert:

```js
await expect(page).toHaveScreenshot(`case-file-${width}.png`, {
  fullPage: true,
  animations: 'disabled',
  maxDiffPixelRatio: 0.01,
});
```

- [ ] **Step 3: Generate and inspect baselines**

Run: `npm.cmd run test:e2e -- tests/e2e/responsive.spec.js --update-snapshots`

Expected: five baseline PNGs.

Open every PNG and verify no clipping, overflow, sticky overlap, accidental centered-stack layout, or post-ending action. Confirm coral remains a signal and the verdict is the strongest contrast moment.

- [ ] **Step 4: Run without update mode and commit**

Run: `npm.cmd run test:e2e -- tests/e2e/responsive.spec.js`

Expected: PASS against baselines.

```powershell
git add tests/e2e/responsive.spec.js tests/e2e/responsive.spec.js-snapshots src/styles
git commit -m "test: lock responsive visual baselines"
```

---

### Task 11: Run Hallmark and Impeccable final-quality passes

**Files:**
- Create: `DESIGN.md`
- Create: `.impeccable/design.json`
- Create: `.hallmark/log.json`
- Modify: `index.html`
- Modify: `src/styles/tokens.css`
- Modify: `src/styles/base.css`
- Modify: `src/styles/case-file.css`
- Modify: `src/styles/responsive.css`
- Modify: `src/app.js`
- Modify: `src/ui/interrogation.js`
- Modify: `src/ui/jail-appeal.js`
- Modify: `src/ui/progression.js`

**Interfaces:**
- Consumes: production output and all test evidence.
- Produces: Hallmark audit record, Impeccable design documentation, and no open critical design findings.

- [ ] **Step 1: Establish a green automated baseline**

Run: `npm.cmd run check`

Expected: validation, unit tests, build, and all browser tests PASS.

- [ ] **Step 2: Run Hallmark handoff checks**

Load Hallmark `references/slop-test.md` and `references/contract.md` now. Run every applicable gate and fix every failure. Score Philosophy, Hierarchy, Execution, Specificity, Restraint, and Variety from 1 to 5; any score below 3 requires revision.

Create `.hallmark/log.json`:

```json
[
  {
    "date": "2026-08-11",
    "macrostructure": "Narrative Workflow",
    "theme": "custom",
    "theme_axes": "light / display-condensed-bold / chromatic-terracotta",
    "vibe": "classified dossier, affectionate chaos",
    "enrichment": "none",
    "brief": "Bandariya Investigation Bureau · private best-friend roast"
  }
]
```

- [ ] **Step 3: Run Impeccable polish and document flows**

Use Impeccable `polish` against the running production preview. Resolve hierarchy, rhythm, mobile density, focus, contrast, and interaction-state findings. Then run Impeccable `document` in scan mode to produce root `DESIGN.md` and `.impeccable/design.json` from the implemented tokens and components.

- [ ] **Step 4: Re-run checks and commit**

Run: `npm.cmd run check`

Expected: PASS with no unintended screenshot changes.

```powershell
git add index.html src tests DESIGN.md .impeccable/design.json .hallmark/log.json
git commit -m "feat: polish Bandariya investigation experience"
```

---

### Task 12: Document local use and verify final handoff

**Files:**
- Create: `README.md`
- Modify: `.gitignore`

**Interfaces:**
- Produces: exact local run, verification, build, and privacy guidance. Does not deploy or push.

- [ ] **Step 1: Write the README**

```markdown
# Bandariya Investigation Bureau

A private, mobile-first roast experience for Anamika. The static site stores only temporary progress in the current browser session.

## Requirements

- Node.js 22.12 or newer

## Run locally

Run `npm.cmd install`, then `npm.cmd run dev`, and open the URL printed by Vite.

## Verify

Run `npm.cmd run check`.

## Build

Run `npm.cmd run build`. The deployable output is in `dist/`.

## Privacy boundary

The page uses `noindex`, has no analytics, and sends no interaction data. An unlisted URL is not authentication. Configure host-level password protection if strict access control is required.
```

- [ ] **Step 2: Update ignored generated files**

```gitignore
.superpowers/
node_modules/
dist/
playwright-report/
test-results/
.npm-cache/
```

- [ ] **Step 3: Run the final pre-commit verification**

Run:

```powershell
npm.cmd run check
git status --short
git log --oneline -12
```

Expected: checks PASS. Status contains only `README.md` and `.gitignore` changes. The log shows the intentional task-level commits.

- [ ] **Step 4: Commit documentation**

```powershell
git add README.md .gitignore
git commit -m "docs: add local run and privacy guidance"
```

- [ ] **Step 5: Verify final state**

Run:

```powershell
git status --short
git log -1 --oneline
npm.cmd run check
```

Expected: clean status, documentation commit at `HEAD`, and all checks PASS. Do not deploy or push without a separate user request.
