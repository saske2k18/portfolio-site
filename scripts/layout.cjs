const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { normalizeOrigin } = require('./site-config.cjs');
const dir = path.resolve(__dirname, '../public');
const origin = normalizeOrigin();
const projects = require('../public/data/projects.json');
const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const num = n => String(n).padStart(2, '0');
const versioned = url => url + '?v=' + createHash('sha256')
  .update(fs.readFileSync(path.join(dir, url))).digest('hex').slice(0, 12);
const urlFor = (lang, p) => (lang === 'en' ? '/en/' : '/') + (p ? 'projects/' + p.id + '/' : '');
const local = (obj, lang) => lang === 'en' && obj.en ? { ...obj, ...obj.en } : obj;
const categories = {
  'ui-ux': ['Интерфейсы', 'Interfaces'],
  '3d': ['3D', '3D'],
  motion: ['Анимация', 'Motion'],
  print: ['Графика', 'Graphic design']
};
const category = (key, lang) => categories[key][lang === 'en' ? 1 : 0];
const author = lang => lang === 'en' ? 'Daniil Shcherbinin' : 'Даниил Щербинин';
const email = 'shcherbinindaniil@gmail.com';
const telegram = 'https://t.me/Saske_2k18';
function meta(lang, p) {
  const en = lang === 'en';
  const e = p && local(p.editorial, lang);
  const title = e ? e.title : en ? 'Multimedia designer and art director' : 'Мультимедийный дизайнер и арт-директор';
  const description = e ? e.summary : (en
    ? 'Selected interfaces, animations, 3D scenes and print design by Daniil Shcherbinin. Prototypes and the decisions behind them.'
    : 'Интерфейсы, анимация, 3D и печатная графика Даниила Щербинина. Рабочие прототипы, ролики и разбор решений рядом с макетами.');
  const url = origin + urlFor(lang, p);
  const image = origin + (p?.ogImage || '/og-image.webp');
  const person = { '@type': 'Person', '@id': origin + '/#person', name: author(lang),
    url: origin + urlFor(lang), sameAs: [telegram], jobTitle: en ? 'Multimedia designer and art director' : 'Мультимедийный дизайнер и арт-директор' };
  const schema = { '@context': 'https://schema.org', '@type': p ? 'CreativeWork' : 'ProfilePage',
    name: title, description, url, image, inLanguage: lang, ...(p ? { creator: person, genre: category(p.category,lang) } : { mainEntity: person }) };
  return `<title>${esc(title)} — ${author(lang)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ru" href="${origin + urlFor('ru',p)}">
<link rel="alternate" hreflang="en" href="${origin + urlFor('en',p)}">
<link rel="alternate" hreflang="x-default" href="${origin + urlFor('ru',p)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)} — ${author(lang)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico">
<script type="application/ld+json">${json(schema)}</script>`;
}
// Only preload the title font used by the opening on a small display.
function mobileTitleFont(style) {
  if (['case-antiquity','case-castle','case-cobra','case-district','case-meeting-room',
       'case-solar','case-spring','case-stone','case-winter'].includes(style)) return 'literata-420';
  if (['case-gravity','case-proton','case-signal'].includes(style)) return 'unbounded-450';
  if (style === 'case-merchandise') return 'unbounded-580';
  if (style === 'case-presentations') return 'oswald';
}
function head(lang, style, p) {
  const titleFont = mobileTitleFont(style);
  const bodyFont = ['case-social-motion','case-vniizht'].includes(style) ? 'golostext' : 'onest';
  return `<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${meta(lang, p)}
<link rel="stylesheet" href="${versioned('/assets/'+style+'.css')}">
<link rel="preload" href="/fonts/${bodyFont}.woff2" as="font" type="font/woff2" crossorigin>
${titleFont ? `<link rel="preload" media="(max-width:760px)" href="/fonts/${titleFont}.woff2" as="font" type="font/woff2" crossorigin>` : ''}
</head>`;
}
function mobileSource(p, src, sizes, breakpoint=760) {
  const {avif, width, height}=p.imageMetadata[src];
  if (!avif?.length) return '';
  const srcset=avif.map(v=>esc(v.url)+' '+v.width+'w').join(', ');
  return `<source media="(max-width:${breakpoint}px)" type="image/avif" width="${width}" height="${height}" sizes="${sizes}" srcset="${srcset}">`;
}
function img(p, src, alt, sizes, eager=false) {
  const details = p.imageMetadata[src];
  if (!details) throw new Error('Unmeasured image in ' + p.id + ' ' + src);
  const {width,height,variants=[]} = details;
  const set = [...variants.filter(v=>v.width < width), {url:src,width}].map(v=>esc(v.url)+' '+v.width+'w');
  return `<img src="${esc(src)}"${set.length>1 ? ` srcset="${set.join(', ')}" sizes="${sizes}"` : ''} alt="${esc(alt)}" width="${width}" height="${height}" decoding="${eager?'auto':'async'}" ${eager?'fetchpriority="high"':'loading="lazy"'}>`;
}
function save(lang, p, html) {
  const folder = path.join(dir,urlFor(lang,p));
  fs.mkdirSync(folder,{recursive:true});
  fs.writeFileSync(path.join(folder,'index.html'),html.trimEnd()+'\n');
}
module.exports={fs,path,dir,origin,projects,esc,json,num,versioned,urlFor,local,categories,category,author,email,telegram,meta,head,img,mobileSource,save};
