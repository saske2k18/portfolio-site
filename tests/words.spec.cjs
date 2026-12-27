const {review, enlarge, pictures, jump, expect} = require('./case-review.cjs');

review('vniizht-merchandise','Word for Word box faces, board and rules on a single spread',async({page,root,modal})=>{
  const game=await jump(page,root.locator('a[href="#word-for-word"]'),'word-for-word',modal);
  const faces=await pictures(game,'.shelf-game [data-zoom]',5);
  const board=await pictures(game,'.shelf-board [data-zoom]',2);
  const rules=await pictures(game,'.shelf-rules [data-zoom]',4);
  await enlarge(page,faces.nth(2));
  await enlarge(page,board.first());
  await rules.last().click();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.folio-lightbox .zoom-index')).toHaveText('4 / 4');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.folio-lightbox img')).toHaveAttribute('src',await rules.nth(2).getAttribute('data-zoom'));
  await page.keyboard.press('Escape');
});
