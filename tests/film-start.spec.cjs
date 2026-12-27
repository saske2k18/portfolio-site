const {test,expect}=require('@playwright/test');
for(const [id,length] of [['signal-home','00:12'],['vdnkh-night','00:48']]){
  test('Film poster, keyboard playback and cue entry for '+id,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    for(const [width,path] of [[1440,'/projects/'+id+'/'],[390,'/en/#project/'+id]]){
      await page.setViewportSize({width,height:844});
      await page.goto(path,{waitUntil:'domcontentloaded'});
      const panel=page.locator('.film-launch');
      const movie=panel.locator('video');
      const play=panel.locator('.film-start');
      await expect(play).toHaveAccessibleName(new RegExp(length));
      expect(await movie.evaluate(v=>v.paused&&!v.controls)).toBe(true);
      const cue=page.locator('.cue-player [data-cue]').last();
      if(width===1440){
        await play.press('Enter');
        await expect.poll(()=>movie.evaluate(v=>!v.paused&&v.currentTime>0)).toBe(true);
      }
      await cue.click();
      await expect(play).toHaveCount(0);
      await expect.poll(()=>movie.evaluate(v=>v.controls&&v.paused&&!v.seeking&&v.readyState>=2)).toBe(true);
      await expect.poll(()=>movie.evaluate(v=>v.currentTime)).toBeCloseTo(Number(await cue.getAttribute('data-cue')),1);
    }
    expect(issues).toEqual([]);
  });
}

for(const [id,selector,duration] of [
  ['railway-dictionary','.lex-cuts figure:first-child','0:11'],
  ['exhibition-design','.expo-phone','00:10']
]){
  test('Portrait play label and duration stay together on the '+id+' poster',async({page})=>{
    for(const prefix of ['','/en']){
      await page.goto(prefix+'/projects/'+id+'/');
      const area=page.locator(selector+':visible').first();
      const play=area.locator('button.film-start');
      await expect(play).toHaveAccessibleName(new RegExp((prefix?'Play':'Смотреть')+' · '+duration));
      await page.evaluate(()=>document.fonts.ready);
      for(const [width,height] of [[320,674],[390,844],[760,920],[761,900],[768,1024],[1024,768],[1366,768],[1440,900],[1920,900],[2560,1440]]){
        await page.setViewportSize({width,height});
        const label=await play.evaluate(el=>{
          const r=document.createRange();
          r.selectNodeContents(el);
          const box=el.getBoundingClientRect();
          const icon=parseFloat(getComputedStyle(el,'::before').width);
          const gap=parseFloat(getComputedStyle(el).columnGap);
          const rects=[...r.getClientRects()].filter(a=>a.width>0&&a.height>0);
          return {
            width:el.scrollWidth-el.clientWidth,
            lines:new Set(rects.map(a=>Math.round(a.y))).size,
            space:Math.min(...rects.map(a=>box.right-a.right)),
            start:(rects[0].left-box.left-gap-icon)/box.width,
            height:box.height
          };
        });
        expect(label.lines,'Lines at '+width).toBe(1);
        expect(label.space,'Right inset at '+width).toBeGreaterThan(7.5);
        if(id==='exhibition-design')expect(label.start,'Vertical mark at '+width).toBeGreaterThan(.13);
        expect(label.width).toBeLessThanOrEqual(1);
        expect(label.height).toBeGreaterThan(44);
      }
      await page.setViewportSize({width:768,height:900});
      await play.press('Enter');
      await expect.poll(()=>area.locator('video').evaluate(v=>v.controls&&v.currentTime>0)).toBe(true);
    }
  });
}
