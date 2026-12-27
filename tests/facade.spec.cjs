const {test, expect} = require('./case-review.cjs');

const routes=require('../src/project-aliases.json');
const chapters=require('../src/chapter-aliases.json');

for(const language of ['','/en']){
  test('Archived facade is gone, old projects open their chapter via permanent redirects '+(language||'RU'),async({page,request})=>{
    const prefix=language+'/projects/';
    const removed='shcherbinka-facade';
    const home=await (await request.get(language+'/')).text();
    const sitemap=await (await request.get('/sitemap.xml')).text();
    for(const id of [removed,...Object.keys(routes)]){
      expect(home).not.toContain(prefix+id+'/');
      expect(sitemap).not.toContain('/projects/'+id+'/');
    }
    expect((await request.get(prefix+removed+'/')).status()).toBe(404);
    for(const [old,parent] of Object.entries(routes)){
      const path=prefix+old+'/';
      const target=prefix+parent+'/#'+old;
      const response=await request.get(path,{maxRedirects:0});
      expect(response.status()).toBe(308);
      expect(response.headers().location).toBe(target);
      await page.goto(path,{waitUntil:'domcontentloaded'});
      await expect.poll(()=>new URL(page.url()).pathname+new URL(page.url()).hash).toBe(target);
      const chapter=page.locator('.case-root #'+old);
      await expect(chapter).toBeInViewport();
      await expect(page.locator('.folio-bar a[lang]')).toHaveJSProperty('hash','#'+old);
    }
  });

  test('Legacy home dialogs, including bookmarks with a chapter, resolve to the right work '+(language||'RU'),async({page})=>{
    for(const [old,parent,part] of [...Object.entries(routes),['social-graphics','social-motion-collection','format-may'],['word-for-word','vniizht-merchandise','word-for-word'],['social-graphics','social-motion-collection','headline-grid']]){
      await page.goto(language+'/#project/'+old+(part?'/'+part:''),{waitUntil:'domcontentloaded'});
      const key=chapters[parent]?.[part]||part||old;
      const root=page.locator('#project-modal[open] .case-root[data-project="'+parent+'"]');
      await expect.poll(()=>new URL(page.url()).hash).toBe('#project/'+parent+'/'+key);
      await expect(root.locator('#'+key)).toBeInViewport();
      await expect(root.locator('.folio-bar a[lang]')).toHaveJSProperty('hash','#'+key);
    }
  });
}

test('Older chapter links still find the intended spread after a redesign',async({page})=>{
  for(const [parent,map] of Object.entries(chapters)){
    for(const [from,to] of Object.entries(map)){
      await page.goto('/projects/'+parent+'/#'+from,{waitUntil:'domcontentloaded'});
      await expect.poll(()=>new URL(page.url()).hash).toBe('#'+to);
      await expect(page.locator('.case-root #'+to)).toBeInViewport();
      await expect(page.locator('.folio-bar a[lang]')).toHaveJSProperty('hash','#'+to);
    }
  }
});
