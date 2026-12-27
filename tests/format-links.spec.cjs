const {review, jump, test, expect} = require('./case-review.cjs');

review('social-motion-collection','Storyboards jump straight to the matching complete film',async({root,page,modal,item})=>{
  const items=item.blocks.find(b=>b.type==='artboards').assets;
  for(const board of [items[0],items[4]]){
    const link=root.locator('#'+board.anchor+' .cross-link');
    const card=await jump(page,link,'film-'+board.film,modal);
    await expect(card.locator('[data-film]')).toHaveAttribute('href',item.motion.entries[board.film].url);
  }
});

test('Late page load leaves the link under a held pointer in place',async({page})=>{
  await page.setViewportSize({width:320,height:780});
  let release;
  const waiting=new Promise(resolve=>{release=resolve});
  // A small pending image delays pageshow without changing the layout.
  await page.route('**/projects/social-motion-collection/',async route=>{
    const response=await route.fetch();
    const dot='<img alt="" style="position:fixed;opacity:0" width="1" height="1" src="/delayed.gif">';
    await route.fulfill({response,body:(await response.text()).replace('</body>',dot+'</body>')});
  });
  await page.route('**/delayed.gif',async route=>{
    await waiting;
    await route.fulfill({contentType:'image/gif',body:Buffer.from('R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=','base64')});
  });
  const a=page.locator('#space-in-motion .cross-link');
  let previous;
  try{
    await page.goto('/projects/social-motion-collection/#space-in-motion',{waitUntil:'domcontentloaded'});
    await expect.poll(()=>page.locator('#space-in-motion').evaluate(el=>Math.abs(el.getBoundingClientRect().top-parseFloat(getComputedStyle(el).scrollMarginTop)))).toBeLessThan(3);
    await a.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    previous=await a.boundingBox();
    await page.mouse.move(previous.x+previous.width/2,previous.y+previous.height/2);
    await page.mouse.down();
    expect(await page.evaluate(()=>document.readyState)).toBe('interactive');
  }finally{release()}
  await page.waitForLoadState('load');
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  expect(Math.abs((await a.boundingBox()).y-previous.y)).toBeLessThan(2);
  await page.mouse.up();
  await expect(page).toHaveURL(/\/projects\/social-motion-collection\/#film-24$/);
});
