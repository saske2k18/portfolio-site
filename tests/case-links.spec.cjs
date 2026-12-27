const { test, expect } = require('@playwright/test');

for (const [width, prefix] of [[390, ''], [1440, '/en']]) {
  test('Shared case links return focus to a visible cover at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const [id, chapter] of [
      ['spring-greetings', '/spring-mark'],
      ['stone', '']
    ]) {
      await page.goto('about:blank');
      await page.goto(prefix + '/#project/' + id + chapter);
      const dialog = page.locator('#project-modal[open]');
      await expect(dialog.locator('[data-project="' + id + '"]')).toBeVisible();
      if (chapter) await expect(dialog.locator('#spring-mark h2')).toBeInViewport();
      const art = page.locator('#work-' + id + ' > a[data-dialog-link]');
      if (chapter) await page.keyboard.press('Escape');
      else await dialog.locator('[data-close]').first().click();
      await expect(dialog).toHaveCount(0);
      await expect(art).toBeFocused();
      await expect(art).toBeInViewport({ ratio: 0.6 });
      await expect(page).toHaveURL(new URL(prefix + '/', page.url()).href);
      await page.keyboard.press('Enter');
      await expect(dialog.locator('h1')).toBeInViewport();
      await page.goBack();
      await expect(art).toBeFocused();
      await expect(art).toBeInViewport({ ratio: 0.6 });
    }
  });
}

test('A breakpoint change returns to the same featured work', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const art = page.locator('#work-stone > a.split-preview');
  await page.goto('/#work-stone');
  await art.evaluate(a => a.scrollIntoView({ block: 'center' }));
  const cta = page.locator('.split-copy-item.is-active [data-open="stone"]');
  await cta.click();
  const dialog = page.locator('#project-modal[open]');
  await expect(dialog.locator('h1')).toBeInViewport();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.keyboard.press('Escape');
  await expect(art).toBeFocused();
  await expect(art).toBeInViewport({ ratio: 0.6 });
  await page.locator('#work-stone .mobile-arrow').click();
  await expect(dialog.locator('h1')).toBeInViewport();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goBack();
  await expect(art).toBeFocused();
  await expect(art).toBeInViewport({ ratio: 0.6 });
  await expect(cta).toBeVisible();
});

test('A shared chapter stays addressable with both a matching and a mismatched filter', async ({ page }) => {
  const chapter = '#project/discount-finder/channel-window';
  await page.goto('/?category=print' + chapter);
  await expect(page.locator('#project-modal[open] #channel-window h2')).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(page.locator('#work-discount-finder > a')).toBeFocused();
  await expect(page.locator('#work-discount-finder > a')).toBeInViewport();
  await expect(page).toHaveURL(/\?category=print$/);
  await page.goto('/?category=motion' + chapter);
  await expect(page).toHaveURL(/\/projects\/discount-finder\/#channel-window$/);
  await expect(page.locator('#channel-window h2')).toBeInViewport();
});
