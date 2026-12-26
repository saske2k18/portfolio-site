const {test,expect}=require('@playwright/test');
const slug='moscow-3-architectural-visualization';
for(const [width,path] of [[1440,'/projects/'+slug+'/'],[320,'/projects/'+slug+'/'],[390,'/en/projects/'+slug+'/'],[860,'/#project/'+slug]]){
 test('Moscow-3 camera positions, retouch and view links at '+width,async({page})=>{
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.setViewportSize({width,height:width<600?844:930});
  await page.goto(path,{waitUntil:'domcontentloaded'});
  const district=page.locator('.district:visible');
  const map=district.locator('.district-sight');
  const points=map.locator('[data-choice]');
  await expect(points).toHaveCount(6);
  const pictures=new Set();
  for(let i=0;i<6;i++){
    const button=points.nth(i);
    if(i===2)await points.nth(1).press('ArrowRight');
    else await button.click();
    await expect(button).toHaveAttribute('aria-pressed','true');
    await expect(map.locator('[data-readout]')).toHaveText('0'+(i+1)+' / 06');
    const panel=map.locator('figure:visible');
    await expect(panel).toHaveAttribute('data-choice-panel',String(i));
    await panel.scrollIntoViewIfNeeded();
    const images=panel.locator('img');
    await expect(images).toHaveCount([1,4].includes(i)?1:2);
    for(const image of await images.all()){
      await image.evaluate(el=>el.decode());
      expect(await image.evaluate(el=>el.naturalWidth>=el.clientWidth-1)).toBe(true);
      pictures.add(await image.getAttribute('src'));
    }
    const slider=panel.getByRole('slider');
    if(await slider.count()){
      await slider.press('ArrowLeft');
      await expect(slider).toHaveValue('61');
      await slider.press('Home');
      await expect(slider).toHaveValue('0');
    }
    for(const zoom of await panel.locator('[data-zoom]').all()){
      await zoom.press('Enter');
      await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',await zoom.getAttribute('data-zoom'));
      await page.keyboard.press('Escape');
      await expect(zoom).toBeFocused();
    }
  }
  expect(pictures.size).toBe(10);
  await map.locator('[data-shift="1"]').click();
  await expect(points.first()).toHaveAttribute('aria-pressed','true');
  await points.first().press('End');
  await expect(points.last()).toBeFocused();
  const view=map.locator('.study-panels');
  for(const [type,clientX] of [['pointerdown',240],['pointerup',100]])
    await view.dispatchEvent(type,{isPrimary:true,pointerType:'touch',clientX,clientY:100});
  await expect(points.first()).toHaveAttribute('aria-pressed','true');
  for(const i of [1,2,0]){
    await district.locator('.district-links button').nth(i).click();
    const target=district.locator('[data-place-target="'+i+'"]');
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
 });
}
