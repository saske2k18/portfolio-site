const {test,expect}=require('@playwright/test');
const checkFilmStop=require('./film-stop.cjs');
for(const [width,route] of [
  [1440,'/projects/social-graphics/#moscow-transport'],
  [390,'/en/projects/social-graphics/'],
  [320,'/projects/social-graphics/'],
  [852,'/#project/social-graphics'],
]){
  test('Moscow Transport Day artwork and both edits at '+width,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    page.on('response',resp=>{if(resp.status()>=400)issues.push(resp.status()+' '+resp.url())});
    await page.setViewportSize({width,height:width<600?844:930});
    if(width===1440)await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(route);
    const root=page.locator('.feed-transit:visible');
    await expect(root).toBeVisible();
    if(width===1440){
      const nav=page.locator('.folio-bar');
      await expect.poll(async()=>await root.evaluate((el,h)=>Math.abs(el.getBoundingClientRect().top-h),76)).toBeLessThan(3);
      expect((await root.boundingBox()).y).toBeGreaterThanOrEqual((await nav.boundingBox()).height);
    }
    const board=root.locator('.transit-stack');
    const range=root.locator('.transit-range input');
    await board.scrollIntoViewIfNeeded();
    await expect(board.locator('img')).toHaveCount(3);
    // Firefox starts a lazy request asynchronously after scrolling the group into view.
    await expect.poll(()=>board.locator('img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0))).toBe(true);
    await board.evaluate(el=>Promise.all([...el.querySelectorAll('img')].map(img=>img.decode())));
    const covered=()=>board.evaluate(async el=>{
      await Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished.catch(()=>{})));
      const r=el.getBoundingClientRect();
      return [...el.querySelectorAll('[data-plane]')].every(p=>{
        const b=p.getBoundingClientRect();
        return b.left>=r.left-1&&b.right<=r.right+1&&b.top>=r.top-1&&b.bottom<=r.bottom+1;
      });
    });
    expect(await covered()).toBe(true);
    await root.locator('[data-apart="0"]').click();
    await expect(board).toHaveAttribute('data-assembled','true');
    await expect(range).toHaveValue('0');
    expect(await covered()).toBe(true);
    await expect(board.locator('[data-plane=title] img')).toHaveCSS('clip-path','none');
    await range.press('ArrowRight');
    await expect(range).toHaveValue('1');
    await expect(board).toHaveAttribute('data-assembled','false');
    for(let i=10;i<100;i+=10){
      await range.fill(String(i));
      expect(await covered()).toBe(true);
    }
    await root.locator('[data-apart="100"]').click();
    await expect(range).toHaveValue('100');
    expect(await covered()).toBe(true);
    for(const button of await root.locator('[data-zoom]').all()){
      const target=await button.getAttribute('data-zoom');
      await button.click();
      const img=page.locator('.folio-lightbox:visible img');
      await expect(img).toHaveAttribute('src',target);
      await img.evaluate(el=>el.decode());
      await page.keyboard.press('Escape');
      await expect(button).toBeFocused();
    }
    const launch=await root.locator('.film-start').boundingBox();
    expect(launch.width).toBeCloseTo(44,3);
    expect(launch.height).toBeCloseTo(44,3);
    const movie=root.locator('video');
    await expect(root.locator('[data-sign-frame][aria-current]')).toHaveAttribute('data-sign-frame','115');
    await root.locator('[data-sign-frame="1"]').click();
    await checkFilmStop(root,1,'transit');
    await expect.poll(()=>movie.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2&&v.currentTime<.03)).toBe(true);
    await root.locator('.film-start').click();
    await expect.poll(()=>movie.evaluate(v=>!v.paused&&v.currentTime>.13)).toBe(true);
    await expect(root.locator('[data-sign-frame][aria-current]')).toHaveCount(0);
    await expect(root.locator('.frame-still')).toHaveCount(0);
    for(const n of [45,115,1]){
      await root.locator('[data-sign-frame="'+n+'"]').click();
      await expect.poll(()=>movie.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*30000/1001)+1)).toBe(n);
      await checkFilmStop(root,n,'transit',n===1);
      await expect(root.locator('[data-frame]')).toHaveText(String(n).padStart(3,'0'));
      await expect(root.locator('[data-sign-frame][aria-current]')).toHaveAttribute('data-sign-frame',String(n));
    }
    // WebKit on Windows reports the size of the playback surface, while
    // other engines report the dimensions of the encoded source.
    expect(await root.locator('.frame-still').evaluate(i=>[i.naturalWidth,i.naturalHeight])).toEqual([2014,1104]);
    const decoded=await movie.evaluate(v=>[v.videoWidth,v.videoHeight]);
    if(process.platform==='win32'&&test.info().project.use.browserName==='webkit'){
      const box=await movie.boundingBox();
      expect(Math.abs(decoded[0]-box.width)).toBeLessThan(1);
      expect(Math.abs(decoded[1]-box.height)).toBeLessThan(1);
    }else expect(decoded).toEqual([2014,1104]);
    await root.locator('.frame-scrub input').press('End');
    await expect(root.locator('[data-frame]')).toHaveText('450');
    await expect(root.locator('[data-sign-frame][aria-current]')).toHaveCount(0);
    expect(await root.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
    expect(issues).toEqual([]);
  });
}
