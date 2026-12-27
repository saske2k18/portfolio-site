const {review, enlarge, pictures, expect} = require('./case-review.cjs');

review('stone','Three materials, two edits and seven clips support the same path study',async({root,page,item,width})=>{
  const hero=root.locator('.slab-hero img');
  await hero.evaluate(img=>img.decode());
  const src=await hero.evaluate(img=>img.currentSrc);
  if(width<=670) {
    const portrait=item.blocks[4].assets[2].src;
    const {avif,variants}=item.imageMetadata[portrait];
    expect(avif.map(image=>image.url)).toContain(new URL(src).pathname);
    const fallback=root.locator('.slab-hero picture source:not([type])');
    const choices=(await fallback.getAttribute('srcset')).split(',').map(s=>s.trim().split(' ')[0]);
    expect(choices).toEqual([...variants.map(image=>image.url),portrait]);
  }
  await expect(root.locator('.slab-size')).toContainText('990 × 330 × 55');
  await expect(root.locator('.slab-materials li')).toHaveCount(3);
  await expect(root.locator('video')).toHaveCount(7);
  const stages=await pictures(root,'.slab-triptych [data-zoom]',3);
  await enlarge(page,stages.last());
  await pictures(root,'.slab-film [data-zoom]',4);
  const editions=root.locator('.slab-film video,.slab-tail video');
  for(let i=0;i<2;i++){
    const v=editions.nth(i);
    await expect(v).toHaveAttribute('src',item.blocks[0].assets[i].video);
    await v.scrollIntoViewIfNeeded();
    await v.evaluate(el=>el.play());
    await expect.poll(()=>v.evaluate(el=>el.currentTime)).toBeGreaterThan(0);
  }
  await expect(editions.first()).toHaveJSProperty('paused',true);
});
