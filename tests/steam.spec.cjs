const {review, enlarge, pictures, cue, expect} = require('./case-review.cjs');

review('railway-scenes','The motion curves and wheel match the same frame of the Blender pass',async({root,page,item})=>{
  const engine=root.locator('.steam-demo');
  const tracks=item.blocks[6].tracks;
  await expect(engine.locator('polyline')).toHaveCount(2);
  expect(tracks.wheel).toHaveLength(117);
  for(const [i,frame] of [40,65,80].entries()){
    await cue(engine,i);
    const n=frame-1;
    const coords=tracks.wheel[n];
    const wheel=engine.locator('[data-wheel]');
    await expect(engine.locator('.steam-needle')).toHaveAttribute('transform','translate('+(n*4)+',0)');
    for(const [index,layer] of ['lift','ride'].entries()){
      expect(Number(await engine.locator('.steam-needle circle').nth(index).getAttribute('cy'))).toBeCloseTo(110-tracks[layer][n],1);
    }
    if(coords){
      const xy=await wheel.locator('circle').evaluateAll(nodes=>nodes.flatMap(node=>['cx','cy'].map(attr=>node.getAttribute(attr))));
      expect(xy.join(' ')).toBe(coords);
    } else await expect(wheel).toHaveCSS('visibility','hidden');
  }
  const media=await pictures(root,'.rail-prints [data-zoom]',4);
  await enlarge(page,media.last());
});
