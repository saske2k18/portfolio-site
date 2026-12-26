const {test,expect}=require('@playwright/test');
for(const [width,path] of [[1440,'/projects/railway-dictionary/'],[320,'/projects/railway-dictionary/'],[390,'/en/projects/railway-dictionary/'],[830,'/#project/railway-dictionary']]){
 test('Six word reveals, clips and both Crocodile edits at '+width,async({page})=>{
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.setViewportSize({width,height:width===320?592:865});
  await page.goto(path,{waitUntil:'domcontentloaded'});
  const book=page.locator('.lexicon:visible');
  await expect(book).toBeVisible();
  const tabs=book.locator('.lex-terms [data-choice]');
  await expect(tabs).toHaveCount(6);
  const card=book.locator('.lex-card:visible');
  const story=card.locator('video');
  const movies=new Set();
  for(let i=0;i<6;i++){
    const tab=tabs.nth(i);
    await tab.click();
    await expect(tab).toHaveAttribute('aria-pressed','true');
    const before=card.locator('[data-face="question"] .study-image');
    await expect(before).toBeVisible();
    const reveal=card.locator('.lex-reveal');
    await reveal.click();
    await expect(reveal).toHaveAttribute('aria-expanded','true');
    const image=card.locator('[data-face="answer"] .study-image');
    await expect(image).toBeVisible();
    await image.scrollIntoViewIfNeeded();
    await expect.poll(()=>image.locator('img').evaluate(o=>o.naturalWidth)).toBeGreaterThan(1);
    await expect(card.locator('.lex-solution')).toBeVisible();
    if(!i) {
      await image.press('Enter');
      await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',await image.getAttribute('data-zoom'));
      await page.keyboard.press('Escape');
      await expect(image).toBeFocused();
      await reveal.click();
      await expect(before).toBeVisible();
    }
    await card.locator('.lex-play').click();
    await expect(story).toBeVisible();
    await expect.poll(()=>story.evaluate(v=>v.currentTime)).toBeGreaterThan(.04);
    await expect(story).toBeInViewport({ratio:.7});
    movies.add(await story.getAttribute('src'));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    await expect.poll(()=>book.locator('video').evaluateAll(all=>all.filter(v=>!v.paused).length)).toBe(1);
  }
  await tabs.last().press('ArrowRight');
  await expect(tabs.first()).toBeFocused();
  await expect(card.locator('[data-face="question"]')).toBeVisible();
  await expect.poll(()=>book.locator('video').evaluateAll(all=>all.every(v=>v.paused))).toBe(true);
  for(const cut of await book.locator('.lex-cuts figure').all()){
    const video=cut.locator('video');
    const answer=cut.locator('[data-zoom]');
    await answer.click();
    await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',await answer.getAttribute('data-zoom'));
    await page.keyboard.press('Escape');
    await cut.locator('.film-start').click();
    await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(.1);
    movies.add(await video.getAttribute('src'));
    await video.evaluate(v=>v.pause());
  }
  expect(movies.size).toBe(8);
  expect(errors).toEqual([]);
 });
}
