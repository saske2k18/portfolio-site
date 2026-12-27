const {review, enlarge, pictures, expect} = require('./case-review.cjs');

review('social-motion-collection','All five storyboard sequences display the source card and three selected frames',async({root,item,page})=>{
  const boards=root.locator('.dispatch-take');
  await expect(boards).toHaveCount(5);
  const items=item.blocks.find(b=>b.type==='artboards').assets;
  for (const [i,art] of items.entries()) {
    const section=boards.nth(i);
    await expect(section).toHaveAttribute('id',art.anchor);
    const images=await pictures(section,'.dispatch-negative [data-zoom]',4);
    expect(await images.evaluateAll(nodes=>nodes.map(el=>el.dataset.zoom))).toEqual([
      (art.alternative||art).src,...art.marks.map(([frame])=>art.stills[frame])
    ]);
    await expect(section.locator('a')).toHaveAttribute('href','#film-'+art.film);
  }
  await enlarge(page,boards.last().locator('[data-zoom]').nth(2));
});
