const {review, enlarge, pictures, cue, expect} = require('./case-review.cjs');

review('spring-greetings','All postcards turn independently, with sheets, social layouts and a timed film',async({root,page})=>{
  const cards=root.locator('[data-post-turn]');
  await expect(cards).toHaveCount(3);
  for(let i=0;i<3;i++){
    const button=cards.nth(i);
    await button.press('Enter');
    await expect(button).toHaveAttribute('aria-pressed','true');
    await expect(button.locator('img').last()).toHaveAttribute('aria-hidden','false');
    await expect(root.locator('[data-post-turn][aria-pressed=true]')).toHaveCount(1);
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed','false');
  }
  await pictures(root,'.spring-page [data-zoom]',6);
  await pictures(root,'.spring-avatars [data-zoom]',2);
  const sheet=await pictures(root,'.spring-print [data-zoom]',3);
  await enlarge(page,sheet.first());
  await pictures(root,'.spring-city [data-zoom]',3);
  for(const i of [1,2,0])await cue(root.locator('.spring-video'),i);
});
