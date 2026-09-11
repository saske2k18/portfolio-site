const { chromium } = require('C:/Users/shche/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');

const siteUrl = process.env.PORTFOLIO_URL || 'http://127.0.0.1:3000';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
      const page = await browser.newPage({ viewport });
      await page.goto(`${siteUrl}/#project/social-motion-collection`, { waitUntil: 'networkidle' });
      await page.locator('.motion-page').waitFor({ state: 'visible' });

      assert(await page.locator('.motion-entry').count() === 30, 'Expected 30 motion entries.');
      assert(await page.locator('.motion-count').textContent() === '06 / 30', 'Initial motion count is incorrect.');
      assert(await page.locator('.motion-entry-duo').count() === 0, 'Expo finale must be absent.');

      await page.getByRole('button', { name: 'Профессии' }).click();
      assert(await page.locator('.motion-count').textContent() === '09 / 30', 'Profession filter is incorrect.');
      assert(await page.locator('.motion-entry:visible').count() === 9, 'Profession filter shows the wrong cards.');
      const visibleNumbers = await page.locator('.motion-entry:visible .motion-number').allTextContents();
      assert(visibleNumbers.join(',') === '01,02,03,04,05,06,07,08,09', 'Filtered entries are not renumbered.');

      const firstPlay = page.getByRole('button', { name: /Смотреть:/ }).first();
      await firstPlay.click();
      const firstVideo = page.locator('.motion-entry:visible video').first();
      await firstVideo.waitFor({ state: 'visible' });
      await page.waitForFunction(() => document.querySelector('.motion-entry:not([hidden]) video')?.readyState >= 2);

      if (viewport.width <= 700) {
        const layout = await page.locator('.motion-page').evaluate((element) => ({
          pageWidth: element.scrollWidth,
          viewportWidth: document.documentElement.clientWidth
        }));
        const cardLefts = await page.locator('.motion-entry:visible').evaluateAll((entries) =>
          entries.slice(0, 2).map((entry) => Math.round(entry.getBoundingClientRect().left))
        );
        assert(layout.pageWidth <= layout.viewportWidth, 'Motion page overflows the mobile viewport.');
        assert(cardLefts.length === 2 && cardLefts[0] === cardLefts[1], `Motion grid is not a single column on mobile: ${cardLefts.join(',')}.`);
      }

      await page.close();
    }
    console.log('Motion page check passed: desktop, mobile, filters and playback are valid.');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
