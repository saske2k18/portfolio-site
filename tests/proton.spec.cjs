const {test,expect}=require('@playwright/test');
for(const [width,path] of [[1440,'/projects/proton/'],[390,'/en/projects/proton/'],[844,'/#project/proton']]){
 test('Proton sequence, exploded drawing and clips at '+width,async({page})=>{
  test.setTimeout(50000);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.setViewportSize({width,height:844});
  await page.goto(path,{waitUntil:'domcontentloaded'});
  const root=page.locator('.plant');
  await root.locator('.plant-set [data-choice]').last().click();
  await expect(root.locator('.plant-set .study-panel:visible img')).toHaveAttribute('src',/factory-line/);
  const player=root.locator('.cue-player video');
  const beats=root.locator('[data-cue]');
  await expect(beats).toHaveCount(4);
  for(const beat of await beats.all()){
    await beat.click();
    await expect.poll(()=>player.evaluate(el=>el.paused&&!el.seeking&&el.readyState>=2)).toBe(true);
    await expect.poll(()=>player.evaluate(el=>el.currentTime)).toBeCloseTo(Number(await beat.getAttribute('data-cue')),1);
  }
  const slider=root.getByRole('slider');
  const layer=root.locator('.plant-glass.front');
  await slider.press('Home');
  const joined=await layer.boundingBox();
  await slider.press('End');
  const split=await layer.boundingBox();
  expect(joined.y-split.y).toBeGreaterThan(52);
  await root.locator('.plant-print .study-image').click();
  await expect(page.locator('.folio-lightbox:visible img')).toHaveAttribute('src',/chipprint/);
  await page.keyboard.press('Escape');
  const clips=root.locator('.plant-clips');
  for(const choice of await clips.locator('[data-choice]').all()){
    await choice.click();
    const movie=clips.locator('video:visible');
    await movie.evaluate(el=>{el.muted=true;return el.play()});
    await expect.poll(()=>movie.evaluate(el=>el.currentTime)).toBeGreaterThan(.1);
    expect(await root.locator('video:not(:visible)').evaluateAll(els=>els.every(el=>el.paused))).toBe(true);
  }
  expect(errors).toEqual([]);
 });
}
