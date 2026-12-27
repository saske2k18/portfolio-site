const {review, enlarge, pictures, expect} = require('./case-review.cjs');

review('railway-dictionary','Six independent word reveals, films and the two Crocodile edits',async({root,page})=>{
  const cards=root.locator('.lex-card');
  await expect(cards).toHaveCount(6);
  for(const [i,card] of (await cards.all()).entries()){
    const show=card.locator('.lex-reveal');
    const movie=card.locator('video');
    await expect(show).toHaveAttribute('aria-controls','answer-'+(i+1));
    await expect(card.locator('[data-face="question"]')).toBeVisible();
    await show.press('Enter');
    await expect(show).toHaveAttribute('aria-expanded','true');
    await expect(card.locator('.lex-solution')).toBeVisible();
    await expect(root.locator('.lex-solution:visible')).toHaveCount(1);
    if(!i)await enlarge(page,card.locator('[data-face="answer"] [data-zoom]'));
    await show.click();
    await expect(card.locator('[data-face="question"]')).toBeVisible();
    if([0,5].includes(i)){
      await card.locator('.lex-play').click();
      await expect.poll(()=>movie.evaluate(v=>!v.paused&&v.currentTime>0)).toBe(true);
      await show.click();
      await expect(movie).toHaveJSProperty('paused',true);
      await expect(movie).toBeHidden();
      await show.click();
    }
  }
  await pictures(root,'.lex-timing [data-zoom]',4);
  await expect(root.locator('.lex-ratio video')).toHaveCount(2);
  await enlarge(page,root.locator('.lex-ratio [data-zoom]').last());
});
