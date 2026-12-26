const {test,expect}=require('@playwright/test');

for(const [width,path] of [[1440,'/projects/presentation-design/'],[320,'/projects/presentation-design/'],[390,'/en/projects/presentation-design/'],[880,'/#project/presentation-design']]){
 test('Presentation screen, layout studies, guides and tour at '+width,async({page})=>{
  test.setTimeout(60000);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.setViewportSize({width,height:width===390?844:900});
  await page.goto(path,{waitUntil:'domcontentloaded'});
  const root=page.locator('.decks:visible');
  await expect(root).toBeVisible();
  const screen=root.locator('.deck-stage');
  const guides=root.getByRole('switch');
  const controls=root.locator('.deck-columns');
  const seen=new Set();
  for(const [group,count] of [[screen,4],[root.locator('.deck-revisions').first(),2],[root.locator('.deck-revisions').last(),2],[controls,2],[root.locator('.deck-stops'),4]]){
    const choices=group.locator('[data-choice]');
    await expect(choices).toHaveCount(count);
    for(let i=0;i<count;i++){
      await choices.nth(i).click();
      const panel=group.locator('.study-panel:visible');
      await expect(panel).toHaveAttribute('data-choice-panel',String(i));
      const slide=panel.locator('.study-image img');
      await slide.scrollIntoViewIfNeeded();
      await expect.poll(()=>slide.evaluate(e=>e.naturalWidth)).toBeGreaterThan(0);
      seen.add(await slide.getAttribute('src'));
      if(group===screen){
        const shot=screen.locator('picture img');
        await expect(shot).toHaveCount(1);
        await expect.poll(()=>shot.evaluate(e=>e.naturalWidth)).toBeGreaterThan(0);
        const frame=await shot.boundingBox(),image=await slide.boundingBox();
        expect((image.x-frame.x)/frame.width).toBeCloseTo(width<=700 ? .12834:.22515,2);
        expect((image.y-frame.y)/frame.height).toBeCloseTo(width<=700 ? .183905:.12749,2);
        expect(image.width/frame.width).toBeCloseTo(width<=700 ? .74332:.5497,2);
        await expect(group.locator('[data-readout]')).toHaveText('0'+(i+1)+' / 04');
      }else if(group===controls){
        const lines=panel.locator('.deck-guides i:visible');
        await expect(lines).toHaveCount(0);
        await guides.press('Space');
        await expect(lines).toHaveCount(i===0?5:7);
        await guides.press('Space');
        await expect(lines).toHaveCount(0);
      }
    }
    await choices.last().press('ArrowRight');
    await expect(choices.first()).toBeFocused();
    if(count===4){
      await group.locator('[data-shift="-1"]').click();
      await expect(group.locator('[data-readout]')).toHaveText('04 / 04');
    }
    const current=group.locator('.study-panel:visible [data-zoom]');
    await current.click();
    await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',await current.getAttribute('data-zoom'));
    await page.keyboard.press('Escape');
    await expect(current).toBeFocused();
  }
  for(const src of await root.locator('.deck-photos img').evaluateAll(imgs=>imgs.map(im=>im.getAttribute('src'))))seen.add(src);
  expect(seen.size).toBe(16);
  const versions=root.locator('.deck-translation');
  const covers=versions.locator('[data-choice]');
  await expect(covers).toHaveCount(7);
  await expect(versions.locator('[data-deck-ver][aria-pressed=true]')).toHaveAttribute('data-deck-ver',path.startsWith('/en')?'1':'0');
  for(let i=0;i<7;i++){
    await covers.nth(i).click();
    for(const n of [1,0]){
      await versions.locator('[data-deck-ver]').nth(n).click();
      const art=versions.locator('[data-deck-language]:visible');
      await expect(art).toHaveAttribute('data-deck-language',String(n));
      const img=art.locator('img');
      await img.scrollIntoViewIfNeeded();
      await img.evaluate(im=>im.decode());
      seen.add(await img.getAttribute('src'));
    }
  }
  await versions.locator('[data-shift="1"]').click();
  await expect(covers.first()).toHaveAttribute('aria-pressed','true');
  await expect(versions.locator('[data-deck-language]:visible')).toHaveAttribute('data-deck-language','0');
  for(const zoom of await root.locator('.deck-space [data-zoom]').all()){
    await zoom.click();
    await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',await zoom.getAttribute('data-zoom'));
    await page.keyboard.press('Escape');
    await expect(zoom).toBeFocused();
    seen.add(await zoom.getAttribute('data-zoom'));
  }
  expect(seen.size).toBe(33);
  await expect(root.locator('a[href$=".pdf"],a[href$=".pptx"]')).toHaveCount(0);
  expect(await root.evaluate(el=>{const area=el.closest('main');return area.scrollWidth-area.clientWidth})).toBeLessThanOrEqual(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
 });
}
