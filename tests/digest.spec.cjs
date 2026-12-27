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

for(const [width,base] of [[320,''],[390,'/en'],[880,'modal'],[1440,'']]){
  test('Digest cover measurements and paired magnifier at '+width,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    page.on('response',r=>{if(r.status()>=400)issues.push(r.url())});
    await page.setViewportSize({width,height:width<600?844:930});
    await page.emulateMedia({reducedMotion:'reduce'});
    const modal=base==='modal';
    await page.goto(modal?'/#project/railway-innovations/digest-grid':base+'/projects/railway-innovations/#digest-grid');
    const proof=page.locator('#digest-grid:visible');
    await expect(proof.locator('h2')).toBeInViewport();
    const sheet=proof.locator('.issue-paper:visible');
    const select=i=>proof.locator('[data-choice="'+i+'"]');
    for(const i of [2,0,1]){
      if(!i)await select(2).press('Home');
      if(i===1)await select(0).press('ArrowRight');
      await expect(select(i)).toHaveAttribute('aria-pressed','true');
      const art=sheet.locator('img');
      await expect(art).toHaveAttribute('src',new RegExp('digest-0'+(3+i)+'\\.webp'));
      await art.scrollIntoViewIfNeeded();
      await art.evaluate(img=>img.decode());
      const grid=sheet.locator('svg');
      const a=await art.boundingBox(),b=await grid.boundingBox();
      for(const field of ['width','height','x','y'])expect(Math.abs(a[field]-b[field])).toBeLessThan(1.05);
      await expect(grid.locator('rect').last()).toHaveAttribute('width',String([252,301,230][i]));
    }
    const show=proof.locator('input[type=checkbox]');
    await show.uncheck();
    await expect(sheet.locator('svg')).toBeHidden();
    await show.press('Space');
    await expect(sheet.locator('svg')).toBeVisible();
    await zoom(page,sheet.locator('button'));
    await page.locator('.issue-link:visible').click();
    await expect(page).toHaveURL(/march-cuts$/);
    await expect(page.locator('#march-cuts h2:visible')).toBeInViewport();
    await expect(page.locator('.folio-bar [lang]:visible')).toHaveAttribute('href',/railway-innovations\/#march-cuts$/);
    const lens=page.locator('.issue-glass:visible');
    const slide=lens.locator('input');
    const strip=lens.locator('.issue-fragment');
    await lens.scrollIntoViewIfNeeded();
    await lens.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(el=>el.decode())));
    const expectCrops=async value=>{
      await expect(slide).toHaveValue(String(value));
      const [reference,...positions]=await lens.evaluate(panel=>{
        function coordinates(frame,image){
          const a=frame.getBoundingClientRect(),b=image.getBoundingClientRect();
          return [2480*(a.x-b.x)/b.width,3508*(a.y-b.y)/b.height,2480*a.width/b.width,3508*a.height/b.height];
        }
        return [coordinates(panel.querySelector('.issue-view i'),panel.querySelector('.issue-view img')),
          ...[...panel.querySelectorAll('.issue-closeup')].map(view=>coordinates(view,view.querySelector('img')))];
      });
      expect(positions.length).toBe(2);
      for(const pos of [reference,...positions]){
        const bounds=[10*value,1930,1480,895];
        pos.forEach((v,i)=>expect(Math.abs(v-bounds[i])).toBeLessThan(2.2));
      }
    };
    await expectCrops(100);
    await lens.locator('[data-edge="0"]').click();
    await expectCrops(0);
    await slide.press('ArrowRight');
    await expectCrops(1);
    await lens.locator('[data-edge="100"]').click();
    await expectCrops(100);
    await expect(strip.first()).toHaveAttribute('data-zoom',/digest-03\.webp/);
    await expect(strip.last()).toHaveAttribute('data-zoom',/digest-03-edge\.webp/);
    for(const i of [0,1])await zoom(page,strip.nth(i));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
    const word=page.locator('.issue-word:visible');
    const pages=word.locator('.issue-page');
    await expect(pages).toHaveCount(2);
    const guides=word.locator('input');
    const checkPages=async visible=>{
      for(const i of [0,1]){
        const sheet=pages.nth(i),image=sheet.locator('img');
        await expect(image).toHaveAttribute('src',/digest-05\.webp/);
        await image.scrollIntoViewIfNeeded();
        await image.evaluate(img=>img.decode());
        const [p,a,show]=await sheet.evaluate(el=>{
          const rect=n=>{const {x,y,width,height}=n.getBoundingClientRect();return {x,y,width,height}};
          return [rect(el),rect(el.querySelector('img')),getComputedStyle(el,'::after').display!=='none'];
        });
        expect(show).toBe(visible);
        expect(Math.abs((a.x-p.x)/p.width-(i?0:1701/11906))).toBeLessThan(.001);
        expect(Math.abs((a.y-p.y)/p.height-(i?3:1134)/16838)).toBeLessThan(.001);
        expect(Math.abs(a.width/p.width-(i?11940:9355)/11906)).toBeLessThan(.001);
        if(i)expect(Math.abs(a.height/p.height-16904/16838)).toBeLessThan(.001);
      }
    };
    await checkPages(true);
    await guides.press('Space');
    await checkPages(false);
    await zoom(page,pages.last().locator('button'));
    expect(issues).toEqual([]);
  });
}
