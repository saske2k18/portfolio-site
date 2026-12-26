const {test,expect}=require('@playwright/test');
for(const [width,path] of [[1440,'/projects/social-motion-collection/'],[320,'/projects/social-motion-collection/'],[390,'/en/projects/social-motion-collection/'],[870,'/#project/social-motion-collection']]){
  test('Compare feed, display and Story layouts at '+width,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    await page.setViewportSize({width,height:width<600?844:930});
    await page.goto(path,{waitUntil:'domcontentloaded'});
    const root=page.locator('.motion-page:visible');
    await expect(root).toBeVisible();
    const crop=root.locator('.motion-crop');
    const posters=root.locator('.motion-pairs [data-choice]');
    const duet=root.locator('.motion-duet:visible');
    const movie=duet.locator('video');
    const range=duet.locator('input');
    const index=duet.locator('[data-frame]');
    await expect(posters).toHaveCount(5);
    await expect(root.locator('.motion-entry')).toHaveCount(30);
    await expect(root.locator('.motion-feature')).toHaveCount(5);
    await crop.click();
    await expect(crop).toHaveAttribute('aria-pressed','true');
    for(let i=0;i<5;i++){
      await posters.nth(i).click();
      await expect(duet).toBeVisible();
      const bounds=await duet.locator('.film-launch').evaluate(el=>{
        const mask=getComputedStyle(el,'::after');
        return [parseFloat(mask.width)*parseFloat(mask.getPropertyValue('--narrow'))/100/el.getBoundingClientRect().height,mask.opacity];
      });
      expect(bounds[0]).toBeCloseTo(9/16,2);
      expect(bounds[1]).toBe('1');
      if(i===4)await expect(index).toHaveText('228');
      await duet.locator('.film-start').click();
      await expect.poll(()=>movie.evaluate(v=>!v.paused&&v.currentTime>0)).toBe(true);
      await range.fill(i===3?'228':'155');
      await expect.poll(()=>movie.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2)).toBe(true);
      await expect(index).toHaveText(i===3?'228':'155');
      await duet.locator('[data-zoom]').click();
      await expect(page.locator('.folio-lightbox:visible img')).toHaveJSProperty('complete',true);
      await page.keyboard.press('Escape');
    }
    await posters.nth(4).press('ArrowLeft');
    await expect(index).toHaveText('155');
    await crop.click();
    await expect(crop).toHaveAttribute('aria-pressed','false');
    await expect(root.locator('.motion-feature')).toHaveCount(5);
    const passes=root.locator('.motion-layers');
    await expect(passes).toHaveCount(2);
    for(const [i,sample] of [130,95].entries()){
      const layer=passes.nth(i);
      const positions=layer.locator('[data-pos]');
      const angle=layer.locator('[data-angle]');
      const seek=layer.locator('[data-cue-track]');
      const toggle=layer.locator('[data-cue-cut]');
      const video=layer.locator('video:visible');
      const stoppedAt=async(n)=>{
        await expect(video).toHaveCount(1);
        await expect.poll(()=>video.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*30000/1001)+1)).toBe(n);
        await expect(positions).toHaveText(String(n).padStart(3,'0'));
      };
      await expect(seek).toHaveValue(String(sample));
      await expect(layer.locator('.film-start:visible')).toHaveCount(1);
      await toggle.nth(1).click();
      await stoppedAt(sample);
      await expect(toggle.nth(1)).toHaveAttribute('aria-pressed','true');
      await seek.press('End');
      await stoppedAt(450);
      if(!i)await expect(angle).toHaveText('2000°');
      await toggle.first().click();
      await stoppedAt(450);
      await seek.press('Home');
      await stoppedAt(1);
      await expect(angle).toHaveText(i?'—':'0°');
      await seek.fill('165');
      await stoppedAt(165);
      await video.evaluate(v=>v.play());
      await expect.poll(()=>seek.inputValue().then(Number)).toBeGreaterThan(166);
      await toggle.nth(1).click();
      await expect.poll(()=>video.evaluate(v=>!v.seeking&&v.paused&&v.readyState>=2)).toBe(true);
      const n=await video.evaluate(v=>Math.floor(v.currentTime*30000/1001)+1);
      expect(n).toBeGreaterThan(166);
      await stoppedAt(n);
      await toggle.first().click();
      await stoppedAt(n);
    }
    for(const cue of await root.locator('.motion-feature .cue-mark:last-child').all()){
      await cue.click();
      await expect(cue).toHaveAttribute('aria-pressed','true');
    }
    expect(await root.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
    expect(issues).toEqual([]);
  });
}
