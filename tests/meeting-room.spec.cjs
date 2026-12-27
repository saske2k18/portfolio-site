const {review, enlarge, pictures, jump, expect} = require('./case-review.cjs');

review('meeting-room','The floor plan and room index point to the same four sets of three views',async({root,page,modal})=>{
  const labels=root.locator('.office-index nav a');
  const pins=root.locator('.office-plan a');
  await expect(pins).toHaveCount(4);
  for(let i=0;i<4;i++){
    const key='room-'+(i+1);
    await expect(pins.nth(i)).toHaveAttribute('href','#'+key);
    await expect(labels.nth(i)).toHaveAttribute('href','#'+key);
    const section=await jump(page,(i%2 ? labels:pins).nth(i),key,modal);
    await expect(section.locator('figcaption')).toHaveCount(3);
    const photos=await pictures(section,'[data-zoom]',3);
    if(i===1)await enlarge(page,photos.last());
  }
  await pictures(root,'.office-revision [data-zoom]',2);
  await pictures(root,'.office-early [data-zoom]',2);
});
