import { expect, test } from '@playwright/test';

const FONT_HOST = /fonts\.(?:googleapis|gstatic)\.com/;
const diagnosticsByPage = new WeakMap();

test.beforeEach(async ({ page }) => {
  const diagnostics = [];
  diagnosticsByPage.set(page, diagnostics);

  page.on('pageerror', (error) => {
    diagnostics.push(`pageerror: ${error.message}`);
  });
  page.on('console', (message) => {
    const source = message.location().url;
    const expectedFontFailure = message.type() === 'error' && FONT_HOST.test(source);
    if (message.type() === 'error' && !expectedFontFailure) {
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

    const phaseSelectors = [
      '#case-cover',
      '#identity',
      '#allegations',
      '#ice-cream',
      '#jail-appeal',
      '#interrogation',
      '#verdict',
      '#sincere-ending',
    ];
    for (const selector of phaseSelectors) {
      await expect(page.locator(selector)).toBeVisible();
    }

    const orderedFallbackCopy = [
      'Confidence detected. Evidence not detected.',
      'Finally, honest testimony.',
      'Rejected: excessive Bandariya activity.',
      'Appeal reviewed by the same biased investigator. Rejected again.',
      'Release approved.',
      'Release revoked: ice cream discovered in possession.',
      'An unlicensed public service.',
      'Accurate. Complaint withdrawn.',
      'Reel dependence confirmed.',
      'Denial recorded.',
      'Partial confession accepted.',
      'Case closed early.',
    ];

    let previousTop = -1;
    for (const copy of orderedFallbackCopy) {
      const item = page.locator('.fallback-only li', { hasText: copy });
      await expect(item).toHaveCount(1);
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

test('blocked Google fonts preserve the 320px layout and essential content', async ({ page }) => {
  const blockedFontUrls = [];
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    sessionStorage.setItem('bib-case-v1', JSON.stringify({
      version: 1,
      state: {
        caseOpened: true,
        iceCreamAnswer: 'no-chance',
        jailAttempt: 3,
        reelAnswer: 'love',
        bandariyaAnswer: 'absolutely',
      },
    }));
  });
  await page.route(FONT_HOST, (route) => {
    blockedFontUrls.push(route.request().url());
    return route.abort();
  });

  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('#sincere-ending')).toBeVisible();
  expect(blockedFontUrls.some((url) => url.includes('fonts.googleapis.com'))).toBe(true);

  const essential = [
    page.locator('.bureau-header'),
    page.getByRole('heading', { name: /case file/i }),
    page.getByRole('link', { name: /open evidence/i }),
    page.getByText('THE CASE IS CLOSED. THE FRIENDSHIP IS NOT.', { exact: true }),
  ];
  for (const locator of essential) {
    const box = await locator.boundingBox();
    expect(box?.width).toBeGreaterThan(0);
    expect(box?.height).toBeGreaterThan(0);
    expect(box?.x).toBeGreaterThanOrEqual(0);
    expect((box?.x ?? 321) + (box?.width ?? 0)).toBeLessThanOrEqual(320);
  }

  const overflow = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth - innerWidth,
    body: document.body.scrollWidth - innerWidth,
  }));
  expect(overflow.document).toBeLessThanOrEqual(0);
  expect(overflow.body).toBeLessThanOrEqual(0);

  const openEvidence = page.getByRole('link', { name: /open evidence/i });
  const header = page.locator('.bureau-header');
  expect(await header.evaluate((node, action) => {
    const a = node.getBoundingClientRect();
    const b = action.getBoundingClientRect();
    return a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom;
  }, await openEvidence.elementHandle())).toBe(false);

  const closing = page.getByText('THE CASE IS CLOSED. THE FRIENDSHIP IS NOT.', { exact: true });
  await closing.scrollIntoViewIfNeeded();
  await expect.poll(async () => {
    const headerBox = await header.boundingBox();
    const closingBox = await closing.boundingBox();
    return (headerBox?.y ?? 0) + (headerBox?.height ?? 0) <= (closingBox?.y ?? -1);
  }).toBe(true);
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
  await expect(page.getByRole('button', { name: 'Apply for release' })).toBeVisible();
});
