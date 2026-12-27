const {test,expect}=require('@playwright/test');
const checkFilmStop=require('./film-stop.cjs');

async function zoom(page,button,name){
  await expect(button).toHaveAttribute('data-zoom',new RegExp('-spring-'+name+'\\.webp$'));
  await button.click();
  const view=page.locator('.folio-lightbox:visible img');
  await expect(view).toHaveAttribute('src',await button.getAttribute('data-zoom'));
  await view.evaluate(image=>image.decode());
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
}

for(const [width,base] of [[320,''],[390,'/en'],[880,'modal'],[1440,'']]){
  test('Spring greeting, postcard faces, print sheet, dated layouts and film at '+width,async({page})=>{
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    page.on('response',resp=>{if(resp.status()>=400)issues.push([resp.status(),resp.url()])});
    await page.setViewportSize({width,height:width<600?844:930});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(base==='modal'?'/#project/spring-greetings/spring-post':base+'/projects/spring-greetings/#spring-post');
    const card=page.locator('#spring-post:visible');
    await expect(card.locator('h2')).toBeInViewport();
    const turn=card.locator('[data-post-turn]:visible');
    const inspect=card.locator('.sp-zoom:visible');
    for(const [i,name] of ['tulip','blue','wreath'].entries()){
      if(i)await card.locator('[aria-pressed=true][data-choice]').press('ArrowRight');
      await expect(turn).toHaveAttribute('aria-pressed','false');
      await zoom(page,inspect,'card-'+name);
      await turn.press('Space');
      await expect(turn).toHaveAttribute('aria-pressed','true');
      await zoom(page,inspect,'back');
      await expect(card.locator('.sp-note:visible span:visible')).toContainText(base==='/en'?'addresses':'Адреса');
      await card.locator('.sp-flip:visible').click();
      await expect(turn).toHaveAttribute('aria-pressed','false');
    }
    const sheet=page.locator('#spring-sheets:visible');
    const cut=sheet.locator('input');
    const full=sheet.locator('.sp-quarters:visible');
    const leaves=full.locator('span');
    await expect(leaves).toHaveCount(4);
    await expect(leaves.first()).not.toHaveCSS('transform','none');
    await cut.uncheck();
    await expect(leaves.first()).toHaveCSS('transform','none');
    for(const [i,name] of ['tulip','wreath'].entries()){
      await sheet.locator('[data-choice="'+i+'"]').click();
      await zoom(page,full,'sheet-'+name);
      const positions=await leaves.evaluateAll(items=>items.map(part=>{
        const area=part.getBoundingClientRect(),img=part.querySelector('img').getBoundingClientRect();
        return [(area.left-img.left)/area.width,(area.top-img.top)/area.height,img.width/area.width,img.height/area.height].map(Math.round);
      }));
      expect(positions).toEqual([[0,0,2,2],[1,0,2,2],[0,1,2,2],[1,1,2,2]]);
    }
    const formats=page.locator('#spring-formats:visible');
    for(const [i,names] of [['congrats','news'],['header','newswide']].entries()){
      await formats.locator('[data-choice="'+i+'"]').click();
      const close=append=>formats.locator('.sp-edges:visible '+append);
      const arrow=close('svg');
      await expect(arrow).toHaveAttribute('viewBox','0 0 '+(i?1665:1416)+' 1104');
      const ends=await arrow.locator('line').evaluate(line=>[line.x1.baseVal.value,line.x2.baseVal.value]);
      expect(ends).toEqual(i?[676,396]:[872,1230]);
      // The exports are twice the size of the original Figma frames.
      expect((ends[1]-ends[0])/2).toBe(i?-140:179);
      const guides=formats.locator('input');
      await guides.uncheck();
      await expect(arrow).toBeHidden();
      await guides.press('Space');
      await expect(arrow).toBeVisible();
      for(const [j,name] of names.entries()){
        const btn=close('button').nth(j);
        await zoom(page,btn,name);
        const box=await btn.locator('.sp-detail').boundingBox(),img=await btn.locator('img').boundingBox();
        expect(Math.abs(img.width-box.width*2)).toBeLessThan(1);
        expect(Math.abs(box.x+box.width-img.x-img.width)).toBeLessThan(1);
      }
    }
    const film=page.locator('#spring-motion:visible');
    const main=film.locator('video');
    const play=film.locator('.film-start');
    for(const n of [26,68,162]){
      const cue=film.locator('[data-sign-frame="'+n+'"]');
      await cue.click();
      await expect(cue).toHaveAttribute('aria-current','true');
      await expect.poll(()=>main.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*30000/1001)+1)).toBe(n);
      await checkFilmStop(film,n,'spring',n===68);
    }
    await play.click();
    await expect.poll(()=>main.evaluate(m=>!m.paused&&m.currentTime>5.6)).toBe(true);
    await expect(film.locator('.frame-still')).toHaveCount(0);
    await play.click();
    await expect.poll(()=>main.evaluate(m=>m.paused)).toBe(true);
    const mark=page.locator('#spring-mark:visible');
    await mark.locator('input').check();
    await expect(mark.locator('img').first()).toHaveCSS('width','64px');
    await zoom(page,mark.locator('.study-image').first(),'avatar-b');
    const town=page.locator('#spring-square:visible');
    const split=town.locator('input');
    await split.press('End');
    await expect(split).toHaveValue('100');
    await split.press('Home');
    await expect(split).toHaveValue('0');
    await zoom(page,town.locator('.compare-links button').last(),'vk');
    await expect(town.locator('a')).toHaveAttribute('href',/vniizht-website\/#campus-map$/);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
    expect(issues).toEqual([]);
  });
}
