const {review, enlarge, expect} = require('./case-review.cjs');

review('vniizht-website','Six campus locations, train and ten timeline images',async({root,item,page})=>{
  const pins=root.locator('.campus-pin');
  await expect(pins).toHaveCount(6);
  for(let i=0;i<6;i++) {
    await pins.nth(i).click();
    await expect(root.locator('[data-map-label]:visible')).toHaveAttribute('data-map-label',String(i));
    await expect(root.locator('.campus-change:visible')).toHaveAttribute('data-choice-panel',String(i));
    await expect(pins.nth(i)).toHaveAttribute('aria-pressed','true');
  }
  await pins.last().press('ArrowRight');
  await expect(pins.first()).toBeFocused();
  const train=root.locator('.campus-train');
  const stops=new Set();
  for(let i=0;i<3;i++){
    await root.locator('[data-drive]').click();
    stops.add(await train.evaluate(el=>getComputedStyle(el).transform));
  }
  expect(stops.size).toBe(3);
  const years=root.locator('.campus-years [data-choice]');
  await expect(years).toHaveCount(10);
  for(const [i,a] of item.blocks[3].assets.entries()){
    await years.nth(i).click();
    await expect(root.locator('.campus-years [data-zoom]:visible')).toHaveAttribute('data-zoom',a.src);
  }
  await enlarge(page,root.locator('.campus-years [data-zoom]:visible'));
  await years.last().press('Home');
  await expect(years.first()).toBeFocused();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await root.locator('[data-drive]').click();
  await expect.poll(()=>train.evaluate(e=>e.getAnimations().length)).toBeGreaterThan(0);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect.poll(()=>train.evaluate(e=>e.getAnimations().length)).toBe(0);
});
