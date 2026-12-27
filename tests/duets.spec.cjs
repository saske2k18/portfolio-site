const {review, pictures, jump, expect} = require('./case-review.cjs');

review('social-motion-collection','Comparing portrait edits to their originals, starting a second movie pauses the first',async({root,page,modal,item})=>{
  const part=await jump(page,root.locator('a[href="#in-motion"]'),'in-motion',modal);
  await pictures(part,'.dispatch-paper [data-zoom]',4);
  const movies=part.locator('.dispatch-pairs video');
  await expect(movies).toHaveCount(5);
  for (const [i,clip] of item.blocks.find(b=>b.type==='layouts').assets.entries()){
    await expect(movies.nth(i)).toHaveAttribute('src',clip.video);
    await expect(movies.nth(i)).toHaveAttribute('preload','none');
    await expect(movies.nth(i)).toBeVisible();
  }
  for(const video of [movies.first(),movies.last()]){
    await video.scrollIntoViewIfNeeded();
    await video.evaluate(el=>el.play());
    await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(0);
  }
  await expect(movies.first()).toHaveJSProperty('paused',true);
});
