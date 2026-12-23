// Run with node scripts/selected-works.cjs after installing Playwright Chromium.
const {chromium}=require('@playwright/test');
const {projects,local,esc,author}=require('./layout.cjs');
const {readFileSync}=require('node:fs');
(async()=>{
 const browser=await chromium.launch();
 try {
  for(const lang of ['ru','en']){
   const en=lang==='en',page=await browser.newPage(),out='public/'+(en?'en/':'')+'selected-works.pdf';
   const work=projects.filter(p=>p.featured);
   const name=author(lang)+' / '+(en?'Selected work':'Избранные работы');
   const pages=work.map((p,i)=>{
    const e=local(p.editorial,lang);
    const art=readFileSync('public'+p.coverImage).toString('base64');
    return `<section><header>${esc(name)}<span>0${i+1} / 0${work.length}</span></header>
     <div><article><small>${esc(e.context)}</small><h1>${esc(e.title)}</h1>
     <p>${esc(e.task)}</p><p>${esc(e.role)}</p></article>
     <img alt="${esc(e.title)}" src="data:image/webp;base64,${art}"></div>
     <footer>${esc(e.result)}</footer></section>`;
   });
   await page.setContent(`<!doctype html><html lang="${lang}"><title>${esc(name)}</title><style>
    @page{size:1280px 820px;margin:0}*{box-sizing:border-box}body{font:22px/1.35 Arial,sans-serif;color:#232822;background:#f8f6f0;margin:0}
    section{width:1280px;height:819px;padding:36px 56px;display:grid;grid-template-rows:55px 1fr 102px;page-break-after:always}
    section:last-child{page-break-after:auto}header{display:flex;justify-content:space-between;border-bottom:1px solid #878a80}div{display:grid;align-items:center;grid-template-columns:45% 51%;gap:4%}
    img{display:block;width:100%;height:495px;object-fit:contain}h1{font-size:52px;line-height:1.04;letter-spacing:-.043em;margin:19px 0 30px}
    small{color:#565d55}p{margin:0 0 16px}footer{border-top:1px solid #878a80;font-size:20px;padding-top:16px}
    </style>${pages.join('')}</html>`);
   const clipped=await page.evaluate(()=>[...document.querySelectorAll('section,footer,article')].some(s=>s.scrollHeight>s.clientHeight+1||s.scrollWidth>s.clientWidth+1));
   if(clipped)throw new Error('Review PDF layout for '+lang);
   await page.pdf({path:out,printBackground:true,preferCSSPageSize:true,tagged:true});
   await page.close();
   console.log(out,work.length);
  }
 } finally {await browser.close()}
})();
