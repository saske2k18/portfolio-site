const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const projects = require('../public/data/projects.json');

test('filters survive reload and browser back', async ({ page }) => {
  await page.goto('/?category=3d');
  await expect(page.locator('[data-slide]')).toHaveCount(3);
  await page.reload();
  await expect(page.locator('[data-slide]')).toHaveCount(3);
  await page.locator('[data-project-filter="all"]').click();
  await expect(page.locator('[data-slide]')).toHaveCount(6);
  await page.goBack();
  await expect(page.locator('[data-slide]')).toHaveCount(3);
});

test('homepage loads no case modules, case styles or video', async ({ page }) => {
  const requests=[];
  page.on('request', request=>requests.push(request.url()));
  await page.goto('/');
  await expect(page.locator('[data-slide]')).toHaveCount(6);
  expect(requests.filter(url=>/smart-home.*\.js|vniizht.*\.js|social-motion.*\.js|\/style\.css|\.mp4/.test(url))).toEqual([]);
  const results=await new AxeBuilder({page}).analyze();
  expect(results.violations.filter(v=>['critical','serious'].includes(v.impact))).toEqual([]);
});

for (const project of projects) {
  test(`interactive case works: ${project.id}`, async ({page}, testInfo)=>{
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto('/#project/'+project.id);
    if(project.id==='smart-home-interactive-system') {
      await expect(page).toHaveURL(/\/projects\/smart-home-interactive-system\/$/);
      await expect(page.locator('.device-canvas.ready')).toHaveCount(2);
      expect(errors).toEqual([]);return;
    }
    const modal=page.locator('#project-modal');
    await expect(modal).toHaveClass(/active/);
    await expect(modal.locator('.case-ending')).toBeVisible();
    if(project.id==='smart-home-interactive-system') {
      await expect(modal.locator('[data-connect]')).toBeVisible();
      await modal.locator('[data-connect]').click();
    }
    if(project.id==='vniizht-services-catalog') {
      await modal.locator('[data-page-picker]').selectOption('3');
      await expect(modal.locator('[data-reader-count]')).toContainText('04');
    }
    expect(errors).toEqual([]);
    const audit = await new AxeBuilder({page}).analyze();
    expect(audit.violations.filter(v=>['critical','serious'].includes(v.impact))).toEqual([]);
    await testInfo.attach(project.id, {body:await page.screenshot({animations:'disabled'}),contentType:'image/png'});
    await page.keyboard.press('Escape');
    await expect(modal).not.toHaveClass(/active/);
  });
}

for(const type of ['resume','contact']) test(`information overlay: ${type}`, async({page},testInfo)=>{
 await page.goto('/');
 await page.locator(`[data-modal="${type}"]`).click();
 const modal=page.locator(type==='resume'?'#experience-modal':'#contacts-modal');
 await expect(modal).toHaveClass(/active/);
 const audit=await new AxeBuilder({page}).analyze();
 expect(audit.violations.filter(v=>['critical','serious'].includes(v.impact))).toEqual([]);
 await testInfo.attach(type,{body:await page.screenshot({animations:'disabled'}),contentType:'image/png'});
 await page.keyboard.press('Escape');await expect(modal).not.toHaveClass(/active/);
});

test('failed data retains the author and a route to work',async({page})=>{
 await page.route('**/data/projects.json*',route=>route.fulfill({status:503,body:'Unavailable'}));
 await page.goto('/');
 await expect(page.locator('h1')).toContainText('Дизайн');
 await expect(page.getByRole('link',{name:'Открыть работы',exact:true})).toBeVisible();
});

test('forced colours preserve navigation and captions are available',async({page})=>{
 await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});
 await page.goto('/projects/gothic-architecture-interactive-app/');
 const track=page.locator('track[kind="captions"]');await expect(track).toHaveAttribute('srclang','ru');
 const response=await page.request.get(await track.getAttribute('src'));expect(response.status()).toBe(200);expect(await response.text()).toContain('WEBVTT');
 await expect(page.getByRole('link',{name:'Текстовое сопровождение видеодемонстрации'})).toBeVisible();
});
