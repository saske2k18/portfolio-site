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
    expect(pages.size).toEqual(6);
    await root.locator('summary').click();
    await expect(spread).toHaveCount(0);
    expect(issues).toEqual([]);
  });
}
