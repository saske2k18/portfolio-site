const {test,expect}=require('@playwright/test');

for(const [width,base] of [[390,''],[651,'/en'],[1280,'']]){
  test('Archive headers adapt to the selected category at '+width,async({page})=>{
    await page.setViewportSize({width,height:900});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(base+'/');
    const archive=page.locator('.work-list');
    for(const category of ['all','print','3d','motion','ui-ux','all']){
      const current=page.locator('[data-project-filter="'+category+'"]');
      if(!await current.isVisible())await page.locator('.nav-toggle').click();
      await current.click();
      await expect(current).toHaveAttribute('aria-pressed','true');
      const info=await archive.evaluate(list=>{
        const area=list.getBoundingClientRect();
        const headers=[],rows=new Map();
        for(const tile of list.querySelectorAll('article:not([hidden])')){
          const {x,y,width,height}=tile.querySelector('.work-cover').getBoundingClientRect();
          rows.set(y,(rows.get(y)||0)+1);
          if(width>.95*area.width&&innerWidth>650){
            const copy=[...tile.querySelectorAll('h3,p,.work-label span')].map(e=>e.getBoundingClientRect());
            const onSky=copy.every(r=>r.x>x&&r.right<x+.5*width&&r.top>y&&r.bottom<y+height);
            headers.push({id:tile.id,onSky});
          }
        }
        return {headers,rows:[...rows.values()]};
      });
      const headers={all:['railway-scenes','social-graphics'],motion:['spring-greetings'],'3d':['railway-scenes']};
      const expected=width>650&&headers[category]||[];
      expect(info.headers).toEqual(expected.map(id=>({id:'work-'+id,onSky:true})));
      const source=page.locator('#work-spring-greetings source');
      await expect(source).toHaveAttribute('media',category==='motion'?'(min-width:651px)':'not all');
      if(width>650)expect(info.rows.filter(n=>n===1)).toHaveLength(info.headers.length);
      else expect(info.rows.every(n=>n===1)).toBe(true);
    }
    // The first spread follows two complete rows. Keep this reading order
    // on narrow screens, where the panoramas are ordinary single tiles.
    const allTiles=archive.locator('article:not([hidden])');
    await expect(allTiles.nth(4)).toHaveAttribute('id','work-railway-scenes');
    await expect(allTiles.nth(5)).toHaveAttribute('id','work-spring-greetings');
    await expect(allTiles.nth(15)).toHaveAttribute('id','work-social-graphics');
    const card=page.locator('#work-railway-scenes');
    await card.scrollIntoViewIfNeeded();
    const thumbnail=card.locator('img');
    // Firefox queues the lazy request after scrolling a filtered tile into view.
    await expect.poll(()=>thumbnail.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
    const actual=await thumbnail.evaluate(async img=>{await img.decode();return img.currentSrc});
    expect(actual).toContain(width>650?'rail-platform-banner':'railway');
    const issue=page.locator('#work-railway-innovations a');
    await issue.click();
    await expect(page.locator('#project-modal [data-project="railway-innovations"]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(issue).toBeFocused();
  });
}
