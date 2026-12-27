const {review, enlarge, pictures, jump, expect} = require('./case-review.cjs');

review('vniizht-merchandise','Six shelves of print, tableware, games and gift packaging',async({page,root,modal,item})=>{
  const anchors=['stationery','tableware','word-for-word','objects','gift-wrap','railway-innovations'];
  await expect(root.locator('.gift-menu nav a')).toHaveCount(anchors.length);
  const elements=root.locator('.gift-dept');
  expect(await elements.evaluateAll(els=>els.map(e=>e.id))).toEqual(anchors);
  const sources=item.blocks.flatMap(x=>x.assets.map(a=>a.src));
  const rendered=await root.locator('.gifts img,.gifts video').evaluateAll(els=>els.map(e=>e.getAttribute('poster')||e.getAttribute('src')));
  expect(sources.length).toBe(108);
  expect(rendered.sort()).toEqual(sources.sort());
  for(const [i,id] of anchors.entries()) {
    await expect(elements.nth(i).locator('[data-zoom]')).toHaveCount([16,21,11,21,31,6][i]);
    await jump(page,root.locator('.gift-menu a[href="#'+id+'"]'),id,modal);
  }
  const calendar=await pictures(root,'.calendar-pages [data-zoom]',12);
  await enlarge(page,calendar.nth(11));
  await enlarge(page,root.locator('.shelf-bags [data-zoom]').first());
  await enlarge(page,root.locator('.shelf-foil [data-zoom]').last());
  await jump(page,root.locator('a[href="#gift-list"]'),'gift-list',modal);
});
