const {review, enlarge, pictures, cue, expect} = require('./case-review.cjs');

review('proton','Assembly line, poster illustration, wafer layers and interface videos',async({page,root})=>{
  const plant=root.locator('.plant-site .cue-player');
  for(const i of [3,2,1,0]) await cue(plant,i);
  const drawing=root.locator('.plant-outline');
  await expect(drawing.locator('svg')).toHaveAttribute('viewBox','0 0 600 390');
  await expect(drawing.locator('.plant-glass use')).toHaveCount(2);
  await enlarge(page,root.locator('.plant-sheet [data-zoom]'));
  await expect(root.locator('.plant-icons video')).toHaveCount(3);
  await pictures(root,'.plant-icons [data-zoom]',3);
});
