import { expect, test } from '@playwright/test';

const FONT_HOST = /fonts\.(?:googleapis|gstatic)\.com/;
const diagnosticsByPage = new WeakMap();
const expectedConsoleErrorByPage = new WeakMap();
const NARRATIVE_REGIONS = [
  '#case-cover',
  '#identity',
  '#allegations',
  '#ice-cream',
  '#jail-appeal',
  '#interrogation',
  '#verdict',
  '#sincere-ending',
];

test.beforeEach(async ({ page }) => {
  const diagnostics = [];
  diagnosticsByPage.set(page, diagnostics);

  page.on('pageerror', (error) => {
    diagnostics.push(`pageerror: ${error.message}`);
  });
  page.on('console', (message) => {
    const isExpected = expectedConsoleErrorByPage.get(page)?.(message) === true;
    if (message.type() === 'error' && !isExpected) {
      diagnostics.push(`console.error: ${message.text()}`);
    }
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

    const orderedFallbackCopy = [
      'Obviously: Confidence detected. Evidence not detected.',
      'No chance: Finally, honest testimony.',
      'Rejected: excessive Bandariya activity.',
      'Appeal reviewed by the same biased investigator. Rejected again.',
      'Release approved.',
      'Release revoked: ice cream discovered in possession.',
      'Public service: An unlicensed public service.',
      'Because you love them: Accurate. Complaint withdrawn.',
      'I cannot stop: Reel dependence confirmed.',
      'No: Denial recorded.',
      'Maybe: Partial confession accepted.',
      'Absolutely: Case closed early.',
    ];

    const fallbackItems = page.locator('.fallback-only li');
    await expect(fallbackItems).toHaveText(orderedFallbackCopy);
    let previousTop = -1;
    for (let index = 0; index < orderedFallbackCopy.length; index += 1) {
      const item = fallbackItems.nth(index);
      await expect(item).toBeVisible();
      const top = await item.evaluate((element) => element.getBoundingClientRect().top + scrollY);
      expect(top).toBeGreaterThan(previousTop);
      previousTop = top;
    }

    await expect(page.getByRole('heading', { name: 'GUILTY ON ALL COUNTS' })).toBeVisible();
    await expect(page.getByText("Anamika, jokes apart, I’m genuinely grateful for every reel, every ridiculous conversation, and all the chaos you bring into my life. You’ll always be my Bandariyaaaaah, and I’m lucky to call you my best friend.", { exact: true })).toBeVisible();
    await expect(page.getByText('THE CASE IS CLOSED. THE FRIENDSHIP IS NOT.', { exact: true })).toBeVisible();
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

    const readable = page.locator('h1, h2, h3, legend, dt, dd, label, button, a, p, li');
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

    const containers = page.locator('.bureau-header, #case-file, .case-cover, .case-phase, .evidence-sheet, fieldset, .jail-actions, .verdict, .sincere-ending');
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
      page.getByRole('link', { name: /open evidence/i }),
      page.getByRole('radio', { name: 'Obviously' }),
      page.getByRole('button', { name: 'Apply for release' }),
      page.getByRole('button', { name: 'I am innocent' }),
      page.getByRole('radio', { name: 'Public service' }),
      page.getByRole('radio', { name: 'No', exact: true }),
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
  await page.getByRole('link', { name: /open evidence/i }).click();
  await page.getByRole('radio', { name: 'No chance' }).check();
  await expect(page.locator('#ice-cream [data-response="iceCream"]')).toHaveText('Finally, honest testimony.');
  await page.getByRole('button', { name: 'Apply for release' }).click();
  await page.getByRole('button', { name: 'File appeal' }).click();
  await page.getByRole('button', { name: 'Request final review' }).click();
  await expect(page.locator('[data-jail-status]')).toHaveText('Release revoked: ice cream discovered in possession.');

  const interrogation = page.locator('#interrogation');
  await expect(interrogation).toBeVisible();
  const reelAnswer = page.getByRole('radio', { name: 'Because you love them' });
  await expect(reelAnswer).toBeEnabled();
  await reelAnswer.check();
  await expect(interrogation.locator('[data-response="reels"]')).toHaveText('Accurate. Complaint withdrawn.');
});
