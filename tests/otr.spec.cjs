const {test,expect}=require('@playwright/test');

for(const [width,route] of [[1440,'/projects/otr-rebrand/'],[390,'/en/projects/otr-rebrand/'],[960,'/#project/otr-rebrand']]){
 test('OTR control room plays and cues all four idents at '+width,async({page})=>{
  test.setTimeout(80000);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.setViewportSize({width,height:width===390?844:900});
  await page.goto(route,{waitUntil:'domcontentloaded'});
  const room=page.locator('.otr-room:visible');
  await expect(room).toBeVisible();
  const buttons=room.locator('[data-choice]');
  await expect(buttons).toHaveCount(4);
  for(let i=0;i<4;i++){
    const control=buttons.nth(i);
    if(i===2)await buttons.nth(1).press('ArrowRight');
    else await control.click();
    await expect(control).toHaveAttribute('aria-pressed','true');
    const active=room.locator('.study-panel:visible');
    await expect(active).toHaveCount(1);
    const player=active.locator('video');
    const cue=active.locator('[data-cue]').nth(1);
    await active.locator('.otr-start').click();
    await expect.poll(()=>player.evaluate(el=>el.currentTime),{timeout:10000}).toBeGreaterThan(.04);
    await cue.click();
    await expect.poll(()=>player.evaluate(el=>el.paused&&el.controls&&!el.seeking)).toBe(true);
    await expect.poll(()=>player.evaluate(el=>el.currentTime)).toBeCloseTo(Number(await cue.getAttribute('data-cue')),1);
    await expect(room.locator('video:visible')).toHaveCount(1);
  }
  await room.locator('video:visible').evaluate(el=>el.play());
  await buttons.nth(0).click();
  expect(await room.locator('video').evaluateAll(v=>v.every(el=>el.paused))).toBe(true);
  await page.locator('.otr-logos [data-zoom]').first().click();
  await expect(page.locator('.folio-lightbox')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.folio-lightbox')).toBeHidden();
  await expect(room).toBeVisible();
  expect(errors).toEqual([]);
 });
}
