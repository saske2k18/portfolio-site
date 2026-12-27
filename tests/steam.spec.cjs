const {test,expect}=require('@playwright/test');
const checkFilmStop=require('./film-stop.cjs');

for(const [width,base] of [[320,'/projects/'],[390,'/en/projects/'],[850,'/#project/'],[1440,'/projects/']]){
  test('Steam engine projection and three Figma formats at '+width,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    page.on('response',resp=>{if(resp.status()>=400)issues.push(resp.status()+' '+resp.url())});
    await page.setViewportSize({width,height:width<600?844:930});
    await page.goto(base+'railway-scenes/'+(base.includes('#')?'':'#')+'steam-engine');
    const scene=page.locator('#steam-engine:visible');
    await expect(scene.locator('h2')).toBeInViewport();
    const slider=scene.locator('.frame-scrub input');
    const movie=scene.locator('video');
    const marker=scene.locator('.steam-wheel');
    const control=scene.locator('[data-wheel-mark]');
    const cursor=scene.locator('.steam-needle');
    const at=async n=>{
      await expect(slider).toHaveValue(String(n));
      await expect(scene.locator('[data-frame]')).toHaveText(String(n).padStart(3,'0'));
      await expect(cursor).toHaveAttribute('transform','translate('+((n-1)*4)+',0)');
      await expect.poll(()=>movie.evaluate(m=>m.paused&&!m.seeking&&m.readyState>=2&&Math.min(117,1+Math.floor(m.currentTime*24)))).toBe(n);
    };
    await expect(slider).toHaveValue('80');
    await expect(slider).toHaveAttribute('max','117');
    await expect(marker).toBeHidden();
    await control.check();
    await expect(marker).toBeVisible();
    const hub=marker.locator('circle').first();
    const rim=marker.locator('circle').last();
    for(const n of [40,65,80]){
      const cue=scene.locator('[data-sign-frame="'+n+'"]');
      await cue.click();
      await at(n);
      await expect(cue).toHaveAttribute('aria-current','true');
      await checkFilmStop(scene,n,'loco',n===65);
      if(n===40){
        await expect(marker).toBeHidden();
      }else{
        await expect(marker).toBeVisible();
        const a=await movie.boundingBox(),b=await marker.boundingBox();
        for(const field of ['width','height','x','y'])expect(Math.abs(a[field]-b[field])).toBeLessThan(1.2);
        // Visible face of the driving wheel, from the Blender camera.
        await expect(hub).toHaveAttribute('cx',n===65?'510.3':'1488.1');
        await expect(hub).toHaveAttribute('cy',n===65?'1097.5':'1246.3');
      }
    }
    await expect(rim).toHaveAttribute('cx','1545.9');
    await scene.locator('[data-jump="1"]').click();
    await at(81);
    await expect(scene.locator('.frame-open')).toBeHidden();
    await slider.press('End');
    await at(117);
    await expect(hub).toHaveAttribute('cx','1488.1');
    await expect(rim).toHaveAttribute('cx','1441.4');
    expect(await movie.evaluate(m=>m.duration)).toBeCloseTo(117/24,2);
    const play=scene.locator('.film-start');
    await play.click();
    await expect.poll(()=>movie.evaluate(m=>!m.paused&&m.currentTime<4&&m.currentTime>.14)).toBe(true);
    await expect.poll(()=>slider.evaluate(s=>s.valueAsNumber)).toBeLessThan(110);
    await play.click();
    await expect.poll(()=>movie.evaluate(m=>m.paused)).toBe(true);
    await control.uncheck();
    await expect(marker).toBeHidden();
    const card=scene.locator('.steam-post .study-image:visible');
    await expect(card).toHaveAttribute('data-zoom',/loco-post/);
    await scene.locator('.steam-versions input:checked').press('ArrowRight');
    await expect(card).toHaveAttribute('data-zoom',/loco-archive/);
    const layouts=scene.locator('.steam-design .study-image:visible');
    await expect(layouts).toHaveCount(3);
    for(const [i,name] of ['archive','preview','banner'].entries()){
      const btn=layouts.nth(i);
      await btn.click();
      const img=page.locator('.folio-lightbox:visible img');
      await expect(img).toHaveAttribute('src',new RegExp('loco-'+name));
      await img.evaluate(im=>im.decode());
      expect(Math.abs(await img.evaluate(im=>im.naturalWidth/im.naturalHeight)-[684,1416,1665][i]/552)).toBeLessThan(.003);
      await page.keyboard.press('Escape');
      await expect(btn).toBeFocused();
    }
    expect(await scene.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
    expect(issues).toEqual([]);
  });
}
