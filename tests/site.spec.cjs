const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const projects = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'public', 'data', 'projects.json'), 'utf8'));

test('homepage presents every project and has no serious accessibility violations', async ({ page }) => {
  const consoleErrors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  await page.goto('/');
  await expect(page.getByRole('heading', {level:1})).toHaveAccessibleName('Интерфейсы, 3D и анимация.');
  const featured=projects.filter(p=>p.featured);
  expect(featured.map(p=>p.id)).toEqual([
    'smart-home-interactive-system','gothic-architecture-interactive-app',
    'vniizht-services-catalog','hrenovium','otr-rebrand','vniizht-website','stone'
  ]);
  await expect(page.locator('[data-slide]')).toHaveCount(featured.length);
  await expect(page.locator('.work-tile')).toHaveCount(projects.length-featured.length);
  for(const p of projects) {
    const card=page.locator('#work-'+p.id);
    await expect(card).toBeVisible();
    await expect(card.locator('a[data-open]:visible').first()).toHaveAttribute('href','/projects/'+p.id+'/');
  }
  await expect(page.getByRole('link', { name: /Обсудить проект/u })).toBeVisible();

  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter((violation) => ['critical', 'serious'].includes(violation.impact));
  expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

for (const project of projects) {
  test(`static case is crawlable: ${project.id}`, async ({ page }) => {
    const response = await page.goto(`/projects/${project.id}/`);
    expect(response?.ok()).toBeTruthy();
    if(project.id==='smart-home-interactive-system') await expect(page.getByRole('heading', { level: 1 })).toContainText('Умный дом');
    else await expect(page.getByRole('heading', {level:1})).toHaveText(project.editorial.title+(project.template==='gothic'?'.':''));
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`/projects/${project.id}/$`, 'u'));
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
  });
}

for (const viewport of [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'laptop', width: 1024, height: 768 },
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'wide', width: 1920, height: 1080 }
]) {
  test(`homepage has no horizontal overflow on ${viewport.name}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    const screenshot = await page.screenshot({ fullPage: true, animations: 'disabled' });
    await testInfo.attach(`homepage-${viewport.name}`, { body: screenshot, contentType: 'image/png' });
  });
}

test('project dialog opens, traps focus and closes with Escape', async ({ page }) => {
  await page.goto('/');
  const trigger = page.locator('.work-tile [data-dialog-link]').first();
  await trigger.scrollIntoViewIfNeeded();
  await trigger.focus();
  await trigger.press('Enter');
  const dialog = page.getByRole('dialog', { name: /Детали проекта/u });
  await expect(dialog).toBeVisible();
  await expect(page.locator('body')).toHaveClass(/modal-open/u);
  await expect(dialog.locator('[data-close]')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  expect(await dialog.evaluate(el=>el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});
