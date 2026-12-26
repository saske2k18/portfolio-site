const {test,expect}=require('@playwright/test');

for(const [width,path] of [[1440,'/projects/vniizht-website/'],[320,'/projects/vniizht-website/'],[390,'/en/projects/vniizht-website/'],[870,'/#project/vniizht-website']]){
 test('Campus map, train, timeline and geography at '+width,async({page})=>{
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.setViewportSize({width,height:820});
  await page.goto(path,{waitUntil:'domcontentloaded'});
  const campus=page.locator('.campus:visible');
  await expect(campus).toBeVisible();
  const pins=campus.locator('.campus-pin');
  await expect(pins).toHaveCount(6);
  for(let i=0;i<6;i++){
    const pin=pins.nth(i);
    await pin.click();
    await expect(pin).toHaveAttribute('aria-pressed','true');
    const label=campus.locator('[data-map-label]:visible');
    await expect(label).toHaveAttribute('data-map-label',String(i));
    await expect(label).toContainText(await pin.getAttribute('aria-label'));
    await expect(campus.locator('.campus-change:not([hidden])')).toHaveAttribute('data-choice-panel',String(i));
    for(const photo of await campus.locator('.campus-map img:visible').all())await expect.poll(()=>photo.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
    const rect=await pin.boundingBox();
    expect(rect.x).toBeGreaterThanOrEqual(0);
    expect(rect.x+rect.width).toBeLessThanOrEqual(width);
  }
  await pins.last().press('ArrowRight');
  await expect(pins.first()).toBeFocused();
  await campus.locator('.campus-selector [data-shift="-1"]').click();
  await expect(pins.last()).toHaveAttribute('aria-pressed','true');
  const drive=campus.locator('[data-drive]');
  const train=campus.locator('.campus-train');
  await drive.click();
  await expect(train).not.toHaveCSS('transform','none');
  expect(await train.evaluate(o=>o.getAnimations().length)).toBe(0);
  const mask=campus.locator('[data-mask]');
  await mask.click();
  await expect(campus.locator('.campus-foreground')).toBeHidden();
  await mask.click();
  await expect(campus.locator('.campus-foreground')).toBeVisible();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await drive.click();
  await expect.poll(()=>train.evaluate(o=>o.getAnimations().length)).toBe(1);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect.poll(()=>train.evaluate(o=>o.getAnimations().length)).toBe(0);
  const movie=campus.locator('.campus-player video');
  const drawing=campus.locator('.campus-drawing');
  const summary=drawing.locator('summary');
  await summary.press('Enter');
  const swipe=drawing.getByRole('slider');
  await expect(swipe).toBeVisible();
  for(const image of await drawing.locator('img').all()){
    await image.scrollIntoViewIfNeeded();
    await expect.poll(()=>image.evaluate(img=>img.naturalWidth)).toBeGreaterThan(1);
    // srcset density correction rounds natural sizes to whole CSS pixels.
    const rect=await image.boundingBox();
    expect(rect.width/rect.height).toBeCloseTo(20/9,2);
    expect(await image.evaluate(img=>Math.abs(img.naturalHeight-img.naturalWidth*9/20))).toBeLessThanOrEqual(1);
  }
  await swipe.press('ArrowRight');
  await expect(drawing.locator('.study-compare')).toHaveCSS('--split','47%');
  await drawing.locator('.compare-links button').first().click();
  await expect(page.locator('.folio-lightbox:visible')).toBeVisible();
  await page.keyboard.press('Escape');
  await summary.press('Enter');
  await expect(swipe).toBeHidden();
  const slider=campus.locator('.campus-player').getByRole('slider');
  if(width<400) {
    await campus.locator('.campus-player .film-start').click();
    await expect.poll(()=>movie.evaluate(v=>v.currentTime)).toBeGreaterThan(.1);
  }
  for(const [key,value] of [['End','060'],['Home','001'],['ArrowRight','002']]){
    await slider.press(key);
    await expect(campus.locator('[data-frame]')).toHaveText(value);
    await expect.poll(()=>movie.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*30)+1)).toBe(Number(value));
  }
  const years=campus.locator('.campus-years');
  await years.locator('[data-shift="-1"]').click();
  await expect(years.locator('[data-readout]')).toHaveText('10 / 10');
  const tabs=years.locator('[data-choice]');
  await expect(tabs).toHaveCount(10);
  for(const tab of await tabs.all()){
    await tab.click();
    await expect(years.locator('figcaption:visible')).toContainText(await tab.textContent());
    const photo=years.locator('img:visible');
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(()=>photo.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
  }
  const family=campus.locator('.campus-icons');
  const icons=new Set();
  for(const i of [1,2,0]){
    const size=[144,48,96][i];
    await family.locator('[data-icon-size="'+size+'"]').click();
    await family.locator('[data-choice]').nth(i).click();
    for(const icon of await family.locator('.campus-set:visible img').all()){
      await icon.scrollIntoViewIfNeeded();
      await icon.evaluate(im=>im.decode());
      expect((await icon.boundingBox()).width).toBeCloseTo(size,0);
      expect(await icon.evaluate(im=>{
        const a=im.getBoundingClientRect();
        const b=im.closest('figure').querySelector('figcaption').getBoundingClientRect();
        return a.bottom<=b.top || a.right<=b.left;
      })).toBe(true);
      icons.add(await icon.getAttribute('src'));
    }
  }
  expect(icons.size).toBe(9);
  for(const zoom of await campus.locator('[data-zoom]:visible').all()){
    await zoom.press('Enter');
    await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',await zoom.getAttribute('data-zoom'));
    await page.keyboard.press('Escape');
    await expect(zoom).toBeFocused();
  }
  await campus.locator('.campus-world .film-start').click();
  await expect.poll(()=>campus.locator('.campus-world video').evaluate(v=>v.currentTime)).toBeGreaterThan(.1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  const link=campus.locator('.campus-entrances>a');
  expect(await link.getAttribute('href')).toBe((path.startsWith('/en/')?'/en':'')+'/projects/vniizht-services-catalog/');
  await link.click();
  await expect(page).toHaveURL(/vniizht-services-catalog/);
  expect(errors).toEqual([]);
 });
}
