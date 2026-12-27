const {test,expect}=require('@playwright/test');
const slug='vniizht-services-catalog';
for(const [width,path] of [[1440,'/projects/'+slug+'/'],[320,'/projects/'+slug+'/'],[390,'/en/projects/'+slug+'/'],[780,'/#project/'+slug]]){
  test('Cover finishing, lighting and catalogue navigation at '+width,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    await page.setViewportSize({width,height:width<600?844:930});
    await page.goto(path,{waitUntil:'domcontentloaded'});
    const root=page.locator('.vcat:visible');
    await expect(root).toBeVisible();
    const set=root.locator('.vcat-finishes');
    const tabs=set.locator('[data-choice]');
    const film=set.locator('.film-launch');
    const movie=film.locator('video');
    await expect(tabs).toHaveCount(3);
    await expect(tabs.last()).toHaveAttribute('aria-pressed','true');
    await film.locator('.film-start').click();
    await expect.poll(()=>movie.evaluate(v=>!v.paused&&v.controls&&v.currentTime>0)).toEqual(true);
    await movie.evaluate(v=>{v.pause();v.currentTime=34.5/24});
    await expect.poll(()=>movie.evaluate(v=>!v.seeking&&v.readyState>=2&&v.paused?Math.floor(v.currentTime*24)+1:0)).toEqual(35);
    // Change the visible third of one film without switching decoders or
    // seeking away from the chosen light position.
    await expect(set.locator('video')).toHaveCount(1);
    const original=await movie.elementHandle();
    const offsets=new Set();
    for(const i of [1,0,2]){
      const pausedAt=await movie.evaluate(v=>v.currentTime);
      await tabs.nth(i).click();
      await expect(tabs.nth(i)).toHaveAttribute('aria-pressed','true');
      expect(await movie.evaluate((v,source)=>v===source,original)).toBe(true);
      expect(Math.abs(await movie.evaluate(v=>v.currentTime)-pausedAt)).toBeLessThan(1/24);
      await expect(movie).toHaveCSS('object-fit','cover');
      await expect(movie).toHaveCSS('object-position','50% '+i*50+'%');
      const box=await movie.boundingBox();
      expect(Math.abs(box.width/box.height-1.5)).toBeLessThan(.01);
      offsets.add(await movie.evaluate(v=>getComputedStyle(v).objectPosition));
    }
    expect(offsets.size).toEqual(3);
    await movie.evaluate(v=>v.play());
    await tabs.last().press('ArrowRight');
    await expect(tabs.first()).toHaveAttribute('aria-pressed','true');
    await expect(movie).toHaveCSS('object-position','50% 0%');
    await expect.poll(()=>movie.evaluate(v=>!v.paused)).toBe(true);
    await movie.evaluate(v=>v.pause());
    await expect(film.locator('[type="range"]')).toHaveCount(0);
    await root.locator('.vcat-material [data-zoom]').click();
    await expect(page.locator('.folio-lightbox:visible')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await root.locator('a[href="#vcat-reader"]').click();
    const fragment=path.includes('#')?'#project/'+slug+'/vcat-reader':'#vcat-reader';
    await expect.poll(()=>page.evaluate(()=>location.hash)).toBe(fragment);
    await expect(page.locator('.case-root .folio-bar a[lang]')).toHaveJSProperty('hash','#vcat-reader');
    await expect(root.locator('#vcat-reader')).toBeInViewport();
    if(width<960)await expect(root.locator('.vcat-desk')).toBeInViewport();
    if(width>=960)for (const part of ['.vcat-heading','.vcat-reader-top','.vcat-reader','.vcat-reader-caption','.vcat-filmstrip']){
      await expect(root.locator('#vcat-reader '+part)).toBeInViewport({ratio:.99});
    }
    expect(issues).toEqual([]);
  });
}
