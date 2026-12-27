const {review, enlarge, pictures, cue, jump, expect} = require('./case-review.cjs');

review('castle-puzzle','Four rooms, three walkthroughs and a solvable two-ring lock',async({root,page,modal,prefix})=>{
  const pins=root.locator('[data-place]');
  await expect(pins).toHaveCount(4);
  const model=root.locator('.castle-plan [data-zoom]');
  await expect(model).toHaveAttribute('data-zoom', /castle-cutaway/);
  await model.press('Enter');
  const dialog=page.locator('.folio-lightbox[open]');
  await expect(dialog.locator('img')).toHaveAttribute('src',await model.getAttribute('data-zoom'));
  await page.keyboard.press('Escape');
  await expect(model).toBeFocused();
  for(let i=0;i<4;i++){
    await pins.nth(i).click();
    await expect(root.locator('[data-choice-panel]:visible')).toHaveAttribute('data-choice-panel',String(i));
    await expect(root.locator('[data-choice][aria-pressed=true]')).toHaveAttribute('data-choice',String(i));
  }
  await root.locator('[data-choice]').last().press('ArrowRight');
  await expect(pins.first()).toHaveAttribute('aria-pressed','true');
  await enlarge(page,root.locator('.castle-room:visible [data-zoom]').first());
  const lock=await jump(page,root.locator('.castle-name a'),'lock',modal);
  const outer=lock.locator('[data-rotate="0"]'),inner=lock.locator('[data-rotate="1"]');
  for(let i=0;i<2;i++)await outer.press('Enter');
  await expect(root.locator('.aligned')).toHaveCount(1);
  for(let i=0;i<3;i++)await inner.press('ArrowLeft');
  await expect(lock).toHaveClass(/unlocked/);
  await expect(lock.locator('[data-state]')).toHaveText(prefix?'Door unlocked':'Дверь открыта');
  await lock.locator('[data-reset]').click();
  await expect(lock.locator('.aligned')).toHaveCount(0);
  for(const clip of await root.locator('.castle-clip').all())await cue(clip,1);
});
review('solar-system','Earth diagram, matching notes and both original sequences',async({page,root,modal})=>{
  const cut=await jump(page,root.locator('.solar-system a'),'earth-inside',modal);
  for(let i=0;i<4;i++){
    await cut.locator('[data-choice]').nth(i).click();
    for(const k of ['.sun-globe','.sun-notes']) await expect(cut.locator(k+' [data-choice-panel]:visible')).toHaveAttribute('data-choice-panel',String(i));
  }
  await enlarge(page,cut.locator('[data-zoom]'));
  await pictures(root,'.sun-modes [data-zoom]',4);
  for(const stage of await root.locator('.sun-reel').all())await cue(stage,2);
});
review('project-cobra-3d-pipeline','UV maps and three rig poses preserve all 22 projections',async({root,page,modal})=>{
  const section=await jump(page,root.locator('a[href="#cobra-motion"]'),'cobra-motion',modal);
  await cue(section,2);
  const diagrams=root.locator('svg.cobra-bones');
  await expect(diagrams).toHaveCount(3);
  for(const diagram of await diagrams.all()){
    await expect(diagram.locator('g')).toHaveCount(22);
    await expect(diagram.locator('.hood')).toHaveCount(2);
    await expect(diagram.locator('.head')).toHaveCount(1);
  }
  const maps=await pictures(root,'.cobra-maps [data-zoom]',3);
  await enlarge(page,maps.last());
});
review('signal-home','Three shot boards and the separate blocking pass',async({root,page})=>{
  await expect(root.locator('.signal-board time')).toHaveCount(3);
  const suit=await pictures(root,'.signal-suit [data-zoom]',3);
  await enlarge(page,suit.nth(1));
  for (const board of await root.locator('.signal-board').all())await pictures(board,'[data-zoom]',3);
  await root.locator('.signal-blocking .film-start').click();
  await expect.poll(()=>root.locator('.signal-blocking video').evaluate(v=>v.currentTime)).toBeGreaterThan(0);
});
review('vdnkh-night','Walkthrough timeline and original effect pairs',async({page,root,modal})=>{
  await jump(page,root.locator('a[href="#first-contact"]'),'first-contact',modal);
  await expect(root.locator('.night-fx time')).toHaveCount(4);
  for (const pair of await root.locator('.night-pair').all())await pictures(pair,'[data-zoom]',2);
  const layers=await pictures(root,'.night-stack [data-zoom]',3);
  await enlarge(page,layers.first());
});
review('hrenovium','Real menu variants, detailed bookmarks and a link to the public release',async({root,page,item})=>{
  await expect(root.locator('.hr-emblem img')).toHaveAttribute('src',item.coverImage);
  await expect(root.locator('.hr-orbit .folio-button')).toHaveAttribute('href',item.release);
  const detail=root.locator('.hr-library [data-zoom]');
  await expect(detail).toHaveAttribute('data-zoom',item.blocks[0].assets[1].src);
  await enlarge(page,detail);
  await pictures(root,'.hr-menus [data-zoom]',3);
  await pictures(root,'.hr-shifts [data-zoom]',3);
});
