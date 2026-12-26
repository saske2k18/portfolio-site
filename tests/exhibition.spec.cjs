const {test,expect}=require('@playwright/test');
for(const [width,path] of [[1440,'/projects/exhibition-design/'],[320,'/projects/exhibition-design/'],[390,'/en/projects/exhibition-design/'],[850,'/#project/exhibition-design']]){
 test('Exhibition layouts, nine screen chapters and idents at '+width,async({page})=>{
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.setViewportSize({width,height:width<600?844:930});
  await page.goto(path,{waitUntil:'domcontentloaded'});
  const root=page.locator('.expo:visible');
  await expect(root).toBeVisible();
  const model=root.locator('.expo-model');
  const shots=new Set();
  for(let i=0;i<3;i++){
    await model.locator('[data-stand-side="'+i+'"]:visible').click();
    for(const n of [1,0]){
      await model.locator('[data-choice]').nth(n).click();
      const shot=model.locator('[data-stand-angle]:visible');
      await expect(shot).toHaveAttribute('data-stand-angle',String(i));
      // After a tab switch, Firefox registers a lazy image on the next layout.
      await shot.scrollIntoViewIfNeeded();
      await expect.poll(()=>shot.locator('img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
      await shot.locator('img').evaluate(img=>img.decode());
      shots.add(await shot.locator('img').getAttribute('src'));
    }
  }
  expect(shots.size).toBe(6);
  for(const zoom of await root.locator('.expo-print [data-zoom]:visible,.expo-room [data-zoom]').all()){
    await zoom.click();
    await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',await zoom.getAttribute('data-zoom'));
    await page.keyboard.press('Escape');
    await expect(zoom).toBeFocused();
  }
  const track=root.locator('.expo-track');
  await expect(track.locator('[data-still]')).toHaveCount(9);
  const clip=track.locator('video');
  for(const btn of await track.locator('[data-still]').all()){
    await btn.click();
    const t=Number(await btn.getAttribute('data-still'));
    await expect.poll(()=>clip.evaluate(v=>!v.seeking&&v.readyState>=2&&v.paused?v.currentTime:-1)).toBeCloseTo(t,1);
    await expect(btn).toHaveAttribute('aria-pressed','true');
    await expect(track.locator('[data-current-year]')).toContainText((await btn.innerText()).trim());
  }
  for(const i of [1,2,0]){
    await track.locator('[data-expo-view]').nth(i).click();
    await expect(track).toHaveAttribute('data-detail',String(i));
    const box=await track.locator('.expo-display').boundingBox();
    const shot=await clip.boundingBox();
    expect(shot.x).toBeLessThanOrEqual(box.x+1);
    expect(shot.x+shot.width).toBeGreaterThanOrEqual(box.x+box.width-1);
  }
  await track.locator('input').press('Home');
  await track.locator('[data-clip-play]').click();
  await expect.poll(()=>clip.evaluate(v=>!v.paused&&v.currentTime>.1&&v.currentTime<5)).toBe(true);
  await track.locator('[data-clip-play]').click();
  const block=root.locator('.expo-blocks span').first();
  const before=await block.boundingBox();
  await root.locator('[data-assembly]').press('End');
  expect((await block.boundingBox()).x).toBeLessThan(before.x);
  const idents=root.locator('.expo-idents');
  for(const i of [0,1]){
    await idents.locator('[data-choice]').nth(i).click();
    await idents.locator('[data-clip-play]:visible').click();
    await expect.poll(()=>idents.locator('video:visible').evaluate(v=>!v.paused&&v.currentTime>.1)).toBe(true);
    await expect.poll(()=>idents.locator('video:not(:visible)').evaluate(v=>v.paused)).toBe(true);
  }
  await idents.locator('[data-clip-play]:visible').click();
  await root.locator('.expo-phone .film-start').click();
  await expect.poll(()=>root.locator('.expo-phone video').evaluate(v=>v.currentTime)).toBeGreaterThan(.1);
  await expect(root.locator('.expo-ticket a')).toHaveAttribute('href',(path.startsWith('/en')?'/en':'')+'/projects/railway-scenes/');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
 });
}
