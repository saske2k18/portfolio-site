const {test,expect}=require('@playwright/test');

for(const [width,path] of [[1440,'/projects/meeting-room/'],[320,'/projects/meeting-room/'],[390,'/en/projects/meeting-room/'],[920,'/#project/meeting-room']]){
 test('Office plan, original cameras, lighting and layouts at '+width,async({page})=>{
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.setViewportSize({width,height:890});
  await page.goto(path,{waitUntil:'domcontentloaded'});
  const room=page.locator('.office:visible');
  await expect(room).toBeVisible();
  const keys=room.locator('.room-keys button');
  const seen=new Set();
  for(let i=0;i<4;i++){
    await keys.nth(i).locator('span').click();
    const area=room.locator('.room-entry:not([hidden])');
    await expect(area).toHaveAttribute('data-choice-panel',String(i));
    for(let k=0;k<3;k++){
      const choice=area.locator('[data-choice]').nth(k);
      await choice.click();
      await expect(choice).toHaveAttribute('aria-pressed','true');
      const current=area.locator('.study-panel:visible .study-image');
      await expect(current).toHaveCount(1);
      const photo=current.locator('img');
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(()=>photo.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
      seen.add(await photo.getAttribute('src'));
      if(k===1){
        await current.click();
        await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',await current.getAttribute('data-zoom'));
        await page.keyboard.press('Escape');
        await expect(current).toBeFocused();
      }
    }
    const row=area.locator('.study-choices');
    const extent=await row.evaluate(el=>el.offsetHeight);
    expect(extent).toBeLessThan(56);
  }
  expect(seen.size).toBe(12);
  await keys.last().press('ArrowRight');
  await expect(keys.first()).toBeFocused();
  await expect(keys.first()).toHaveAttribute('aria-pressed','true');
  const slider=room.getByRole('slider');
  for(const [key,percent] of [['Home','0'],['End','100'],['ArrowLeft','99']]){
    await slider.press(key);
    await expect(slider).toHaveValue(percent);
    await expect(room.locator('.study-compare')).toHaveCSS('--split',percent+'%');
  }
  for(const button of await room.locator('.compare-links button').all()){
    await button.click();
    await expect(page.locator('.folio-lightbox:visible img')).toHaveAttribute('src',await button.getAttribute('data-zoom'));
    await page.keyboard.press('Escape');
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
 });
}
