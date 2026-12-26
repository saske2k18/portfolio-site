const {test,expect}=require('@playwright/test');
for(const [width,path] of [[1440,'/projects/expressik/'],[320,'/projects/expressik/'],[390,'/en/projects/expressik/'],[820,'/#project/expressik']]){
  test('Eight replies, small and dark modes, die cuts and calendar at '+width,async({page})=>{
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.setViewportSize({width,height:width===320?640:844});
    await page.goto(path,{waitUntil:'domcontentloaded'});
    const root=page.locator('.express:visible');
    await expect(root).toBeVisible();
    const picker=root.locator('.express-picker button');
    await expect(picker).toHaveCount(8);
    const pictures=new Set();
    for(let i=0;i<8;i++){
      await picker.nth(i).click();
      const panel=root.locator('.express-panel:visible');
      await expect(panel).toHaveAttribute('data-choice-panel',String(i));
      const image=panel.locator('.study-image img');
      await image.scrollIntoViewIfNeeded();
      await expect.poll(()=>image.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
      pictures.add(await image.getAttribute('src'));
      expect(await image.getAttribute('alt')).toBe(await picker.nth(i).getAttribute('aria-label'));
      const box=await picker.nth(i).boundingBox();
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    }
    expect(pictures.size).toBe(8);
    await picker.last().press('ArrowRight');
    await expect(picker.first()).toBeFocused();
    for(const action of ['[data-small]','[data-night]']){
      await root.locator(action).click();
      await expect(root.locator(action)).toHaveAttribute('aria-pressed','true');
    }
    await picker.first().press('End');
    await expect(picker.last()).toBeFocused();
    const sample=root.locator('.express-sticker:visible .study-image');
    expect((await sample.boundingBox()).width).toBeCloseTo(96,1);
    await expect(root.locator('.express-frame')).toHaveCSS('background-color','rgb(17, 38, 85)');
    await sample.click();
    await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',await sample.getAttribute('data-zoom'));
    await page.keyboard.press('Escape');
    await expect(sample).toBeFocused();
    for(const [name,count] of [['.express-layout',3],['.express-calendar',2]]){
      const box=root.locator(name);
      const choices=box.locator('[data-choice]');
      await expect(choices).toHaveCount(count);
      for(const btn of await choices.all()){
        await btn.click();
        const art=box.locator('.study-image:visible');
        await art.scrollIntoViewIfNeeded();
        await expect.poll(()=>art.locator('img').evaluate(o=>o.naturalWidth)).toBeGreaterThan(0);
        await art.click();
        await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',await art.getAttribute('data-zoom'));
        await page.keyboard.press('Escape');
      }
    }
    const slider=root.getByRole('slider');
    const movie=root.locator('.express-peel video');
    if(width>400) {
      await root.locator('.film-start').click();
      await expect.poll(()=>movie.evaluate(v=>v.currentTime)).toBeGreaterThan(.1);
    }
    for(const [key,frame] of [['End',48],['Home',1],['ArrowRight',2]]){
      await slider.press(key);
      await expect.poll(()=>movie.evaluate(v=>v.paused&&!v.seeking&&v.readyState>1&&1+Math.floor(v.currentTime*24))).toBe(frame);
    }
    await root.locator('.express-print a').click();
    await expect(page).toHaveURL(/vniizht-merchandise/);
    expect(errors).toEqual([]);
  });
}
