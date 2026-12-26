const {test,expect}=require('@playwright/test');

test('Gothic galleries reveal the first item on a narrow phone without an extra swipe',async({page})=>{
  await page.setViewportSize({width:320,height:640});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/projects/gothic-architecture-interactive-app/');
  await page.evaluate(()=>document.fonts.ready);
  await expect(page.locator('body')).toHaveClass(/motion-enabled/);
  const chapter=page.locator('.interfaces');
  await chapter.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
  const grid=chapter.locator('.interface-parts');
  await expect(grid).toHaveCSS('clip-path','none');
  await expect(grid).toHaveCSS('opacity','1');
  const first=grid.locator('.ui-title button');
  await expect(first).toBeInViewport({ratio:.98});
  await first.click();
  await expect(page.locator('#lightbox')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#lightbox')).toBeHidden();
});
