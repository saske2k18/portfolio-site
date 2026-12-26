const {test,expect}=require('@playwright/test');

for(const [width,path] of [[1440,'/projects/stone/'],[320,'/projects/stone/'],[390,'/en/projects/stone/'],[860,'/#project/stone']]){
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
    await expect.poll(()=>player.evaluate(el=>el.currentTime)).toBeCloseTo(Number(await cue.getAttribute('data-cue')),1);
  }
  const profile=page.locator('.stone-profile:visible');
  await profile.locator('[data-choice]').last().click();
  const slider=profile.locator('input:visible');
  await slider.press('ArrowRight');
  await expect(slider).toHaveValue('42');
  const expectFrame=async(player,frame)=>{
    await expect.poll(()=>player.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*30)+1)).toBe(frame);
  };
  const study=profile.locator('.stone-process');
  await study.locator('summary').press('Enter');
  await study.getByRole('slider').press('End');
  await expectFrame(study.locator('video'),131);
  const reels=page.locator('.stone-reels:visible');
  await expect(reels.locator('[data-choice]')).toHaveCount(3);
  const frame=reels.locator('input:visible');
  const media=reels.locator('video:visible');
  await frame.press('ArrowRight');
  await expectFrame(media,80);
  const clips=new Set();
  for(const idx of [1,2,0]){
    const button=reels.locator('[data-choice]').nth(idx);
    await button.click();
    await expect(frame).toHaveValue('80');
    await expectFrame(media,80);
    clips.add(await media.getAttribute('src'));
  }
  expect(clips.size).toBe(3);
  await frame.press('End');
  await reels.locator('[data-choice]').last().click();
  await expectFrame(media,180);
  const move=page.locator('.stone-camera:visible');
  const shot=move.locator('video');
  await move.locator('.film-start').click();
  await expect.poll(()=>shot.evaluate(v=>v.currentTime)).toBeGreaterThan(.1);
  for(const idx of [35,60,95,1]){
    await move.locator('[data-frame-to="'+idx+'"]').click();
    await expectFrame(shot,idx);
    const pos=await move.locator('[data-needle]').evaluate(e=>parseFloat(e.style.left));
    expect(pos).toBeCloseTo((idx-1)*100/99,2);
  }
  await move.getByRole('slider').press('End');
  await expectFrame(shot,100);
  await expect(move.locator('[data-frame]')).toHaveText('100');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
 });
}
