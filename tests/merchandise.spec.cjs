const {test,expect}=require('@playwright/test');

for(const [width,path] of [[1440,'/projects/vniizht-merchandise/'],[320,'/projects/vniizht-merchandise/'],[390,'/en/projects/vniizht-merchandise/'],[880,'/#project/vniizht-merchandise']]){
 test('Merchandise chapters, product variants, light and image viewer at '+width,async({page})=>{
  test.setTimeout(60000);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.setViewportSize({width,height:width===390?844:900});
  await page.goto(path,{waitUntil:'domcontentloaded'});
  const root=page.locator('.gifts:visible');
  await expect(root).toBeVisible();
  for(const entry of await root.locator('.gift-links button').all()){
    await entry.click();
    const part=root.locator('[data-place-target="'+await entry.getAttribute('data-section')+'"]');
    await expect(part).toBeFocused();
    await expect(part).toBeInViewport();
  }
  for(const [sel,count] of [['.gift-covers',4],['.gift-faces',3],['.gift-case',3],['.gift-sleeves',3],['.gift-pin-study',2],['.gift-months',13]]){
    const panel=root.locator(sel),nav=panel.locator('[data-choice]');
    await expect(nav).toHaveCount(count);
    const images=new Set();
    for(let i=0;i<count;i++){
      await nav.nth(i).click();
      const im=panel.locator('.study-panel:visible img');
      await im.scrollIntoViewIfNeeded();
      await expect.poll(()=>im.evaluate(el=>el.naturalWidth)).toBeGreaterThan(150);
      images.add(await im.getAttribute('src'));
    }
    expect(images.size).toBe(count);
    await nav.last().press('Home');
    await expect(nav.first()).toHaveAttribute('aria-pressed','true');
  }
  const months=root.locator('.gift-months');
  await months.locator('[data-shift="-1"]').click();
  await expect(months.locator('[data-readout]')).toHaveText('13 / 13');
  await months.locator('[data-shift="1"]').click();
  await expect(months.locator('[data-readout]')).toHaveText('01 / 13');
  const pin=root.locator('.gift-pin-study .study-image:visible');
  await pin.click();
  await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',/gift-pins/);
  await page.keyboard.press('Escape');
  await expect(pin).toBeFocused();
  const mugs=root.locator('.gift-mugs');
  await expect(mugs.locator('video')).toHaveCount(1);
  const views=mugs.locator('[data-choice]');
  await expect(views).toHaveCount(3);
  await mugs.locator('.film-start:visible').click();
  const clip=mugs.locator('video:visible');
  await expect.poll(()=>clip.evaluate(v=>!v.paused&&v.currentTime>0)).toBe(true);
  const source=await clip.evaluate(v=>v.currentSrc);
  for(const [frame,angle,i] of [[31,90,1],[61,180,0],[91,270,1],[1,0,0]]){
    await mugs.locator('.gift-sides:visible [data-frame-to="'+frame+'"]').click();
    await mugs.locator('[data-choice]').nth(i).click();
    await expect.poll(()=>clip.evaluate(v=>!v.seeking&&v.readyState>=2&&v.paused?Math.floor(v.currentTime*24)+1:0)).toBe(frame);
    await expect(mugs.locator('[data-frame]:visible')).toHaveText(String(angle)+'°');
    await expect(mugs.locator('input:visible')).toHaveAttribute('aria-valuetext',String(angle)+'°');
    await expect(clip).toHaveCSS('object-fit','cover');
    await expect(clip).toHaveCSS('object-position',i?'100% 50%':/^0(?:px|%) 50%$/);
    const lights=await root.locator('.gift-sight').evaluateAll(masks=>masks.map(mask=>
      ['a','b','c','d'].map(name=>parseFloat(mask.style.getPropertyValue('--'+name)))));
    expect(lights).toHaveLength(2);
    for(const [a,b,c,d] of lights){
      expect(a).toBeLessThan(b);
      if(angle===270){
        expect(a).toBe(0);
        expect(b).toBeLessThan(c);
        expect(c).toBeLessThan(d);
        expect(d).toBe(100);
      }else if(angle===90)expect((a+b)/2).toBeCloseTo(50);
      else if(angle===180)expect(b).toBe(100);
      else expect(a).toBe(0);
    }
    await views.last().click();
    await expect(clip).toHaveCSS('object-fit','contain');
    await expect(mugs.locator('.gift-both')).toBeVisible();
    expect(await clip.evaluate(v=>v.currentSrc)).toBe(source);
    expect(await clip.evaluate(v=>Math.floor(v.currentTime*24)+1)).toBe(frame);
  }
  await mugs.locator('input:visible').press('End');
  await expect(mugs.locator('[data-frame]:visible')).toHaveText('357°');
  await mugs.locator('.gift-turn:visible button').click();
  await expect(mugs.locator('[data-frame]:visible')).toHaveText('0°');
  for(const plate of await root.locator('.gift-flat .study-image').all()){
    await plate.click();
    await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',/cup-layout-(black|white)\.webp/);
    await page.keyboard.press('Escape');
    await expect(plate).toBeFocused();
  }
  await root.locator('.gift-variants summary').press('Enter');
  const extras=root.locator('.gift-extras');
  const pairs=new Set();
  for(const choice of await extras.locator('[data-choice]').all()){
    await choice.click();
    for(const pic of await extras.locator('img:visible').all()){
      await pic.scrollIntoViewIfNeeded();
      await pic.evaluate(img=>img.decode());
      pairs.add(await pic.getAttribute('src'));
    }
  }
  expect(pairs.size).toBe(8);
  const lamp=root.locator('[role="switch"]');
  await expect(lamp).toBeChecked();
  for(const state of ['off','on']){
    await lamp.press('Space');
    const active=root.locator('.gift-chain button:visible');
    await expect(active).toHaveCount(1);
    await expect(active).toHaveAttribute('data-zoom',new RegExp('lights-'+state));
    await active.scrollIntoViewIfNeeded();
    await expect.poll(()=>active.locator('img').evaluate(el=>el.naturalWidth)).toBeGreaterThan(0);
    expect(await active.locator('img').evaluate(el=>el.currentSrc.includes('tall'))).toBe(width<=640);
    await active.click();
    await expect(page.locator('.folio-lightbox:visible .zoom-canvas img')).toHaveAttribute('src',new RegExp('lights-'+state));
    await page.keyboard.press('Escape');
    await expect(root).toBeVisible();
  }
  expect(errors).toEqual([]);
 });
}
