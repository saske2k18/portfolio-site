const {review, enlarge, pictures, expect} = require('./case-review.cjs');

review('winter-identity','Quiz questions and their answers stay paired in the open layouts',async({root,page,item})=>{
  const quiz=root.locator('#winter-quiz');
  const originals=item.blocks[4].assets;
  await pictures(quiz,'[data-zoom]',13);
  for(let i=0;i<3;i++){
    const pair=quiz.locator('.december-riddles figure').nth(i);
    await expect(pair.locator('figcaption')).not.toBeEmpty();
    expect(await pair.locator('[data-zoom]').evaluateAll(nodes=>nodes.map(el=>el.dataset.zoom))).toEqual([originals[3+i].src,originals[i].src]);
  }
  const questions=await pictures(quiz,'.december-extra [data-zoom]',5);
  await enlarge(page,questions.first());
  await pictures(quiz,'.december-borders [data-zoom]',2);
});
