const {review, enlarge, pictures, expect} = require('./case-review.cjs');

review('vniizht-website','Map studies, campus icons and winter companion case',async({root,page,prefix})=>{
  const layers=await pictures(root,'.campus-drawing [data-zoom]',2);
  await enlarge(page,layers.first());
  await pictures(root,'.campus-entrances [data-zoom]',2);
  await pictures(root,'.campus-icons [data-zoom]',9);
  const square=await pictures(root,'.campus-square [data-zoom]',4);
  await expect(root.locator('.campus-square figcaption')).toHaveCount(4);
  await square.first().click();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.folio-lightbox img')).toHaveAttribute('src',await square.nth(1).getAttribute('data-zoom'));
  await page.keyboard.press('Escape');
  await expect(root.locator('.campus-square a')).toHaveAttribute('href',prefix+'/projects/winter-identity/');
  await expect(root.locator('.campus-entrances a')).toHaveAttribute('href',prefix+'/projects/vniizht-services-catalog/');
});
