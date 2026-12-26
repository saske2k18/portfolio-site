const {test,expect}=require('@playwright/test');

for (const [width,prefix,dialog] of [[320,'',false],[390,'/en',false],[870,'',true],[1440,'',false]]) {
  test('Winter quiz artwork, track and keyboard at '+width,async ({page})=>{
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.setViewportSize({width,height:width<600?844:930});
    const route=dialog?'/#project/winter-identity':prefix+'/projects/winter-identity/';
    await page.goto(route,{waitUntil:'domcontentloaded'});
    const jump=page.locator('.quiz-link:visible');
    await jump.click();
    const root=page.locator('#winter-quiz');
    await expect(root.locator('h2')).toBeInViewport();
    await expect(page).toHaveURL(new RegExp((dialog?'/':'#')+'winter-quiz$'));
    await expect(page.locator('.frost-quiz .quiz-credit p')).toContainText('ChatGPT');
    await expect(page.locator('.case-root:visible .folio-bar a[lang]')).toHaveAttribute('href',/#winter-quiz$/);
    const current=root.locator('[data-choice-panel]:not([hidden])');
    const choices=root.locator('[data-choice]');
    const step=name=>root.locator('[data-quiz-mode="'+name+'"]');
    const views=new Set();
    for(let i=0;i<3;i++){
      if(i){
        await choices.nth(i-1).press('ArrowRight');
        await expect(choices.nth(i)).toBeFocused();
        await expect(step('line')).toHaveAttribute('aria-pressed','true');
      }
      await expect(choices.nth(i)).toHaveAttribute('aria-pressed','true');
      for(const mode of ['card','art','frame','line']){
        await step(mode).click();
        await expect(step(mode)).toHaveAttribute('aria-pressed','true');
        await expect(current.locator('[data-view]:visible')).toHaveAttribute('data-view',mode);
        const pic=current.locator('[data-zoom]:visible');
        const src=await pic.getAttribute('data-zoom');
        views.add(src);
        await pic.scrollIntoViewIfNeeded();
        await expect.poll(()=>pic.locator('img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
        const widthFraction=await pic.evaluate(b=>b.getBoundingClientRect().width/b.closest('figure').getBoundingClientRect().width);
        expect(widthFraction).toBeCloseTo(mode==='art'?(i===0?1236:1280)/1368:1,2);
        await expect(current.locator('.quiz-trace svg:visible')).toHaveCount(mode==='line'?1:0);
        if(mode==='frame'){
          await expect(current.locator('.quiz-font')).toBeVisible();
          await expect(current.locator('.quiz-mark strong')).toHaveText(i===0?'1236 × 968':'1280 × 1012');
        }
        if(mode==='art' || (i===0&&mode==='card')){
          await pic.click();
          await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',src);
          await page.keyboard.press('Escape');
          await expect(pic).toBeFocused();
        }
      }
    }
    await choices.last().press('Home');
    await expect(choices.first()).toBeFocused();
    const shots=root.locator('.quiz-strip .study-image');
    await expect(shots).toHaveCount(6);
    for(const shot of await shots.all()){
      views.add(await shot.getAttribute('data-zoom'));
      await shot.scrollIntoViewIfNeeded();
      await expect.poll(()=>shot.locator('img').evaluate(i=>i.naturalWidth)).toBeGreaterThan(0);
    }
    expect(views.size).toBe(13);
    await shots.last().click();
    await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',await shots.last().getAttribute('data-zoom'));
    await page.keyboard.press('Escape');
    await expect(shots.last()).toBeFocused();
    expect(await root.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
}
