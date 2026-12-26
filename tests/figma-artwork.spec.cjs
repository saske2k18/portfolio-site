const {test,expect}=require('@playwright/test');
const checkFilmStop=require('./film-stop.cjs');

const routes=[
  [1440,'/projects/'],[390,'/en/projects/'],[320,'/projects/'],[768,'/#project/']
];
const href=(prefix,slug,part)=>prefix+slug+(prefix.includes('#')?'':'/#'+part);
function monitor(page){
  const issues=[];
  page.on('pageerror',err=>issues.push(err.message));
  page.on('response',resp=>{if(resp.status()>=400)issues.push(resp.status()+' '+resp.url())});
  return issues;
}
async function zoom(page,button,dimensions=[1368,1104]){
  await button.click();
  const enlarged=page.locator('.folio-lightbox:visible img');
  await expect(enlarged).toHaveAttribute('src',await button.getAttribute('data-zoom'));
  await enlarged.evaluate(el=>el.decode());
  expect(await enlarged.evaluate(el=>[el.naturalWidth,el.naturalHeight])).toEqual(dimensions);
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
}
for(const [width,prefix] of routes){
  test('Composition lines follow both professional greetings at '+width,async({page})=>{
    const issues=monitor(page);
    await page.setViewportSize({width,height:width<600?844:930});
    await page.goto(href(prefix,'social-graphics','two-professions'));
    const root=page.locator('.feed-routes:visible');
    await expect(root).toBeVisible();
    const toggle=root.locator('[data-feed-paths]');
    await expect(root.locator('svg:visible')).toHaveCount(0);
    await toggle.focus();
    await toggle.press('Space');
    await expect(root.locator('svg:visible')).toHaveCount(2);
    for(const poster of await root.locator('.feed-marked').all()){
      const img=poster.locator('img');
      await img.scrollIntoViewIfNeeded();
      await img.evaluate(el=>el.decode());
      const a=await img.boundingBox();
      const b=await poster.locator('svg').boundingBox();
      for(const field of ['x','y','width','height'])expect(Math.abs(a[field]-b[field])).toBeLessThan(1.5);
      expect(Math.abs(a.width*46/57-a.height)).toBeLessThan(1);
      await zoom(page,poster.locator('[data-zoom]'));
    }
    await toggle.click();
    await expect(root.locator('svg:visible')).toHaveCount(0);
    expect(await root.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
    const link=root.locator('figcaption a');
    const locale=prefix.startsWith('/en/')?'/en':'';
    await expect(link).toHaveAttribute('href',locale+'/projects/social-motion-collection/#metrology-in-motion');
    await link.click();
    const board=page.locator('.motion-boards:visible');
    await expect(board.locator('[data-choice="1"]')).toHaveAttribute('aria-pressed','true');
    await expect.poll(()=>board.evaluate(el=>Math.abs(el.getBoundingClientRect().top-84))).toBeLessThan(3);
    await expect(board.locator('.board-source img:visible')).toHaveAttribute('src',/feed-metrology/);
    expect(issues).toEqual([]);
  });
  test('Figma layouts, original cuts and frame controls at '+width,async({page})=>{
    const issues=monitor(page);
    await page.setViewportSize({width,height:width<600?844:930});
    await page.goto(href(prefix,'social-motion-collection','figma-frames'));
    const root=page.locator('.motion-boards:visible');
    const choices=root.locator('[data-choice]');
    await expect(choices).toHaveCount(5);
    await choices.first().scrollIntoViewIfNeeded();
    if(width===1440){
      const nav=page.locator('.folio-bar');
      expect((await choices.first().boundingBox()).y).toBeGreaterThanOrEqual((await nav.boundingBox()).height);
    }
    const panel=root.locator('.board-pair:visible');
    const expected=[[45,137,293],[20,73,293],[20,45,73],[20,57,106],[20,57,117]];
    for(let i=0;i<expected.length;i++){
      if(i)await choices.nth(i-1).press('ArrowRight');
      await expect(choices.nth(i)).toHaveAttribute('aria-pressed','true');
      await expect(panel).toBeVisible();
      const movie=panel.locator('video');
      const frame=panel.locator('.frame-scrub input');
      await expect(frame).toHaveValue(i===2?'294':'293');
      const start=await panel.locator('.film-start').boundingBox();
      expect(start.width).toBeCloseTo(44,3);
      expect(start.height).toBeCloseTo(44,3);
      const dimensions=i===3?[2052,1656]:[1368,1104];
      await expect(panel.locator('.board-source:visible figcaption span').last()).toHaveText(dimensions.join(' × '));
      await zoom(page,panel.locator('[data-zoom]:visible'),dimensions);
      if(!i){
        const active=panel.locator('.board-source:visible');
        const base=panel.locator('.board-switch [value=base]');
        const year=panel.locator('.board-switch [value=year]');
        await expect(base).toBeChecked();
        await panel.locator('[data-sign-frame="137"]').click();
        await base.press('ArrowRight');
        await expect(year).toBeChecked();
        await expect(active.locator('img')).toHaveAttribute('src',/orbit-anniversary/);
        await zoom(page,active.locator('[data-zoom]'),dimensions);
        await expect(frame).toHaveValue('137');
        await expect(panel.locator('.frame-open')).toBeVisible();
        await base.click();
        await expect(active.locator('img')).toHaveAttribute('src',/post-cosmonaut/);
        await expect(frame).toHaveValue('137');
      }
      const original=await panel.locator('.board-source:visible img').boundingBox();
      const video=await movie.boundingBox();
      expect(Math.abs(original.width-video.width)).toBeLessThan(1);
      expect(Math.abs(original.height-video.height)).toBeLessThan(1);
      if(width>670)expect(Math.abs(original.y-video.y)).toBeLessThan(1);
      for(const n of expected[i]){
        await panel.locator('[data-sign-frame="'+n+'"]').click();
        await expect.poll(()=>movie.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*30000/1001)+1)).toBe(n);
        await checkFilmStop(panel,n,['space','metrology','family','may','opzt'][i],i===3&&n===106);
        await expect(panel.locator('[data-frame]')).toHaveText(String(n).padStart(3,'0'));
        await expect(panel.locator('[data-sign-frame][aria-current]')).toHaveAttribute('data-sign-frame',String(n));
      }
      await frame.press('End');
      await expect(panel.locator('[data-frame]')).toHaveText('450');
      await expect(panel.locator('.frame-open')).toBeHidden();
      await expect.poll(()=>movie.evaluate(v=>v.currentTime>14.94&&!v.seeking)).toBe(true);
      await panel.locator('.film-start').click();
      await expect.poll(()=>movie.evaluate(v=>!v.paused&&v.currentTime<5&&v.currentTime>.13)).toBe(true);
      await expect(panel.locator('[data-sign-frame][aria-current]')).toHaveCount(0);
      expect(await root.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
    }
    await choices.nth(2).press('Home');
    await expect(choices.first()).toHaveAttribute('aria-pressed','true');
    await expect.poll(()=>root.locator('video').evaluateAll(vs=>vs.every(v=>v.paused))).toBe(true);
    await expect(page.locator('.motion-entry')).toHaveCount(30);
    if(!prefix.includes('#')){
      for(const [id,picture] of [['family-in-motion',/post-daisies/],['space-in-motion',/post-cosmonaut/],['may-in-motion',/feed-first-0/],['opzt-in-motion',/feed-industry-0/]]){
        await page.goto(href(prefix,'social-motion-collection',id));
        await expect(panel.locator('.board-source:visible img')).toHaveAttribute('src',picture);
        await expect.poll(()=>root.evaluate(el=>Math.abs(el.getBoundingClientRect().top-84))).toBeLessThan(3);
      }
    }
    expect(issues).toEqual([]);
  });
}
