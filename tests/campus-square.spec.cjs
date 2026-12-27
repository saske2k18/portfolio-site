const {test,expect}=require('@playwright/test');

async function exactCrop(wrapper,expected){
  const art=wrapper.locator('img');
  await art.scrollIntoViewIfNeeded();
  await art.evaluate(img=>img.decode());
  const bounds=await wrapper.evaluate(el=>{
    const a=el.getBoundingClientRect(),b=el.querySelector('img').getBoundingClientRect();
    return [2400*(a.x-b.x)/b.width,1080*(a.y-b.y)/b.height,2400*a.width/b.width,1080*a.height/b.height];
  });
  for(const [i,n] of bounds.entries())expect(Math.abs(n-expected[i])).toBeLessThan(1.6);
}

for(const [width,base] of [[320,''],[390,'/en'],[880,'modal'],[1440,'']]){
  test('Four square studies keep a fixed camera and a 2x crop at '+width,async({page})=>{
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.setViewportSize({width,height:width<600?844:930});
    const modal=base==='modal';
    await page.goto(modal?'/#project/vniizht-website/square-details':base+'/projects/vniizht-website/#campus-map');
    if(!modal)await page.locator('#campus-map .campus-season').click();
    const area=page.locator('#square-details:visible');
    await expect(area.locator('h2')).toBeInViewport();
    await expect(page.locator('.folio-bar [lang]:visible')).toHaveAttribute('href',/vniizht-website\/#square-details$/);
    const buttons=area.locator('[data-choice]');
    const lens=area.locator('input');
    const full=area.locator('.study-image:visible');
    const thumbs=area.locator('.square-cut');
    await expect(thumbs).toHaveCount(4);
    if(width>=1000){
      const first=await thumbs.first().boundingBox(),wide=await full.boundingBox();
      expect(Math.abs(first.y-wide.y)).toBeLessThan(1);
    }
    for(const i of [0,1,2,3]){
      if(i)await buttons.nth(i-1).press('ArrowRight');
      await expect(buttons.nth(i)).toHaveAttribute('aria-pressed','true');
      await exactCrop(thumbs.nth(i),[1040,375,840,525]);
      const url=await full.getAttribute('data-zoom');
      expect(url).toMatch(new RegExp('-map-square-'+['sand','grey','flowers','monument'][i]+'\\.webp$'));
      await expect(thumbs.nth(i).locator('img')).toHaveAttribute('src',url);
      await expect(full.locator('img')).toHaveAttribute('src',url);
      if(!i){
        await exactCrop(full,[0,0,2400,1080]);
        await lens.press('Space');
      }
      await expect(lens).toBeChecked();
      await exactCrop(full,[870,362,1200,540]);
      await full.click();
      const art=page.locator('.folio-lightbox:visible img');
      await expect(art).toHaveAttribute('src',url);
      await art.evaluate(im=>im.decode());
      await page.keyboard.press('Escape');
      await expect(full).toBeFocused();
    }
    await lens.uncheck();
    await exactCrop(full,[0,0,2400,1080]);
    await expect(area.locator('.campus-season')).toHaveAttribute('href',/projects\/winter-identity\/$/);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
}
