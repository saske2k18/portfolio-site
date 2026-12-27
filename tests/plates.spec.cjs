const {test,expect}=require('@playwright/test');

test('Gothic defers the model library and keeps original detail on zoom',async({page})=>{
  const requests=[];
  page.on('request',req=>requests.push(new URL(req.url()).pathname));
  await page.setViewportSize({width:390,height:844});
  await page.goto('/projects/gothic-architecture-interactive-app/');
  const hero=page.locator('.cathedral img');
  await hero.evaluate(img=>img.decode());
  expect(await hero.evaluate(e=>e.currentSrc)).toMatch(/-w(480|720|960)\.webp/);
  expect(requests.some(p=>/viewer\.js$|\.glb$/.test(p))).toBe(false);
  await page.locator('.detail-buttress [data-zoom]').click();
  await expect(page.locator('#lightbox img')).toHaveAttribute('src',/buttress\.png$/);
  await page.keyboard.press('Escape');
  await Promise.all([
    page.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/viewer.js')&&r.ok()),
    page.locator('#viewer-shell').scrollIntoViewIfNeeded()
  ]);
});

for(const width of [320,390])test('All five overlapping cards can be tapped at '+width,async({browser})=>{
  const page=await browser.newPage({viewport:{width,height:844},hasTouch:true,reducedMotion:'reduce'});
  await page.goto('/projects/ancient-gods/');
  await page.evaluate(()=>document.fonts.ready);
  const fan=page.locator('.antique-fan');
  const cards=fan.locator('button');
  await expect(cards).toHaveCount(5);
  for(const card of await cards.all()){
    await fan.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    // A card's centre may sit beneath another card. Find a visible square for a fingertip.
    const point=await card.evaluate(button=>{
      const r=button.getBoundingClientRect();
      const within=(x,y)=>button.contains(document.elementFromPoint(x,y));
      for(let y=r.top+15;y<r.bottom-15;y+=3){
        for(let x=r.left+15;x<r.right-15;x+=3){
          if([0,-14,14].every(dx=>[0,-14,14].every(dy=>within(x+dx,y+dy))))return{x,y};
        }
      }
    });
    expect(point,await card.getAttribute('aria-label')).toBeTruthy();
    await page.touchscreen.tap(point.x,point.y);
    const dialog=page.locator('.folio-lightbox');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('img')).toHaveAttribute('src',await card.getAttribute('data-zoom'));
    await dialog.locator('[data-dismiss]').tap();
    await expect(dialog).toBeHidden();
  }
  await page.close();
});

for(const width of [390,1440])test('A reader who requests reduced motion can play the lesson at '+width,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/en/projects/gothic-architecture-interactive-app/');
  const lesson=page.locator('.sequence video');
  await expect(page.locator('#walkthrough video')).toBeVisible();
  await lesson.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await expect(lesson).toHaveJSProperty('paused',true);
  await expect(lesson).toHaveCSS('pointer-events','auto');
  await expect(lesson).toHaveJSProperty('controls',true);
  await lesson.focus();
  await page.keyboard.press('Space');
  await expect.poll(()=>lesson.evaluate(el=>el.currentTime)).toBeGreaterThan(0);
  await page.keyboard.press('Space');
  await expect(lesson).toHaveJSProperty('paused',true);
});
