// Same browser and limits as Part 5, plus a small phone and a tablet with the Largest text.
import base from '../part5/playwright.config.mjs';

const phone = { isMobile: true, hasTouch: true, deviceScaleFactor: 3 };
export const SIZES = [['1280x800', 1280, 800], ['1440x900', 1440, 900], ['390x844', 390, 844, phone], ['360-largest', 360, 800, phone], ['820-largest', 820, 1180, { hasTouch: true }]];
export default {
  ...base,
  reporter: [['../part5/reporter.mjs', { sizes: SIZES.map(s => s[0]) }]],
  projects: SIZES.map(([name, width, height, more]) => ({ name, ...(name === '820-largest' && { grep: /pages\.spec|opens in the middle/ }), use: { viewport: { width, height }, deviceScaleFactor: 1, ...more } })),
};
