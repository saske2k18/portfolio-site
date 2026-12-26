const {test,expect}=require('@playwright/test');

for(const [width,path] of [[1440,'/projects/vniizht-merchandise/'],[390,'/en/projects/vniizht-merchandise/'],[880,'/#project/vniizht-merchandise']]){
 test('Merchandise chapters, product variants, light and image viewer at '+width,async({page})=>{
  test.setTimeout(60000);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.setViewportSize({width,height:width===390?844:900});
  await page.goto(path,{waitUntil:'domcontentloaded'});
  const root=page.locator('.gifts:visible');
  await expect(root).toBeVisible();
  for(const entry of await root.locator('.gift-links button').all()){
    await entry.click();
    const part=root.locator('[data-place-target="'+await entry.getAttribute('data-section')+'"]');
    await expect(part).toBeFocused();
    await expect(part).toBeInViewport();
  }
  for(const [sel,count] of [['.gift-covers',4],['.gift-faces',3],['.gift-case',3],['.gift-sleeves',3]]){
    const panel=root.locator(sel),nav=panel.locator('[data-choice]');
    await expect(nav).toHaveCount(count);
    const images=new Set();
    for(let i=0;i<count;i++){
      await nav.nth(i).click();
      const im=panel.locator('.study-panel:visible img');
      await im.scrollIntoViewIfNeeded();
      await expect.poll(()=>im.evaluate(el=>el.naturalWidth)).toBeGreaterThan(150);
      images.add(await im.getAttribute('src'));
    }
    expect(images.size).toBe(count);
    await nav.last().press('Home');
    await expect(nav.first()).toHaveAttribute('aria-pressed','true');
  }
  const lamp=root.locator('[role="switch"]');
  await expect(lamp).toBeChecked();
  for(const state of ['off','on']){
    await lamp.press('Space');
    const active=root.locator('.gift-chain button:visible');
    await expect(active).toHaveCount(1);
    await expect(active).toHaveAttribute('data-zoom',new RegExp('lights-'+state));
    await active.scrollIntoViewIfNeeded();
    await expect.poll(()=>active.locator('img').evaluate(el=>el.naturalWidth)).toBeGreaterThan(0);
    expect(await active.locator('img').evaluate(el=>el.currentSrc.includes('tall'))).toBe(width<=640);
    await active.click();
    await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',new RegExp('lights-'+state));
    await page.keyboard.press('Escape');
    await expect(root).toBeVisible();
  }
  expect(errors).toEqual([]);
 });
}
