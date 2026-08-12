import { expect, test } from '@playwright/test';
import { COVER, ENDING, JAIL, PROTEST, QUESTIONS, VERDICT } from '../../src/content/case-copy.js';

const FONT_HOST = /fonts\.(?:googleapis|gstatic)\.com/;
const diagnosticsByPage = new WeakMap();
const expectedConsoleErrorByPage = new WeakMap();

const NARRATIVE_REGIONS = [
  '#case-cover',
  '#identity',
  '#allegations',
  '#ice-cream',
  '#spelling',
  '#jail-appeal',
  '#protest',
  '#interrogation',
  '#deliberation',
  '#verdict',
  '#certificate',
  '#sincere-ending',
];

const optionLines = (id) => Object.entries(QUESTIONS[id].options)
  .map(([value, label]) => `${label}: ${QUESTIONS[id].responses[value]}`);

/* Built from the copy module so the no-JS fallback can never drift out of
 * sync with the interactive responses it stands in for. */
const ORDERED_FALLBACK_COPY = [
  ...optionLines('iceCream'),
  ...optionLines('spelling'),
  ...JAIL.messages,
  JAIL.revocation,
  PROTEST.registered,
  ...optionLines('reels'),
  ...optionLines('wrong'),
  ...optionLines('bandariya'),
];

test.beforeEach(async ({ page }) => {
  const diagnostics = [];
  diagnosticsByPage.set(page, diagnostics);

  page.on('pageerror', (error) => {
    diagnostics.push(`pageerror: ${error.message}`);
  });
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    /* Google's CDN intermittently 404s a woff2; that is not this suite's
     * business, and the blocked-fonts spec aborts them on purpose. */
    if (FONT_HOST.test(message.location().url)) return;
    if (expectedConsoleErrorByPage.get(page)?.(message) === true) return;
    diagnostics.push(`console.error: ${message.text()}`);
  });
});

test.afterEach(async ({ page }) => {
  const diagnostics = diagnosticsByPage.get(page) ?? [];
  expect(diagnostics, diagnostics.join('\n')).toEqual([]);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the complete story and every fallback response remain readable in order', async ({ page }) => {
    await page.goto('/');

    for (const selector of NARRATIVE_REGIONS) {
      await expect(page.locator(selector)).toBeVisible();
    }

    const fallbackItems = page.locator('.fallback-only li');
    await expect(fallbackItems).toHaveText(ORDERED_FALLBACK_COPY);

    let previousTop = -1;
    for (let index = 0; index < ORDERED_FALLBACK_COPY.length; index += 1) {
      const item = fallbackItems.nth(index);
      await expect(item).toBeVisible();
      const top = await item.evaluate((element) => element.getBoundingClientRect().top + scrollY);
      expect(top).toBeGreaterThan(previousTop);
      previousTop = top;
    }

    /* Censor bars are a JavaScript enhancement, so the charges read in full. */
    await expect(page.locator('.redaction-bar')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Declassify' })).toHaveCount(0);
    await expect(page.getByText('ek chhoti si scoop')).toBeVisible();

    /* Every progressive beat is present as plain markup. */
    for (const step of ['[data-scan-step]', '[data-deliberation-step]', '[data-ending-step]']) {
      const nodes = page.locator(step);
      expect(await nodes.count()).toBeGreaterThan(0);
      await expect(nodes.first()).toBeVisible();
      await expect(nodes.last()).toBeVisible();
    }

    await expect(page.getByRole('heading', { name: VERDICT.heading })).toBeVisible();
    await expect(page.getByText(ENDING.message, { exact: true })).toBeVisible();
    await expect(page.getByText(ENDING.close, { exact: true })).toBeVisible();
  });
});

test.describe('font fallback without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('blocked Google fonts preserve the complete 320px story layout', async ({ page }) => {
    const blockedFontUrls = [];
    expectedConsoleErrorByPage.set(page, (message) => (
      message.type() === 'error'
      && FONT_HOST.test(message.location().url)
      && /Failed to load resource|ERR_(?:ABORTED|FAILED)/.test(message.text())
    ));
    await page.setViewportSize({ width: 320, height: 800 });
    await page.route(FONT_HOST, (route) => {
      blockedFontUrls.push(route.request().url());
      return route.abort();
    });

    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    for (const selector of NARRATIVE_REGIONS) {
      await expect(page.locator(selector)).toBeVisible();
    }
    expect(blockedFontUrls.some((url) => url.includes('fonts.googleapis.com'))).toBe(true);

    const readable = page.locator('h1, h2, h3, legend, dt, dd, label, button, a, p, li, figcaption');
    const readableCount = await readable.count();
    expect(readableCount).toBeGreaterThan(40);
    for (let index = 0; index < readableCount; index += 1) {
      const item = readable.nth(index);
      if (!await item.isVisible()) continue;
      const box = await item.boundingBox();
      expect(box?.width, `readable item ${index} width`).toBeGreaterThan(0);
      expect(box?.height, `readable item ${index} height`).toBeGreaterThan(0);
      expect(box?.x, `readable item ${index} left edge`).toBeGreaterThanOrEqual(-1);
      expect((box?.x ?? 322) + (box?.width ?? 0), `readable item ${index} right edge`).toBeLessThanOrEqual(321);
    }

    const containers = page.locator('.bureau-header, #case-file, .case-cover, .case-phase, .evidence-sheet, fieldset, .jail-actions, .protest-actions, .deliberation, .verdict, .certificate-card, .sincere-ending');
    const containerCount = await containers.count();
    for (let index = 0; index < containerCount; index += 1) {
      const box = await containers.nth(index).boundingBox();
      expect(box?.width, `container ${index} width`).toBeGreaterThan(0);
      expect(box?.height, `container ${index} height`).toBeGreaterThan(0);
      expect(box?.x, `container ${index} left edge`).toBeGreaterThanOrEqual(-1);
      expect((box?.x ?? 322) + (box?.width ?? 0), `container ${index} right edge`).toBeLessThanOrEqual(321);
    }

    const oneLineControls = page.locator('.action, button, .bureau-mark, fieldset label > span');
    const controlCount = await oneLineControls.count();
    for (let index = 0; index < controlCount; index += 1) {
      const lineCount = await oneLineControls.nth(index).evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const rects = [...range.getClientRects()]
          .filter((rect) => rect.width > 0 && rect.height > 0)
          .sort((left, right) => left.top - right.top);
        const lines = [];
        for (const rect of rects) {
          const line = lines.find((candidate) => rect.top < candidate.bottom && rect.bottom > candidate.top);
          if (line) {
            line.top = Math.min(line.top, rect.top);
            line.bottom = Math.max(line.bottom, rect.bottom);
          } else {
            lines.push({ top: rect.top, bottom: rect.bottom });
          }
        }
        return lines.length;
      });
      expect(lineCount, `control label ${index} line count`).toBe(1);
    }

    const regionBoxes = await page.locator(NARRATIVE_REGIONS.join(', ')).evaluateAll((regions) => regions.map((region) => {
      const rect = region.getBoundingClientRect();
      return { top: rect.top + scrollY, bottom: rect.bottom + scrollY };
    }));
    for (let index = 1; index < regionBoxes.length; index += 1) {
      expect(regionBoxes[index].top, `narrative region ${index} top`).toBeGreaterThanOrEqual(regionBoxes[index - 1].bottom - 1);
    }

    const overflow = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth - innerWidth,
      body: document.body.scrollWidth - innerWidth,
    }));
    expect(overflow.document).toBeLessThanOrEqual(0);
    expect(overflow.body).toBeLessThanOrEqual(0);

    const header = page.locator('.bureau-header');
    const keyControls = [
      page.getByRole('link', { name: COVER.action, exact: true }),
      page.getByRole('radio', { name: QUESTIONS.iceCream.options.obviously, exact: true }),
      page.getByRole('radio', { name: QUESTIONS.spelling.options.bandariya, exact: true }),
      page.getByRole('button', { name: JAIL.labels[0] }),
      page.getByRole('button', { name: JAIL.innocenceLabel }),
      page.getByRole('button', { name: PROTEST.buttonLabel }),
      page.getByRole('radio', { name: QUESTIONS.reels.options['public-service'], exact: true }),
      page.getByRole('radio', { name: QUESTIONS.bandariya.options.no, exact: true }),
    ];
    for (const control of keyControls) {
      await control.scrollIntoViewIfNeeded();
      await control.focus();
      await expect(control).toBeFocused();
      const headerBox = await header.boundingBox();
      const controlBox = await control.boundingBox();
      expect((headerBox?.y ?? 0) + (headerBox?.height ?? 0)).toBeLessThanOrEqual(controlBox?.y ?? -1);
    }
  });
});

test('sessionStorage property failure falls back to in-memory progression', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', {
      configurable: true,
      get() {
        throw new DOMException('Storage access blocked', 'SecurityError');
      },
    });
  });

  await page.goto('/');
  await expect(page.locator('#case-file')).toHaveAttribute('data-enhanced', 'true');

  await page.getByRole('link', { name: COVER.action, exact: true }).click();
  await expect(page.locator('[data-scan-frame]')).toHaveAttribute('data-scan', 'done');

  await page.getByRole('radio', { name: QUESTIONS.iceCream.options['no-chance'], exact: true }).check();
  await expect(page.locator('#ice-cream [data-response="iceCream"]')).toHaveText(QUESTIONS.iceCream.responses['no-chance']);

  await page.getByRole('radio', { name: QUESTIONS.spelling.options.bandariya, exact: true }).check();
  for (let attempt = 0; attempt < JAIL.labels.length; attempt += 1) {
    await page.locator('[data-jail-primary]').click();
  }
  await expect(page.locator('[data-jail-status]')).toHaveText(JAIL.revocation);

  await page.locator('[data-protest-button]').click();

  const interrogation = page.locator('#interrogation');
  await expect(interrogation).toBeVisible();
  const reelAnswer = page.getByRole('radio', { name: QUESTIONS.reels.options.love, exact: true });
  await expect(reelAnswer).toBeEnabled();
  await reelAnswer.check();
  await expect(interrogation.locator('[data-response="reels"]')).toHaveText(QUESTIONS.reels.responses.love);
});
