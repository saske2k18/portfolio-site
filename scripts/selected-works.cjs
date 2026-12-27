// Run npm run pdf after refreshing the media. Links work in the offline copy too.
const { chromium } = require('@playwright/test');
const { projects, local, esc, num, author, email, telegram, origin, urlFor } = require('./layout.cjs');
const { readFileSync } = require('node:fs');
const sharp = require('sharp');

const works = projects.filter(p => p.featured);
const asData = (file, type) => `data:${type};base64,${readFileSync('public' + file).toString('base64')}`;
const faces = readFileSync('public/type.css', 'utf8').match(/@font-face\s*\{[^}]+\}/g)
  .filter(rule => rule.includes("'Onest'"))
  .map(rule => rule.replace(/url\(([^)]+)\)/g, (_, url) => `url(${asData(url,'font/woff2')})`)).join('\n');

const css = `
@page {size:1280px 820px;margin:0}
* {box-sizing:border-box}
body {font:21px/1.36 Onest,Arial,sans-serif;letter-spacing:-.021em;color:#201f1b;background:#f2f0e9;margin:0}
section {width:1280px;height:819px;padding:36px 56px 30px;display:grid;grid-template-rows:55px 1fr 64px;break-after:page}
section:last-child {break-after:auto}
a {color:inherit;text-decoration:none}
header,footer {display:grid;grid-template-columns:41% 1fr auto;align-items:start;font-size:19px}
header {border-bottom:1px solid #99968b}
header a {font-weight:600;letter-spacing:-.04em;font-size:23px}
header span,header b {padding-top:3px}
header b,small {font-weight:500;letter-spacing:-.012em;font-variant-numeric:tabular-nums;color:#86432d}
header b span {font-weight:400;color:#5d5a50;padding-left:4px}
main {display:grid;align-items:center;grid-template-columns:37% 59%;gap:4%}
article {padding-block:8px}
small {font-size:17px}
h1 {font-weight:560;font-size:56px;letter-spacing:-.058em;line-height:1.04;padding:6px 0 8px;margin:10px 0 24px;text-wrap:balance}
p {margin:0 0 18px;font-size:21px;text-wrap:pretty}
p:last-child {margin:0}
figure {margin:0}
img {display:block;width:100%;height:auto}
figcaption {font-size:17px;line-height:1.35;color:#474539;padding-top:15px;max-width:92%;text-wrap:pretty}
footer {border-top:1px solid #99968b;align-items:end}
footer a {width:fit-content}
footer a:first-child {color:#853820;font-weight:550}
footer a:first-child::after {content:' ↗'}
`;

async function renderPage(p, i, lang) {
  const en = lang === 'en';
  const e = local(p.editorial,lang);
  const target = origin + urlFor(lang,p);
  // JPEG keeps both PDFs portable without embedding screen-size bitmap data.
  const compressed = await sharp('public'+p.coverImage).resize({width:1550,withoutEnlargement:true})
    .flatten({background:'#f2f0e9'}).jpeg({quality:91,mozjpeg:true}).toBuffer();
  return `<section>
    <header>
      <a href="${origin + urlFor(lang)}">${esc(author(lang))}</a>
      <span>${en?'Selected work':'Избранные работы'}</span>
      <b>${num(i+1)}<span> / ${num(works.length)}</span></b>
    </header>
    <main>
      <article>
        <small>${esc(e.context)}</small>
        <h1>${esc(e.title)}</h1>
        <p>${esc(e.task)}</p>
        <p>${esc(e.role)}</p>
      </article>
      <figure>
        <a href="${target}"><img alt="${esc(e.title)}" src="data:image/jpeg;base64,${compressed.toString('base64')}"></a>
        <figcaption>${esc(e.summary)}</figcaption>
      </figure>
    </main>
    <footer>
      <a href="${target}">${en?'View case study':'Открыть проект'}</a>
      <a href="mailto:${email}">${email}</a>
      <a href="${telegram}">Telegram</a>
    </footer>
  </section>`;
}

(async()=>{
  const browser = await chromium.launch();
  try {
    for(const lang of ['ru','en']){
      const page = await browser.newPage({viewport:{width:1280,height:820}});
      const path = 'public' + urlFor(lang) + 'selected-works.pdf';
      const name = author(lang) + ' / ' + (lang === 'en'?'Selected work':'Избранные работы');
      const pages = await Promise.all(works.map((p,i)=>renderPage(p,i,lang)));
      await page.emulateMedia({media:'print'});
      await page.setContent(`<!doctype html><html lang="${lang}"><head>
        <meta charset="utf-8"><title>${esc(name)}</title><style>${faces}${css}</style>
        </head><body>${pages.join('')}</body></html>`);
      const clipped = await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(Array.from(document.images,img=>img.decode()));
        return [...document.querySelectorAll('section')].flatMap((sheet,i)=>{
          const items = [...sheet.querySelectorAll('header,main,article,h1,figure,footer'),sheet];
          const bounds = node => sheet.querySelector(node).getBoundingClientRect();
          return items.some(s=>s.scrollHeight>s.clientHeight+1||s.scrollWidth>s.clientWidth+1)
            || ['article','figure'].some(sel=>bounds(sel).top<bounds('header').bottom+16||bounds(sel).bottom>bounds('footer').top-16) ? [i+1] : [];
        });
      });
      if(clipped.length) throw new Error('Review PDF layout for '+lang+' on pages '+clipped.join(', '));
      await page.pdf({path, printBackground:true,preferCSSPageSize:true,tagged:true,outline:true});
      await page.close();
      console.log(path,works.length);
    }
  } finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
