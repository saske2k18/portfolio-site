const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const projects = require('../public/data/projects.json');

test('filters survive reload and browser back', async ({ page }) => {
  const check=async key=>{
    const visible=projects.filter(p=>key==='all'||[p.category,...p.secondary].includes(key));
    await expect(page.locator('[data-project-filter="'+key+'"]')).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('[data-slide]:visible')).toHaveCount(visible.filter(p=>p.featured).length);
    await expect(page.locator('.work-tile:visible')).toHaveCount(visible.filter(p=>!p.featured).length);
    const ids=await page.locator('[data-groups]:visible').evaluateAll(nodes=>nodes.map(el=>el.id.slice(5)));
    expect(ids).toEqual(visible.map(p=>p.id));
    await expect(page.locator('[data-archive-count]')).toHaveText(String(visible.filter(p=>!p.featured).length).padStart(2,'0'));
    expect(await page.locator('[data-lang]').evaluate(link=>link.pathname+link.search)).toBe(key==='all'?'/en/':'/en/?category='+key);
  };
  await page.goto('/?category=3d');
  await check('3d');
  await page.reload();
  await check('3d');
  await page.locator('[data-project-filter="all"]').click();
  await check('all');
  await page.goBack();
  await check('3d');
  for(const key of ['print','motion','ui-ux','all']){
    await page.locator('[data-project-filter="'+key+'"]').click();
    await check(key);
  }
});

test('homepage loads no case modules, case styles or video', async ({ page }) => {
  const requests=[];
  page.on('request', request=>requests.push(request.url()));
  await page.goto('/');
  await expect(page.locator('[data-slide]')).toHaveCount(projects.filter(p=>p.featured).length);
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
      await expect(page.locator('[data-device="phone"].ready')).toBeVisible();
      await page.locator('#watch').scrollIntoViewIfNeeded();
      await expect(page.locator('.device-canvas.ready')).toHaveCount(2);
      await expect(page.locator('a.try')).toHaveCount(2);
      expect(errors).toEqual([]);return;
    }
    if(project.template==='gothic') {
      await expect(page).toHaveURL(/\/projects\/gothic-architecture-interactive-app\/$/);
      await page.locator('.detail-buttress [data-zoom]').click();
      await expect(page.locator('#lightbox')).toBeVisible();
      await expect(page.locator('#lightbox img')).toHaveAttribute('src',/buttress\.png$/);
      await page.locator('#zoom-toggle').click();
      await expect(page.locator('#zoom-toggle')).toHaveAttribute('aria-pressed','true');
      await page.keyboard.press('Escape');
      await expect(page.locator('#lightbox')).toBeHidden();
      await expect(page.locator('#walkthrough video')).toBeVisible();
      await expect(page.locator('.film-links [href$=".pdf"]')).toBeVisible();
      expect(errors).toEqual([]);return;
    }
    const modal=page.locator('#project-modal');
    await expect(modal).toHaveClass(/active/);
    await expect(modal.locator('.case-ending')).toBeVisible();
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
 await expect(page.locator('.logo')).toHaveText('Даниил Щербинин');
 await expect(page.locator('.index-links [href="#work-index"]')).toBeVisible();
 await expect(page.locator('.work-tile:visible')).toHaveCount(projects.filter(p=>!p.featured).length);
 await page.locator('.work-tile a').first().click();
 await expect(page.locator('#project-modal .case-ending')).toBeVisible();
});

test('forced colours preserve navigation and captions are available',async({page})=>{
 await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});
 await page.goto('/projects/gothic-architecture-interactive-app/');
 const track=page.locator('track[kind="captions"]');await expect(track).toHaveAttribute('srclang','ru');
 const response=await page.request.get(await track.getAttribute('src'));expect(response.status()).toBe(200);expect(await response.text()).toContain('WEBVTT');
 const transcript=page.getByRole('link',{name:/Текст видео/u});
 await expect(transcript).toBeVisible();
 const text=await page.request.get(await transcript.getAttribute('href'));
 expect(text.ok()).toBe(true);
 expect(await text.text()).toContain('собор');
});
