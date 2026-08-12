import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  /* Several specs assert on live Google Fonts responses. Parallel workers all
   * fetching them at once draws intermittent failures, so the suite runs
   * serially rather than flaking. */
  workers: 1,
  /* The three typefaces come from Google's CDN, which intermittently 404s a
   * woff2. One retry absorbs that; self-hosting the fonts would remove the
   * dependency entirely. */
  retries: 1,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm.cmd run dev -- --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: true,
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
