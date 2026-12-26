const {test,expect}=require('@playwright/test');
const slug='vniizht-services-catalog';
for(const [width,path] of [[1440,'/projects/'+slug+'/'],[320,'/projects/'+slug+'/'],[390,'/en/projects/'+slug+'/'],[780,'/#project/'+slug]]){
  test('Catalogue versions keep language preference and independent folios at '+width,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    await page.setViewportSize({width,height:width<600?844:930});
    await page.goto(path,{waitUntil:'domcontentloaded'});
    const root=page.locator('.vcat-editions:visible');
    await expect(root).toBeVisible();
    if(!path.startsWith('/en/'))await root.locator('summary').click();
    const pairs=root.locator('[data-choice]');
    const labels=root.locator('.vcat-pair:visible [data-proof-lang]');
    const spread=root.locator('[data-proof-page]:visible');
    const pages=new Set();
    await expect(labels.nth(path.startsWith('/en/')?1:0)).toHaveAttribute('aria-pressed','true');
    for(let i=0;i<3;i++){
      await pairs.nth(i).click();
      if(i)await expect(labels.last()).toHaveAttribute('aria-pressed','true');
      for(const j of [0,1]){
        await labels.nth(j).click();
        await expect(spread).toHaveAttribute('data-proof-page',String(j));
        const button=spread.locator('[data-zoom]');
        const target=await button.getAttribute('data-zoom');
        await button.click();
        await expect(page.locator('.folio-lightbox:visible img')).toHaveAttribute('src',target);
        await page.locator('.folio-lightbox:visible img').evaluate(el=>el.decode());
        await page.keyboard.press('Escape');
        await expect(button).toBeFocused();
        pages.add(target);
      }
    }
    await expect(labels.first()).toHaveText('RU · 65–66');
    await expect(labels.last()).toHaveText('EN · 63–64');
    await expect(pairs).toHaveCount(4);
    await pairs.last().click();
    const months=root.locator('[data-proof-month]');
    await expect(months.last()).toHaveAttribute('aria-pressed','true');
    for(const j of [0,1]){
      await months.nth(j).click();
      const pageImage=root.locator('[data-month-page]:visible');
      await expect(pageImage).toHaveAttribute('data-month-page',String(j));
      const focus=pageImage.locator('[data-zoom]');
      const src=await focus.getAttribute('data-zoom');
      await focus.click();
      await expect(page.locator('.folio-lightbox:visible img')).toHaveAttribute('src',src);
      await page.keyboard.press('Escape');
      pages.add(src);
    }
    await pairs.first().click();
    await expect(labels.last()).toHaveAttribute('aria-pressed','true');
    expect(pages.size).toEqual(8);
    await root.locator('summary').click();
    await expect(spread).toHaveCount(0);
    expect(issues).toEqual([]);
  });
}

for(const [width,path] of [[1440,'/projects/'+slug+'/'],[320,'/projects/'+slug+'/'],[390,'/en/projects/'+slug+'/'],[780,'/#project/'+slug]]){
  test('Fold both printed leaflets and enlarge the correct side at '+width,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    await page.setViewportSize({width,height:width<600?844:930});
    if(width===1440)await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(path,{waitUntil:'domcontentloaded'});
    const leaf=page.locator('.vcat-leaflet:visible');
    const stage=leaf.locator('[data-leaf-actions]');
    const variants=leaf.locator('[data-leaf-lang]');
    const visible=leaf.locator('[data-leaf-language]:visible');
    const zoom=leaf.locator('[data-leaf-image]:visible');
    await expect(stage).toBeVisible();
    await expect(visible).toHaveAttribute('data-leaf-language',path.startsWith('/en/')?'1':'0');
    await expect(visible.locator('img')).toHaveCount(6);
    await stage.scrollIntoViewIfNeeded();
    const box=await stage.boundingBox();
    expect(box.height/box.width).toBeCloseTo(1/1.26,2);
    for(let i=0;i<4;i++){
      await expect(leaf).toHaveAttribute('data-fold',String(i));
      await expect(leaf.locator('[data-fold-choice][aria-pressed=true]')).toHaveAttribute('data-fold-choice',String(i));
      await expect(leaf.locator('[data-fold-caption]:visible')).toHaveAttribute('data-fold-caption',String(i));
      await variants.nth(i%2).click();
      await expect(visible).toHaveAttribute('data-leaf-language',String(i%2));
      await expect(zoom).toHaveAttribute('data-leaf-image',String((i%2)*2+Number(i!==2)));
      if(i===2||i===3) {
        const src=await zoom.getAttribute('data-zoom');
        await zoom.click();
        await expect(page.locator('.folio-lightbox:visible img')).toHaveAttribute('src',src);
        await page.keyboard.press('Escape');
        await expect(zoom).toBeFocused();
      }
      if(i%2)await stage.press('Enter');else await stage.click();
    }
    await expect(leaf).toHaveAttribute('data-fold','0');
    await leaf.locator('[data-fold-choice="2"]').click();
    await expect(leaf).toHaveAttribute('data-fold','2');
    await expect.poll(()=>stage.evaluate(el=>Number(getComputedStyle(el).getPropertyValue('--vcat-step')))).toBe(2);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    expect(issues).toEqual([]);
  });
}

test('The catalogue revision link opens the December proof in both languages', async({page})=>{
  for(const start of ['/','/en/']){
    await page.setViewportSize({width:390,height:844});
    await page.goto(start+'projects/'+slug+'/#vcat-editions',{waitUntil:'domcontentloaded'});
    await expect(page.locator('[data-month-page="1"]')).toBeInViewport();
    await expect(page.locator('[data-month-page="1"] img')).toHaveAttribute('src',/english-dec-23/);
    await page.locator('[data-proof-month="0"]').click();
    await expect(page.locator('[data-month-page="0"] img')).toHaveAttribute('src',/english-feb-23/);
    await expect(page.locator('[data-month-page="0"]')).toBeInViewport();
  }
});
