const {projects,esc,num,versioned,urlFor,local,category,author,head,img}=require('./layout.cjs');
const templates={
  'spring-greetings':require('./cases/spring.cjs'),
  'railway-innovations':require('./cases/digest.cjs'),
  'social-graphics':require('./cases/feed.cjs'),
  'shcherbinka-facade':require('./cases/facade.cjs'),
  'railway-portraits':require('./cases/portraits.cjs'),
  'particles-and-orbits':require('./cases/gravity.cjs'),
  'winter-identity':require('./cases/winter.cjs'),
  'exhibition-design':require('./cases/exhibition.cjs'),
  'expressik':require('./cases/express.cjs'),
  'railway-dictionary':require('./cases/dictionary.cjs'),
  'vniizht-website':require('./cases/campus.cjs'),
  'meeting-room':require('./cases/meeting-room.cjs'),
  'eco-motion':require('./cases/eco.cjs'),
  'railway-scenes':require('./cases/railway.cjs'),
  'proton':require('./cases/proton.cjs'),
  'presentation-design':require('./cases/presentations.cjs'),
  'vniizht-merchandise':require('./cases/merchandise.cjs'),
  'word-for-word':require('./cases/words.cjs'),
  'ancient-gods':require('./cases/antiquity.cjs'),
  'discount-finder':require('./cases/offers.cjs'),
  'moscow-3-architectural-visualization':require('./cases/district.cjs'),
  'project-cobra-3d-pipeline':require('./cases/cobra.cjs'),
  'social-motion-collection':require('./cases/occasions.cjs'),
  'castle-puzzle':require('./cases/castle.cjs'),
  'solar-system':require('./cases/solar.cjs'),
  'vdnkh-night':require('./cases/park.cjs'),
  'signal-home':require('./cases/signal.cjs'),
  'stone':require('./cases/stone.cjs'),
  'otr-rebrand':require('./cases/otr.cjs'),
  'hrenovium':require('./cases/hrenovium.cjs'),
  'vniizht-services-catalog':require('./cases/catalogue.cjs')
};
module.exports=function buildCase(lang,p,index) {
  const en=lang==='en';
  const t=(ru,eng)=>en?eng:ru;
  const e=local(p.editorial,lang);
  const title=esc(e.title);
  const prev=projects[(index-1+projects.length)%projects.length],next=projects[(index+1)%projects.length];
  const other=en?'ru':'en';
  const label=a=>en?a.altEn:a.alt;
  const image=(a,eager=false,sizes='(max-width: 760px) 90vw, 56vw',alt=label(a))=>img(p,a.src,alt,sizes,eager);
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
  const content=templates[p.id]?.({p,e,lang,t,en,title,label,asset,image,block,brief,intro,action,blocks:p.blocks.map(b=>local(b,lang))}) || (brief+p.blocks.map(block).join('\n'));
  return `${head(lang,'case-route',p)}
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
   <a rel="prev" href="${urlFor(lang,prev)}">← ${esc(local(prev.editorial,lang).title)}</a>
   <a rel="next" href="${urlFor(lang,next)}">${esc(local(next.editorial,lang).title)} →</a>
  </nav>
 </footer>
</main>
<dialog class="folio-lightbox" aria-label="${t('Просмотр изображения','Image viewer')}">
 <div><button type="button" data-scale>${t('Увеличить','Zoom in')} +</button><button type="button" data-dismiss>${t('Закрыть','Close')} ×</button></div>
 <div class="zoom-canvas"><img alt=""></div>
 <p></p>
</dialog>
</div>
<script type="module" src="${versioned('/assets/story.js')}"></script>
</body></html>`;
};
