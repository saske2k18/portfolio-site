const {test,expect}=require('@playwright/test');
for(const [width,path] of [[1440,'/projects/railway-portraits/'],[320,'/projects/railway-portraits/'],[390,'/en/projects/railway-portraits/'],[780,'/#project/railway-portraits']]){
  test('Portrait files, synchronized cue points and announcement covers at '+width,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    await page.setViewportSize({width,height:width<600?844:930});
    await page.goto(path,{waitUntil:'domcontentloaded'});
    const root=page.locator('.dossiers:visible');
    await expect(root).toBeVisible();
    const head=root.locator('.dossier-tabs [data-choice]');
    const film=root.locator('.dossier-film:visible');
    const eye=film.locator('video');
    const cues=root.locator('.dossier-note:visible [data-portrait-stop]');
    await expect(head).toHaveCount(3);
    const check=async f=>{
      await expect(film.locator('[data-frame]')).toHaveText(String(f).padStart(3,'0'));
      await expect.poll(()=>eye.evaluate(v=>!v.seeking&&v.readyState>=2&&v.paused?Math.floor(v.currentTime*Number(v.closest('[data-frames]').dataset.fps))+1:0)).toEqual(f);
    };
    const seen=new Set();
    for(let i=0;i<3;i++){
      await head.nth(i).click();
      if(i)await check(i===1?19:40);
      seen.add(await eye.getAttribute('src'));
      await film.locator('.film-start').click();
      await expect.poll(()=>eye.evaluate(v=>!v.paused&&v.currentTime>0)).toEqual(true);
      for(const b of await cues.all()){
        await b.click();
        await check(Number(await b.getAttribute('data-portrait-stop')));
      }
      const zoom=film.locator('[data-zoom]');
      await zoom.click();
      await expect(page.locator('.folio-lightbox:visible img')).toHaveAttribute('src',await zoom.getAttribute('data-zoom'));
      await page.keyboard.press('Escape');
      await expect(zoom).toBeFocused();
      await cues.nth(i).click();
      await check([19,40,76][i]);
    }
    expect(seen.size).toEqual(3);
    await head.last().press('Home');
    await check(76);
    const wide=root.locator('.dossier-covers');
    await wide.locator('[data-choice]').last().click();
    await expect(wide.locator('figure:visible')).toHaveCount(2);
    await expect(wide.locator('figure:visible [data-zoom]')).toHaveCount(2);
    await expect(wide.locator('video')).toHaveCount(0);
    for(const image of await wide.locator('figure:visible [data-zoom]').all()){
      await image.click();
      await expect(page.locator('.folio-lightbox:visible img')).toHaveAttribute('src',await image.getAttribute('data-zoom'));
      await page.keyboard.press('Escape');
    }
    const sheet=await root.locator('.dossier-box').boundingBox();
    expect(sheet.x).toBeGreaterThanOrEqual(0);
    expect(sheet.x+sheet.width).toBeLessThanOrEqual(width+1);
    expect(await root.evaluate(el=>{
      const scroll=el.closest('.case-root');
      return scroll.scrollWidth-scroll.clientWidth;
    })).toBeLessThanOrEqual(1);
    expect(issues).toEqual([]);
  });
}
