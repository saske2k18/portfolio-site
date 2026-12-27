const {test,expect}=require('@playwright/test');

for(const [width,locale,modal] of [[320,'',false],[390,'/en',false],[880,'',true],[1440,'/en',false]]){
  test('Cab masks, clean layouts and the anniversary outline at '+width, async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    page.on('response',resp=>{if(resp.status()>=400)issues.push(resp.status()+' '+resp.url())});
    await page.setViewportSize({width,height:width<600?844:930});
    const url=locale+(modal?'/#project/social-graphics/':'/projects/social-graphics/#');
    await page.goto(url+'cab-framing');
    const section=page.locator('#cab-framing:visible');
    await expect(section.locator('h2')).toBeInViewport();
    const item=section.locator('.cab-pair:visible');
    const button=n=>section.locator('[data-choice="'+n+'"]');
    await expect(button(1)).toHaveAttribute('aria-pressed','true');
    for(const i of [1,2,0]){
      if(i===2)await button(1).press('ArrowRight');
      if(!i)await button(2).press('Home');
      await expect(button(i)).toHaveAttribute('aria-pressed','true');
      const crop=item.locator('.cab-grid');
      const source=crop.locator('img');
      await source.scrollIntoViewIfNeeded();
      await source.evaluate(el=>el.decode());
      await expect(source).toHaveAttribute('src',/driver-console/);
      const size=await source.boundingBox();
      const svg=await crop.locator('svg').boundingBox();
      for(const field of ['width','height','x','y'])expect(Math.abs(size[field]-svg[field])).toBeLessThan(1.1);
      expect(Math.abs(size.width*369/661-size.height)).toBeLessThan(1);
      if(i===1){
        const mask=crop.locator('.cab-cut ellipse');
        for(const [key,value] of Object.entries({cx:243,cy:251.5,rx:402,ry:260.5})){
          await expect(mask).toHaveAttribute(key,String(value));
        }
      }else{
        const rect=crop.locator('.cab-cut rect');
        const edge=await rect.evaluate(el=>el.getBBox().x+el.getBBox().width);
        expect(Math.round(edge)).toBe(i===0?513:530);
      }
      const open=item.locator('.study-image');
      await expect(open).toHaveAttribute('data-zoom',new RegExp(['driver-post','driver-preview','driver-header'][i]));
      await open.click();
      const zoom=page.locator('.folio-lightbox:visible img');
      await expect(zoom).toHaveAttribute('src',await open.getAttribute('data-zoom'));
      await zoom.evaluate(img=>img.decode());
      const ratio=await zoom.evaluate(img=>img.naturalWidth/img.naturalHeight);
      expect(Math.abs(ratio-[684,1416,1665][i]/552)).toBeLessThan(.003);
      await page.keyboard.press('Escape');
      await expect(open).toBeFocused();
    }
    const group=page.locator('.feed-composition:visible');
    await group.locator('#format-opzt').click();
    const toggle=group.locator('[data-rocket-trace]');
    await toggle.check();
    const lines=group.locator('.feed-outline:visible');
    await expect(lines).toHaveCount(3);
    await expect(lines.locator('img').first()).toHaveAttribute('src',/industry-contour/);
    const spans=async()=>lines.locator('.feed-ruler').evaluateAll(nodes=>nodes.map(el=>parseInt(el.textContent,10)));
    expect(await spans()).toEqual([69,44,34]);
    await group.locator('[data-feed-trim]').check();
    expect(await spans()).toEqual([78,44,34]);
    for(const line of await lines.all()){
      const a=await line.boundingBox(),b=await line.locator('.feed-ruler').boundingBox();
      expect(b.x).toBeGreaterThanOrEqual(a.x-1);
      expect(b.x+b.width).toBeLessThanOrEqual(a.x+a.width+1);
      expect(b.y).toBeGreaterThanOrEqual(a.y);
      expect(await line.locator('.feed-ruler').evaluate(r=>r.scrollWidth-r.clientWidth)).toBeLessThanOrEqual(1);
    }
    await group.locator('#format-science').click();
    await expect(toggle).toBeHidden();
    await expect(lines).toHaveCount(0);
    expect(await section.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
    expect(issues).toEqual([]);
  });
}
