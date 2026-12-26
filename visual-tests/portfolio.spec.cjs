const {test,expect}=require('@playwright/test');
const projects=require('../public/data/projects.json');
const routes=['home','archive','resume','contact',...projects.map(p=>p.id)];
for(const width of [390,768,1440]){
  for(const target of routes){
    test(`${width} ${target}`,async({page})=>{
      const project=projects.find(p=>p.id===target);
      const standalone=['smart-home','gothic'].includes(project?.template);
      await page.setViewportSize({width,height:900});
      if(standalone){
        await page.goto(`/projects/${target}/`);
        await expect(page.locator('main h1')).toBeVisible();
        if(project.template==='smart-home'){
          await expect(page.locator('[data-device="phone"].ready, [data-device="phone"].fallback')).toBeVisible({timeout:15000});
        }
      } else {
        await page.goto(project?'/#project/'+target:'/');
        await expect(page.locator('[data-slide]')).toHaveCount(projects.filter(p=>p.featured).length);
        await expect(page.locator('.work-tile')).toHaveCount(projects.filter(p=>!p.featured).length);
        if(target==='resume'||target==='contact'){
          const menu=page.getByRole('button',{name:'Открыть меню',exact:true});
          if(await menu.isVisible())await menu.click();
          await page.locator(`[data-modal="${target}"]`).click();
          await expect(page.locator(target==='resume'?'#experience-modal':'#contacts-modal')).toHaveClass(/active/);
        } else if(target==='archive'){
          await page.locator('#archive').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
        } else if(project){
          await expect(page.locator('#project-modal')).toHaveClass(/active/);
          await expect(page.locator('#project-modal .case-ending')).toBeVisible();
        }
      }
      await page.evaluate(async()=>{
        await document.fonts.ready;
        const visible=[...document.images].filter(el=>{
          const rect=el.getBoundingClientRect();
          return rect.width>0&&rect.top<innerHeight&&rect.bottom>0;
        });
        await Promise.all(visible.map(el=>el.decode()));
      });
      // Keep the designed video posters visible. Mask only the native player and WebGL.
      await expect(page).toHaveScreenshot(`${width}-${target}.png`,{
        mask:[page.locator('canvas:visible,video[controls]:visible')]
      });
    });
  }
}
