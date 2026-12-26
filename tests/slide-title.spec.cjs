const {test,expect}=require('@playwright/test');

for(const [width,locale,modal] of [[320,'',false],[390,'/en',false],[890,'',true],[1440,'',false]]){
  test('Opening slide, crop registration and real 50-pixel offset at '+width,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    page.on('response',r=>{if(r.status()>=400)issues.push([r.status(),r.url()])});
    const talk=locale+'/projects/presentation-design/#moscow-title';
    const project=locale+'/projects/moscow-3-architectural-visualization/';
    await page.setViewportSize({width,height:width>600?944:844});
    await page.goto(modal?'/#project/presentation-design':talk,{waitUntil:'domcontentloaded'});
    const root=page.locator('#moscow-title:visible');
    await expect(root).toBeVisible();
    if(!modal)await expect.poll(()=>root.evaluate(el=>{
      const bar=el.closest('.case-root').querySelector('.folio-bar');
      const gap=el.getBoundingClientRect().top-bar.getBoundingClientRect().bottom;
      return gap>=-6&&gap<80;
    })).toBe(true);
    const choices=root.locator('[data-choice]');
    await expect(choices).toHaveCount(3);
    const active=root.locator('.deck-shot:visible');
    const activeImg=active.locator('img');
    const pan=await activeImg.boundingBox();
    const rect=await active.locator('.deck-boundary i').boundingBox();
    // The title image is a re-framed version of the wider 2400 x 1080 artwork.
    for(const [a,b] of [
      [(rect.x-pan.x)/pan.width*2400,288.32],
      [(rect.y-pan.y)/pan.height*1080,143.35],
      [rect.width/pan.width*2400,1885.68],
      [rect.height/pan.height*1080,697.31],
    ])expect(Math.abs(a-b)).toBeLessThan(1.25);
    for(const [i,w] of [2400,1920,1920].entries()){
      if(i)await choices.nth(i-1).press('ArrowRight');
      await expect(choices.nth(i)).toHaveAttribute('aria-pressed','true');
      if(i===1){
        const slider=active.locator('input');
        for(const [key,n] of [['Home',0],['ArrowRight',1],['End',50]]){
          await slider.press(key);
          await expect(active.locator('[data-deck-rise]')).toHaveText(n+' px');
          const bg=await activeImg.boundingBox(),box=await active.boundingBox();
          expect(Math.abs((box.y-bg.y)/box.height*1080-n)).toBeLessThan(.4);
          const height=(await active.locator('.deck-band').boundingBox()).height;
          expect(Math.abs(height/box.height*1080-370)).toBeLessThan(.6);
        }
      }
      const zoom=active.locator('button[data-zoom]');
      await zoom.click();
      const img=page.locator('.folio-lightbox:visible .zoom-canvas img');
      await expect(img).toHaveAttribute('src',await zoom.getAttribute('data-zoom'));
      await img.evaluate(i=>i.decode());
      expect(await img.evaluate(i=>[i.naturalWidth,i.naturalHeight])).toEqual([w,1080]);
      await page.keyboard.press('Escape');
      await expect(zoom).toBeFocused();
    }
    await expect(root.locator('.deck-related')).toHaveAttribute('href',project);
    expect(await root.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
    await root.locator('.deck-related').click();
    await expect(page.locator('.district-talk')).toHaveAttribute('href',talk);
    await page.locator('.district-talk').click();
    await expect(root).toBeInViewport();
    expect(issues).toEqual([]);
  });
}
