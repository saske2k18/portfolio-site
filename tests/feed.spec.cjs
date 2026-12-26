const {test,expect}=require('@playwright/test');
const checkFilmStop=require('./film-stop.cjs');
const slug='social-graphics';
for(const [width,path] of [[1440,'/projects/'+slug+'/'],[390,'/en/projects/'+slug+'/'],[320,'/projects/'+slug+'/'],[1070,'/#project/'+slug]]){
  test('Feed artwork uses original widths, crop preview and object guides at '+width,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    await page.setViewportSize({width,height:width<600?844:930});
    if(width===1440)await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(path,{waitUntil:'domcontentloaded'});
    const root=page.locator('.feed-study:visible');
    await expect(root).toBeVisible();
    const group=root.locator('.feed-sizes');
    const choices=group.locator('[data-choice]');
    const toggle=root.locator('[data-feed-trim]');
    const frame=group.locator('.feed-matrix:visible');
    const seen=new Set();
    await expect(choices).toHaveCount(8);
    for(const choice of await choices.all()){
      await choice.click();
      await expect(choice).toHaveAttribute('aria-pressed','true');
      await expect(frame.locator('.feed-crop')).toBeHidden();
      await expect(frame.locator('.feed-card')).toBeVisible();
      const bounds=await frame.locator('.study-image img').evaluateAll(all=>all.map(im=>im.getBoundingClientRect().width/im.getBoundingClientRect().height));
      expect(bounds).toHaveLength(3);
      for(const [i,n] of [684,1416,1665].entries())expect(Math.abs(n/552-bounds[i])).toBeLessThan(.015);
      const urls=await frame.locator('[data-zoom]').evaluateAll(list=>list.map(b=>b.dataset.zoom));
      urls.forEach(k=>seen.add(k));
      await toggle.check();
      await expect(frame.locator('.feed-crop')).toBeVisible();
      await expect(frame.locator('.feed-card')).toBeHidden();
      const img=frame.locator('.feed-crop>img');
      await expect(img).toHaveAttribute('src',urls[1]);
      await expect(img).toHaveCSS('object-fit','cover');
      const crop=await img.evaluate(el=>el.clientWidth/el.clientHeight);
      expect(Math.abs(crop-684/552)).toBeLessThan(.012);
      await toggle.uncheck();
    }
    expect(seen.size).toBe(24);
    await choices.last().press('ArrowRight');
    await expect(choices.first()).toHaveAttribute('aria-pressed','true');
    const name=root.locator('.feed-demo>span');
    await expect(name).toBeVisible();
    await root.locator('[data-feed-title]').press('Space');
    await expect(name).toBeHidden();
    const guides=root.locator('.feed-guides');
    await expect(guides.first()).toBeHidden();
    await root.locator('[data-feed-lines]').check();
    await expect(root.locator('.feed-guides:visible')).toHaveCount(3);
    const buttons=root.locator('[data-feed-object]');
    for(const n of [1,2,3,0]){
      await buttons.nth(n).click();
      await expect(root.locator('[data-feed-note]:visible')).toHaveAttribute('data-feed-note',String(n));
      const selected=root.locator('[data-feed-shade].selected');
      await expect(selected).toHaveCount(n?1:0);
      if(n)await expect(selected).toHaveCSS('opacity','1');
    }
    for(const button of [frame.locator('.feed-card [data-zoom]'),root.locator('.feed-demo button'),root.locator('.feed-rules button').last(),root.locator('.feed-open')]){
      const target=await button.getAttribute('data-zoom');
      await button.click();
      const zoom=page.locator('.folio-lightbox:visible img');
      await expect(zoom).toHaveAttribute('src',target);
      await zoom.evaluate(img=>img.decode());
      await page.keyboard.press('Escape');
      await expect(button).toBeFocused();
    }
    const reel=root.locator('.feed-quality');
    const movie=reel.locator('video');
    const cue=reel.locator('[data-sign-frame]');
    await expect(reel.locator('.feed-signs img')).toHaveCount(6);
    await expect(cue).toHaveCount(3);
    await expect(reel.locator('[data-frame]')).toHaveText('073');
    await reel.locator('.film-start').click();
    await expect.poll(()=>movie.evaluate(v=>!v.paused&&v.currentTime>0)).toBe(true);
    for(const n of [54,30,39]){
      await reel.locator('[data-sign-frame="'+n+'"]').click();
      await expect.poll(()=>movie.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*30000/1001)+1)).toBe(n);
      await checkFilmStop(reel,n,'quality',n===39);
      await expect(reel.locator('[data-frame]')).toHaveText('0'+n);
      await expect(reel.locator('[data-sign-frame][aria-current]')).toHaveAttribute('data-sign-frame',String(n));
    }
    await reel.locator('[data-jump="1"]').click();
    await expect(reel.locator('[data-frame]')).toHaveText('040');
    await expect(reel.locator('.frame-still')).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
    await root.locator('.feed-films').click();
    await expect(page.locator('.motion-page:visible')).toBeVisible();
    await page.locator('.motion-page .feed-films:visible').click();
    await expect(root).toBeVisible();
    expect(issues).toEqual([]);
  });
}
