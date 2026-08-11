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
  for (let attempt = 0; attempt < 24; attempt += 1) {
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
    adjacentColor ??= getComputedStyle(document.documentElement).getPropertyValue('--color-paper');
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

test('initial, selected, disabled, and final states have zero Axe violations', async ({ page }) => {
  await page.goto('/');
  await expectNoAxeViolations(page, 'initial');

  await page.getByRole('link', { name: /open evidence/i }).click();
  await page.getByRole('radio', { name: 'No chance' }).check();
  await expectNoAxeViolations(page, 'selected ice-cream radio');

  await page.getByRole('button', { name: 'Apply for release' }).click();
  await page.getByRole('button', { name: 'File appeal' }).click();
  await page.getByRole('button', { name: 'Request final review' }).click();
  await expect(page.getByRole('button', { name: 'Final review complete' })).toBeDisabled();
  await expect(page.locator('[data-jail-status]')).toHaveText('Release revoked: ice cream discovered in possession.');
  await expectNoAxeViolations(page, 'disabled final appeal');

  await page.getByRole('radio', { name: 'Because you love them' }).check();
  await page.getByRole('radio', { name: 'Absolutely' }).check();
  await expect(page.getByRole('heading', { name: 'GUILTY ON ALL COUNTS' })).toBeVisible();
  await expectNoAxeViolations(page, 'selected interrogation radios and final state');
});

test('keyboard-only completion keeps native activation, visible focus, and a stationary innocence control', async ({ page }) => {
  await page.goto('/');

  const bureauMark = page.getByRole('link', { name: 'B.I.B.' });
  await focusByTab(page, bureauMark);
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
  await expectSettledBox(innocence, beforeEnter, 'Enter activation');
  await page.keyboard.press('Space');
  await expectSettledBox(innocence, beforeEnter, 'Space activation');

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
