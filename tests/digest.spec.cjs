const {review, enlarge, pictures, jump, expect} = require('./case-review.cjs');

review('vniizht-merchandise','Digest issues and details remain accessible inside the gift collection',async({page,root,modal})=>{
  const issue=await jump(page,root.locator('a[href="#railway-innovations"]'),'railway-innovations',modal);
  const covers=await pictures(issue,'.shelf-digest [data-zoom]',4);
  const crops=await pictures(issue,'.shelf-crop [data-zoom]',2);
  await enlarge(page,covers.last());
  await crops.first().click();
  await expect(page.locator('.zoom-index')).toHaveText('1 / 2');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.folio-lightbox img')).toHaveAttribute('src',await crops.last().getAttribute('data-zoom'));
  await page.keyboard.press('Escape');
  await expect(crops.first()).toBeFocused();
});
