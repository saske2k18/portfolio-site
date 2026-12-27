const {test,expect}=require('@playwright/test');
for(const [width,path] of [[1440,'/projects/exhibition-design/'],[320,'/projects/exhibition-design/'],[390,'/en/projects/exhibition-design/'],[850,'/#project/exhibition-design']]){
 test('Exhibition map cutaway, focus area and magnifier at '+width,async({page})=>{
  const issues=[];
  page.on('pageerror',err=>issues.push(err.message));
  await page.setViewportSize({width,height:width<600?844:930});
  await page.goto(path,{waitUntil:'domcontentloaded'});
  const park=page.locator('.expo-park:visible');
  await expect(park).toBeVisible();
  const zone=park.locator('[data-park-zone]');
  await expect(zone).toHaveCount(4);
  const lens=park.locator('.expo-park-lens');
  const mode=park.locator('[data-park-face]');
  await expect(mode.last()).toHaveAttribute('aria-pressed','true');
  await expect(lens.locator('[data-park-view]:visible')).toHaveAttribute('data-park-view','1');
  await expect(park.locator('.expo-park-image [data-park-view]:visible')).toHaveAttribute('data-park-view','1');
  await expect(park.locator('button[data-park-view]:visible')).toHaveAttribute('data-park-view','1');
  for(let i=0;i<4;i++){
    await zone.nth(i).click();
    const [x,y,w]=(await zone.nth(i).getAttribute('data-rect')).split(' ').map(Number);
    for(const j of [0,1]){
      await mode.nth(j).click();
      await expect(zone.nth(i)).toHaveAttribute('aria-pressed','true');
      await expect(park.locator('[data-park-info]:visible')).toHaveAttribute('data-park-info',String(i));
      const layer=lens.locator('[data-park-view]:visible');
      await expect(layer).toHaveAttribute('data-park-view',String(j));
      const image=layer.locator('img');
      await image.evaluate(el=>el.decode());
      const a=await lens.boundingBox(),b=await image.boundingBox();
      expect(Math.abs(a.x-b.x-b.width*x/2400)).toBeLessThan(1);
      expect(Math.abs(a.y-b.y-b.height*y/1080)).toBeLessThan(1);
      expect(Math.abs(b.width*w/2400-a.width)).toBeLessThan(1);
    }
  }
  await zone.last().press('ArrowRight');
  await expect(zone.first()).toBeFocused();
  for(const n of [1,0]){
    await mode.nth(n).click();
    const zoom=park.locator('[data-zoom]:visible');
    await zoom.click();
    await expect(page.locator('.folio-lightbox:visible img')).toHaveAttribute('src',await zoom.getAttribute('data-zoom'));
    await page.keyboard.press('Escape');
    await expect(zoom).toBeFocused();
  }
  expect(await park.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
  await park.locator('.expo-park-link').click();
  await expect(page).toHaveURL(/vniizht-website/);
  expect(issues).toEqual([]);
 });
}
