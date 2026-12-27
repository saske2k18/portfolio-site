const {test, expect} = require('@playwright/test');

for (const lang of ['ru', 'en']) {
  test('Neighbour links keep arrows with titles and remain tappable in ' + lang, async ({page}) => {
    const prefix = lang === 'ru' ? '' : '/en';
    await page.setViewportSize({width:320, height:760});
    await page.goto(prefix + '/projects/meeting-room/', {waitUntil:'domcontentloaded'});
    const nav = page.locator('.case-ending nav');
    const prev = nav.locator('[rel=prev]');
    const next = nav.locator('[rel=next]');
    await nav.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    await expect(prev).toHaveAccessibleName(lang==='ru' ? /Предыдущий проект, Выставочный стенд/ : /Previous project, Exhibition stand/);
    await expect(next).toHaveAccessibleName(lang==='ru' ? /Следующий проект, Железная дорога в миниатюре/ : /Next project, A Railway in Miniature/);
    for(const width of [320,390,640,768,1440]){
      await page.setViewportSize({width,height:760});
      const area=await nav.boundingBox();
      const p=await prev.boundingBox();
      const n=await next.boundingBox();
      expect(p.x).toBeGreaterThanOrEqual(area.x-1);
      expect(n.x+n.width).toBeLessThanOrEqual(area.x+area.width+1);
      expect(p.x+p.width<=n.x||p.y+p.height<=n.y).toBe(true);
      if(width===320)expect(n.y).toBeGreaterThan(p.y);
      if(width>=768)expect(n.y).toBeCloseTo(p.y,0);
      for(const link of [prev,next]){
        const icon=await link.locator('[aria-hidden=true]').boundingBox();
        const name=await link.locator('.case-name').boundingBox();
        expect((await link.boundingBox()).height).toBeGreaterThanOrEqual(44);
        expect(Math.abs(icon.y+icon.height/2-name.y-name.height/2)).toBeLessThan(1);
      }
    }
    await page.setViewportSize({width:320,height:760});
    await next.locator('[aria-hidden=true]').click();
    await expect(page).toHaveURL(new URL(prefix+'/projects/railway-scenes/',page.url()).href);
  });
}
