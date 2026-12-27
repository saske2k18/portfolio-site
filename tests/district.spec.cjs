const {review, enlarge, pictures, jump, expect} = require('./case-review.cjs');

review('moscow-3-architectural-visualization','Six accurate camera positions, four pairs and the sunset series',async({root,page,modal,item})=>{
  const pins=root.locator('.district-plan [data-choice]');
  const locations=item.blocks[4].assets.slice(1);
  await expect(pins).toHaveCount(6);
  for(const [i,a] of locations.entries()){
    const pin=pins.nth(i);
    await pin.click();
    expect(await pin.evaluate(el=>['--dx','--dy','--direction','--angle'].map(k=>parseFloat(el.style.getPropertyValue(k))))).toEqual([a.x,a.y,a.bearing,a.angle]);
    const proof=root.locator('.district-pair:visible [data-zoom]');
    await expect(proof).toHaveCount([2,1,2,2,1,2][i]);
    await expect(proof.first()).toHaveAttribute('data-zoom',a.src);
  }
  await pins.last().press('Home');
  await expect(pins.first()).toBeFocused();
  await expect(root.locator('.district-pair:visible [data-zoom]')).toHaveCount(2);
  const dusk=await jump(page,root.locator('a[href="#site-4"]'),'site-4',modal);
  const late=await pictures(dusk,'[data-zoom]',4);
  await enlarge(page,late.first());
  await expect(dusk.locator('a')).toHaveAttribute('href',/\/presentation-design\/#slides-district$/);
});
