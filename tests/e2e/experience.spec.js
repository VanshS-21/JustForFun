import { expect, test } from '@playwright/test';
import { ENDING, JAIL, QUESTIONS, VERDICT } from '../../src/content/case-copy.js';
import {
  answerIceCream,
  answerSpelling,
  collectDiagnostics,
  completeCase,
  exhaustAppeals,
  openCase,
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

test('Anamika can reach the sincere ending', async ({ page }) => {
  await page.goto('/');
  await completeCase(page);

  await expect(page.locator('[data-verdict-stamp]')).toHaveAttribute('data-slam', 'true');
  await expect(page.getByText(ENDING.close, { exact: true })).toBeVisible();
  await expect(page.locator('#case-file > :last-child')).toHaveAttribute('id', 'sincere-ending');
  await expect(page.locator('#sincere-ending :is(a, button, input, select, textarea, [tabindex])')).toHaveCount(0);
});

test('each phase stays sealed until the previous one is cleared', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('#allegations')).toBeHidden();
  await expect(page.locator('#ice-cream')).toBeHidden();

  await openCase(page);
  await expect(page.locator('#allegations')).toBeVisible();
  await expect(page.locator('#ice-cream')).toBeVisible();
  await expect(page.locator('#spelling')).toBeHidden();

  await answerIceCream(page);
  await expect(page.locator('#spelling')).toBeVisible();
  await expect(page.locator('#jail-appeal')).toBeHidden();

  await answerSpelling(page);
  await expect(page.locator('#jail-appeal')).toBeVisible();
  await expect(page.locator('#protest')).toBeHidden();

  await exhaustAppeals(page);
  await expect(page.locator('#protest')).toBeVisible();
  await expect(page.locator('#interrogation')).toBeHidden();

  await registerProtest(page);
  await expect(page.locator('#interrogation')).toBeVisible();
  await expect(page.locator('#verdict')).toBeHidden();
});

test('the bureau accepts only her own spelling as correct', async ({ page }) => {
  await page.goto('/');
  await openCase(page);
  await answerIceCream(page);

  const response = page.locator('[data-response="spelling"]');
  await answerSpelling(page, 'correct');
  await expect(response).toHaveText(QUESTIONS.spelling.responses.correct);

  await answerSpelling(page, 'middle');
  await expect(response).toHaveText(QUESTIONS.spelling.responses.middle);

  await answerSpelling(page, 'bandariya');
  await expect(response).toHaveText(QUESTIONS.spelling.responses.bandariya);
});

test('declassifying a charge reveals its censor bars and cannot be repeated', async ({ page }) => {
  await page.goto('/');
  await openCase(page);

  const charge = page.locator('[data-charge="A-01"]');
  const bars = charge.locator('[data-redaction]');
  await expect(bars).toHaveCount(2);

  for (const state of await bars.evaluateAll((nodes) => nodes.map((node) => node.dataset.state))) {
    expect(state).toBe('hidden');
  }
  await expect(charge.getByText('ek chhoti si scoop')).toBeHidden();

  const declassify = charge.getByRole('button', { name: 'Declassify' });
  await declassify.click();

  await expect(charge.getByText('ek chhoti si scoop')).toBeVisible();
  await expect(charge.getByRole('button', { name: 'Declassified' })).toBeDisabled();
});

test('the first two pointer dodge attempts suppress denial and the third records it', async ({ page }) => {
  await page.goto('/');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openCase(page);
  await answerIceCream(page);
  await answerSpelling(page);

  const innocence = page.getByRole('button', { name: JAIL.innocenceLabel });
  const status = page.locator('[data-jail-status]');

  await innocence.click();
  await expect(status).not.toHaveText(JAIL.innocenceCaught);
  await innocence.click();
  await expect(status).not.toHaveText(JAIL.innocenceCaught);

  await innocence.click();
  await expect(status).toHaveText(JAIL.innocenceCaught);
});

test('refresh restores valid progress and rejects corrupt state', async ({ page }) => {
  await page.goto('/');
  await openCase(page);
  await answerIceCream(page);
  await answerSpelling(page);
  await exhaustAppeals(page);

  await page.reload();
  await expect(page.locator('#protest')).toBeVisible();
  await expect(page.locator('[data-jail-status]')).toHaveText(JAIL.revocation);
  await expect(page.locator('[data-scan-frame]')).toHaveAttribute('data-scan', 'done');

  await page.evaluate(() => {
    sessionStorage.setItem('bib-case-v1', JSON.stringify({
      version: 1,
      state: { jailAttempt: 99, iceCreamAnswer: 'hacked', verdictDelivered: true },
    }));
  });
  await page.reload();

  await expect(page.locator('#ice-cream')).toBeHidden();
  await expect(page.locator('#verdict')).toBeHidden();
  await expect(page.getByRole('heading', { name: VERDICT.heading })).toBeHidden();
});

test('the certificate carries her own answers back to her', async ({ page }) => {
  await page.goto('/');
  await completeCase(page, { iceCream: 'obviously', reels: 'cannot-stop', bandariya: 'maybe' });

  const answers = page.locator('[data-certificate-answers]');
  await expect(answers).toContainText(QUESTIONS.iceCream.options.obviously);
  await expect(answers).toContainText(QUESTIONS.reels.options['cannot-stop']);
  await expect(answers).toContainText(QUESTIONS.bandariya.options.maybe);
  await expect(page.locator('[data-certificate-date]')).not.toHaveText('Aaj');
});
