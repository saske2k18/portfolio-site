const {review, enlarge, pictures, expect} = require('./case-review.cjs');

review('winter-identity','Autumn to winter, three colour treatments and their letterheads',async({root,page,item,prefix})=>{
  const photos=await pictures(root,'.december-map [data-zoom]',4);
  await enlarge(page,photos.last());
  await expect(root.locator('.december-view a')).toHaveAttribute('href',prefix+'/projects/vniizht-website/');
  await expect(root.locator('.december-suite')).toHaveCount(3);
  for(let i=0;i<3;i++){
    const list=await pictures(root.locator('.december-suite').nth(i),'[data-zoom]',3);
    const urls=await list.evaluateAll(nodes=>nodes.map(el=>el.dataset.zoom));
    expect(urls).toEqual([0,3,6].map(k=>item.blocks[1].assets[i+k].src));
  }
  await pictures(root,'.december-email [data-zoom]',6);
  await pictures(root,'.december-sign [data-zoom]',4);
});
