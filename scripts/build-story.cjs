const {projects,esc,num,versioned,urlFor,local,category,author,head,img,mobileSource}=require('./layout.cjs');
const layouts = require('./case-layouts.cjs');
module.exports=function buildCase(lang,p,index) {
  const en=lang==='en';
  const t=(ru,eng)=>en?eng:ru;
  const e=local(p.editorial,lang);
  const title=esc(e.title);
  const prev=projects[(index-1+projects.length)%projects.length],next=projects[(index+1)%projects.length];
  const sibling=(relation,project)=>{
    const name=esc(local(project.editorial,lang).title);
    const back=relation==='prev';
    const direction=back?t('Предыдущий проект','Previous project'):t('Следующий проект','Next project');
    const icon=`<span aria-hidden="true">${back?'←':'→'}</span>`;
    return `<a rel="${relation}" href="${urlFor(lang,project)}" aria-label="${direction}, ${name}">${back?icon:''}<span class="case-name">${name}</span>${back?'':icon}</a>`;
  };
  const other=en?'ru':'en';
  const label=a=>en?a.altEn:a.alt;
  const image=(a,eager=false,sizes='(max-width: 760px) 90vw, 56vw',alt=label(a))=>{
    const fallback=img(p,a.src,alt,sizes,eager);
    const source=eager && mobileSource(p,a.src,sizes);
    return source ? `<picture class="mobile-art">${source}${fallback}</picture>` : fallback;
  };
  function asset(a,eager=false) {
    const alt=esc(label(a));
    const dim=p.imageMetadata[a.src];
    if(a.video) {
      const poster=dim.variants?.find(entry=>entry.width===a.posterWidth)?.url||a.src;
      const tracks=a.track?[lang,other].map(code=>`<track kind="captions" src="/captions/${esc(a.track)}-${code}.vtt" srclang="${code}" label="${code==='ru'?'Русский':'English'}"${en&&code==='en'?' default':''}>`).join(''):'';
      return `<video src="${esc(a.video)}" controls preload="none" loading="${eager?'eager':'lazy'}" playsinline poster="${esc(poster)}" aria-label="${alt}" width="${a.width||dim.width}" height="${a.height||dim.height}">${tracks}</video>`;
    }
    return `<button type="button" class="artwork" data-zoom="${esc(a.src)}" ${a.source?'data-source="'+esc(a.source)+'"':''} aria-label="${t('Увеличить','Enlarge')} · ${alt}">${image(a,eager)}<span aria-hidden="true">⤢</span></button>`;
  }
  function block(raw,i) {
    const b=local(raw,lang);
    let list=b.assets||[];
    let cap='';
    if(b.type==='film'){
      const m=local(p.motion.entries[b.film],lang);
      list=[{src:m.poster,video:m.url,alt:m.title,altEn:m.title,width:m.width,height:m.height}];
      cap=esc(m.title);
    }
    const copy=`<div class="story-copy">${cap?`<p class="story-label">${cap}</p>`:''}<h2>${esc(b.title)}</h2><p>${esc(b.text)}</p></div>`;
    let art=list.map(a=>`<figure>${asset(a,i===0)}${list.length>1?`<figcaption>${esc(label(a))}</figcaption>`:''}</figure>`).join('');
    if(b.type==='reader')art=p.catalog.slides.map(r=>`<figure>${asset({src:r.src,alt:r.title,altEn:r.en.title})}<figcaption>${esc(local(r,lang).note)}</figcaption></figure>`).join('');
    if(b.type==='collection')art=p.motion.entries.map(r=>`<figure>${asset({src:r.poster,video:r.url,alt:r.title,altEn:r.en.title})}<figcaption>${esc(local(r,lang).title)}</figcaption></figure>`).join('');
    return `<section class="story story-${b.type}">${copy}<div class="story-art">${art}</div></section>`;
  }
  const action=p.release?`<a class="folio-button" href="${esc(p.release)}" rel="noopener" target="_blank">${t('Выпуск 1.21 на GitHub','Release 1.21 on GitHub')} ↗</a>`:p.catalog?`<a class="folio-button" href="${esc(p.catalog.pdf)}" target="_blank" rel="noopener">${t('Открыть каталог','Open catalogue')} · PDF ↗</a>`:'';
  const intro=(extra='')=>`<header class="folio-intro">
  <div><p class="story-label">${esc(e.context)}${p.date?' · '+esc(p.date):''}</p><h1>${title}</h1></div>
  <div class="folio-brief"><p>${esc(e.task)}</p><p>${esc(e.role)}</p>${action}${extra}</div>
 </header>`;
  const brief=intro();
  const layout = layouts[p.id];
  const render = layout && require('./cases/' + layout.template + '.cjs');
  const content=render?.({p,e,lang,t,en,title,label,asset,image,block,brief,intro,action,blocks:p.blocks.map(b=>local(b,lang))}) || (brief+p.blocks.map(block).join('\n'));
  return `${head(lang,layout ? 'case-' + layout.css : 'case-route',p)}
<body class="folio-page">
<div class="case-root" data-project="${p.id}">
<header class="folio-bar">
 <a href="${urlFor(lang)}#work-${p.id}" class="modal-close-btn" data-close>← ${t('Все проекты','All work')}</a>
 <a href="${urlFor(lang)}" class="folio-author">${author(lang)}</a>
 <a href="${urlFor(other,p)}" lang="${other}">${t('English','Русский')}</a>
</header>
<main class="folio-content">
 ${content}
 <footer class="case-ending"><p>${esc(e.result)}</p>${p.catalog?action:''}
  <nav aria-label="${t('Другие проекты','Other projects')}">
   ${sibling('prev',prev)}
   ${sibling('next',next)}
  </nav>
 </footer>
</main>
<dialog class="folio-lightbox" aria-label="${t('Просмотр изображения','Image viewer')}">
 <div><span class="zoom-index" aria-live="polite"></span><button type="button" data-scale>${t('Увеличить','Zoom in')} +</button><button type="button" data-dismiss>${t('Закрыть','Close')} ×</button></div>
 <div class="zoom-canvas"><img alt=""></div>
 <p></p>
</dialog>
</div>
<script type="module" src="${versioned('/assets/story.js')}"></script>
</body></html>`;
};
