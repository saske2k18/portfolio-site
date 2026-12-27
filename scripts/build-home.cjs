const {projects,esc,num,versioned,urlFor,local,categories,category,author,email,telegram,head,img,save}=require('./layout.cjs');

module.exports = function home(lang) {
  const en = lang === 'en';
  const t = (ru,eng) => en ? eng : ru;
  const other = en ? 'ru' : 'en';
  const selections = projects.filter(p=>p.featured);
  const items = projects.filter(p=>!p.featured);
  const title = p => esc(local(p.editorial,lang).title);
  const popup = p => !['smart-home','gothic'].includes(p.template);
  const attrs = p => `href="${urlFor(lang,p)}" data-open="${p.id}"${popup(p)?' data-dialog-link':''}`;
  const group = p => [p.category,...p.secondary].join(' ');
  function copy(p) {
    const e = local(p.editorial,lang);
    return `<p class="split-eyebrow">${category(p.category,lang)}${p.date ? ' · '+esc(p.date) : ''}</p>
      <h2>${title(p)}</h2>
      <p class="split-description">${esc(e.summary)}</p>
      <a ${attrs(p)} class="split-open">${t('Открыть проект','View project')} <span aria-hidden="true">↗</span></a>`;
  }
  const filters = ['all',...Object.keys(categories)].map(key=>{
    const all=key==='all';
    const count=projects.filter(p=>all||group(p).split(' ').includes(key)).length;
    return `<button type="button" class="project-filter${all?' active':''}" data-project-filter="${key}" aria-pressed="${all}">${all?t('Все работы','All work'):category(key,lang)} <span class="filter-count">${count}</span></button>`;
  }).join('\n');
  const slides = selections.map((p,i)=>`<section class="split-project" data-slide="${i}" data-groups="${group(p)}" id="work-${p.id}" aria-label="${title(p)}">
    <div class="split-mobile-copy">${copy(p)}</div>
    <a ${attrs(p)} class="split-preview" aria-label="${t('Открыть','Open')} ${title(p)}">
      ${img(p,p.coverImage,'','(max-width: 820px) 90vw, 54vw',i===0)}
    </a>
    <div class="split-preview-caption"><span>${esc(local(p.editorial,lang).context)}</span><a class="mobile-arrow" ${attrs(p)}>${t('Смотреть','Open')} ↗</a></div>
  </section>`).join('\n');
  // Compose full rows per filter. The first render shows the unfiltered archive.
  const rowAttrs=p=>p.archiveWide?` data-spread="${p.archiveWide.join(' ')}"${p.archiveWide.includes('all')?' data-wide':''}`:'';
  function tileImage(p) {
    const src=p.archiveImage||p.coverImage;
    const {width,height}=p.imageMetadata[src];
    // Wider compositions fill a 16:10 tile, so the displayed width may exceed the box.
    const scale=Math.max(1,width/height/1.6);
    const thumbnail=img(p,src,'',`(max-width: 650px) ${Math.ceil(scale*90)}vw, ${Math.ceil(scale*43)}vw`);
    if(!p.archivePanorama)return thumbnail;
    const wide=p.imageMetadata[p.archivePanorama];
    const sources=[...wide.variants.filter(v=>v.width<wide.width),{width:wide.width,url:p.archivePanorama}];
    return `<picture><source media="${p.archiveWide?.includes('all')?'(min-width:651px)':'not all'}" sizes="min(90vw,1640px)" width="${wide.width}" height="${wide.height}" srcset="${sources.map(v=>esc(v.url)+' '+v.width+'w').join(', ')}">${thumbnail}</picture>`;
  }
  const archive = items.map(p=>`<article class="work-tile"${rowAttrs(p)} data-groups="${group(p)}" id="work-${p.id}">
    <a ${attrs(p)}>
      <div class="work-cover">${tileImage(p)}</div>
      <div class="work-label"><h3>${title(p)}</h3><span aria-hidden="true">↗</span></div>
      <p>${category(p.category,lang)} · ${esc(local(p.editorial,lang).context)}</p>
    </a>
  </article>`).join('\n');
  const contactLinks = `<a href="mailto:${email}">${email}</a><a href="${telegram}" rel="noopener" target="_blank">Telegram ↗</a>`;
  const projectLink=p=>`<a href="${urlFor(lang,p)}">${title(p)} ↗</a>`;
  const close=`<button class="info-modal-close" data-close type="button" aria-label="${t('Закрыть','Close')}">×</button>`;
  const role=t('Мультимедийный дизайнер и арт-директор','Multimedia designer and art director');
  const jobs = [
    [t('Июнь 2025 — сейчас','June 2025 – present'),t('ВНИИЖТ','VNIIZHT'),t('Ведущий специалист по графическому дизайну и арт-директор','Lead graphic designer and art director'), t('Оформляю технические издания и презентации для докладов. Разрабатываю сувенирную продукцию, делаю архитектурные визуализации и короткие ролики.','I design technical publications, presentation slides and merchandise. I also produce architectural visualisations and short films.'),['vniizht-website','vniizht-services-catalog','presentation-design','vniizht-merchandise','moscow-3-architectural-visualization','social-motion-collection']],
    [t('Октябрь 2023 — июнь 2025','October 2023 – June 2025'),'TV BRICS',t('Графический дизайнер','Graphic designer'),t('Создавал иллюстрации для веб-журнала, восстанавливал архивные фотографии для «За рубежом» и готовил макеты к печати.','I illustrated stories for the online magazine, restored archive photographs for Za Rubezhom and prepared artwork for print.')],
    [t('Сентябрь 2022 — июнь 2025','September 2022 – June 2025'),t('Ангстрем','Angstrem'),t('Графический и промышленный дизайнер','Graphic and industrial designer'),t('Проектировал корпуса электронных устройств, готовил 3D-визуализации и материалы для музея, снимал и монтировал корпоративные ролики.','I designed electronic component housings, produced renders and museum graphics, and shot and edited corporate films.')]
  ];
  const exp = jobs.map(([when,place,position,detail,links])=>`<article class="job"><div><p>${when}</p><h3>${place}</h3></div><div><h4>${position}</h4><p>${detail}</p>${links?`<div class="job-links">${links.map(id=>projects.find(p=>p.id===id)).filter(Boolean).map(projectLink).join('')}</div>`:''}</div></article>`).join('');
  const html=`${head(lang,'home')}
<body class="journal-layout split-layout">
<a class="skip-link" href="#work-index">${t('Перейти к работам','Skip to work')}</a>
<header class="site-header">
 <div class="header-container">
  <a class="logo" href="${urlFor(lang)}">${author(lang)}</a>
  <button type="button" class="nav-toggle" aria-label="${t('Открыть меню','Open menu')}" aria-expanded="false" aria-controls="main-navigation"><span></span><span></span></button>
  <nav class="main-nav" id="main-navigation" aria-label="${t('Основная навигация','Main navigation')}">
   <div class="project-filters" role="group" aria-label="${t('Фильтр по направлению','Filter by discipline')}">${filters}</div>
   <div class="utility-nav">
    <a href="${urlFor(other)}" data-lang lang="${other}" aria-label="${t('English','Русский')}">${other.toUpperCase()}</a>
    <button type="button" data-modal="resume">${t('Обо мне','About me')}</button>
    <button type="button" data-modal="contact">${t('Контакты','Contact')}</button>
   </div>
  </nav>
 </div>
</header>
<main id="main-content"><div id="portfolio-grid">
 <header class="journal-intro">
  <div><p class="journal-kicker">${role}</p>
   <h1>${t('Интерфейсы, 3D<br>и <em>анимация.</em>','Interfaces, 3D<br>and <em>motion.</em>')}</h1>
  </div>
  <div class="journal-intro-bottom">
   <p>${t('От приложения для умного дома до виртуального собора. Во ВНИИЖТ оформляю издания, выставки и презентации.','From a smart home app to a virtual cathedral. At VNIIZhT I design publications, exhibitions and presentations.')}</p>
   <div class="index-links"><a href="#work-index">${t('Избранное','Selected work')} ↓</a><a href="#archive">${t('Другие работы','More projects')} ↓</a></div>
  </div>
 </header>
 <p class="sr-only" role="status" id="project-filter-status"></p>
 <section class="split-showcase" id="work-index" tabindex="-1" aria-label="${t('Избранные проекты','Selected projects')}">
  <aside class="split-copy">
   <div class="split-copy-stage">${selections.map((p,i)=>`<article data-copy="${i}" class="split-copy-item${i?'':' is-active'}"${i?' inert aria-hidden="true"':''}>${copy(p)}</article>`).join('')}</div>
   <div class="split-index"><span class="split-count">01 / ${num(selections.length)}</span>
    <nav aria-label="${t('Выбрать проект','Choose a project')}">${selections.map((p,i)=>`<button type="button" data-step="${i}" aria-label="${title(p)}" ${i?'':'aria-current="true"'}><span aria-hidden="true">${num(i+1)}</span></button>`).join('')}</nav>
   </div>
  </aside>
  <div class="split-projects">${slides}</div>
 </section>
 <section id="archive" tabindex="-1" class="work-archive">
  <div class="archive-heading"><h2>${t('Другие работы','More projects')}</h2><span data-archive-count>${num(items.length)}</span></div>
  <div class="work-list">${archive}</div>
 </section>
</div></main>
<footer class="journal-footer"><a href="mailto:${email}">${t('Обсудить проект','Discuss a project')} ↗</a>
 <div>${contactLinks}<a href="${t('/selected-works.pdf','/en/selected-works.pdf')}" download>${t('Избранные работы','Selected work')} · PDF ↓</a><a href="#main-content">${t('Наверх','Back to top')} ↑</a></div>
</footer>
<dialog id="experience-modal" class="info-overlay-modal" aria-labelledby="job-title">
 ${close}<div class="info-body"><h2 id="job-title">${t('Обо мне','About me')}</h2>${exp}
 <article class="job"><h3>${t('Образование','Education')}</h3><div><h4>${t('Национальный исследовательский университет «МИЭТ»','National Research University of Electronic Technology (MIET)')}</h4>
 <p>${t('2025 · Информационные системы и технологии в дизайне','2025 · Information systems and technology in design')}<br>${t('2026 · Повышение квалификации по моушн-дизайну','2026 · Continuing education in motion design')}<br>${t('Магистратура по дизайну · планируемый выпуск в 2027 году','Master’s in design · expected graduation in 2027')}</p></div></article>
 ${require('./recognition.cjs')(lang).bio}
 </div>
</dialog>
<dialog id="contacts-modal" class="info-overlay-modal" aria-labelledby="contact-title">
 ${close}<div class="info-body contact-info"><p>${author(lang)} · ${t('Москва','Moscow')}</p>
 <h2 id="contact-title">${t('Контакты','Contact')}</h2>${contactLinks}</div>
</dialog>
<dialog id="project-modal" class="modal-overlay" aria-label="${t('Детали проекта','Project details')}"><div id="modal-project-body"></div></dialog>
<noscript><style>.split-copy,.nav-toggle,.main-nav button,.project-filters{display:none}.split-showcase,.split-mobile-copy,.main-nav{display:block}.split-project{min-height:0}</style></noscript>
<script type="module" src="${versioned('/assets/app.js')}"></script>
</body></html>`;
  save(lang,null,html);
};
