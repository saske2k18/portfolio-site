const {review, enlarge, pictures, jump, expect} = require('./case-review.cjs');

review('social-motion-collection','Eight post families, each with a poster and two derivatives, remain open',async({root,page,modal,item})=>{
  const part=await jump(page,root.locator('a[href="#social-graphics"]'),'social-graphics',modal);
  await expect(part.locator('.press-design')).toHaveCount(8);
  for(const group of item.blocks.filter(b=>b.type==='series')){
    const list=await pictures(part,'#'+group.anchor+' [data-zoom]',3);
    expect(await list.evaluateAll(els=>els.map(e=>e.dataset.zoom))).toEqual(group.assets.slice(0,3).map(a=>a.src));
  }
  await enlarge(page,part.locator('#format-may [data-zoom]').first());
});
