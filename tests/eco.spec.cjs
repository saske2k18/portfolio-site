const {test,expect}=require('@playwright/test');
const subtitles=require('../database/eco-captions.json');
for(const [width,path] of [[1440,'/projects/eco-motion/'],[390,'/en/projects/eco-motion/'],[760,'/#project/eco-motion']]){
  test('Eco film captions, routes and frame controls at '+width,async({page})=>{
    test.setTimeout(50000);
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.setViewportSize({width,height:844});
    await page.goto(path,{waitUntil:'domcontentloaded'});
    const root=page.locator('.eco');
    const movie=root.locator('.eco-screen video');
    const en=path.startsWith('/en/');
    const cues=root.locator('[data-cue]');
    await expect(cues).toHaveCount(4);
    if(width!==390){
      await root.locator('.eco-start').click();
      await expect.poll(()=>movie.evaluate(v=>!v.paused&&v.currentTime>0)).toBe(true);
    }
    await cues.last().click();
    await expect.poll(()=>movie.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2)).toBe(true);
    await expect.poll(()=>movie.evaluate(v=>v.currentTime)).toBeCloseTo(30,1);
    await expect(root.locator('.eco-start')).toHaveCount(0);
    expect(await movie.evaluate(v=>v.controls)).toBe(true);
    expect(await movie.evaluate(v=>v.textTracks.length)).toBe(2);
    if(en)expect(await movie.evaluate(v=>v.textTracks[0].mode)).toBe('showing');
    await movie.evaluate(v=>{for(const t of v.textTracks)t.mode='hidden'});
    await expect.poll(()=>movie.evaluate(v=>Array.from(v.textTracks,t=>t.cues?.length))).toEqual([subtitles.length,subtitles.length]);
    expect(await movie.evaluate(v=>Array.from(v.textTracks,t=>t.cues[t.cues.length-1].endTime<=v.duration))).toEqual([true,true]);
    await cues.nth(2).click();
    await expect.poll(()=>movie.evaluate(v=>v.textTracks[0].activeCues?.[0]?.text)).toBe(en?subtitles[11].en:subtitles[11].text);
    await root.locator('.eco-voice summary').click();
    await expect(root.locator('.eco-voice p:visible')).toHaveCount(5);
    const paths=root.locator('.eco-switch');
    await paths.locator('[data-choice]').first().press('ArrowRight');
    await expect(paths.locator('figure:visible')).toHaveCount(3);
    await paths.locator('.study-image:visible').last().click();
    await expect(page.locator('.folio-lightbox img')).toHaveAttribute('src',/eco-map/);
    await page.keyboard.press('Escape');
    const clip=root.locator('.frame-reader video');
    const slider=root.getByRole('slider');
    await slider.press('End');
    await expect.poll(()=>clip.evaluate(el=>!el.seeking&&el.currentTime>3.9)).toBe(true);
    await root.locator('[data-jump="-1"]').click();
    await expect(root.locator('[data-frame]')).toHaveText('119');
    await slider.press('Home');
    await expect.poll(()=>clip.evaluate(v=>!v.seeking&&v.currentTime<.04)).toBe(true);
    expect(errors).toEqual([]);
  });
}
