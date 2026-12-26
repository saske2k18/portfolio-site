const {test,expect}=require('@playwright/test');

for(const [width,path] of [[1440,'/projects/stone/'],[390,'/en/projects/stone/'],[860,'/#project/stone']]){
 test('STONE finishes, film jump and comparison at '+width,async({page})=>{
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.setViewportSize({width,height:width===390?844:900});
  await page.goto(path,{waitUntil:'domcontentloaded'});
  const yard=page.locator('.stone-yard:visible');
  await expect(yard).toBeVisible();
  const nav=yard.locator('[data-choice]');
  await expect(nav).toHaveCount(3);
  const images=new Set();
  for(let i=0;i<3;i++){
    if(i===1)await nav.first().press('ArrowRight');
    else await nav.nth(i).click();
    await expect(nav.nth(i)).toHaveAttribute('aria-pressed','true');
    const img=yard.locator('img:visible');
    await expect.poll(()=>img.evaluate(el=>el.naturalWidth)).toBeGreaterThan(300);
    expect(await img.evaluate(el=>el.naturalWidth<el.naturalHeight)).toBe(width<=700);
    images.add(await img.evaluate(el=>el.currentSrc));
  }
  expect(images.size).toBe(3);
  await page.locator('.stone-jump:visible').click();
  const film=page.locator('.stone-film:visible');
  await expect(film).toBeFocused();
  await expect(film).toBeInViewport();
  for(const i of [1,0]){
    await film.locator('[data-choice]').nth(i).click();
    const cue=film.locator('[data-cue]:visible').nth(1);
    await cue.click();
    const player=film.locator('video:visible');
    await expect.poll(()=>player.evaluate(el=>el.paused&&!el.seeking&&el.readyState>=2)).toBe(true);
    expect(await player.evaluate(el=>el.currentTime)).toBeCloseTo(Number(await cue.getAttribute('data-cue')),1);
  }
  const profile=page.locator('.stone-profile:visible');
  await profile.locator('[data-choice]').last().click();
  const slider=profile.locator('input:visible');
  await slider.press('ArrowRight');
  await expect(slider).toHaveValue('42');
  expect(errors).toEqual([]);
 });
}
