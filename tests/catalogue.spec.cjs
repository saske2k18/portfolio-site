const {test,expect}=require('@playwright/test');
const slug='vniizht-services-catalog';
for(const [width,path] of [[1440,'/projects/'+slug+'/'],[390,'/en/#project/'+slug]]){
  test('Catalogue spreads, chapter navigation and zoom at '+width,async({page})=>{
    test.setTimeout(55000);
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.setViewportSize({width,height:844});
    await page.goto(path,{waitUntil:'domcontentloaded'});
    const root=page.locator('.vcat');
    const read=selector=>root.locator('[data-'+selector+']');
    await expect(root).toBeVisible();
    await expect(read('key')).toHaveCount(7);
    for(const key of await read('key').all()){
      await key.click();
      const item=root.locator('[data-chapter]:visible');
      await expect(item).toHaveAttribute('data-chapter',await key.getAttribute('data-key'));
      const img=item.locator('img');
      await img.scrollIntoViewIfNeeded();
      await expect.poll(()=>img.evaluate(i=>i.naturalWidth)).toBeGreaterThan(0);
    }
    for(const key of await read('field-key').all()){
      await key.click();
      await expect(read('field')).toHaveAttribute('data-field',await key.getAttribute('data-field-key'));
    }
    const sw=root.getByRole('switch');
    await sw.check();
    await expect(root.locator('.vcat-rhythm .vcat-flat')).toHaveCount(3);
    const lines=()=>root.locator('.vcat-rhythm .vcat-flat').evaluateAll(list=>list.map(b=>getComputedStyle(b,'::after').borderLeftStyle));
    expect(await lines()).toEqual(['dashed','dashed','dashed']);
    await sw.press('Space');
    expect(await lines()).toEqual(['none','none','none']);
    const dialog=root.locator('dialog');
    await read('scene').first().click();
    await expect(dialog).toBeVisible();
    const cover=await read('scene').first().getAttribute('data-full');
    await expect(read('dialog-image')).toHaveAttribute('src',cover);
    await read('dialog-original').click();
    await expect(read('dialog-image')).toHaveAttribute('src',await read('scene').first().getAttribute('data-flat'));
    await read('dialog-close').click();
    const spreads=read('select');
    const count=await spreads.count();
    expect(count).toBeGreaterThanOrEqual(16);
    const seen=new Set();
    for(let i=0;i<count;i++){
      await read('page-picker').selectOption(String(i));
      const image=read('book-paper').locator('img');
      const target=await spreads.nth(i).getAttribute('data-src');
      await expect(image).toHaveAttribute('src',target);
      await expect.poll(()=>image.evaluate(el=>el.complete&&el.naturalWidth>0)).toBe(true);
      seen.add(target);
    }
    expect(seen.size).toBe(count);
    await read('next').click();
    await expect(read('page-picker')).toHaveValue('0');
    await read('prev').click();
    await expect(read('page-picker')).toHaveValue(String(count-1));
    await read('next').click();
    await root.locator('button[data-mode="flat"]').click();
    await expect(read('reader')).toHaveAttribute('data-mode','flat');
    await read('reader-open').press('ArrowRight');
    await expect(read('page-picker')).toHaveValue('1');
    await read('reader-open').click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(read('dialog-count')).toContainText('03 /');
    await read('dialog-next').click();
    await expect(read('dialog-count')).toContainText('04 /');
    await read('dialog-prev').click();
    await expect(read('dialog-count')).toContainText('03 /');
    await read('dialog-zoom').click();
    await expect(read('dialog-zoom')).toHaveAttribute('aria-pressed','true');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(read('reader-open')).toBeFocused();
    expect(errors).toEqual([]);
  });
}

test('A second page turn supersedes the first',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/projects/'+slug+'/');
  const next=page.locator('[data-reader] [data-next]');
  await next.click();
  await expect(page.locator('[data-reader]')).toHaveAttribute('aria-busy','true');
  await next.click();
  await expect(page.locator('[data-reader]')).not.toHaveAttribute('aria-busy','true');
  await expect(page.locator('.vcat-turn-layer')).toHaveCount(0);
  await expect(page.locator('[data-book-paper] img')).toHaveAttribute('src',await page.locator('[data-select="2"]').getAttribute('data-src'));
});
