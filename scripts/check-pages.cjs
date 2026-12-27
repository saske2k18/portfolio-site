// Static release gate. Inspect the same HTML, images and routes that a clean
// checkout will serve, including pages that do not use the project dialog.
const fs = require('node:fs');
const path = require('node:path');
const {normalizeOrigin} = require('./site-config.cjs');
const aliases = require('../src/project-aliases.json');
const chapters = require('../src/chapter-aliases.json');
const {routes} = require('../vercel.json');

module.exports=function checkPages(projects, dir, errors) {
  const origin=normalizeOrigin();
  const ids=new Set(projects.map(p=>p.id));
  const pages=new Map();
  const links=[];
  const files=new Set();
  const asset=(value,route)=>{
    const url=new URL(value.replaceAll('&amp;','&'),origin+route);
    if(url.origin!==origin)return;
    const dest=decodeURIComponent(url.pathname);
    if(dest.endsWith('/')){
      links.push([route,dest,url.hash.slice(1)]);
    }else if(!files.has(dest)){
      files.add(dest);
      const full=path.resolve(dir,'.'+dest);
      if(!full.startsWith(dir+path.sep)||!fs.existsSync(full)||!fs.statSync(full).isFile()){
        errors.push(`${route} links to missing file ${dest}`);
      }
    }
  };
  const page=(lang,id='')=>{
    const route=(lang==='en'?'/en':'')+(id?'/projects/'+id+'/':'/');
    const file=path.join(dir,route,'index.html');
    if(!fs.existsSync(file)){ errors.push('Missing page '+route); return; }
    const html=fs.readFileSync(file,'utf8');
    const fail=reason=>errors.push(route+' '+reason);
    const matches=regex=>[...html.matchAll(regex)].map(m=>m[1]);
    const allIds=matches(/\sid="([^"]+)"/gu);
    const anchors=new Set(allIds);
    pages.set(route,anchors);
    if(anchors.size!==allIds.length)fail('has duplicate HTML ids');
    if(!html.includes(`<html lang="${lang}"`))fail('has the wrong language');
    if(matches(/<h1(?:\s|>)/gu).length!==1)fail('needs exactly one H1');
    const canonical=matches(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/gu);
    if(canonical.length!==1||canonical[0]!==origin+route)fail('has incorrect canonical URL');
    for(const locale of ['ru','en','x-default']){
      const expected=origin+(locale==='en'?'/en':'')+route.replace(/^\/en\//u,'/');
      if(!matches(/<link\b[^>]*hreflang="([^"]+)"[^>]*>/gu).includes(locale)||
        !(html.match(/<link\b[^>]*hreflang=[^>]+>/gu)||[]).some(tag=>tag.includes(`hreflang="${locale}"`)&&tag.includes(`href="${expected}"`)))fail('is missing a localized alternate for '+locale);
    }
    const schema=matches(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]+?)<\/script>/gu);
    if(!schema.length)fail('has no structured data');
    for(const json of schema)try{JSON.parse(json)}catch{fail('has invalid JSON-LD')}
    if(/<input\b[^>]*type=["']?(?:checkbox|range)|role="slider"|data-shift(?:=|\s|>)/iu.test(html))fail('includes obsolete presentation controls');
    if(/<img\b(?![^>]*\balt=")[^>]*>/iu.test(html))fail('contains images without alt text');
    if(/(?:\/uploads\/|\/admin(?:[\/"']|\.html)|\/api\/|file:\/\/\/)/iu.test(html))fail('references non-public content');
    for(const value of matches(/\s(?:href|src|poster|data-zoom)="([^"]+)"/gu))asset(value,route);
    for(const set of matches(/\s(?:srcset|imagesrcset)="([^"]+)"/gu)){
      for(const src of set.split(','))asset(src.trim().split(/\s+/u)[0],route);
    }
    if(!id){
      const first=html.match(/<section\b[^>]*data-slide="0"[^>]*id="work-([^"]+)"/u)?.[1];
      if(first!=='smart-home-interactive-system')fail('must lead with Smart Home');
      for(const p of ids)if(!html.includes('/projects/'+p+'/'))fail('omits '+p);
    }else if(id==='presentation-design'){
      const slides=matches(/\sdata-zoom="([^"]+)"/gu);
      if(slides.length<90||new Set(slides).size!==slides.length||allIds.filter(k=>k.startsWith('slides-')).length<14)fail('is missing a slide or includes a duplicate');
    }else if(id==='social-motion-collection'){
      if(matches(/<a\b[^>]*\sdata-film(?:\s|>)/gu).length!==30)fail('must link to all 30 films');
    }
    for(const target of Object.values(chapters[id]||{}))if(!anchors.has(target))fail('lost legacy target #'+target);
  };
  for(const lang of ['ru','en']){
    page(lang);
    for(const id of ids)page(lang,id);
    const prefix=lang==='en'?'/en/projects/':'/projects/';
    for(const legacy of [...Object.keys(aliases),'shcherbinka-facade']){
      const from=prefix+legacy+'/';
      if(ids.has(legacy)||fs.existsSync(path.join(dir,from,'index.html')))errors.push('Retired page is still present '+from);
      if(!aliases[legacy])continue;
      const to=prefix+aliases[legacy]+'/';
      const redirect=routes.find(rule=>rule.status===308&&new RegExp('^'+rule.src,'u').test(from));
      if(redirect?.headers?.Location!==to+'#'+legacy||!pages.get(to)?.has(legacy))errors.push('Broken project redirect '+from);
    }
  }
  for(const [from,to,hash] of links){
    if(!pages.has(to))errors.push(`${from} links to missing page ${to}`);
    else if(hash&&!hash.startsWith('project/')&&!pages.get(to).has(decodeURIComponent(hash)))errors.push(`${from} links to missing chapter ${to}#${hash}`);
  }
  const sitemap=fs.readFileSync(path.join(dir,'sitemap.xml'),'utf8');
  const locations=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/gu)].map(match=>match[1]);
  if(locations.length!==pages.size||[...pages.keys()].some(route=>!locations.includes(origin+route)))errors.push('Sitemap does not match the two public editions');
  for(const css of ['type.css','assets/home.css','assets/case-route.css']){
    const styles=fs.readFileSync(path.join(dir,css),'utf8');
    for(const [,file] of styles.matchAll(/url\(["']?(\/fonts\/[^)"']+)/gu))asset(file,'/'+css);
  }
  console.log(`Checked ${pages.size} localized pages, ${links.length} page links, ${files.size} linked files and the sitemap.`);
};
