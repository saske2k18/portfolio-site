const { test, expect } = require('@playwright/test');
const projects = require('../public/data/projects.json');

function review(slug, title, check, widths = [320,390,880,1440]) {
  const item = projects.find(p=>p.id === slug);
  if (!item) throw new Error('Missing project ' + slug);
  for (const width of widths) {
    const prefix = width === 390 || width === 1024 ? '/en' : '';
    const modal = width === 880 || width === 1024;
    const url = prefix + (modal ? '/#project/' + slug : '/projects/' + slug + '/');
    test(title + ' at ' + width + (modal?' in a dialog':''), async ({page}) => {
      const issues = [];
      page.on('pageerror', err => issues.push(err.message));
      page.on('response', r => { if (r.status() >= 400) issues.push(r.status() + ' ' + r.url()) });
      await page.setViewportSize({width,height:width < 700 ? 844 : 900});
      await page.goto(url, {waitUntil:'domcontentloaded'});
      const root = page.locator('.case-root[data-project="' + slug + '"]');
      await expect(root).toBeVisible();
      if (modal) await expect(page.locator('#project-modal[open]')).toBeVisible();
      await page.evaluate(()=>document.fonts.ready);
      await expect(root.locator('input[type=range], input[type=checkbox], [role=slider]')).toHaveCount(0);
      await check({page,root,width,prefix,modal,url,item});
      if (await root.count()) expect(await root.evaluate(e=>e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
      expect(issues).toEqual([]);
    });
  }
}

async function enlarge(page, button) {
  const source = await button.getAttribute('data-zoom');
  expect(source).toMatch(/^\/media\//);
  await button.click();
  const box = page.locator('.folio-lightbox[open]');
  await expect(box).toBeVisible();
  const image = box.locator('img');
  await expect(image).toHaveAttribute('src', source);
  await image.evaluate(el=>el.decode());
  await expect(image).not.toHaveAttribute('alt','');
  await box.locator('[data-scale]').click();
  await expect(box).toHaveClass(/is-large/);
  await page.keyboard.press('Escape');
  await expect(box).toBeHidden();
  await expect(button).toBeFocused();
}

async function pictures(root, selector, count) {
  const list = root.locator(selector);
  await expect(list).toHaveCount(count);
  const rows = await list.evaluateAll(els=>els.map(e=>{
    const img = e.matches('img') ? e : e.querySelector('img');
    return [!!e.getClientRects().length, e.getAttribute('data-zoom')||img?.getAttribute('src')];
  }));
  expect(rows.every(([visible,src])=>visible && src?.startsWith('/media/'))).toBe(true);
  expect(new Set(rows.map(([,src])=>src)).size).toBe(count);
  return list;
}

async function cue(player, index) {
  const button = player.locator('[data-cue]').nth(index);
  const movie = player.locator('video').first();
  const expected = Number(await button.getAttribute('data-cue'));
  expect(Number.isFinite(expected)).toBe(true);
  await button.click();
  await expect.poll(()=>movie.evaluate(v=>v.paused && v.controls && !v.seeking && v.readyState>=2)).toBe(true);
  await expect.poll(()=>movie.evaluate(v=>v.currentTime)).toBeCloseTo(expected,1);
  await expect(button).toHaveAttribute('aria-pressed','true');
  await expect(player.locator('[data-cue][aria-pressed=true]')).toHaveCount(1);
}

async function jump(page, link, key, modal) {
  await link.click();
  const part = page.locator('#'+key);
  await expect.poll(()=>page.evaluate(()=>location.hash)).toMatch(new RegExp((modal?'/':'#')+key+'$'));
  await expect.poll(()=>part.evaluate(el=>{
    const box=el.getBoundingClientRect();
    const bar=el.closest('.case-root').querySelector('.folio-bar').getBoundingClientRect().bottom;
    // The full-bleed lock and night spreads run under the bar. Both ends of
    // the actual spread, from the first visual to the last label, must fit.
    if (innerWidth>=960 && el.matches('.castle #lock,.district #site-4')) {
      const items=[...el.querySelectorAll('h2, p, a, button, img, svg, figcaption')]
        .map(child=>child.getBoundingClientRect()).filter(r=>r.height && r.width);
      return items.length>0 && items.every(r=>r.top>=bar-1 && r.bottom<=innerHeight+1);
    }
    return box.top>=bar-1 && box.top<innerHeight;
  })).toBe(true);
  await expect(page.locator('.case-root .folio-bar a[lang]')).toHaveJSProperty('hash','#'+key);
  return part;
}
module.exports={review,enlarge,pictures,cue,jump,test,expect};
