const {test,expect}=require('@playwright/test');
const AxeBuilder=require('@axe-core/playwright').default;
for(const width of [390,768,1440,2400])test(`Smart Home presentation is readable at ${width}`,async({page},info)=>{
 await page.setViewportSize({width,height:1000});
 await page.goto('/#project/smart-home-interactive-system');
 await expect(page.locator('.sh-story')).toHaveCount(7);
 await expect(page.locator('.sh-graph-panel')).toBeVisible();
 const sizes=await page.evaluate(()=>{
  const graph=document.querySelector('.sh-graph-panel').getBoundingClientRect();
  const parent=document.querySelector('.sh-simulator-split-layout').getBoundingClientRect();
  return {ratio:graph.width/parent.width,overflow:document.querySelector('#project-modal .modal-content').scrollWidth-innerWidth,body:parseFloat(getComputedStyle(document.querySelector('.sh-story p:not(.sh-eyebrow)')).fontSize),transform:getComputedStyle(document.querySelector('#sh-canvas-workspace')).transform};
 });
 expect(sizes.ratio).toBeGreaterThan(.95);expect(sizes.overflow).toBeLessThanOrEqual(1);expect(sizes.body).toBeGreaterThanOrEqual(17);expect(sizes.transform).toBe('matrix(1, 0, 0, 1, 0, 0)');
 await page.locator('[data-sh-mode="1"]').click();await expect(page.locator('[data-sh-screen="1"]')).toBeVisible();await expect(page.locator('[data-sh-screen="0"]')).toBeHidden();
 const zoom=page.locator('[data-sh-screen="1"] [data-sh-enlarge]');await zoom.click();await expect(page.locator('.sh-image-dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('.sh-image-dialog')).not.toBeVisible();await expect(zoom).toBeFocused();
 await page.locator('#sh-sim-btn').click();await expect(page.locator('#sh-scenario-status-msg')).not.toBeEmpty();
 await page.locator('#sh-watch-next').click();await expect(page.locator('#sh-watch-counter')).toContainText('2 / 12');
 const results=await new AxeBuilder({page}).analyze();expect(results.violations.filter(v=>['serious','critical'].includes(v.impact))).toEqual([]);
 for(const selector of ['.sh-opening','.sh-device-story','.sh-readable-rule','.sh-editor','.sh-wearable-story']){
  const el=page.locator(selector);await el.scrollIntoViewIfNeeded();
  await el.locator('img').evaluateAll(images=>Promise.all(images.filter(image=>{const r=image.getBoundingClientRect();return r.width>0&&r.top<innerHeight&&r.bottom>0;}).map(image=>image.decode().catch(()=>{}))));
  const path=info.outputPath(`${width}-${selector.slice(1)}.png`);
  await page.screenshot({path,animations:'disabled'});
  await info.attach(`${width}-${selector.slice(1)}`,{path,contentType:'image/png'});
 }
});
