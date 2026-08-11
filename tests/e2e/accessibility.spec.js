import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const diagnosticsByPage = new WeakMap();

test.beforeEach(async ({ page }) => {
  const diagnostics = [];
  diagnosticsByPage.set(page, diagnostics);

  page.on('pageerror', (error) => {
    diagnostics.push(`pageerror: ${error.message}`);
  });
  page.on('console', (message) => {
    if (message.type() === 'error') diagnostics.push(`console.error: ${message.text()}`);
  });
});

test.afterEach(async ({ page }) => {
  const diagnostics = diagnosticsByPage.get(page) ?? [];
  expect(diagnostics, diagnostics.join('\n')).toEqual([]);
});

async function expectNoSevereAxeViolations(page, label) {
  const results = await new AxeBuilder({ page }).analyze();
  const counts = results.violations.reduce((totals, violation) => {
    totals[violation.impact ?? 'unknown'] = (totals[violation.impact ?? 'unknown'] ?? 0) + 1;
    return totals;
  }, {});
  console.log(`[axe] ${label}: ${JSON.stringify(counts)}`);

  expect(
    results.violations.filter((violation) => ['critical', 'serious'].includes(violation.impact)),
    `${label}: ${results.violations.map(({ id, impact }) => `${impact}:${id}`).join(', ')}`,
  ).toEqual([]);
}

async function focusByTab(page, locator) {
  for (let attempt = 0; attempt < 24; attempt += 1) {
    await page.keyboard.press('Tab');
    if (await locator.evaluate((element) => document.activeElement === element)) break;
  }

  await expect(locator).toBeFocused();
  const focusIndicator = await locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return { style: style.outlineStyle, width: Number.parseFloat(style.outlineWidth) };
  });
  expect(focusIndicator.style).not.toBe('none');
  expect(focusIndicator.width).toBeGreaterThanOrEqual(3);
}

test('initial, selected, disabled, and final states have no serious Axe violations', async ({ page }) => {
  await page.goto('/');
  await expectNoSevereAxeViolations(page, 'initial');

  await page.getByRole('link', { name: /open evidence/i }).click();
  await page.getByRole('radio', { name: 'No chance' }).check();
  await expectNoSevereAxeViolations(page, 'selected ice-cream radio');

  await page.getByRole('button', { name: 'Apply for release' }).click();
  await page.getByRole('button', { name: 'File appeal' }).click();
  await page.getByRole('button', { name: 'Request final review' }).click();
  await expect(page.getByRole('button', { name: 'Final review complete' })).toBeDisabled();
  await expect(page.locator('[data-jail-status]')).toHaveText('Release revoked: ice cream discovered in possession.');
  await expectNoSevereAxeViolations(page, 'disabled final appeal');

  await page.getByRole('radio', { name: 'Because you love them' }).check();
  await page.getByRole('radio', { name: 'Absolutely' }).check();
  await expect(page.getByRole('heading', { name: 'GUILTY ON ALL COUNTS' })).toBeVisible();
  await expectNoSevereAxeViolations(page, 'selected interrogation radios and final state');
});

test('keyboard-only completion keeps native activation, visible focus, and a stationary innocence control', async ({ page }) => {
  await page.goto('/');

  const openEvidence = page.getByRole('link', { name: /open evidence/i });
  await focusByTab(page, openEvidence);
  await page.keyboard.press('Enter');
  await expect(page.locator('#ice-cream')).toBeVisible();

  const iceCream = page.getByRole('radio', { name: 'Obviously' });
  await focusByTab(page, iceCream);
  await page.keyboard.press('Space');
  await expect(iceCream).toBeChecked();
  await expect(page.getByRole('button', { name: 'Apply for release' })).toBeVisible();

  const primary = page.locator('[data-jail-primary]');
  await focusByTab(page, primary);
  await page.keyboard.press('Enter');
  await expect(primary).toHaveText('File appeal');
  await page.keyboard.press('Space');
  await expect(primary).toHaveText('Request final review');

  const innocence = page.getByRole('button', { name: 'I am innocent' });
  await focusByTab(page, innocence);
  const beforeEnter = await innocence.boundingBox();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-jail-status]')).toHaveText('Nice try. Denial has been added to the evidence.');
  expect(await innocence.boundingBox()).toEqual(beforeEnter);
  await page.keyboard.press('Space');
  expect(await innocence.boundingBox()).toEqual(beforeEnter);

  await page.keyboard.press('Shift+Tab');
  await expect(primary).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(primary).toBeDisabled();

  const reelAnswer = page.getByRole('radio', { name: 'Public service' });
  await focusByTab(page, reelAnswer);
  await page.keyboard.press('Space');
  await expect(reelAnswer).toBeChecked();

  const bandariyaAnswer = page.getByRole('radio', { name: 'No', exact: true });
  await focusByTab(page, bandariyaAnswer);
  await page.keyboard.press('Space');
  await expect(bandariyaAnswer).toBeChecked();
  await expect(page.getByRole('heading', { name: 'GUILTY ON ALL COUNTS' })).toBeVisible();
});

test('live regions stay empty until deliberate selections and then announce exact responses', async ({ page }) => {
  await page.goto('/');

  const iceResponse = page.locator('[data-response="iceCream"]');
  await expect(iceResponse).toHaveText('');
  await page.getByRole('link', { name: /open evidence/i }).click();
  const iceChoice = page.getByRole('radio', { name: 'No chance' });
  await iceChoice.focus();
  await expect(iceResponse).toHaveText('');
  await iceChoice.check();
  await expect(iceResponse).toHaveText('Finally, honest testimony.');

  await page.getByRole('button', { name: 'Apply for release' }).click();
  await page.getByRole('button', { name: 'File appeal' }).click();
  await page.getByRole('button', { name: 'Request final review' }).click();
  await expect(page.locator('[data-jail-status]')).toHaveText('Release revoked: ice cream discovered in possession.');

  const reelResponse = page.locator('[data-response="reels"]');
  const reelChoice = page.getByRole('radio', { name: 'Because you love them' });
  await expect(reelResponse).toHaveText('');
  await reelChoice.focus();
  await expect(reelResponse).toHaveText('');
  await reelChoice.check();
  await expect(reelResponse).toHaveText('Accurate. Complaint withdrawn.');

  const bandariyaResponse = page.locator('[data-response="bandariya"]');
  const bandariyaChoice = page.getByRole('radio', { name: 'Absolutely' });
  await expect(bandariyaResponse).toHaveText('');
  await bandariyaChoice.focus();
  await expect(bandariyaResponse).toHaveText('');
  await bandariyaChoice.check();
  await expect(bandariyaResponse).toHaveText('Case closed early.');
});

test('reduced motion removes the dodge and caps applicable durations at 150ms', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('link', { name: /open evidence/i }).click();
  await page.getByRole('radio', { name: 'No chance' }).check();

  const innocence = page.getByRole('button', { name: 'I am innocent' });
  const documentPosition = () => innocence.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { x: rect.x + scrollX, y: rect.y + scrollY };
  });
  const before = await documentPosition();
  await innocence.click();
  await expect(page.locator('[data-jail-status]')).toHaveText('Nice try. Denial has been added to the evidence.');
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
    ].map(([label, selector, property]) => {
      const style = getComputedStyle(document.querySelector(selector));
      return { label, duration: milliseconds(style[property]) };
    });
  });
  for (const item of motion) expect(item.duration, item.label).toBeLessThanOrEqual(150);
});
