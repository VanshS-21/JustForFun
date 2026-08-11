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

async function openJailAppeal(page) {
  await page.goto('/');
  await page.getByRole('link', { name: /open evidence/i }).click();
  await page.getByRole('radio', { name: 'Obviously' }).check();
}

function dodgeOffset(button) {
  return button.evaluate((element) => {
    const transform = new DOMMatrixReadOnly(getComputedStyle(element).transform);
    return { x: transform.m41, y: transform.m42 };
  });
}

test('Anamika can reach the sincere ending', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /open evidence/i }).click();
  await page.getByRole('radio', { name: 'No chance' }).check();
  await expect(page.locator('#ice-cream [data-response="iceCream"]')).toHaveText('Finally, honest testimony.');

  const jailStatus = page.locator('#jail-appeal [aria-live="polite"]');
  await page.getByRole('button', { name: 'Apply for release' }).click();
  await expect(jailStatus).toHaveText('Rejected: excessive Bandariya activity.');
  await page.getByRole('button', { name: 'File appeal' }).click();
  await expect(jailStatus).toHaveText('Appeal reviewed by the same biased investigator. Rejected again.');
  await page.getByRole('button', { name: 'Request final review' }).click();
  await expect(jailStatus).toHaveText('Release approved.');
  await expect(jailStatus).toHaveText('Release revoked: ice cream discovered in possession.');
  await expect(page.getByRole('button', { name: 'Final review complete' })).toBeDisabled();

  await page.getByRole('radio', { name: 'Because you love them' }).check();
  await expect(page.locator('#interrogation [data-response="reels"]')).toHaveText('Accurate. Complaint withdrawn.');
  await page.getByRole('radio', { name: 'Absolutely' }).check();
  await expect(page.locator('#interrogation [data-response="bandariya"]')).toHaveText('Case closed early.');
  await expect(page.getByRole('heading', { name: 'GUILTY ON ALL COUNTS' })).toBeVisible();
  await expect(page.getByText('Anamika, jokes apart, I’m genuinely grateful for every reel, every ridiculous conversation, and all the chaos you bring into my life. You’ll always be my Bandariyaaaaah, and I’m lucky to call you my best friend.', { exact: true })).toBeVisible();
  await expect(page.getByText('THE CASE IS CLOSED. THE FRIENDSHIP IS NOT.', { exact: true })).toBeVisible();
  await expect(page.locator('#case-file > :last-child')).toHaveAttribute('id', 'sincere-ending');
  await expect(page.locator('#sincere-ending :is(a, button, input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable="true"])')).toHaveCount(0);
  await expect(page.locator('#sincere-ending ~ :is(a, button, input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable="true"])')).toHaveCount(0);
});

test('the first two pointer dodge attempts suppress denial and the third records it', async ({ page }) => {
  await openJailAppeal(page);

  const innocence = () => page.getByRole('button', { name: 'I am innocent' });
  const jailStatus = page.locator('#jail-appeal [aria-live="polite"]');
  const initialStatus = 'Three reviews stand between the suspect and freedom.';

  await innocence().click();
  await expect(jailStatus).toHaveText(initialStatus);
  await expect.poll(() => dodgeOffset(innocence())).toEqual({ x: 16, y: -8 });

  await innocence().click();
  await expect(jailStatus).toHaveText(initialStatus);
  await expect.poll(() => dodgeOffset(innocence())).toEqual({ x: -12, y: 10 });

  await innocence().click();
  await expect(jailStatus).toHaveText('Nice try. Denial has been added to the evidence.');
  await expect.poll(() => dodgeOffset(innocence())).toEqual({ x: -12, y: 10 });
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
  await expect(page.locator('#ice-cream')).toBeHidden();
});
