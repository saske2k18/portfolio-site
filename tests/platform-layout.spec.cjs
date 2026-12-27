const {review, enlarge, pictures, expect} = require('./case-review.cjs');

review('railway-scenes','The platform stills, original film and Figma layouts are shown together',async({root,page,item})=>{
  const views=await pictures(root,'.rail-shots [data-zoom]',item.blocks[2].assets.length);
  const frames=await pictures(root,'.rail-board [data-zoom]',item.blocks[5].assets.length);
  for(const [i,a] of item.blocks[5].assets.entries()){
    await expect(frames.nth(i)).toHaveAttribute('data-zoom',a.src);
  }
  await enlarge(page,views.last());
  await enlarge(page,frames.first());
  await root.locator('.rail-platform .film-start').click();
  const movie=root.locator('.rail-platform video');
  await expect.poll(()=>movie.evaluate(v=>!v.paused&&v.currentTime>0)).toBe(true);
  await root.locator('.rail-foyer .film-start').click();
  await expect(movie).toHaveJSProperty('paused',true);
});
