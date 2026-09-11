// Dedicated, data-driven presentation of the VNIIZHT publication.
const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const number = (value) => String(value).padStart(2, '0');

export function renderCatalog(project, container) {
  const catalog = project.catalog && { ...project.catalog, originals: project.catalog.slides, slides: project.catalog.slides.filter(slide => slide.kind === 'spread') };
  if (!catalog?.slides?.length) {
    container.innerHTML = '<p>Не удалось загрузить материалы каталога.</p>';
    return () => {};
  }
  const { slides, mockups = [] } = catalog;
  const shot = (id) => mockups.find((item) => item.id === id);
  const label = (slide) => /^\d/.test(slide.pages) ? `Стр. ${slide.pages}` : slide.pages;
  const image = (src, alt, eager = false) => `<img src="${escape(src)}" alt="${escape(alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"${eager ? ' fetchpriority="high"' : ''}>`;
  const original = (id) => catalog.originals.find((slide) => slide.id === id) || slides[0];
  const colorGroups = ['Исследования', 'Цифровые решения', 'Инженерные решения', 'Проектирование', 'Испытания', 'Научное сопровождение', 'Компетенции'];
  const cover = shot('cover');
  const renderScene = (item) => {
    const slide = original(item.slideId);
    return `<figure class="vcat-scene"><button type="button" data-scene="${escape(item.id)}" aria-label="Мокап: ${escape(slide.title)}">${image(item.src, `Мокап каталога: ${slide.title}`)}<span class="vcat-enlarge" aria-hidden="true">↗</span></button><figcaption><span class="vcat-mono">${escape(label(slide))}</span><span>${escape(slide.title)}</span></figcaption></figure>`;
  };
  const scenes = (catalog.narrative?.chapters || []).map((chapter, index) => {
    const items = chapter.mockups.map(shot).filter(Boolean);
    return `<section class="vcat-chapter"><div class="vcat-chapter-copy"><span class="vcat-eyebrow">${number(index + 1)} / Дизайн-решение</span><h3>${escape(chapter.title)}</h3><p>${escape(chapter.body)}</p><p class="vcat-chapter-decision">${escape(chapter.decision)}</p></div><div class="vcat-chapter-art${items.length === 1 ? ' vcat-chapter-art--single' : ''}">${items.map(renderScene).join('')}</div></section>`;
  }).join('');

  container.innerHTML = `
    <article class="vcat" aria-label="Дизайн каталога ВНИИЖТ">
      <header class="vcat-topbar">
        <a class="vcat-brand" href="#project/vniizht-services-catalog" data-jump="vcat-overview">ВНИИЖТ<span> / КАТАЛОГ УСЛУГ</span></a>
        <nav aria-label="Разделы кейса"><button type="button" data-jump="vcat-reader">Полистать <sup>${slides.length}</sup></button><button type="button" data-jump="vcat-system">Дизайн-система</button><button type="button" data-jump="vcat-edition">История создания</button></nav>
        <a class="vcat-pdf-link" href="${escape(catalog.pdf)}" target="_blank" rel="noopener">PDF · ${(catalog.pdfBytes / 1024 / 1024).toFixed(1)} МБ ↗</a>
      </header>

      <section class="vcat-hero vcat-wrap" id="vcat-overview">
        <div class="vcat-hero-copy"><p class="vcat-eyebrow">${escape(catalog.eyebrow)}</p><h1>Наука<br>в одном<br><em>издании.</em></h1><p class="vcat-lead">${escape(catalog.lead)}</p><button class="vcat-link" type="button" data-jump="vcat-reader">Открыть каталог <span>↓</span></button></div>
        <figure class="vcat-hero-image">${cover ? `<button type="button" data-scene="cover" aria-label="Рассмотреть обложку каталога">${image(cover.src, 'Предметный мокап обложки каталога ВНИИЖТ', true)}</button>` : image(slides[0].src, slides[0].title, true)}<figcaption><span>АО «ВНИИЖТ»</span><span>Дизайн многополосного издания · 2026</span></figcaption></figure>
        <div class="vcat-project-meta"><div><span class="vcat-eyebrow">Автор</span><span>${escape(catalog.author)}</span></div><div><span class="vcat-eyebrow">Работа над проектом</span><span>${escape(catalog.role)}</span></div><div><span class="vcat-eyebrow">Формат</span><span>Корпоративный каталог услуг</span></div></div>
      </section>

      <div class="vcat-statband"><div class="vcat-wrap vcat-stats">${(catalog.stats || []).map((stat) => `<div><strong>${escape(stat.value)}</strong><span>${escape(stat.label)}</span></div>`).join('')}<div class="vcat-stats-note"><span>От исследований<br>до готовых решений</span><span aria-hidden="true">↗</span></div></div></div>

      <section class="vcat-section vcat-wrap vcat-story"><p class="vcat-eyebrow">01 / Задача и подход</p><div class="vcat-story-grid"><h2>${escape(catalog.story?.title)}</h2><div><p>${escape(catalog.story?.body)}</p><p class="vcat-aside">${escape(catalog.story?.note)}</p></div></div></section>

      <section class="vcat-reader-section" id="vcat-reader">
        <div class="vcat-wrap"><div class="vcat-section-head"><div><p class="vcat-eyebrow">02 / Открытое издание</p><h2>Разворот за разворотом.</h2></div><p>Листайте, выбирайте миниатюры<br>и приближайте детали.</p></div>
          <label class="vcat-page-picker">Выбрать разворот <select data-page-picker>${slides.map((slide,index)=>`<option value="${index}">${escape(label(slide))} · ${escape(slide.title)}</option>`).join('')}</select></label><div class="vcat-reader-top"><span class="vcat-mono" data-reader-pages></span><div class="vcat-switch" role="group" aria-label="Вид разворота"><button type="button" data-mode="book" aria-pressed="true">Книга</button><button type="button" data-mode="flat" aria-pressed="false">Макет</button></div><span class="vcat-mono" data-reader-count></span></div>
          <div class="vcat-reader" data-reader data-mode="book"><button class="vcat-arrow vcat-arrow--prev" type="button" data-prev aria-label="Предыдущая страница">←</button><button class="vcat-book" type="button" data-reader-open aria-label="Увеличить страницу"><span class="vcat-book-paper" data-book-paper>${image(slides[1]?.src || slides[0].src, slides[1]?.title || slides[0].title)}</span><span class="vcat-book-hint">Рассмотреть ↗</span></button><button class="vcat-arrow vcat-arrow--next" type="button" data-next aria-label="Следующая страница">→</button></div>
          <div class="vcat-reader-caption" aria-live="polite"><h3 data-reader-title></h3><p data-reader-note></p></div>
          <div class="vcat-filmstrip" aria-label="Все страницы каталога">${slides.map((slide,index)=>`<button type="button" data-select="${index}" aria-label="${escape(slide.title)}, ${escape(label(slide))}" aria-pressed="false">${image(slide.src,'')}<span>${number(index+1)}</span></button>`).join('')}</div>
        </div>
      </section>

      <section class="vcat-section vcat-wrap vcat-system" id="vcat-system"><div class="vcat-section-head"><div><p class="vcat-eyebrow">03 / Визуальная система</p><h2>${escape(catalog.system?.title)}</h2></div><p>${escape(catalog.system?.body)}</p></div>
        <div class="vcat-system-grid"><div class="vcat-system-art"><button type="button" data-open="${slides.indexOf(original('210843'))}" aria-label="Рассмотреть содержание каталога">${image(original('210843').src,'Цветовая навигация семи разделов каталога')}</button></div><div class="vcat-design-notes"><div><span class="vcat-mono">01</span><h3>Цвет как навигация</h3><p>Семь направлений получают свой акцент. Цвет связывает оглавление, рубрикатор и страницы услуг.</p></div><div><span class="vcat-mono">02</span><h3>Иерархия в каждом модуле</h3><p>Заголовок, изображение, характеристики и назначение создают понятную последовательность чтения.</p></div><div><span class="vcat-mono">03</span><h3>Разный ритм страниц</h3><p>Инфографика, история, схемы и продуктовые карточки сохраняют общие поля и визуальный характер.</p></div></div></div>
        <div class="vcat-color-key" aria-label="Цвета направлений">${colorGroups.map((group,index)=>`<div style="--section-color:var(--vcat-color-${index+1})"><i aria-hidden="true"></i><span class="vcat-mono">${number(index+1)}</span><span>${group}</span></div>`).join('')}</div>
      </section>

      <section class="vcat-edition" id="vcat-edition"><div class="vcat-wrap"><div class="vcat-section-head"><div><p class="vcat-eyebrow">04 / История создания</p><h2>${escape(catalog.narrative?.title)}</h2></div><p>${escape(catalog.narrative?.lead)}</p></div><div class="vcat-chapters">${scenes}</div><p class="vcat-sources">Об институте: ${(catalog.narrative?.sources || []).map(source => `<a href="${escape(source.url)}" target="_blank" rel="noopener">${escape(source.title)} ↗</a>`).join(' · ')}</p></div></section>

      <footer class="vcat-finish"><div class="vcat-wrap"><p class="vcat-eyebrow">05 / Результат</p><div class="vcat-finish-grid"><h2>${escape(catalog.production?.title)}</h2><div><p>${escape(catalog.production?.body)}</p><a class="vcat-download" href="${escape(catalog.pdf)}" download target="_blank" rel="noopener"><span>Полный каталог PDF</span><span>Скачать ↗</span></a></div></div><div class="vcat-colophon"><span>Даниил Щербинин · Дизайн издания</span><button type="button" data-jump="vcat-overview">В начало ↑</button></div></div></footer>
    </article>
    <dialog class="vcat-dialog" aria-label="Просмотр каталога"><div class="vcat-dialog-toolbar"><div aria-live="polite" aria-atomic="true"><span class="vcat-mono" data-dialog-count></span><h2 data-dialog-title></h2></div><div class="vcat-dialog-actions"><button type="button" data-dialog-original hidden>Оригинал</button><button type="button" data-dialog-zoom aria-pressed="false">Приблизить +</button><button type="button" data-dialog-close aria-label="Закрыть просмотр">×</button></div></div><div class="vcat-dialog-canvas" data-dialog-canvas><img data-dialog-image alt=""></div><div class="vcat-dialog-bottom"><button type="button" data-dialog-prev aria-label="Предыдущая страница">←</button><span data-dialog-pages></span><button type="button" data-dialog-next aria-label="Следующая страница">→</button></div></dialog>`;

  return bindCatalog(container, catalog, label);
}

function bindCatalog(container, catalog, label) {
  const {slides, mockups=[]} = catalog;
  const abort = new AbortController();
  const on = (element, type, handler, options={}) => element?.addEventListener(type,handler,{...options,signal:abort.signal});
  const find = (selector) => container.querySelector(selector);
  const all = (selector) => [...container.querySelectorAll(selector)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scrollPanel = container.closest('.modal-content');
  const reader = find('[data-reader]');
  const paper = find('[data-book-paper]');
  const readerImage = paper.querySelector('img');
  const filmstrip = find('.vcat-filmstrip');
  const dialog = find('dialog');
  const dialogCanvas = find('[data-dialog-canvas]');
  const dialogImage = find('[data-dialog-image]');
  let index = 0;
  let dialogIndex = index;
  let zoom = false;
  let dialogOriginal;
  let imageAnimation;
  let turning = false;
  let turnToken = 0;
  let turnLayer;
  const finishTurn = () => {
    turnToken++;
    imageAnimation?.cancel();
    readerImage.src = slides[index].src;
    turnLayer?.remove();
    turnLayer = null;
    turning = false;
    reader.removeAttribute('aria-busy');
  };
  const turnPage = async (from, to, direction) => {
    turning = true;
    reader.setAttribute('aria-busy', 'true');
    const token = ++turnToken;
    const nextImage = new Image();
    nextImage.src = to.src;
    try { await nextImage.decode(); } catch { /* Keep native image fallback on load errors. */ }
    if (token !== turnToken || abort.signal.aborted) return;
    const forward = direction > 0;
    const half = (src, side, className) => {
      const span = document.createElement('span');
      span.className = `vcat-page-half ${className} vcat-half--${side}`;
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      span.append(img);
      return span;
    };
    turnLayer = document.createElement('span');
    turnLayer.className = 'vcat-turn-layer';
    turnLayer.setAttribute('aria-hidden', 'true');
    // The stationary old half covers the new spread until the leaf lands.
    turnLayer.append(half(to.src, 'left', 'vcat-under-left'), half(to.src, 'right', 'vcat-under-right'));
    turnLayer.append(half(from.src, forward ? 'left' : 'right', forward ? 'vcat-under-left' : 'vcat-under-right'));
    const leaf = document.createElement('span');
    leaf.className = `vcat-turn-leaf ${forward ? 'vcat-turn-forward' : 'vcat-turn-backward'}`;
    leaf.append(half(from.src, forward ? 'right' : 'left', 'vcat-leaf-front'), half(to.src, forward ? 'left' : 'right', 'vcat-leaf-back'));
    turnLayer.append(leaf);
    paper.append(turnLayer);
    imageAnimation = leaf.animate([
      { transform: 'rotateY(0deg)' },
      { transform: `rotateY(${forward ? -90 : 90}deg)`, offset: .5 },
      { transform: `rotateY(${forward ? -180 : 180}deg)` }
    ], { duration: 900, easing: 'cubic-bezier(.35,.05,.25,1)', fill: 'forwards' });
    imageAnimation.finished.then(() => { if (token === turnToken) finishTurn(); }).catch(() => {});
  };

  const select = (next, animate=true) => {
    if (turning) return;
    const previous = index;
    const from = slides[previous];
    index=(next+slides.length)%slides.length;
    const slide=slides[index];
    const flip = animate && index !== previous && !reduce.matches && reader.dataset.mode === 'book';
    if (flip) void turnPage(from, slide, next > previous ? 1 : -1);
    else readerImage.src=slide.src;
    readerImage.alt=slide.title;
    paper.dataset.kind=slide.kind;
    find('[data-page-picker]').value=String(index);
    find('[data-reader-pages]').textContent=label(slide);
    find('[data-reader-count]').textContent=`${number(index+1)} / ${number(slides.length)}`;
    find('[data-reader-title]').textContent=slide.title;
    find('[data-reader-note]').textContent=slide.note;
    all('[data-select]').forEach((thumb,i)=>thumb.setAttribute('aria-pressed',String(i===index)));
    const thumb=find(`[data-select="${index}"]`);
    filmstrip.scrollTo({left:thumb.offsetLeft-filmstrip.offsetLeft-filmstrip.clientWidth/2+thumb.clientWidth/2,behavior:reduce.matches?'auto':'smooth'});
    if (!flip && animate && !reduce.matches) {
      imageAnimation?.cancel();
      imageAnimation=paper.animate([{opacity:.45},{opacity:1}],{duration:200,easing:'ease-out'});
    }
  };
  const setZoom=(value)=>{
    zoom=value;
    dialogCanvas.classList.toggle('is-zoomed',zoom);
    find('[data-dialog-zoom]').setAttribute('aria-pressed',String(zoom));
    find('[data-dialog-zoom]').textContent=zoom?'По размеру экрана −':'Приблизить +';
    dialogCanvas.scrollTo({top:0,left:0});
  };
  const showDialogSlide=(next,scene=null)=>{
    dialogIndex=(next+slides.length)%slides.length;
    const slide=scene ? catalog.originals.find(item => item.id === scene.slideId) || slides[dialogIndex] : slides[dialogIndex];
    dialogOriginal = slide;
    dialogImage.src=scene?.src||slide.src;
    dialogImage.alt=scene?`Мокап: ${slide.title}`:slide.title;
    find('[data-dialog-count]').textContent=scene ? 'МОКАП' : `${number(dialogIndex+1)} / ${number(slides.length)}`;
    find('[data-dialog-title]').textContent=slide.title;
    find('[data-dialog-pages]').textContent=label(slide);
    find('[data-dialog-original]').hidden=!scene;
    setZoom(false);
  };
  const open=(next,scene=null)=>{
    showDialogSlide(next,scene);
    dialog.showModal();
    find('[data-dialog-close]').focus();
  };
  on(find('[data-prev]'),'click',()=>select(index-1));
  on(find('[data-next]'),'click',()=>select(index+1));
  on(find('[data-reader-open]'),'click',()=>{ if (!turning) open(index); });
  all('[data-select]').forEach(button=>on(button,'click',()=>select(Number(button.dataset.select))));
  all('[data-open]').forEach(button=>on(button,'click',()=>open(Number(button.dataset.open))));
  all('[data-scene]').forEach(button=>on(button,'click',()=>{
    const scene=mockups.find(item=>item.id===button.dataset.scene);
    if (scene) open(slides.findIndex(slide=>slide.id===scene.slideId),scene);
  }));
  all('[data-mode]').filter(button=>button.tagName==='BUTTON').forEach(button=>on(button,'click',()=>{
    finishTurn();
    reader.dataset.mode=button.dataset.mode;
    all('button[data-mode]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  }));
  all('[data-jump]').forEach(button=>on(button,'click',(event)=>{
    event.preventDefault();
    const section=find(`#${button.dataset.jump}`);
    if (!section||!scrollPanel) return;
    const top=section.getBoundingClientRect().top-scrollPanel.getBoundingClientRect().top+scrollPanel.scrollTop-90;
    section.setAttribute('tabindex', '-1');
    section.focus({preventScroll:true});
    scrollPanel.scrollTo({top:Math.max(0,top),behavior:reduce.matches?'auto':'smooth'});
  }));
  on(find('[data-page-picker]'),'change',event=>select(Number(event.target.value)));
  on(find('[data-dialog-close]'),'click',()=>dialog.close());
  on(find('[data-dialog-prev]'),'click',()=>showDialogSlide(dialogIndex-1));
  on(find('[data-dialog-next]'),'click',()=>showDialogSlide(dialogIndex+1));
  on(find('[data-dialog-original]'),'click',()=>{
    dialogImage.src = dialogOriginal.src;
    dialogImage.alt = dialogOriginal.title;
    find('[data-dialog-count]').textContent = dialogOriginal.kind === 'cover' ? 'ОБЛОЖКА' : `${number(dialogIndex+1)} / ${number(slides.length)}`;
    find('[data-dialog-original]').hidden = true;
    setZoom(false);
  });
  on(find('[data-dialog-zoom]'),'click',()=>setZoom(!zoom));
  on(dialogImage,'dblclick',()=>setZoom(!zoom));
  // Capture keyboard handling before the parent modal's Escape and focus trap.
  on(document,'keydown',(event)=>{
    if (!dialog.open) return;
    if (['Escape','Tab','ArrowLeft','ArrowRight'].includes(event.key)) event.stopImmediatePropagation();
    if (event.key==='Escape') {event.preventDefault();dialog.close();}
    if (event.key==='ArrowLeft'&&!zoom) {event.preventDefault();showDialogSlide(dialogIndex-1);}
    if (event.key==='ArrowRight'&&!zoom) {event.preventDefault();showDialogSlide(dialogIndex+1);}
  },{capture:true});
  on(dialog,'click',(event)=>{if(event.target===dialog)dialog.close();});
  on(container,'keydown',(event)=>{
    if (dialog.open || !event.target.closest('.vcat-reader, .vcat-filmstrip')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      select(index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  let touchStart=null;
  let suppressClickUntil=0;
  on(find('[data-reader-open]'),'click',(event)=>{
    if (performance.now() < suppressClickUntil) {event.preventDefault();event.stopImmediatePropagation();}
  },{capture:true});
  on(reader,'touchstart',event=>{if(event.touches.length===1)touchStart={x:event.touches[0].clientX,y:event.touches[0].clientY};},{passive:true});
  on(reader,'touchend',event=>{
    if(!touchStart||!event.changedTouches.length)return;
    const dx=event.changedTouches[0].clientX-touchStart.x,dy=event.changedTouches[0].clientY-touchStart.y;
    if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5) {
      select(index+(dx<0?1:-1));
      suppressClickUntil=performance.now()+500;
    }
    touchStart=null;
  },{passive:true});
  select(index,false);
  on(reduce, 'change', () => { if (reduce.matches) finishTurn(); });
  return ()=>{finishTurn();if(dialog.open)dialog.close();abort.abort();};
}
