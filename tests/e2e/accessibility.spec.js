import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { JAIL, PROTEST, QUESTIONS, VERDICT } from '../../src/content/case-copy.js';
import {
  answerIceCream,
  answerSpelling,
  collectDiagnostics,
  completeCase,
  exhaustAppeals,
  openCase,
  openCaseLink,
  registerProtest,
  useCalmPath,
} from './helpers/flow.js';

const diagnosticsByPage = new WeakMap();

test.beforeEach(async ({ page }) => {
  diagnosticsByPage.set(page, collectDiagnostics(page));
  await useCalmPath(page);
});

test.afterEach(async ({ page }) => {
  const diagnostics = diagnosticsByPage.get(page) ?? [];
  expect(diagnostics, diagnostics.join('\n')).toEqual([]);
});

async function expectNoAxeViolations(page, label) {
  const results = await new AxeBuilder({ page }).analyze();
  const inventory = results.violations.flatMap((violation) => violation.nodes.map((node) => ({
    id: violation.id,
    impact: violation.impact,
    target: node.target,
  })));
  console.log(`[axe] ${label}: ${JSON.stringify(inventory)}`);

  expect(inventory, `${label}: ${JSON.stringify(inventory)}`).toEqual([]);
}

async function focusByTab(page, locator) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    await page.keyboard.press('Tab');
    if (await locator.evaluate((element) => document.activeElement === element)) break;
  }

  await expect(locator).toBeFocused();
  const focusIndicator = await locator.evaluate((element) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const channels = (color) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data];
    };
    const luminance = ([red, green, blue]) => {
      const linear = [red, green, blue].map((value) => {
        const channel = value / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return (0.2126 * linear[0]) + (0.7152 * linear[1]) + (0.0722 * linear[2]);
    };
    const style = getComputedStyle(element);
    const outline = channels(style.outlineColor);
    let adjacent = element.parentElement;
    let adjacentColor;
    while (adjacent) {
      const candidate = getComputedStyle(adjacent).backgroundColor;
      if (channels(candidate)[3] > 0) {
        adjacentColor = candidate;
        break;
      }
      adjacent = adjacent.parentElement;
    }
    adjacentColor ??= getComputedStyle(document.documentElement).getPropertyValue('--color-void');
    const outlineLuminance = luminance(outline);
    const adjacentLuminance = luminance(channels(adjacentColor));
    const contrast = (Math.max(outlineLuminance, adjacentLuminance) + 0.05)
      / (Math.min(outlineLuminance, adjacentLuminance) + 0.05);
    return {
      style: style.outlineStyle,
      width: Number.parseFloat(style.outlineWidth),
      contrast,
      outlineColor: style.outlineColor,
      adjacentColor,
    };
  });
  expect(focusIndicator.style).not.toBe('none');
  expect(focusIndicator.width).toBeGreaterThanOrEqual(3);
  expect(
    focusIndicator.contrast,
    `focus ${focusIndicator.outlineColor} against ${focusIndicator.adjacentColor}`,
  ).toBeGreaterThanOrEqual(3);
}

async function expectSettledBox(locator, expected, label) {
  const tolerance = 0.25;
  await expect.poll(async () => {
    const actual = await locator.boundingBox();
    if (!actual) return Number.POSITIVE_INFINITY;
    return Math.max(
      Math.abs(actual.x - expected.x),
      Math.abs(actual.y - expected.y),
      Math.abs(actual.width - expected.width),
      Math.abs(actual.height - expected.height),
    );
  }, {
    message: `${label}: control did not settle back to its pre-activation box`,
  }).toBeLessThanOrEqual(tolerance);
}

test('every state of the case has zero Axe violations', async ({ page }) => {
  await page.goto('/');
  await expectNoAxeViolations(page, 'initial');

  await openCase(page);
  await expectNoAxeViolations(page, 'scanned dossier');

  /* Censor bars must not create a contrast violation while covered. */
  await page.locator('[data-charge="A-01"]').getByRole('button', { name: 'Declassify' }).click();
  await expectNoAxeViolations(page, 'declassified charge');

  await answerIceCream(page);
  await answerSpelling(page);
  await expectNoAxeViolations(page, 'selected radios');

  await exhaustAppeals(page);
  await expect(page.getByRole('button', { name: JAIL.finalLabel })).toBeDisabled();
  await expectNoAxeViolations(page, 'disabled final appeal');

  await registerProtest(page);
  await expect(page.getByRole('button', { name: PROTEST.buttonLabel })).toBeDisabled();
  await expectNoAxeViolations(page, 'registered protest');

  await page.getByRole('radio', { name: QUESTIONS.reels.options.love, exact: true }).check();
  await page.getByRole('radio', { name: QUESTIONS.wrong.options.always, exact: true }).check();
  await page.getByRole('radio', { name: QUESTIONS.bandariya.options.absolutely, exact: true }).check();
  await expect(page.getByRole('heading', { name: VERDICT.heading })).toBeVisible();
  await expectNoAxeViolations(page, 'verdict, certificate, and ending');
});

test('keyboard-only completion keeps native activation and a stationary innocence control', async ({ page }) => {
  await page.goto('/');

  await focusByTab(page, page.getByRole('link', { name: 'B.I.B.' }));
  const openEvidence = openCaseLink(page);
  await focusByTab(page, openEvidence);
  await page.keyboard.press('Enter');
  await expect(page.locator('#ice-cream')).toBeVisible();

  const iceCream = page.getByRole('radio', { name: QUESTIONS.iceCream.options.obviously, exact: true });
  await focusByTab(page, iceCream);
  await page.keyboard.press('Space');
  await expect(iceCream).toBeChecked();

  /* Tab enters a radio group at its first option; arrows move within it. */
  const firstSpelling = page.getByRole('radio', { name: QUESTIONS.spelling.options.correct, exact: true });
  await focusByTab(page, firstSpelling);
  await page.keyboard.press('Space');
  await expect(firstSpelling).toBeChecked();

  const herSpelling = page.getByRole('radio', { name: QUESTIONS.spelling.options.bandariya, exact: true });
  await page.keyboard.press('ArrowDown');
  await expect(herSpelling).toBeFocused();
  await expect(herSpelling).toBeChecked();
  await expect(page.locator('[data-response="spelling"]')).toHaveText(QUESTIONS.spelling.responses.bandariya);

  const primary = page.locator('[data-jail-primary]');
  await focusByTab(page, primary);
  await page.keyboard.press('Enter');
  await expect(primary).toHaveText(JAIL.labels[1]);
  await page.keyboard.press('Space');
  await expect(primary).toHaveText(JAIL.labels[2]);

  /* The dodge is pointer-only: a keyboard user must never chase the button. */
  const innocence = page.getByRole('button', { name: JAIL.innocenceLabel });
  await focusByTab(page, innocence);
  const beforeEnter = await innocence.boundingBox();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-jail-status]')).toHaveText(JAIL.innocenceCaught);
  await expectSettledBox(innocence, beforeEnter, 'Enter activation');
  await page.keyboard.press('Space');
  await expectSettledBox(innocence, beforeEnter, 'Space activation');

  await page.keyboard.press('Shift+Tab');
  await expect(primary).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(primary).toBeDisabled();

  const protest = page.locator('[data-protest-button]');
  await focusByTab(page, protest);
  await page.keyboard.press('Enter');
  await expect(protest).toBeDisabled();

  /* Each group is entered at its first option, so those are the ones a
   * Tab-only walk can reach. */
  for (const [question, option] of [['reels', 'public-service'], ['wrong', 'right'], ['bandariya', 'no']]) {
    const choice = page.getByRole('radio', { name: QUESTIONS[question].options[option], exact: true });
    await focusByTab(page, choice);
    await page.keyboard.press('Space');
    await expect(choice).toBeChecked();
  }

  await expect(page.getByRole('heading', { name: VERDICT.heading })).toBeVisible();
});

test('live regions stay empty until deliberate selections and then announce exact responses', async ({ page }) => {
  await page.goto('/');

  const iceResponse = page.locator('[data-response="iceCream"]');
  await expect(iceResponse).toHaveText('');
  await openCase(page);

  const iceChoice = page.getByRole('radio', { name: QUESTIONS.iceCream.options['no-chance'], exact: true });
  await iceChoice.focus();
  await expect(iceResponse).toHaveText('');
  await iceChoice.check();
  await expect(iceResponse).toHaveText(QUESTIONS.iceCream.responses['no-chance']);

  await answerSpelling(page);
  await exhaustAppeals(page);

  const protestStatus = page.locator('[data-protest-status]');
  await expect(protestStatus).toHaveText('');
  await registerProtest(page);

  for (const [question, option] of [['reels', 'love'], ['wrong', 'always'], ['bandariya', 'absolutely']]) {
    const response = page.locator(`[data-response="${question}"]`);
    const choice = page.getByRole('radio', { name: QUESTIONS[question].options[option], exact: true });
    await expect(response).toHaveText('');
    await choice.focus();
    await expect(response).toHaveText('');
    await choice.check();
    await expect(response).toHaveText(QUESTIONS[question].responses[option]);
  }
});

test('reduced motion removes the dodge, caps durations, and still shows every reveal', async ({ page }) => {
  await page.goto('/');
  await openCase(page);
  await answerIceCream(page);
  await answerSpelling(page);

  const innocence = page.getByRole('button', { name: JAIL.innocenceLabel });
  const documentPosition = () => innocence.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { x: rect.x + scrollX, y: rect.y + scrollY };
  });
  const before = await documentPosition();
  await innocence.click();
  await expect(page.locator('[data-jail-status]')).toHaveText(JAIL.innocenceCaught);
  expect(await documentPosition()).toEqual(before);

  const motion = await page.evaluate(() => {
    const milliseconds = (value) => Math.max(...value.split(',').map((entry) => {
      const duration = Number.parseFloat(entry);
      return entry.trim().endsWith('ms') ? duration : duration * 1000;
    }));
    return [
      ['banner animation', '.security-banner', 'animationDuration'],
      ['headline animation', '.case-cover h1', 'animationDuration'],
      ['stamp animation', '.case-stamp', 'animationDuration'],
      ['response transition', '[data-response="iceCream"]', 'transitionDuration'],
      ['action transition', '[data-open-case]', 'transitionDuration'],
      ['innocence transition', '[data-innocence]', 'transitionDuration'],
      ['scan step transition', '[data-scan-step]', 'transitionDuration'],
    ].map(([label, selector, property]) => {
      const style = getComputedStyle(document.querySelector(selector));
      return { label, duration: milliseconds(style[property]) };
    });
  });
  for (const item of motion) expect(item.duration, item.label).toBeLessThanOrEqual(150);

  /* The calm path must show the complete content, never a truncated version. */
  await expect(page.locator('.scan-line')).toBeHidden();
  const scanSteps = page.locator('[data-scan-step]');
  const revealed = await scanSteps.evaluateAll((nodes) => nodes.map((node) => node.dataset.revealed));
  expect(revealed.every((value) => value === 'true')).toBe(true);

  await exhaustAppeals(page);
  await registerProtest(page);
  await page.getByRole('radio', { name: QUESTIONS.reels.options.love, exact: true }).check();
  await page.getByRole('radio', { name: QUESTIONS.wrong.options.always, exact: true }).check();
  await page.getByRole('radio', { name: QUESTIONS.bandariya.options.absolutely, exact: true }).check();

  const stamp = page.locator('[data-verdict-stamp]');
  await expect(stamp).toHaveAttribute('data-slam', 'true');
  await expect(stamp).toBeVisible();
  await expect(stamp).toHaveCSS('opacity', '1');

  const endingSteps = page.locator('[data-ending-step]');
  const endingRevealed = await endingSteps.evaluateAll((nodes) => nodes.map((node) => node.dataset.revealed));
  expect(endingRevealed.every((value) => value === 'true')).toBe(true);
});

test('the animated path still lands the verdict and the full ending', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');

  await openCaseLink(page).click();
  await expect(page.locator('[data-scan-frame]')).toHaveAttribute('data-scan', 'scanning');
  await expect(page.locator('[data-scan-frame]')).toHaveAttribute('data-scan', 'done', { timeout: 15_000 });

  await completeCaseAnimated(page);

  await expect(page.locator('[data-verdict-stamp]')).toHaveAttribute('data-slam', 'true', { timeout: 15_000 });
  const endingSteps = page.locator('[data-ending-step]');
  await expect(endingSteps.last()).toHaveAttribute('data-revealed', 'true', { timeout: 30_000 });
});

async function completeCaseAnimated(page) {
  await page.getByRole('radio', { name: QUESTIONS.iceCream.options['no-chance'], exact: true }).check();
  await page.getByRole('radio', { name: QUESTIONS.spelling.options.bandariya, exact: true }).check();

  const primary = page.locator('[data-jail-primary]');
  for (let attempt = 0; attempt < JAIL.labels.length; attempt += 1) await primary.click();
  await expect(page.locator('[data-jail-status]')).toHaveText(JAIL.revocation);

  await page.locator('[data-protest-button]').click();
  await page.getByRole('radio', { name: QUESTIONS.reels.options.love, exact: true }).check();
  await page.getByRole('radio', { name: QUESTIONS.wrong.options.always, exact: true }).check();
  await page.getByRole('radio', { name: QUESTIONS.bandariya.options.absolutely, exact: true }).check();
}
