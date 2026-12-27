const {review, enlarge, pictures, expect} = require('./case-review.cjs');

review('winter-identity','Snow globe compositions retain their proportions and original resolution',async({root,page,prefix})=>{
  const views=await pictures(root,'#winter-globe [data-zoom]',4);
  for(const el of await views.locator('img').all()){
    await el.scrollIntoViewIfNeeded();
    await el.evaluate(img=>img.decode());
    const diff=await el.evaluate(img=>{
      const r=img.getBoundingClientRect();
      return Math.abs(r.width/r.height-img.naturalWidth/img.naturalHeight);
    });
    expect(diff).toBeLessThan(.02);
  }
  await enlarge(page,views.last());
  await expect(root.locator('#winter-globe a')).toHaveAttribute('href',prefix+'/projects/spring-greetings/');
},[320,390,760,880,1440]);
