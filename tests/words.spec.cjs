const {test,expect}=require('@playwright/test');

for(const [width,path] of [[1440,'/projects/word-for-word/'],[390,'/en/projects/word-for-word/'],[960,'/#project/word-for-word']]){
 test('Word for Word box faces, score key and zoom at '+width,async({page})=>{
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.setViewportSize({width,height:width===390?844:900});
  await page.goto(path,{waitUntil:'domcontentloaded'});
  const root=page.locator('.words:visible');
  await expect(root).toBeVisible();
  const nav=root.locator('.word-art [data-choice]');
  await nav.first().press('ArrowRight');
  await expect(nav.last()).toHaveAttribute('aria-pressed','true');
  await expect.poll(()=>root.locator('picture:visible img').evaluate(el=>el.naturalWidth)).toBeGreaterThan(300);
  const tilt=root.locator('[data-tilt]');
  for(const a of [90,0]){
    await root.locator('[data-angle="'+a+'"]').click();
    await expect(tilt).toHaveValue(String(a));
    const top=await root.locator('.word-lid').boundingBox(),side=await root.locator('.word-rim').boundingBox();
    expect((a===0?top:side).height).toBeGreaterThan(width*.042);
    expect((a===0?side:top)?.height||0).toBeLessThan(width*.05);
  }
  await tilt.press('ArrowRight');
  await expect(tilt).toHaveValue('1');
  const controls=root.locator('.word-field [data-choice]');
  await expect(controls).toHaveCount(6);
  for(const [i,n] of [0,24,12,16,8].entries()){
    await controls.nth(i).click();
    const board=root.locator('.word-grid:visible');
    await expect(board).toHaveCount(1);
    const mask=board.locator('svg path');
    if(n)expect((await mask.getAttribute('d')).split('M').length-2).toBe(n);
    else await expect(mask).toHaveCount(0);
  }
  await controls.last().click();
  await expect(root.locator('.word-grid:visible img')).toHaveAttribute('src',/word-reverse/);
  await root.locator('.word-grid:visible').click();
  await expect(page.locator('.folio-lightbox:visible')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(root).toBeVisible();
  await controls.last().press('Home');
  await expect(controls.first()).toHaveAttribute('aria-pressed','true');
  expect(errors).toEqual([]);
 });
}
