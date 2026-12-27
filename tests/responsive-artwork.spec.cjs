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

  test('Façade comparison opens the original after a responsive preview',async({page,browserName})=>{
    await page.goto('/projects/shcherbinka-facade/');
    const panel=page.locator('.wall-survey .study-compare:visible');
    const previews=await panel.locator('.compare-stack img').evaluateAll(async images=>{
      await Promise.all(images.map(i=>i.decode()));
      return images.map(i=>[i.currentSrc,i.src]);
    });
    expect(previews).toHaveLength(2);
    // Only the foreground picture may be clipped. An img after <source> is also a second child.
    const layers=panel.locator('.compare-stack picture');
    const slider=panel.locator('input');
    for (const x of [0,44,100]) {
      await slider.fill(String(x));
      await expect(layers.first()).toHaveCSS('clip-path','none');
      await expect(layers.last()).toHaveCSS('clip-path',new RegExp((100-x)+'%'));
      for(const img of await layers.locator('img').all())await expect(img).toHaveCSS('clip-path','none');
    }
    // An AVIF candidate must exist even on platforms which need the WebP fallback.
    const candidates=layers.locator('source[type="image/avif"]');
    await expect(candidates).toHaveCount(2);
    const srcset=await candidates.first().getAttribute('srcset');
    expect(srcset).toMatch(/-w\d+\.avif/);
    const avif=await page.evaluate(async url=>{
      const img=new Image();
      img.src=url;
      try{await img.decode();return true}catch{return false}
    },srcset.trim().split(/\s+/)[0]);
    if(browserName!=='webkit'||process.platform!=='win32')expect(avif).toBe(true);
    for(const [small,full] of previews){
      expect(small).toMatch(avif?/-w\d+\.avif$/ : /-w\d+\.webp$/);
      expect(full).toMatch(/\.webp$/);
      expect(small).not.toBe(full);
    }
    const original=panel.locator('[data-zoom]').first();
    const src=await original.getAttribute('data-zoom');
    await original.click();
    const full=page.locator('.folio-lightbox:visible img');
    await expect(full).toHaveAttribute('src',src);
    await full.evaluate(el=>el.decode());
    await page.keyboard.press('Escape');
    await expect(original).toBeFocused();
  });
});

test('The alternate card, cropped catalogue page and ribbon use mobile images',async({page})=>{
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
  await page.goto('/projects/social-motion-collection/#space-in-motion');
  await page.locator('.board-switch [value=year]').check();
  await sample(page.locator('.board-source:visible img'),480);
  await page.goto('/projects/vniizht-services-catalog/');
  await sample(page.locator('.vcat-fragment img'),960);
  await page.goto('/projects/hrenovium/');
  await sample(page.locator('.hr-feature>img'),480);
});
