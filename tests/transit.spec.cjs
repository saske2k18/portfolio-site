const {review, enlarge, pictures, jump, expect} = require('./case-review.cjs');

review('social-motion-collection','Transport line art, colour proof, finished scene and linked film',async({root,page})=>{
  const drawings=await pictures(root,'.dispatch-linework [data-zoom]',3);
  await enlarge(page,drawings.nth(1));
  await pictures(root,'#transport-film [data-zoom]',3);
  const video=root.locator('#transport-film video');
  await video.scrollIntoViewIfNeeded();
  await video.evaluate(el=>el.play());
  await expect.poll(()=>video.evaluate(el=>el.currentTime)).toBeGreaterThan(0);
});

review('social-motion-collection','Thirty full films grouped by subject start on demand and share playback',async({root,page,modal,item})=>{
  const cinema=await jump(page,root.locator('a[href="#films"]'),'films',modal);
  const full=cinema.locator('.dispatch-film');
  await expect(full).toHaveCount(30);
  await expect(full.locator('video')).toHaveCount(0);
  const links=await full.locator('a').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')));
  expect(links.sort()).toEqual(item.motion.entries.map(m=>m.url).sort());
  expect(new Set(links).size).toBe(30);
  let previous;
  for(const [group,count] of [['profession',9],['railway',9],['calendar',12]]) {
    const id='films-'+group;
    const pool=await jump(page,cinema.locator('a[href="#'+id+'"]'),id,modal);
    const links=pool.locator('a[data-film]');
    await expect(links).toHaveCount(count);
    const target=group==='calendar'?links.last():links.first();
    const href=await target.getAttribute('href');
    await target.click();
    const video=pool.locator('video');
    await expect(video).toHaveJSProperty('src',new URL(href,page.url()).href);
    await expect(video).toBeFocused();
    await expect.poll(()=>video.evaluate(el=>el.currentTime)).toBeGreaterThan(0);
    if(previous)await expect(previous).toHaveJSProperty('paused',true);
    previous=video;
  }
});
