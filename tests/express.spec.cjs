const {review, enlarge, pictures, expect} = require('./case-review.cjs');

review('expressik','Eight character responses, cutting sheets, animation and calendar',async({page,root,prefix})=>{
  const cards=await pictures(root,'.buddy-reactions [data-zoom]',8);
  await expect(root.locator('.buddy-reactions h3')).toHaveCount(8);
  await cards.nth(6).click();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.folio-lightbox img')).toHaveAttribute('src',await cards.last().getAttribute('data-zoom'));
  await page.keyboard.press('Escape');
  await pictures(root,'.buddy-sheet [data-zoom]',3);
  const calendar=await pictures(root,'.buddy-calendar [data-zoom]',2);
  await enlarge(page,calendar.first());
  await expect(root.locator('.buddy-calendar a')).toHaveAttribute('href',prefix+'/projects/vniizht-merchandise/');
  await root.locator('.buddy-cut .film-start').press('Enter');
  await expect.poll(()=>root.locator('.buddy-cut video').evaluate(v=>v.currentTime)).toBeGreaterThan(0);
});
