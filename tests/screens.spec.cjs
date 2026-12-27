const {test,expect}=require('@playwright/test');
const projects=require('../public/data/projects.json');
const {settle,measure}=require('./viewport-groups.cjs');

const sizes=[[1280,614],[1440,900],[1920,900]];
for(const id of ['home',...projects.map(p=>p.id)]){
  test('Reading height, both languages — '+id,async({page})=>{
    test.setTimeout(60_000);
    for(const prefix of ['','/en']){
      await page.goto(prefix+(id==='home'?'/':'/projects/'+id+'/'),{waitUntil:'domcontentloaded'});
      await page.evaluate(settle);
      for(const [width,height] of sizes){
        await page.setViewportSize({width,height});
        await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
        const report=await page.evaluate(measure,{anchors:true});
        const context=[id,prefix||'/ru',width+'×'+height].join(' ');
        expect(report.units.length,context).toBeGreaterThan(1);
        expect.soft(report.issues,context).toEqual([]);
      }
    }
  });
}

for (const project of projects) {
  if (['smart-home','gothic'].includes(project.template)) continue;
  const id=project.id;
  test('Dialog height and chapter links — '+id,async({page})=>{
    test.setTimeout(60_000);
    const dialog=page.locator('#project-modal[open]');
    for (const [prefix,width,height] of [['',1280,614],['/en',1440,900]]) {
      await page.setViewportSize({width,height});
      await page.goto(prefix+'/#project/'+id,{waitUntil:'domcontentloaded'});
      await expect(dialog.locator('.case-root[data-project="'+id+'"]')).toBeVisible();
      await page.evaluate(settle);
      const report=await page.evaluate(measure,{anchors:true,follow:true});
      const context=[id,prefix||'/ru',width+'×'+height].join(' ');
      expect(report.units.length,context).toBeGreaterThan(1);
      expect.soft(report.issues,context).toEqual([]);
      await expect(dialog).toBeVisible();
    }
  });
}

// Flex can split a two-digit index between lines without overflowing its box.
for (const prefix of ['', '/en']) {
  test('Small section labels keep whole words and numbers — '+(prefix||'/ru'),async({page})=>{
    const groups=[
      ['presentation-design','.deck-index nav a',[320,366,390,480]],
      ['vniizht-merchandise','.gift-menu nav a',[320,390]],
      ['solar-system','.sun-layers button',[320,390]],
      ['railway-scenes','.cue-stack .cue-mark',[960,1024]],
      ['spring-greetings','.cue-stack .cue-mark',[960,1024]],
    ];
    for (const [slug,selector,widths] of groups) {
      await page.goto(prefix+'/projects/'+slug+'/',{waitUntil:'domcontentloaded'});
      const labels=page.locator(selector);
      await expect(labels.first()).toBeVisible();
      for (const width of widths) {
        await page.setViewportSize({width,height:width>=960?540:844});
        const split=await labels.evaluateAll(async nodes=>{
          await document.fonts.ready;
          const range=document.createRange(),errors=[];
          for (const label of nodes) {
            const walker=document.createTreeWalker(label,NodeFilter.SHOW_TEXT);
            for (let node=walker.nextNode();node;node=walker.nextNode()) {
              for (const match of node.data.matchAll(/[\p{Letter}\p{Number}]{2,}/gu)) {
                range.setStart(node,match.index);
                range.setEnd(node,match.index+match[0].length);
                const boxes=[...range.getClientRects()];
                if (boxes.some(r=>Math.abs(r.top-boxes[0].top)>3)) errors.push(match[0]);
              }
            }
          }
          return errors;
        });
        expect.soft(split,slug+' '+width).toEqual([]);
      }
    }
  });
}
