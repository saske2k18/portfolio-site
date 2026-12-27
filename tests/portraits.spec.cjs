const {review, enlarge, pictures, jump, expect} = require('./case-review.cjs');

review('social-motion-collection','Three scientist openers and both news banners belong to the same chapter',async({root,page,modal})=>{
  const portraits=await jump(page,root.locator('a[href="#railway-portraits"]'),'railway-portraits',modal);
  const intros=portraits.locator('.portraits-film video');
  await expect(intros).toHaveCount(3);
  const srcs=await intros.evaluateAll(nodes=>nodes.map(el=>el.src));
  expect(new Set(srcs).size).toBe(3);
  for (const clip of await intros.all()) {
    await clip.scrollIntoViewIfNeeded();
    await expect(clip).toHaveJSProperty('controls',true);
    await clip.evaluate(async el=>{await el.play();el.pause()});
    await expect.poll(()=>clip.evaluate(el=>el.duration)).toBeCloseTo(15,0);
  }
  const headers=await pictures(portraits,'.portraits-headers [data-zoom]',2);
  await enlarge(page,headers.first());
});
