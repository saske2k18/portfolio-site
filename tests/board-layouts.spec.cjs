const {test,expect}=require('@playwright/test');

async function zoom(page,button){
  const source=await button.getAttribute('data-zoom');
  await button.click();
  const view=page.locator('.folio-lightbox:visible img');
  await expect(view).toHaveAttribute('src',source);
  await view.evaluate(image=>image.decode());
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
}

for(const [width,base]of [[320,''],[390,'/en'],[880,'modal'],[1440,'']]){
  test('Figma formats, headline registration, composition and post at '+width,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    page.on('response',r=>{if(r.status()>=400)issues.push(r.url())});
    await page.setViewportSize({width,height:width<600?844:930});
    await page.emulateMedia({reducedMotion:'reduce'});
    const modal=base==='modal';
    await page.goto(modal?'/#project/social-graphics/headline-grid':base+'/projects/social-graphics/');
    if(!modal)await page.locator('.feed-sheet-link').click();
    await expect(page).toHaveURL(/headline-grid$/);
    const proof=page.locator('#headline-grid:visible');
    await expect(proof.locator('h2')).toBeInViewport();
    const toggle=proof.locator('[data-feed-lines]');
    const tabs=proof.locator('[data-choice]');
    const selected=proof.locator('[data-choice-panel]:not([hidden])');
    const distinct=new Set();
    await expect(tabs).toHaveCount(5);
    await toggle.press('Space');
    for(const [i,[count,w,h]]of [[3,684,552],[3,1416,552],[3,1665,552],[2,1080,1920]].entries()){
      if(i)await tabs.nth(i-1).press('ArrowRight');
      await expect(tabs.nth(i)).toHaveAttribute('aria-pressed','true');
      await expect(selected.locator('.feed-guides:visible')).toHaveCount(count);
      const posts=selected.locator('[data-zoom]');
      await expect(posts).toHaveCount(count);
      for(const post of await posts.all()){
        const {height,width}=await post.boundingBox();
        expect(Math.abs(width/height-w/h)).toBeLessThan(.015);
        distinct.add(await post.getAttribute('data-zoom'));
      }
      if(!i){
        const measures=await selected.locator('.feed-guides').evaluateAll(all=>all.map(el=>{
          const rect=el.getBoundingClientRect();
          const line=el.querySelector('i').getBoundingClientRect();
          return [Math.round(parseFloat(getComputedStyle(el,'::before').left)/rect.width*684),
                  Math.round((line.top-rect.top)/rect.height*552),Math.round(line.height/rect.height*552)];
        }));
        expect(measures).toEqual([[55,52,68],[55,56,100],[55,45,155]]);
      }
      await zoom(page,posts.last());
    }
    expect(distinct.size).toBe(11);
    await tabs.nth(3).press('End');
    const split=selected.locator('.compare-stack input');
    for(const [key,value]of [['Home',0],['End',100]]){
      await split.press(key);
      await expect(split).toHaveValue(String(value));
      await expect(selected.locator('.study-compare')).toHaveCSS('--split',value+'%');
    }
    const versions=selected.locator('.compare-links button');
    expect(distinct.has(await versions.last().getAttribute('data-zoom'))).toBe(true);
    expect(distinct.has(await versions.first().getAttribute('data-zoom'))).toBe(false);
    await zoom(page,versions.first());
    await tabs.last().press('Home');
    await expect(tabs.first()).toBeFocused();
    await page.locator('#format-transport:visible').click();
    await page.locator('.feed-other[href$="#transport-layers"]:visible').click();
    const layer=page.locator('#transport-layers:visible');
    await expect(layer.locator('h2')).toBeInViewport();
    await expect(page).toHaveURL(modal?/#project\/social-graphics\/transport-layers$/:/#transport-layers$/);
    if(modal){
      await expect(layer).toBeFocused();
      await page.reload();
      await expect(layer.locator('h2')).toBeInViewport();
      await expect(layer).toBeFocused();
      await expect(page.locator('.case-root:visible .folio-bar a[lang]')).toHaveAttribute('href',/#transport-layers$/);
    }
    await expect(layer.locator('.feed-mixture p')).toContainText('ChatGPT');
    const slider=layer.locator('[data-layer-mix]');
    const art=layer.locator('.feed-layout');
    const stops=layer.locator('[data-layer-stop]');
    await slider.press('Home');
    await expect(stops.first()).toHaveAttribute('aria-pressed','true');
    await expect(art.locator('img')).toHaveCount(4);
    await art.evaluate(el=>Promise.all([...el.querySelectorAll('img')].map(im=>im.decode())));
    const positions=()=>art.evaluate(el=>{
      const r=el.getBoundingClientRect();
      return [...el.querySelectorAll('.feed-part')].map(child=>{
        const c=child.getBoundingClientRect();
        return [(c.left-r.left)/r.width*684,(c.top-r.top)/r.height*552,c.width/r.width*684,c.height/r.height*552].map(Math.round);
      });
    });
    expect((await positions())[1]).toEqual([0,105,358,187]);
    await stops.nth(1).click();
    await expect(slider).toHaveValue('50');
    const [bus,train,plane]=await positions();
    expect(bus).toEqual([86,271,230,159]);
    expect(Math.abs(train[0]-146.5)).toBeLessThan(1);
    expect(train.slice(1)).toEqual([216,620,325]);
    expect(plane).toEqual([430,52,167,96]);
    await slider.press('End');
    await expect(stops.last()).toHaveAttribute('aria-pressed','true');
    await expect(art.locator(':scope > img')).toHaveCSS('opacity','1');
    await slider.press('ArrowLeft');
    await expect(art.locator(':scope > img')).toHaveCSS('opacity','0.98');
    await stops.first().click();
    await expect(art.locator(':scope > img')).toHaveCSS('opacity','0');
    await zoom(page,layer.locator('[data-zoom]'));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
    expect(issues).toEqual([]);
  });
}
