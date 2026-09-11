const {test,expect}=require('@playwright/test');
const projects=require('../public/data/projects.json');
for(const width of [390,768,1440]){
 for(const target of ['home',...projects.map(p=>p.id),'resume','contact']){
  test(`${width} ${target}`,async({page})=>{
   await page.setViewportSize({width,height:900});
   await page.goto(['home','resume','contact'].includes(target)?'/':'/#project/'+target);
   await expect(page.locator('[data-slide]')).toHaveCount(projects.length);
   if(target==='resume'||target==='contact'){
    const menu=page.getByRole('button',{name:'Открыть меню',exact:true});
    if(await menu.isVisible())await menu.click();
    await page.locator(`[data-modal="${target}"]`).click();
    await expect(page.locator(target==='resume'?'#experience-modal':'#contacts-modal')).toHaveClass(/active/);
   }else if(target!=='home'){
    await expect(page.locator('#project-modal')).toHaveClass(/active/);
    await expect(page.locator('#project-modal .case-ending')).toBeVisible();
   }
   await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.width>0&&r.top<innerHeight&&r.bottom>0;}).map(i=>i.decode().catch(()=>{})));});
   await expect(page).toHaveScreenshot(`${width}-${target}.png`,{mask:[page.locator('canvas'),page.locator('video')]});
  });
 }
}
