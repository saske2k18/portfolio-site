const {test,expect}=require('@playwright/test');
for(const [width,path] of [[1440,'/projects/railway-scenes/'],[390,'/en/projects/railway-scenes/'],[760,'/#project/railway-scenes']]){
  test('Railway film, camera, scale and colour comparison at '+width,async({page})=>{
    test.setTimeout(50000);
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.setViewportSize({width,height:844});
    await page.goto(path,{waitUntil:'domcontentloaded'});
    const root=page.locator('.railway');
    const seasons=root.locator('.rail-seasons');
    await seasons.locator('[data-choice]').first().press('End');
    await expect(seasons.locator('.study-panel:visible img')).toHaveAttribute('src',/rail-day/);
    await seasons.locator('.study-panel:visible button').click();
    await expect(page.locator('.folio-lightbox img')).toHaveAttribute('src',/rail-day/);
    await page.keyboard.press('Escape');
    const scope=root.locator('.rail-projector');
    const film=scope.locator('video');
    await expect(scope.locator('[data-rail-view="'+Number(width<=760)+'"]')).toHaveAttribute('aria-pressed','true');
    await scope.locator('[data-rail-view="1"]').click();
    const h=(await film.boundingBox()).height;
    await expect(film).toHaveCSS('object-fit','cover');
    for(const cue of await scope.locator('[data-cue]').all()){
      await cue.click();
      await expect.poll(()=>film.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2)).toBe(true);
      await expect.poll(()=>film.evaluate(v=>v.currentTime)).toBeCloseTo(Number(await cue.getAttribute('data-cue')),1);
      await expect(cue).toHaveAttribute('aria-pressed','true');
    }
    await expect(film).toHaveCSS('object-fit','contain');
    await scope.locator('[data-rail-view="0"]').click();
    expect((await film.boundingBox()).height).toBeLessThan(h);
    await expect.poll(()=>film.evaluate(v=>v.currentTime)).toBeCloseTo(9.6,1);
    await scope.locator('[data-cue]').first().click();
    await film.evaluate(v=>{v.muted=true;return v.play()});
    await expect.poll(()=>film.evaluate(v=>v.currentTime)).toBeGreaterThan(.6);
    await root.locator('.rail-reference summary').click();
    await expect(root.locator('.rail-reference img:visible')).toHaveCount(2);
    await expect(root.locator('.rail-station > .study-compare')).toHaveCount(1);
    const slider=root.locator('.compare-stack').getByRole('slider');
    await slider.press('Home');
    await expect(slider).toHaveAttribute('aria-valuetext',/ 0%,/);
    await slider.press('End');
    await expect(slider).toHaveAttribute('aria-valuetext',/ 100%,/);
    const card=root.locator('.rail-light video');
    await card.evaluate(v=>{v.muted=true;return v.play()});
    expect(await film.evaluate(v=>v.paused)).toBe(true);
    await root.locator('.rail-light [data-choice]').nth(1).click();
    expect(await card.evaluate(v=>v.paused)).toBe(true);
    const group=root.locator('.rail-layouts');
    const tabs=group.locator('[data-choice]');
    const view=group.locator('[data-choice-panel]:visible');
    const study=view.locator('video');
    const stepper=view.getByRole('slider');
    const frame=view.locator('[data-frame]');
    const atFrame=async n=>{
      await expect(frame).toHaveText(String(n).padStart(3,'0'));
      await expect.poll(()=>study.evaluate(v=>v.paused&&!v.seeking&&v.readyState>=2&&Math.min(180,1+Math.floor(v.currentTime*30000/1001+1e-4)))).toBe(n);
    };
    const enlarge=root.locator('.rail-poster');
    const exact=async n=>{
      const still=group.locator('.frame-still');
      const number=String(n).padStart(3,'0');
      await expect(still).toBeVisible();
      await expect(still).toHaveAttribute('src',n===142?/rail-four-pass\.webp$/:new RegExp('rail-cut-'+number+'\\.webp$'));
      await expect(still).toHaveCSS('object-position',await study.evaluate(v=>getComputedStyle(v).objectPosition));
      await expect(enlarge).toHaveAttribute('data-zoom',await still.getAttribute('src'));
      await expect(enlarge.locator('[data-frame-link]')).toHaveText(number);
    };
    await expect(group.locator('.frame-still')).toHaveCount(0);
    await expect(frame).toHaveText('142');
    await expect(group.locator('video')).toHaveCount(1);
    await expect(study).toHaveAttribute('poster',/rail-four-pass/);
    const filmRatio=()=>study.evaluate(v=>v.getBoundingClientRect().height/v.getBoundingClientRect().width);
    await expect(study).toHaveCSS('object-position',/^50% 0(?:px|%)$/);
    expect(await filmRatio()).toBeCloseTo(736/1350,2);
    await view.locator('.film-start').click();
    await expect.poll(()=>study.evaluate(v=>v.currentTime)).toBeGreaterThan(.25);
    await tabs.nth(1).click();
    await expect(study).toHaveCSS('object-position','50% 100%');
    // Record the requested frame. A native decoder can briefly report the
    // adjacent timestamp before the paused-seek correction completes.
    // atFrame requires the label AND the paused video to reach this frame.
    const stopped=Number(await stepper.inputValue());
    expect(stopped).toBeGreaterThan(1);
    await atFrame(stopped);
    await stepper.press('End');
    await atFrame(180);
    await view.locator('[data-jump="-1"]').click();
    await atFrame(179);
    await tabs.nth(1).press('ArrowLeft');
    await atFrame(179);
    await stepper.fill('47');
    await atFrame(47);
    await tabs.nth(2).click();
    await atFrame(47);
    expect(await filmRatio()).toBeCloseTo(1472/1350,2);
    await tabs.nth(3).click();
    await expect(view.locator('img')).toHaveCount(2);
    for(const i of [4,5]){
      await tabs.nth(i).click();
      await expect(view.locator('img')).toHaveCount(1);
    }
    await tabs.nth(1).click();
    await atFrame(47);
    await stepper.fill('95');
    await view.locator('[data-rail-crop]').click();
    await tabs.first().click();
    await atFrame(95);
    await expect(view.locator('[data-rail-crop]')).toHaveAttribute('aria-pressed','true');
    const cropWidth=()=>view.locator('.film-launch').evaluate(el=>parseFloat(getComputedStyle(el,'::after').width)/el.offsetWidth);
    expect(await cropWidth()).toBeCloseTo(912/1350,2);
    await view.locator('[data-rail-crop]').press('Space');
    await expect(group).not.toHaveClass(/is-cropped/);
    await atFrame(95);
    await exact(95);
    await enlarge.click();
    await expect(page.locator('.folio-lightbox img')).toHaveAttribute('src',/rail-cut-095\.webp$/);
    await page.keyboard.press('Escape');
    await expect(enlarge).toBeFocused();
    await expect(study).toHaveJSProperty('controls',false);
    const toggle=view.locator('.frame-scrub .film-start');
    await toggle.press('Enter');
    await expect.poll(()=>study.evaluate(v=>!v.paused&&v.controls&&v.currentTime>3.32)).toBe(true);
    await expect(group.locator('.frame-still')).toHaveCount(0);
    await toggle.press('Space');
    await expect.poll(()=>study.evaluate(v=>v.paused&&!v.controls)).toBe(true);
    await expect(toggle).toBeFocused();
    // A user pause should pin the same frame through an intervening still.
    await expect.poll(()=>study.evaluate(v=>!v.seeking&&v.readyState>=2)).toBe(true);
    const frozen=Number(await frame.textContent());
    await atFrame(frozen);
    await tabs.nth(3).click();
    await tabs.nth(1).click();
    await atFrame(frozen);
    await tabs.first().click();
    await atFrame(frozen);
    for(const n of [45,94,142]){
      await view.locator('[data-rail-stop="'+n+'"]').click();
      await atFrame(n);
      const time=await study.evaluate(v=>v.currentTime);
      for(const i of [1,2,0]){
        await tabs.nth(i).click();
        await atFrame(n);
        await exact(n);
        expect(await study.evaluate(v=>v.currentTime)).toBeCloseTo(time,4);
      }
    }
    await root.locator('.rail-poster').click();
    const still=page.locator('.folio-lightbox:visible img');
    await expect(still).toHaveAttribute('src',/rail-four-pass/);
    await still.evaluate(img=>img.decode());
    expect(await still.evaluate(i=>[i.naturalWidth,i.naturalHeight])).toEqual([1350,1472]);
    await page.keyboard.press('Escape');
    await expect(root.locator('.rail-poster')).toBeFocused();
    await expect(root.locator('.rail-related')).toHaveAttribute('href',path.startsWith('/en/')?'/en/projects/social-graphics/#moscow-transport':'/projects/social-graphics/#moscow-transport');
    expect(errors).toEqual([]);
  });
}

test('A paused decoder can overshoot repeatedly without moving the chosen frame',async({page})=>{
  await page.goto('/projects/railway-scenes/#moscow-railway');
  const group=page.locator('.rail-layouts');
  const movie=group.locator('video');
  const track=group.getByRole('slider');
  // Simulate the late timestamp from a busy decoder. The real file and
  // timestamp are checked separately in the three layout tests above.
  await movie.evaluate(el=>{
    const fps=30000/1001;
    let time=0;
    el.attempts=[];
    el.late=3;
    Object.defineProperties(el,{
      readyState:{get:()=>4},
      duration:{get:()=>180/fps},
      currentTime:{
        get:()=>time,
        set:t=>{
          el.attempts.push(1+Math.floor(t*fps));
          time=t+(el.late>0?1/fps:0);
          el.late--;
          queueMicrotask(()=>el.dispatchEvent(new Event('seeked')));
        }
      }
    });
  });
  await track.fill('61');
  await expect.poll(()=>movie.evaluate(v=>v.attempts.length)).toBe(4);
  await expect(track).toHaveValue('61');
  await expect(group.locator('[data-frame]')).toHaveText('061');
  // Issue two gestures in the same event loop turn. A pending correction
  // for the first one must not land after the second one.
  await page.clock.install();
  await group.evaluate(async root=>{
    root.querySelector('video').late=1;
    const input=root.querySelector('input');
    for(const frame of [37,125]){
      input.value=frame;
      input.dispatchEvent(new Event('input'));
      await Promise.resolve();
    }
  });
  await page.clock.fastForward(1000);
  await expect(track).toHaveValue('125');
  expect(await movie.evaluate(v=>v.attempts)).toEqual([61,61,61,61,37,125]);
});
