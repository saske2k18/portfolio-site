const {test,expect}=require('@playwright/test');
const slug='shcherbinka-facade';
for(const [width,path] of [[1440,'/projects/'+slug+'/'],[390,'/en/projects/'+slug+'/'],[320,'/projects/'+slug+'/'],[825,'/#project/'+slug]]){
  test('Compare actual façade views, junctions and lettering at '+width,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    await page.setViewportSize({width,height:width<600?844:930});
    if(width===1440)await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(path,{waitUntil:'domcontentloaded'});
    const root=page.locator('.wall-study:visible');
    await expect(root).toBeVisible();
    const slide=root.locator('.compare-stack:visible input');
    const compare=root.locator('.compare-stack:visible');
    await expect(slide).toHaveValue('44');
    await slide.fill('62');
    const photos=new Set();
    async function enlarge(button){
      const target=await button.getAttribute('data-zoom');
      photos.add(target);
      await button.click();
      const big=page.locator('.folio-lightbox:visible img');
      await expect(big).toHaveAttribute('src',target);
      await big.evaluate(img=>img.decode());
      await page.keyboard.press('Escape');
      await expect(button).toBeFocused();
    }
    for(const angle of await root.locator('.wall-survey [data-choice]').all()){
      await angle.click();
      await expect(slide).toHaveValue('62');
      await expect(slide).toHaveAttribute('aria-valuetext',/62%.*38%/);
      const ratio=await compare.evaluate(el=>el.clientWidth/el.clientHeight);
      expect(Math.abs(ratio-1.91)).toBeLessThan(.02);
      for(const button of await root.locator('.compare-links:visible button').all())await enlarge(button);
    }
    await slide.press('Home');
    await expect(slide).toHaveValue('0');
    await slide.press('End');
    await expect(slide).toHaveValue('100');
    const detail=root.locator('.wall-details');
    const lens=root.locator('.wall-lens');
    const trace=root.locator('[data-trace]');
    await expect(trace).toBeChecked();
    await trace.press('Space');
    await expect(detail.locator('svg')).toHaveCSS('visibility','hidden');
    await trace.press('Space');
    await expect(detail.locator('svg')).toHaveCSS('visibility','visible');
    for(let i=0;i<3;i++){
      await detail.locator('[data-junction]').nth(i).click();
      await expect(detail).toHaveAttribute('data-detail',String(i));
      await expect(detail.locator('[data-wall-note]:visible')).toHaveAttribute('data-wall-note',String(i));
      await expect(detail.locator('svg g').nth(i)).toHaveCSS('opacity','1');
      await lens.evaluate(async el=>{await el.querySelector('img').decode();await Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished.catch(()=>{})));});
      expect(await lens.evaluate(el=>{
        const a=el.getBoundingClientRect(),b=el.querySelector('img').getBoundingClientRect();
        return b.top<=a.top+1&&b.left<=a.left+1&&b.right>=a.right-1&&b.bottom>=a.bottom-1;
      })).toBe(true);
    }
    for(const button of await root.locator('.wall-end-pair button').all())await enlarge(button);
    for(const i of [0,1]){
      if(i)await root.locator('[data-lettering]').click();
      const visible=root.locator('[data-signed]:visible');
      await expect(visible).toHaveCount(2);
      for(const wrap of await visible.all()){
        await expect(wrap).toHaveAttribute('data-signed',String(i));
        await enlarge(wrap.locator('button'));
      }
    }
    expect(photos.size).toEqual(8);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
    expect(issues).toEqual([]);
  });
}
