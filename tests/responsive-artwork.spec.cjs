const {test, expect} = require('@playwright/test');
const {statSync} = require('node:fs');
const route='/projects/smart-home-interactive-system/';

test.describe('Responsive artwork',()=>{
  test.use({viewport:{width:390,height:844},deviceScaleFactor:2});

  test('The phone and watch use the same size as their own fallback',async({page})=>{
    const frames=new Set();
    page.on('response',response=>{
      const path=new URL(response.url()).pathname;
      if(response.ok()&&path.startsWith(route)&&path.endsWith('.webp'))frames.add(path);
    });
    await page.goto('/en'+route);
    await expect(page.locator('[data-device=phone].ready')).toBeVisible({timeout:15000});
    const phone=[...frames].filter(path=>!/watch-/.test(path));
    expect(phone.map(path=>path.split('/').pop()).sort()).toEqual(['control','kettle','monitor','presets','scenario','settings'].map(name=>name+'.webp'));
    expect(phone.every(path=>path.startsWith(route+'screens/540/'))).toBe(true);
    expect(phone.reduce((n,path)=>n+statSync('public'+path).size,0)).toBeLessThan(450000);
    await page.locator('#watch').scrollIntoViewIfNeeded();
    await expect(page.locator('[data-device=watch].ready')).toBeVisible({timeout:15000});
    const watch=[...frames].filter(path=>/watch-/.test(path));
    expect(watch).toHaveLength(4);
    const poster=await page.locator('[data-device=watch] img').evaluate(el=>new URL(el.currentSrc).pathname);
    expect(watch.every(path=>path.startsWith(poster.slice(0,poster.lastIndexOf('/')+1)))).toBe(true);
    expect(await page.locator('[data-device=phone] img').evaluate(el=>new URL(el.currentSrc).pathname)).toBe(route+'screens/540/control.webp');
  });

  test('A device without WebGL shows the authored screens in both languages',async({page})=>{
    await page.addInitScript(()=>Object.defineProperty(window,'WebGL2RenderingContext',{value:undefined}));
    const viewer=[];
    page.on('request',req=>{if(new URL(req.url()).pathname.endsWith('/devices.js'))viewer.push(req.url())});
    for(const prefix of ['', '/en']){
      await page.goto(prefix+route);
      for(const device of ['phone','watch']){
        const host=page.locator('[data-device='+device+']');
        await host.scrollIntoViewIfNeeded();
        await expect(host).toHaveClass(/fallback/);
        const still=host.locator('img');
        await still.evaluate(el=>el.decode());
        await expect(still).toBeVisible();
        expect(await still.evaluate(el=>el.currentSrc.includes('/screens/'))).toBe(true);
        await expect(host.locator('.loading')).toBeHidden();
      }
      await expect(page.locator('#motion')).toBeHidden();
      await expect(page.locator('#watch-motion')).toBeHidden();
    }
    expect(viewer).toEqual([]);
  });

  test('All four pairs of Moscow-3 studies open the original after a responsive preview',async({page})=>{
    await page.goto('/projects/moscow-3-architectural-visualization/');
    const pairs = [];
    for(const n of [0,2,3,5]){
      await page.locator('.district-plan [data-choice="'+n+'"]').click();
      const previews=page.locator('.district-pair:visible [data-zoom]');
      await expect(previews).toHaveCount(2);
      for(const original of await previews.all()){
        pairs.push(await original.getAttribute('data-zoom'));
        const thumb=original.locator('img');
        await thumb.scrollIntoViewIfNeeded();
        await thumb.evaluate(img=>img.decode());
        const [small,src]=await thumb.evaluate(i=>[i.currentSrc,i.src]);
        expect(small).toMatch(/-w\d+\.webp$/);
        expect(src).not.toEqual(small);
        await original.click();
        const full=page.locator('.folio-lightbox:visible img');
        await full.evaluate(el=>el.decode());
        expect(await full.evaluate(i=>i.src)).toBe(src);
        await page.keyboard.press('Escape');
        await expect(original).toBeFocused();
      }
    }
    expect(new Set(pairs).size).toBe(8);
  });
});

test('The feed artwork, cropped catalogue page and browser detail use mobile images',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  const sample=async(el,width)=>{
    await el.scrollIntoViewIfNeeded();
    // In Firefox the lazy image request can start after scrolling finishes.
    await expect.poll(()=>el.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
    await el.evaluate(img=>img.decode());
    const [selected,full]=await el.evaluate(img=>[img.currentSrc,img.src]);
    expect(selected).toMatch(new RegExp('-w'+width+'\\.webp$'));
    expect(statSync('public'+new URL(selected).pathname).size).toBeLessThan(statSync('public'+new URL(full).pathname).size);
  };
  await page.goto('/projects/social-motion-collection/#format-space');
  await sample(page.locator('#format-space img').first(),480);
  await page.goto('/projects/vniizht-services-catalog/');
  await sample(page.locator('.vcat-fragment img'),960);
  await page.goto('/projects/hrenovium/');
  await sample(page.locator('.hr-focus img').first(),480);
});
