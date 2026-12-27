const {test,expect}=require('@playwright/test');

for(const [id,count] of [
  ['smart-home-interactive-system',1],
  ['gothic-architecture-interactive-app',1],
  ['castle-puzzle',3],
  ['eco-motion',1]
]){
  test('English subtitles are selected once in '+id,async({page})=>{
    await page.setViewportSize({width:390,height:844});
    await page.goto('/en/projects/'+id+'/');
    const tracks=page.locator('video track[default]');
    await expect(tracks).toHaveCount(count);
    for(const track of await tracks.all()){
      await expect(track).toHaveAttribute('srclang','en');
      await expect.poll(()=>track.evaluate(t=>t.track.mode)).toBe('showing');
    }
    const film=page.locator('video:visible:has(track[default])').first();
    await film.scrollIntoViewIfNeeded();
    await film.evaluate(v=>v.play());
    await expect.poll(()=>film.evaluate(v=>v.currentTime)).toBeGreaterThan(0);
    const read=()=>film.evaluate(v=>v.querySelector('track[default]').track.mode);
    await expect.poll(read).toBe('showing');
    await film.evaluate(v=>{
      v.pause();
      v.querySelector('track[default]').track.mode='disabled';
      v.currentTime=.5;
    });
    await expect.poll(()=>film.evaluate(v=>!v.seeking&&v.readyState>=2)).toBe(true);
    await film.evaluate(v=>v.play());
    await expect.poll(()=>film.evaluate(v=>v.currentTime)).toBeGreaterThan(.6);
    await expect.poll(read).toBe('disabled');
    await film.evaluate(v=>v.pause());
  });
}

test('A metadata update keeps the poster on screen until activation',async({page})=>{
  await page.goto('/projects/expressik/');
  const film=page.locator('.buddy-cut video');
  const start=page.locator('.buddy-cut .film-start');
  await expect(start).toBeVisible();
  const url=await film.getAttribute('poster');
  await film.evaluate(v=>{
    v.dispatchEvent(new Event('timeupdate'));
    v.dispatchEvent(new Event('ended'));
  });
  await expect(start).toBeVisible();
  await expect(film).toHaveAttribute('poster',url);
  await start.press('Enter');
  await expect.poll(()=>film.evaluate(v=>v.controls&&v.currentTime>0)).toBe(true);
  await expect(start).toHaveCount(0);
});
