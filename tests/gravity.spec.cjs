const {test,expect}=require('@playwright/test');
for(const [width,path] of [[1440,'/projects/particles-and-orbits/'],[320,'/projects/particles-and-orbits/'],[390,'/en/projects/particles-and-orbits/'],[870,'/#project/particles-and-orbits']]){
  test('Flyby timeline, terrain and particle comparison at '+width,async({page})=>{
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.setViewportSize({width,height:width<600?844:930});
    await page.goto(path,{waitUntil:'domcontentloaded'});
    const root=page.locator('.gravity:visible');
    await expect(root).toBeVisible();
    const planet=root.locator('.orbit-screen');
    const address=planet.locator('input');
    const orb=planet.locator('video');
    const frameAt=(movie,frame,fps)=>expect.poll(()=>movie.evaluate((v,rate)=>v.readyState>=2&&!v.seeking&&v.paused?Math.floor(v.currentTime*rate)+1:0,fps)).toEqual(frame);
    await expect(address).toHaveValue('166');
    await address.press('End');
    await frameAt(orb,550,25);
    await address.press('Home');
    await frameAt(orb,1,25);
    await address.press('ArrowRight');
    await frameAt(orb,2,25);
    for(const cue of await planet.locator('[data-frame-to]').all()){
      await cue.click();
      await frameAt(orb,Number(await cue.getAttribute('data-frame-to')),25);
    }
    await planet.locator('.film-start').click();
    await expect.poll(()=>orb.evaluate(v=>!v.paused&&v.currentTime>15.6)).toBe(true);
    const terrain=root.locator('[data-terrain]');
    const pathData=()=>terrain.evaluate(c=>c.toDataURL());
    const range=root.locator('.orbit-terrain input');
    const initial=await pathData();
    await range.press('Home');
    const flat=await pathData();
    await range.press('End');
    expect(new Set([initial,flat,await pathData()]).size).toBe(3);
    const play=async movie=>{
      await movie.locator('.film-start').click();
      await expect.poll(()=>movie.locator('video').evaluate(v=>!v.paused&&v.currentTime>0)).toEqual(true);
    };
    await play(root.locator('.orbit-hills'));
    await expect(orb).toHaveJSProperty('paused',true);
    for(const screen of await root.locator('.frame-reader').all())await play(screen);
    for(const mark of await root.locator('[data-align-pair]').all()){
      await mark.click();
      const f=Number(await mark.getAttribute('data-align-pair'));
      for(const player of await root.locator('.frame-reader').all()){
        await frameAt(player.locator('video'),f,30);
        await expect(player.locator('[data-frame]')).toHaveText(String(f).padStart(3,'0'));
      }
    }
    await expect(root.locator('video')).toHaveCount(4);
    expect(await root.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
}
