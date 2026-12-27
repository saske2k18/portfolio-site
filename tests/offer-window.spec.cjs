const {test,expect}=require('@playwright/test');

for(const [width,base] of [[320,''],[390,'/en'],[861,'modal'],[1440,'']]){
  test('Coupon rules, channel crop and all 21 post designs at '+width,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    page.on('response',resp=>{if(resp.status()>=400)issues.push([resp.status(),resp.url()])});
    await page.setViewportSize({width,height:width<600?844:930});
    await page.emulateMedia({reducedMotion:'reduce'});
    const modal=base==='modal';
    await page.goto(modal?'/#project/discount-finder/channel-window':base+'/projects/discount-finder/#channel-window');
    const art=page.locator('#channel-window:visible');
    await expect(art.locator('h2')).toBeInViewport();
    const slider=art.locator('#channel-width');
    await art.locator('.offer-strip').scrollIntoViewIfNeeded();
    const artwork=art.locator('img');
    await expect.poll(()=>artwork.evaluateAll(all=>all.length>0&&all.every(el=>el.complete&&el.naturalWidth>0))).toBe(true);
    await artwork.evaluateAll(all=>Promise.all(all.map(el=>el.decode())));
    const active=art.locator('[aria-pressed=true]');
    const language=base==='/en'?'en':'ru';
    const labels=language==='en'?['left edge','mark fits','perforations are outside','coming into view','both notches']:['первая буква названия','Справа уже виден','за кадром','появляются','обе линии отрыва'];
    const verify=async(w,effect)=>{
      await expect(slider).toHaveValue(String(w));
      await expect(art.locator('output')).toHaveText(w+' px');
      await expect(art.locator('[data-frame-effect]')).toContainText(labels[effect]);
      const crops=await art.evaluate(el=>{
        const coords=(img,box)=>{
          const a=el.querySelector(img).getBoundingClientRect(),b=el.querySelector(box).getBoundingClientRect();
          return [2560*(b.left-a.left)/a.width,1440*(b.top-a.top)/a.height,2560*b.width/a.width,1440*b.height/a.height];
        };
        return [coords('.offer-banner img','.offer-banner>span'),coords('.offer-strip img','.offer-strip')];
      });
      const expected=[(2560-w)/2,508,w,424];
      for(const row of crops)row.forEach((v,i)=>expect(Math.abs(v-expected[i])).toBeLessThan(3));
    };
    await verify(1546,2);
    await slider.press('Home');
    await verify(1280,0);
    for(const [w,effect] of [[1330,0],[1332,1],[1378,1],[1380,2],[1828,2],[1830,3],[2036,4]]){
      await slider.evaluate((range,n)=>{range.value=n;range.dispatchEvent(new Event('input',{bubbles:true}))},w);
      await verify(w,effect);
      await expect(active).toHaveCount(0);
    }
    await slider.press('End');
    await verify(2560,4);
    await art.locator('[data-window-width="1546"]').click();
    await expect(active).toHaveText('1546 px');
    await verify(1546,2);
    const full=art.locator('.study-image');
    await full.click();
    const pic=page.locator('.folio-lightbox:visible img');
    await expect(pic).toHaveAttribute('src',/code-banner\.webp/);
    await pic.evaluate(img=>img.decode());
    await page.keyboard.press('Escape');
    await expect(full).toBeFocused();
    await page.locator('.offer-try:visible').click();
    await expect(page).toHaveURL(/offer-check$/);
    const trial=page.locator('#offer-check:visible');
    await expect(trial.locator('h2')).toBeInViewport();
    const total=trial.locator('[data-total]');
    await expect(total).toContainText('600');
    await trial.locator('[data-order="repeat"]').click();
    await expect(total).toContainText('900');
    await trial.locator('input').press('Home');
    await trial.locator('[data-order="first"]').click();
    await expect(total).toContainText('100');
    await expect(trial.locator('[data-reason]')).toContainText('500');
    const cards=page.locator('.offer-template:visible');
    await expect(cards.locator('[data-choice]')).toHaveCount(21);
    await cards.scrollIntoViewIfNeeded();
    const image=cards.locator('.study-image:visible img');
    const sources=new Set();
    for(let i=0;i<21;i++){
      await expect(cards.locator('[data-readout]')).toHaveText(String(i+1).padStart(2,'0')+' / 21');
      await image.scrollIntoViewIfNeeded();
      await expect.poll(()=>image.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
      sources.add(await image.getAttribute('src'));
      await cards.locator('[data-shift="1"]').click();
    }
    expect(sources.size).toBe(21);
    await expect(cards.locator('[data-readout]')).toHaveText('01 / 21');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
    expect(issues).toEqual([]);
  });
}

for(const [width,lang] of [[390,'/en'],[1440,'']]){
  test('Castle cover, room switches and both puzzle rings at '+width,async({page})=>{
    await page.setViewportSize({width,height:900});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(lang+'/');
    const cover=page.locator('#work-castle-puzzle');
    await expect(cover.locator('img')).toHaveAttribute('src',/last-room\.webp/);
    await cover.locator('a').click();
    const route=page.locator('.castle-route:visible');
    for(const n of [3,0,2,1]){
      await route.locator('[data-place="'+n+'"]').click();
      await expect(route.locator('[data-choice="'+n+'"]')).toHaveAttribute('aria-pressed','true');
      await expect(route.locator('.castle-room:visible')).toHaveAttribute('data-choice-panel',String(n));
    }
    const puzzle=page.locator('[data-lock]:visible');
    const turn=(index,d)=>puzzle.locator('[data-rotate="'+index+'"][data-amount="'+d+'"]');
    for(let i=0;i<2;i++)await turn(0,1).click();
    await expect(puzzle.locator('[data-ring="0"]')).toHaveClass(/aligned/);
    for(let i=0;i<3;i++)await turn(1,-1).press('Enter');
    await expect(puzzle.locator('[data-state]')).toHaveText(lang?'Door unlocked':'Дверь открыта');
    await puzzle.locator('[data-reset]').click();
    await expect(puzzle.locator('[data-state]')).toHaveText(lang?'Locked':'Закрыто');
    await page.keyboard.press('Escape');
    await expect(cover.locator('a')).toBeFocused();
  });
}
