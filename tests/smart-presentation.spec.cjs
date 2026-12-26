const {test,expect}=require('@playwright/test');
const route='/projects/smart-home-interactive-system/';
for(const width of [390,768,1366,1920])test('Approved Smart Home layout at '+width,async({page})=>{
 await page.setViewportSize({width,height:800});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(route);await expect(page.locator('h1')).toContainText('Умный дом');
 await expect(page.locator('[data-device="phone"].ready')).toBeVisible({timeout:12000});
 await page.locator('#watch').scrollIntoViewIfNeeded();
 await expect(page.locator('.device-canvas.ready')).toHaveCount(2,{timeout:12000});
 for(const selector of ['#motion','#watch-motion'])await expect(page.locator(selector)).toHaveAttribute('aria-pressed','false');
 await page.locator('#scenario summary').click();
 await expect(page.locator('#scenario details p')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
 if(width>=1000)for(const selector of ['.hero','#modes','#device','#scenario','#watch']){
  const size=await page.locator(selector).evaluate(e=>({height:e.clientHeight,overflow:e.scrollHeight-e.clientHeight}));
  if(selector==='.hero')expect(size.height).toBeGreaterThanOrEqual(800-69);
  expect(size.overflow).toBeLessThanOrEqual(2);
  const clipped=await page.locator(selector).evaluate(el=>{
    const rect=el.getBoundingClientRect();
    return [...el.querySelectorAll('p,h1,h2,img:not(.crop img),.crop,canvas')].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&(r.top<rect.top-2||r.bottom>rect.bottom+2||r.left<rect.left-2||r.right>rect.right+2);
    }).map(e=>e.className||e.tagName);
  });
  expect(clipped,selector).toEqual([]);
 }
 await page.locator('img').evaluateAll(es=>Promise.all(es.map(el=>{el.loading='eager';return el.decode()})));
 expect(await page.locator('img').evaluateAll(es=>es.every(e=>e.complete&&e.naturalWidth>0))).toBeTruthy();
 expect(errors).toEqual([]);
});
test('Legacy link opens published case and returns to portfolio',async({page})=>{
 await page.goto('/#project/smart-home-interactive-system');await expect(page).toHaveURL(new RegExp(route+'$'));
 const back=page.getByRole('link',{name:'← Все проекты',exact:true});
 await expect(back).toHaveCount(2);
 for(const link of await back.all())await expect(link).toHaveAttribute('href','/#work-smart-home-interactive-system');
 await back.first().click();
 await expect(page).toHaveURL(/\/#work-smart-home-interactive-system$/);
 await expect(page.locator('#work-smart-home-interactive-system')).toBeInViewport();
 await expect(page.locator('[data-slide]')).toHaveCount(6);
});
test('Both device sequences animate and pause their progress',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto(route);
 test.setTimeout(80000);
 for(const kind of ['phone','watch']){
  await page.locator('[data-device='+kind+']').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-device='+kind+'].ready')).toBeVisible({timeout:14000});
  await page.waitForFunction(k=>window.__deviceScenes[k].blend>.05&&window.__deviceScenes[k].blend<.95,kind);
  await page.locator(kind==='phone'?'#motion':'#watch-motion').click();await page.waitForTimeout(2400);
  const a=await page.evaluate(k=>({...window.__deviceScenes[k]}),kind);await page.waitForTimeout(300);
  const b=await page.evaluate(k=>window.__deviceScenes[k],kind);expect(b.elapsed).toBe(a.elapsed);expect(b.progress).toBe(a.progress);
  expect(b.hold).toBe(1.7);const bounds=await page.evaluate(k=>window.__deviceScenes[k].measureBounds(),kind);expect(bounds.maxY).toBeLessThan(1);expect(bounds.maxX).toBeLessThan(1);
 }
 await expect(page.locator('.screen-progress')).toHaveCount(2);
});
