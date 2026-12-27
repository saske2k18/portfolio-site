const {review, enlarge, pictures, cue, expect} = require('./case-review.cjs');

review('exhibition-design','The new stand study keeps both original plans, nine timeline cues and the invitation',async({root,page,item})=>{
  await expect(root.locator('.expo-render img')).toHaveAttribute('src',item.coverImage);
  await expect(root.locator('.expo-render figcaption')).toContainText(/портфолио|portfolio/i);
  const layouts=root.locator('.expo-version');
  await expect(layouts).toHaveCount(2);
  for(let i=0;i<2;i++){
    const views=await pictures(layouts.nth(i),'[data-zoom]',4);
    await expect(views.first()).toHaveAttribute('data-zoom',item.blocks[0].assets[i*4+3].src);
    await enlarge(page,views.nth(i+1));
  }
  const years=root.locator('.expo-ribbon [data-cue-player]');
  await expect(years.locator('[data-cue]')).toHaveCount(9);
  for(const n of [0,4,8,2]) await cue(years,n);
  const invitation=root.locator('.expo-invite video');
  await expect(invitation).toHaveJSProperty('controls',true);
  await invitation.scrollIntoViewIfNeeded();
  await invitation.evaluate(el=>el.play());
  await expect.poll(()=>invitation.evaluate(el=>el.currentTime)).toBeGreaterThan(0);
  expect(await invitation.evaluate(v=>v.videoHeight>v.videoWidth)).toBe(true);
  await invitation.evaluate(el=>el.pause());
  await expect(root.locator('.expo-lockup video')).toHaveCount(2);
});
