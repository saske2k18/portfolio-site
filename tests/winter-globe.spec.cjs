const {test,expect}=require('@playwright/test');

for(const [width,base] of [[320,''],[390,'/en'],[880,'modal'],[1440,'']]){
  test('Snow globe design and 9:16 crop share the same coordinates at '+width,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    page.on('response',r=>{if(r.status()>=400)issues.push(r.url())});
    await page.setViewportSize({width,height:width<600?844:930});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(base==='modal'?'/#project/winter-identity/winter-globe':base+'/projects/winter-identity/#winter-globe');
    const area=page.locator('#winter-globe:visible');
    await expect(area.locator('h2')).toBeInViewport();
    await expect(page.locator('.folio-bar [lang]:visible')).toHaveAttribute('href',/winter-identity\/#winter-globe$/);
    const crop=area.locator('[data-choice="0"]'),story=area.locator('[data-choice="1"]');
    const mask=area.locator('.globe-feed i'),portrait=area.locator('.globe-crop .study-image');
    await expect(story).toHaveAttribute('aria-pressed','true');
    await expect(mask).toBeHidden();
    const before=await portrait.boundingBox();
    expect(Math.abs(before.height-before.width*16/9)).toBeLessThan(1);
    await story.press('ArrowLeft');
    await expect(crop).toHaveAttribute('aria-pressed','true');
    await expect(mask).toBeVisible();
    const slide=area.locator('input');
    const sim=area.locator('.globe-slice img');
    await sim.scrollIntoViewIfNeeded();
    await sim.evaluate(img=>img.decode());
    const after=await sim.boundingBox();
    expect(Math.abs(before.height-after.height)).toBeLessThan(1);
    expect(await sim.getAttribute('src')).toEqual(await area.locator('.globe-feed img').getAttribute('src'));
    async function check(value){
      await expect(slide).toHaveValue(String(value));
      await expect(sim).toHaveCSS('object-position',value+'% 50%');
      const [x,w]=await mask.evaluate(m=>{
        const a=m.getBoundingClientRect(),b=m.parentElement.getBoundingClientRect();
        return [1368*(a.left-b.left)/b.width,1368*a.width/b.width];
      });
      expect(Math.abs(w-621)).toBeLessThan(.5);
      expect(Math.abs(x-747*value/100)).toBeLessThan(.5);
    }
    await check(50);
    await slide.press('Home');
    await check(0);
    await slide.press('ArrowRight');
    await check(1);
    await slide.press('End');
    await check(100);
    await crop.press('ArrowRight');
    await expect(mask).toBeHidden();
    const views=area.locator('[data-zoom]:visible');
    await expect(views).toHaveCount(4);
    for(const key of ['story','feed','preview','header']){
      const button=area.locator('[data-zoom$="globe-'+key+'.webp"]');
      await button.click();
      const art=page.locator('.folio-lightbox:visible img');
      await expect(art).toHaveAttribute('src',await button.getAttribute('data-zoom'));
      await art.evaluate(img=>img.decode());
      await page.keyboard.press('Escape');
      await expect(button).toBeFocused();
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
    expect(issues).toEqual([]);
  });
}

test('The portrait, the crop controls and the edges of the original fit on a laptop',async({page})=>{
  await page.setViewportSize({width:1366,height:768});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/projects/winter-identity/#winter-globe');
  await page.evaluate(()=>document.fonts.ready);
  const scope=page.locator('.globe-match');
  const crop=scope.locator('[data-choice="0"]');
  await expect(crop).toBeInViewport({ratio:1});
  await expect(scope.locator('.globe-feed img')).toBeInViewport({ratio:.999});
  await expect(scope.locator('.globe-crop .study-image')).toBeInViewport({ratio:.999});
  await crop.click();
  await expect(scope.locator('input')).toBeInViewport({ratio:.99});
});
