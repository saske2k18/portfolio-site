const {review, enlarge, jump, expect} = require('./case-review.cjs');

review('presentation-design','Original slide ratios, bilingual pairs, and the Moscow study',async({page,root,modal})=>{
  const language=root.locator('.deck-language');
  await expect(language.locator('figcaption span')).toHaveText(['RU','EN','RU','EN','RU','EN']);
  await expect(root.locator('.deck-revisions figcaption span')).toHaveCount(4);
  const number=await root.locator('.deck-plates img').evaluateAll(nodes=>nodes.map(img=>{
    const box=img.getBoundingClientRect();
    return {ratio:Math.abs(box.width/box.height-img.width/img.height),width:Number(img.getAttribute('width'))};
  }));
  expect(number.every(d=>d.ratio<.03)).toBe(true);
  expect(number.filter(d=>d.width>=1900).length).toBeGreaterThanOrEqual(60);
  const section=await jump(page,root.locator('a[href="#slides-district"]'),'slides-district',modal);
  await expect(section.locator('a.cross-link')).toHaveAttribute('href',/\/projects\/moscow-3-architectural-visualization\/$/);
  await enlarge(page,section.locator('[data-zoom]').first());
});
