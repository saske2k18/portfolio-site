const {test,expect}=require('@playwright/test');
for(const [id,length] of [['signal-home','00:12'],['vdnkh-night','00:48']]){
  test('Film poster, keyboard playback and cue entry for '+id,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    for(const [width,path] of [[1440,'/projects/'+id+'/'],[390,'/en/#project/'+id]]){
      await page.setViewportSize({width,height:844});
      await page.goto(path,{waitUntil:'domcontentloaded'});
      const panel=page.locator('.film-launch');
      const movie=panel.locator('video');
      const play=panel.locator('.film-start');
      await expect(play).toHaveAccessibleName(new RegExp(length));
      expect(await movie.evaluate(v=>v.paused&&!v.controls)).toBe(true);
      const cue=page.locator('.cue-player [data-cue]').last();
      if(width===1440){
        await play.press('Enter');
        await expect.poll(()=>movie.evaluate(v=>!v.paused&&v.currentTime>0)).toBe(true);
      }
      await cue.click();
      await expect(play).toHaveCount(0);
      await expect.poll(()=>movie.evaluate(v=>v.controls&&v.paused&&!v.seeking&&v.readyState>=2)).toBe(true);
      await expect.poll(()=>movie.evaluate(v=>v.currentTime)).toBeCloseTo(Number(await cue.getAttribute('data-cue')),1);
    }
    expect(issues).toEqual([]);
  });
}
