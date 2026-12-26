const {test,expect}=require('@playwright/test');
for(const [width,path] of [[1440,'/projects/winter-identity/'],[320,'/projects/winter-identity/'],[390,'/en/projects/winter-identity/'],[870,'/#project/winter-identity']]){
 test('Seasonal map, colour families, overlays and links at '+width,async({page})=>{
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.setViewportSize({width,height:width<600?844:930});
  await page.goto(path,{waitUntil:'domcontentloaded'});
  const root=page.locator('.frost:visible');
  await expect(root).toBeVisible();
  const map=root.locator('.frost-panorama');
  const choose=map.locator('[data-choice]');
  await expect(choose).toHaveCount(3);
  const pictures=new Set();
  const slider=map.locator('input:visible');
  await slider.press('ArrowRight');
  for(const n of [1,0,2]){
    await choose.nth(n).click();
    await expect(slider).toHaveValue('22');
    await expect(map.locator('.study-compare:visible')).toHaveCSS('--split','22%');
    const winter=map.locator('.compare-links:visible button').last();
    await winter.click();
    await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',await winter.getAttribute('data-zoom'));
    await page.keyboard.press('Escape');
    await expect(winter).toBeFocused();
    pictures.add(await winter.getAttribute('data-zoom'));
  }
  expect(pictures.size).toBe(3);
  const palette=root.locator('.frost-palette');
  const guide=palette.locator('.frost-guide');
  await guide.click();
  const themes=palette.locator('[data-choice]');
  for(const n of [1,2,0]){
    await themes.nth(n).click();
    await expect(root).toHaveAttribute('data-tone',String(n));
    await expect(palette.locator('figure > div > i:visible')).toHaveCount(4);
    const images=palette.locator('img:visible');
    await expect(images).toHaveCount(7);
    for(const pic of await images.all()){
      await pic.scrollIntoViewIfNeeded();
      await pic.evaluate(im=>im.decode());
      pictures.add(await pic.getAttribute('src'));
    }
    await expect(themes.nth(n)).toBeInViewport();
    const stage=palette.locator('.frost-post:visible .study-image');
    await stage.click();
    await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',await stage.getAttribute('data-zoom'));
    await page.keyboard.press('Escape');
    await expect(stage).toBeFocused();
  }
  expect(pictures.size).toBe(22);
  await guide.press('Space');
  await expect(palette.locator('figure > div > i:visible')).toHaveCount(0);
  await themes.first().press('ArrowLeft');
  await expect(themes.last()).toBeFocused();
  for(const target of ['vniizht-website','exhibition-design']){
    const anchor=root.locator('a[href*="'+target+'"]:visible');
    await expect(anchor).toHaveAttribute('href',(path.startsWith('/en')?'/en':'')+'/projects/'+target+'/');
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
 });
}
