const {review, pictures, cue, jump, expect} = require('./case-review.cjs');

review('railway-scenes','All railway stops, panoramic film and the Moscow ident',async({root,page,modal,prefix})=>{
  const nav=root.locator('.rail-heading nav');
  for(const id of ['rail-town','platform-layout','moscow-railway','steam-engine']){
    await jump(page,nav.locator('[href="#'+id+'"]'),id,modal);
  }
  const screen=root.locator('.rail-movie');
  for(const i of [3,0,2,1]) await cue(screen,i);
  const city=root.locator('.rail-transit .cue-player');
  for(const i of [0,2,1]) await cue(city,i);
  await pictures(root,'.rail-clay [data-zoom]',4);
  await expect(root.locator('.rail-transit a')).toHaveAttribute('href',prefix+'/projects/social-motion-collection/#social-graphics');
});
