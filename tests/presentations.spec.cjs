const {review, enlarge, pictures, jump, expect} = require('./case-review.cjs');

review('presentation-design','Fourteen complete sequences, full-size view and keyboard reading', async({root,page,item,modal})=>{
  const chapters = root.locator('.deck-chapter');
  await expect(chapters).toHaveCount(14);
  await expect(root.locator('.deck-count strong')).toHaveText(['90','14']);
  const all = await pictures(root,'.deck-plates [data-zoom]',90);
  const links=root.locator('.deck-index nav a');
  await expect(links).toHaveCount(14);
  for (const [i,b] of item.blocks.entries()) {
    await expect(chapters.nth(i)).toHaveAttribute('id','slides-'+b.section);
    const images = chapters.nth(i).locator('[data-zoom]');
    expect(await images.evaluateAll(nodes=>nodes.map(el=>el.dataset.zoom))).toEqual(b.assets.map(a=>a.src));
    await expect(links.nth(i)).toHaveAttribute('href','#slides-'+b.section);
  }
  await jump(page,links.first(),'slides-flight',modal);
  await all.nth(2).click();
  const box=page.locator('.folio-lightbox[open]');
  await expect(box.locator('.zoom-index')).toHaveText('3 / 90');
  await page.keyboard.press('ArrowRight');
  await expect(box.locator('img')).toHaveAttribute('src',await all.nth(3).getAttribute('data-zoom'));
  await box.locator('[data-scale]').click();
  await page.keyboard.press('ArrowRight');
  await expect(box.locator('.zoom-index')).toHaveText('4 / 90');
  await box.locator('[data-scale]').click();
  await page.keyboard.press('ArrowLeft');
  await expect(box.locator('.zoom-index')).toHaveText('3 / 90');
  await page.keyboard.press('Escape');
  await expect(all.nth(2)).toBeFocused();
  await jump(page,links.last(),'slides-revisions',modal);
  await enlarge(page,all.last());
  await jump(page,root.locator('.deck-return'),'contents',modal);
});
