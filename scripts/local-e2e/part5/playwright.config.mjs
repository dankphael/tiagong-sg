// Part 5 of the design prescription, as tests. Run with ../part5.sh, which
// starts a local copy of the site with its own empty database. Uses the
// Chrome already on this computer; Playwright downloads no browser.
import { defineConfig } from '@playwright/test';

const url = process.env.PART5_URL || '';
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(url)) throw new Error(`Refusing: PART5_URL is "${url}", not a site on this computer.`);

const size = (name, width, height, phone) => ({
  name,
  use: { viewport: { width, height }, isMobile: !!phone, hasTouch: !!phone, deviceScaleFactor: phone ? 3 : 1 },
});

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.mjs',
  fullyParallel: true,
  workers: Number(process.env.PART5_WORKERS || 5),
  // Only for a browser that didn't start: a failed assertion is a row, not a
  // failed test, so it is never tried again.
  retries: 1,
  timeout: 45_000,
  outputDir: process.env.PART5_OUT + '/artifacts',
  reporter: [['./reporter.mjs']],
  use: { baseURL: url, channel: 'chrome', headless: true, serviceWorkers: 'block', launchOptions: { timeout: 30_000 }, locale: 'en-SG', timezoneId: 'Asia/Singapore', actionTimeout: 8_000, trace: 'off' },
  projects: [size('1280x800', 1280, 800), size('1440x900', 1440, 900), size('390x844', 390, 844, true)],
});
