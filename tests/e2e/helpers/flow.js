import { expect } from '@playwright/test';
import { COVER, JAIL, PROTEST, QUESTIONS, VERDICT } from '../../../src/content/case-copy.js';

export { COVER, JAIL, PROTEST, QUESTIONS, VERDICT };

/* Narrative beats are driven by JavaScript timers, so specs that are not
 * themselves about motion run in the calm path where every sequence settles
 * immediately. That keeps them fast and free of arbitrary waits. */
export async function useCalmPath(page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
}

export const FONT_HOST = /fonts\.(?:googleapis|gstatic)\.com/;

export function collectDiagnostics(page) {
  const diagnostics = [];
  page.on('pageerror', (error) => diagnostics.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    /* Google's CDN intermittently 404s a woff2 (observed on JetBrains Mono).
     * The page degrades to its fallback stack and none of these specs are
     * about Google's uptime, so third-party font noise is not a failure. */
    if (FONT_HOST.test(message.location().url)) return;
    diagnostics.push(`console.error: ${message.text()}`);
  });
  return diagnostics;
}

/* Derived from the copy module — hardcoding this label meant renaming the
 * button silently broke every spec with a 30s timeout instead of a diff. */
export const openCaseLink = (page) => page.getByRole('link', { name: COVER.action, exact: true });

export async function openCase(page) {
  await openCaseLink(page).click();
  await expect(page.locator('[data-scan-frame]')).toHaveAttribute('data-scan', 'done');
}

export async function answerIceCream(page, option = 'no-chance') {
  await page.getByRole('radio', { name: QUESTIONS.iceCream.options[option], exact: true }).check();
}

export async function answerSpelling(page, option = 'bandariya') {
  await page.getByRole('radio', { name: QUESTIONS.spelling.options[option], exact: true }).check();
}

export async function exhaustAppeals(page) {
  const primary = page.locator('[data-jail-primary]');
  for (let attempt = 0; attempt < JAIL.labels.length; attempt += 1) {
    await primary.click();
  }
  await expect(page.locator('[data-jail-status]')).toHaveText(JAIL.revocation);
}

export async function registerProtest(page) {
  await page.locator('[data-protest-button]').click();
  await expect(page.locator('[data-protest-status]')).toHaveText(PROTEST.registered);
}

export async function answerInterrogation(page, {
  reels = 'love',
  wrong = 'always',
  bandariya = 'absolutely',
} = {}) {
  await page.getByRole('radio', { name: QUESTIONS.reels.options[reels], exact: true }).check();
  await page.getByRole('radio', { name: QUESTIONS.wrong.options[wrong], exact: true }).check();
  await page.getByRole('radio', { name: QUESTIONS.bandariya.options[bandariya], exact: true }).check();
}

/* Walks the whole case from cover to verdict. */
export async function completeCase(page, options = {}) {
  await openCase(page);
  await answerIceCream(page, options.iceCream);
  await answerSpelling(page, options.spelling);
  await exhaustAppeals(page);
  await registerProtest(page);
  await answerInterrogation(page, options);
  await expect(page.getByRole('heading', { name: VERDICT.heading })).toBeVisible();
}
