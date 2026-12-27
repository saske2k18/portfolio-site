const { test, expect } = require('@playwright/test');
const layouts = require('../scripts/case-layouts.cjs');

const cover = (page, id) => page.locator('#work-' + id + ' a[data-dialog-link]').first();
const skin = page => page.locator('head link[rel="stylesheet"][href*="/assets/case-"]');

async function active(page, id, colour) {
  const view = page.locator('#project-modal[open] [data-project="' + id + '"]');
  await expect(view).toBeVisible();
  await expect(skin(page)).toHaveCount(1);
  await expect(skin(page)).toHaveAttribute('href', new RegExp('/assets/case-' + layouts[id].css + '\\.css\\?v='));
  await expect(view).toHaveCSS('background-color', colour);
  await expect(view.locator('h1')).toBeInViewport();
  expect(await view.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
}

for (const [width, prefix] of [[390, ''], [1440, '/en']]) {
  test('Each successive case keeps its own layout at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(prefix + '/#archive');
    await expect(skin(page)).toHaveCount(0);
    for (const [id, colour] of [
      ['spring-greetings', 'rgb(249, 244, 232)'],
      ['discount-finder', 'rgb(248, 246, 238)'],
      ['social-motion-collection', 'rgb(248, 243, 232)'],
      ['vniizht-merchandise', 'rgb(248, 246, 240)'],
      ['spring-greetings', 'rgb(249, 244, 232)']
    ]) {
      const link = cover(page, id);
      await link.scrollIntoViewIfNeeded();
      const position = await page.evaluate(() => window.scrollY);
      await link.click();
      await active(page, id, colour);
      if (id === 'discount-finder') await page.goBack();
      else if (id === 'social-motion-collection') await page.locator('#project-modal [data-close]').first().click();
      else await page.keyboard.press('Escape');
      await expect(page.locator('#project-modal')).toBeHidden();
      await expect(page).toHaveURL(/#archive$/);
      await expect(link).toBeFocused();
      await expect.poll(async () => Math.abs(position - await page.evaluate(() => scrollY))).toBeLessThan(3);
    }
  });
}

test('A pending previous stylesheet cannot replace a newer selection', async ({ page }) => {
  let resume;
  const wait = new Promise(resolve => { resume = resolve; });
  const slow = /\/assets\/case-spring\.css\?/;
  await page.route(slow, async route => {
    await wait;
    await route.continue().catch(() => {});
  });
  await page.goto('/#archive');
  const requested = page.waitForRequest(slow);
  const target = 'vniizht-merchandise';
  try {
    await cover(page, 'spring-greetings').click();
    await requested;
    await cover(page, target).click();
    await active(page, target, 'rgb(248, 246, 240)');
  } finally {
    resume();
  }
  await page.unrouteAll({ behavior: 'wait' });
  await active(page, target, 'rgb(248, 246, 240)');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#archive$/);
  await cover(page, 'spring-greetings').click();
  await active(page, 'spring-greetings', 'rgb(249, 244, 232)');
});
