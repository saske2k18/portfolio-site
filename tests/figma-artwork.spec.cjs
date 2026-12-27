const {review, enlarge, pictures, cue, jump, expect} = require('./case-review.cjs');

review('social-motion-collection','Two space artworks, six signs at their true entrance frames and three film timelines',async({root,page,modal})=>{
  const part=await jump(page,root.locator('a[href="#figma-frames"]'),'figma-frames',modal);
  const options=await pictures(part,'.dispatch-orbit [data-zoom]',2);
  await enlarge(page,options.last());
  const player=root.locator('#quality-in-motion');
  await pictures(player,'[data-cue] img',6);
  for(const i of [1,2,0]){
    await cue(player,i);
    expect(await player.locator('video').evaluate(v=>Math.ceil(v.currentTime*30000/1001))).toEqual([30,39,54][i]);
  }
  await pictures(root,'.dispatch-traces [data-zoom]',9);
  await expect(root.locator('.dispatch-separate video')).toHaveCount(2);
});
