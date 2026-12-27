const {expect}=require('@playwright/test');

// Check the picture a reader actually sees. A paused decoder may still be
// showing the preceding frame even when its native currentTime is correct.
module.exports=async function checkFilmStop(scope,n,stem,zoom=false){
  let suffix='-still-'+stem+'-'+String(n).padStart(3,'0')+'.webp';
  if(stem==='transit'&&n===115)suffix='-transit-split.webp';
  if(stem==='spring')suffix='-spring-hold-'+n+'.webp';
  if(stem==='loco')suffix='-loco-stop-'+n+'.webp';
  const picture=scope.locator('.frame-still');
  const movie=scope.locator('video');
  const open=scope.locator('.frame-open');
  await expect(picture).toBeVisible();
  expect(await picture.getAttribute('src')).toMatch(new RegExp(suffix.replace('.','\\.')+'$'));
  await expect(open).toHaveAttribute('data-zoom',await picture.getAttribute('src'));
  const dimensions=await picture.evaluate(i=>[i.naturalWidth,i.naturalHeight]);
  expect(dimensions).toEqual(await movie.evaluate(v=>[v.width,v.height]));
  const frame=await picture.boundingBox(),player=await movie.boundingBox();
  for(const field of ['x','y','width','height'])expect(Math.abs(frame[field]-player[field])).toBeLessThan(1);
  const layout=await open.evaluate(button=>{
    const reader=button.closest('.frame-reader');
    const flow=reader.closest('[data-feed-cues]');
    const link=button.getBoundingClientRect();
    const scrub=reader.querySelector('input').getBoundingClientRect();
    const controls=[...flow.querySelectorAll('[data-sign-frame]')];
    return {
      enoughSpace:link.height>=44&&link.top>=scrub.bottom,
      overlaps:controls.some(control=>{
        const other=control.getBoundingClientRect();
        return link.left<other.right&&link.right>other.left&&link.top<other.bottom&&link.bottom>other.top;
      }),
    };
  });
  expect(layout).toEqual({enoughSpace:true,overlaps:false});
  if(zoom){
    await open.click();
    const page=scope.page(),image=page.locator('.folio-lightbox:visible img');
    await expect(image).toHaveAttribute('src',await picture.getAttribute('src'));
    await image.evaluate(img=>img.decode());
    expect(await image.evaluate(i=>[i.naturalWidth,i.naturalHeight])).toEqual(dimensions);
    await page.keyboard.press('Escape');
    await expect(open).toBeFocused();
  }
};
