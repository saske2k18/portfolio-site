const {test,expect}=require('@playwright/test');

for(const [width,locale] of [[320,''],[390,'/en'],[768,''],[1440,'/en']]){
  test('Rocket registration, feed crops and related clips at '+width,async({page})=>{
    test.setTimeout(45000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
    await page.setViewportSize({width,height:width>600?950:844});
    const base='/projects/social-graphics/';
    const url=locale+base;
    const compare=page.locator('.feed-composition');
    const matrix=compare.locator('.feed-matrix:visible');
    const outline=matrix.locator('.feed-outline:visible');
    const toggle=compare.locator('[data-rocket-trace]');
    await page.goto(url+'#format-space');
    await expect(matrix.locator('.feed-card img').first()).toHaveAttribute('src',/feed-rocket-0/);
    await expect(outline).toHaveCount(0);
    await toggle.press('Space');
    await expect(outline).toHaveCount(3);
    const confirm=async(positions)=>{
      for(const [i,[left,top,size]] of positions.entries()){
        const drawing=outline.nth(i).locator('img');
        await drawing.scrollIntoViewIfNeeded();
        await drawing.evaluate(i=>i.decode());
        const a=await outline.nth(i).boundingBox(),b=await drawing.boundingBox();
        expect((b.x-a.x)/a.width).toBeCloseTo(left,2);
        expect((b.y-a.y)/a.height).toBeCloseTo(top,2);
        expect(b.width/a.width).toBeCloseTo(size,2);
        expect(Math.abs(b.height-b.width*256/1177)).toBeLessThan(1);
      }
    };
    const banners=[[.275,.679,.458],[.504,.584,.497]];
    await confirm([[.087,.638,.863],...banners]);
    await compare.locator('[data-feed-trim]').check();
    await confirm([[.034,.679,.949],...banners]);
    await toggle.uncheck();
    await expect(outline).toHaveCount(0);
    const cards=[['space',/post-cosmonaut/],['may',/feed-first-0/],['opzt',/feed-industry-0/]];
    for(const [id,picture] of cards){
      if(id!=='space')await page.goto(url+'#format-'+id);
      await expect(compare.locator('#format-'+id).locator('..')).toHaveAttribute('aria-pressed','true');
      await matrix.locator('.feed-other').click();
      await expect(page).toHaveURL(new RegExp('/social-motion-collection/#'+id+'-in-motion$'));
      await expect(page.locator('.board-source:visible img')).toHaveAttribute('src',picture);
      await page.locator('.board-related:visible').click();
      await expect(page).toHaveURL(new RegExp(url+'#format-'+id+'$'));
      await expect(compare.locator('#format-'+id).locator('..')).toHaveAttribute('aria-pressed','true');
    }
    const lang=page.locator('.folio-bar a[lang]');
    const other=locale?'':'/en';
    await expect(lang).toHaveJSProperty('href',new URL(other+base+'#format-opzt',page.url()).href);
    await lang.click();
    await expect(compare.locator('#format-opzt').locator('..')).toHaveAttribute('aria-pressed','true');
    await compare.locator('#format-science').click();
    await lang.click();
    await expect(compare.locator('#format-science').locator('..')).toHaveAttribute('aria-pressed','true');
    await compare.locator('#format-quality').click();
    await matrix.locator('.feed-other').click();
    await expect(page).toHaveURL(/#quality-in-motion$/);
    await expect(page.locator('.feed-quality')).toBeInViewport();
    await expect(lang).toHaveJSProperty('href',new URL(other+base+'#quality-in-motion',page.url()).href);
    await page.goto(locale+'/projects/social-motion-collection/#may-in-motion');
    await expect(page.locator('.board-source:visible img')).toHaveAttribute('src',/feed-first-0/);
    await lang.click();
    await expect(page.locator('.board-source:visible img')).toHaveAttribute('src',/feed-first-0/);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBe(0);
    expect(errors).toEqual([]);
  });
}

// The copied address should show the same card after reload or in a new tab.
// One history entry belongs to the project, even after several arrow presses.
for(const [width,locale,modal] of [[390,'',true],[1440,'/en',true],[320,'/en',false],[768,'',false]]){
  test('Share individual artwork and return to the collection at '+width,async({page})=>{
    test.setTimeout(45000);
    await page.setViewportSize({width,height:width>600?950:844});
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    const home=locale+'/#archive';
    for(const [id,card,next] of [
      ['social-graphics','format-may','format-mechanics'],
      ['social-motion-collection','may-in-motion','opzt-in-motion']
    ]){
      const stem=modal?locale+'/#project/'+id+'/':locale+'/projects/'+id+'/#';
      await page.goto(home);
      const trigger=page.locator('a[data-dialog-link][data-open="'+id+'"]');
      if(modal)await trigger.click();
      else await page.goto(locale+'/projects/'+id+'/');
      const selected=key=>page.locator('#'+key).locator('..');
      await expect(selected(card)).toBeAttached();
      const depth=await page.evaluate(()=>history.length);
      await selected(card).click();
      await expect(page).toHaveURL(new URL(stem+card,page.url()).href);
      await selected(card).press('ArrowRight');
      await expect(page).toHaveURL(new URL(stem+next,page.url()).href);
      await expect(selected(next)).toHaveAttribute('aria-pressed','true');
      expect(await page.evaluate(()=>history.length)).toBe(depth);
      await page.reload();
      await expect(selected(next)).toHaveAttribute('aria-pressed','true');
      const alternate=(locale?'':'/en')+'/projects/'+id+'/#'+next;
      await expect(page.locator('.folio-bar a[lang]')).toHaveJSProperty('href',new URL(alternate,page.url()).href);
      // The sticky header can cover a button even when it intersects the viewport.
      await expect.poll(()=>selected(next).evaluate(el=>{
        const bar=el.closest('.case-root').querySelector('.folio-bar');
        const rect=el.getBoundingClientRect();
        return rect.top>=bar.getBoundingClientRect().bottom-1&&rect.bottom<=innerHeight+1;
      })).toBe(true);
      if(id==='social-motion-collection'){
        // A deferred poster must not push the target down as it loads.
        const ratios=await page.locator('.motion-feature .cue-player>video').evaluateAll(videos=>videos.map(v=>{
          const [w,h]=getComputedStyle(v).aspectRatio.split('/').map(Number);
          return Math.abs(w/h-v.width/v.height);
        }));
        expect(ratios).toHaveLength(3);
        for(const error of ratios)expect(error).toBeLessThan(.001);
      }
      if(modal)await page.keyboard.press('Escape');
      else await page.goBack();
      await expect(page).toHaveURL(new URL(home,page.url()).href);
      await expect(page.locator('#project-modal')).toBeHidden();
      await page.goForward();
      await expect(selected(next)).toHaveAttribute('aria-pressed','true');
      if(modal)await expect(page.locator('#project-modal')).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}

test('Late page load leaves the link under a held pointer in place',async({page})=>{
  await page.setViewportSize({width:320,height:780});
  let release;
  const waiting=new Promise(resolve=>{release=resolve});
  // A small pending image delays pageshow without changing the layout.
  await page.route('**/projects/social-motion-collection/',async route=>{
    const response=await route.fetch();
    const dot='<img alt="" style="position:fixed;opacity:0" width="1" height="1" src="/delayed.gif">';
    await route.fulfill({response,body:(await response.text()).replace('</body>',dot+'</body>')});
  });
  await page.route('**/delayed.gif',async route=>{
    await waiting;
    await route.fulfill({contentType:'image/gif',body:Buffer.from('R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=','base64')});
  });
  const a=page.locator('.board-related:visible');
  let previous;
  try{
    await page.goto('/projects/social-motion-collection/#space-in-motion',{waitUntil:'domcontentloaded'});
    await expect.poll(()=>page.locator('.motion-boards').evaluate(el=>Math.abs(el.getBoundingClientRect().top-84))).toBeLessThan(3);
    await a.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    previous=await a.boundingBox();
    await page.mouse.move(previous.x+previous.width/2,previous.y+previous.height/2);
    await page.mouse.down();
    expect(await page.evaluate(()=>document.readyState)).toBe('interactive');
  }finally{release()}
  await page.waitForLoadState('load');
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  expect(Math.abs((await a.boundingBox()).y-previous.y)).toBeLessThan(2);
  await page.mouse.up();
  await expect(page).toHaveURL(/\/projects\/social-graphics\/#format-space$/);
});
