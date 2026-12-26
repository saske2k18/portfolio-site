const {test,expect}=require('@playwright/test');

for(const [width,base]of [[320,''],[390,'/en'],[820,'modal'],[1440,'']]){
  test('Station renders stay registered with all three Figma layouts at '+width,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    page.on('response',resp=>{if(resp.status()>=400)issues.push(resp.url())});
    await page.setViewportSize({width,height:width<600?844:930});
    const modal=base==='modal';
    await page.goto(modal?'/#project/railway-scenes':base+'/projects/railway-scenes/');
    const section=page.locator('#platform-layout:visible');
    await page.locator('.railway .folio-intro a[href$="#platform-layout"]').click();
    await expect(section.locator('h2')).toBeInViewport();
    await expect(page).toHaveURL(modal?/#project\/railway-scenes\/platform-layout$/:/#platform-layout$/);
    const mode=k=>section.locator('input[value="'+k+'"]');
    const posters=section.locator('.platform-frame');
    const geometry=()=>posters.evaluateAll(els=>els.map(el=>{
      const outer=el.getBoundingClientRect();
      const visible=[...el.querySelectorAll('button')].filter(e=>e.getClientRects().length);
      return {
        top:Math.round(outer.top-el.closest('section').getBoundingClientRect().top),
        width:outer.width,height:outer.height,
        visible:visible.map(b=>b.dataset.zoom),
        fits:visible.every(b=>{
          const rect=b.getBoundingClientRect();
          return ['top','left','width','height'].every(n=>Math.abs(outer[n]-rect[n])<1);
        }),
        // Round the difference, not both screen positions. Firefox stores these as floats.
        caption:Math.round((el.nextElementSibling.querySelector('p').getBoundingClientRect().top-outer.bottom)*100)/100
      };
    }));
    const first=await geometry();
    await expect(mode('art')).toBeChecked();
    expect(first).toHaveLength(3);
    const sources=['layout','preview','banner'];
    const frames=[[684,648],[1416,552],[1665,552]];
    const rendered=[[0,-13,771],[673,-165.65625,852],[741,-258.9978,924]];
    for(const [i,item]of first.entries()){
      expect(item.fits).toBe(true);
      expect(item.visible).toHaveLength(1);
      expect(item.visible[0]).toContain('rail-platform-'+sources[i]);
      expect(item.caption).toBeGreaterThan(9);
      expect(item.width/item.height).toBeCloseTo(frames[i][0]/frames[i][1],2);
    }
    const zoom=async btn=>{
      const link=await btn.getAttribute('data-zoom');
      await btn.click();
      const im=page.locator('.folio-lightbox:visible img');
      await expect(im).toHaveAttribute('src',link);
      await im.evaluate(img=>img.decode());
      await page.keyboard.press('Escape');
      await expect(btn).toBeFocused();
    };
    await zoom(posters.last().locator('button:visible'));
    await mode('art').press('ArrowLeft');
    await expect(mode('render')).toBeChecked();
    await expect(section.locator('.platform-raw:visible')).toHaveCount(3);
    const raw=await geometry();
    for(const [i,frame]of raw.entries()){
      expect(frame.visible).toHaveLength(1);
      expect(frame.visible[0]).toContain(i?'rail-salmon.webp':'rail-platform.webp');
      expect(frame.fits).toBe(true);
      expect(frame.top).toEqual(first[i].top);
      const photo=posters.nth(i).locator('.platform-raw i img');
      await photo.scrollIntoViewIfNeeded();
      await photo.evaluate(im=>im.decode());
      await expect(photo).toHaveCSS('object-fit','contain');
      const [x,y,size]=rendered[i],[w,h]=frames[i];
      const art=await photo.evaluate(img=>{
        const outer=img.closest('.platform-frame').getBoundingClientRect();
        const rect=img.getBoundingClientRect();
        return [(rect.left-outer.left)/outer.width,(rect.top-outer.top)/outer.height,rect.width/outer.width,rect.height/outer.height];
      });
      for(const [j,value]of [x/w,y/h,size/w,size/h].entries())expect(art[j]).toBeCloseTo(value,3);
    }
    await zoom(posters.first().locator('.platform-raw'));
    await mode('grid').check();
    await expect(section.locator('.platform-measure:visible')).toHaveCount(3);
    await expect(section.locator('.platform-type:visible')).toHaveCount(2);
    await expect(section.locator('.platform-clear:visible')).toHaveCount(1);
    expect(await geometry()).toEqual(first);
    await expect(section.locator('.platform-measure').nth(1)).toContainText('321 px');
    await mode('grid').press('ArrowLeft');
    await expect(mode('art')).toBeChecked();
    await expect(section.locator('.platform-measure:visible')).toHaveCount(0);
    expect(await geometry()).toEqual(first);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
    expect(issues).toEqual([]);
  });
}
