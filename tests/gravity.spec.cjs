const {review, enlarge, cue, expect} = require('./case-review.cjs');

review('particles-and-orbits','Flyby timeline, original terrain elevations and both particle studies',async({page,root,item})=>{
  const orb=root.locator('.gravity-orb');
  for(const i of [1,2,0])await cue(orb,i);
  await enlarge(page,orb.locator('[data-zoom]'));
  const canvas=root.locator('canvas[data-terrain]');
  expect(JSON.parse(await canvas.getAttribute('data-terrain'))).toEqual(item.blocks[1].profile);
  expect(await canvas.evaluate(el=>{
    const pix=el.getContext('2d').getImageData(0,0,el.width,el.height).data;
    let coloured=0;
    for(let i=0;i<pix.length;i+=4) if(pix[i+3] && pix[i+2]>90)coloured++;
    return coloured;
  })).toBeGreaterThan(400);
  const films=root.locator('.gravity-pair video');
  await expect(films).toHaveCount(2);
  for (const video of await films.all()) {
    await video.locator('..').locator('.film-start').click();
    await expect.poll(()=>video.evaluate(v=>v.currentTime)).toBeGreaterThan(0);
  }
  await expect(films.first()).toHaveJSProperty('paused',true);
  await expect.poll(()=>films.last().evaluate(v=>v.currentTime)).toBeGreaterThan(0);
});
