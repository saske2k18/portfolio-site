// Dedicated, data-driven presentation of the VNIIZHT publication.
const number = (value) => String(value).padStart(2, '0');

export function bindCatalog(container) {
  const en=document.documentElement.lang==='en';
  const t=(ru,eng)=>en?eng:ru;
  const slides=[...container.querySelectorAll('[data-select]')].map(node=>({...node.dataset,kind:'spread'}));
  const label=slide=>slide.pages;
  const abort = new AbortController();
  const on = (element, type, handler, options={}) => element?.addEventListener(type,handler,{...options,signal:abort.signal});
  const find = (selector) => container.querySelector(selector);
  const all = (selector) => [...container.querySelectorAll(selector)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  // The English proof has its own pagination, independent of the Russian reader.
  const editions=all('[data-proof-lang]');
  const layouts=all('[data-proof-page]');
  for(const button of editions)on(button,'click',()=>{
    for(const choice of editions)choice.setAttribute('aria-pressed',String(choice.dataset.proofLang===button.dataset.proofLang));
    for(const item of layouts)item.hidden=item.dataset.proofPage!==button.dataset.proofLang;
  });
  const months=all('[data-proof-month]');
  const revisions=all('[data-month-page]');
  for(const button of months)on(button,'click',()=>{
    for(const choice of months)choice.setAttribute('aria-pressed',String(choice===button));
    for(const item of revisions)item.hidden=item.dataset.monthPage!==button.dataset.proofMonth;
  });
  const revealEditions=()=>{
    if(location.hash!=='#vcat-editions')return;
    const block=find('#vcat-editions');
    block.open=true;
    block.querySelector('[data-choice]:last-child').click();
    block.scrollIntoView({block:'start'});
  };
  if(location.hash==='#vcat-editions')requestAnimationFrame(revealEditions);
  on(window,'hashchange',revealEditions);
  const handout=find('#vcat-leaflet');
  const stages=all('[data-fold-choice]');
  const languages=all('[data-leaf-lang]');
  const leafStage=find('[data-leaf-actions]');
  on(leafStage,'click',()=>stages[(Number(handout.dataset.fold)+1)%stages.length].click());
  function showLeaflet(fold,language) {
    leafStage.setAttribute('aria-label',leafStage.dataset.leafActions.split('|')[Number(fold)]);
    handout.dataset.fold=fold;
    for(const button of stages)button.setAttribute('aria-pressed',String(button.dataset.foldChoice===fold));
    for(const button of languages)button.setAttribute('aria-pressed',String(button.dataset.leafLang===language));
    for(const item of all('[data-leaf-language]'))item.hidden=item.dataset.leafLanguage!==language;
    for(const item of all('[data-fold-caption]'))item.hidden=item.dataset.foldCaption!==fold;
    const side=Number(language)*2+Number(fold!=='2');
    for(const button of all('[data-leaf-image]'))button.hidden=Number(button.dataset.leafImage)!==side;
  }
  for(const button of stages)on(button,'click',()=>showLeaflet(button.dataset.foldChoice,find('[data-leaf-lang][aria-pressed=true]').dataset.leafLang));
  for(const button of languages)on(button,'click',()=>showLeaflet(handout.dataset.fold,button.dataset.leafLang));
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
    if (!nextImage.naturalWidth) {index=slides.indexOf(from);finishTurn();select(index,false);return;}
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
    if (turning) finishTurn();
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
    filmstrip.scrollTo({left:thumb.offsetLeft-filmstrip.clientWidth/2+thumb.clientWidth/2,behavior:reduce.matches?'auto':'smooth'});
    if (!flip && animate && !reduce.matches) {
      imageAnimation?.cancel();
      imageAnimation=paper.animate([{opacity:.45},{opacity:1}],{duration:200,easing:'ease-out'});
    }
  };
  const setZoom=(value)=>{
    zoom=value;
    dialogCanvas.classList.toggle('is-zoomed',zoom);
    find('[data-dialog-zoom]').setAttribute('aria-pressed',String(zoom));
    find('[data-dialog-zoom]').textContent=zoom?t('Вписать −','Fit image −'):t('Приблизить +','Zoom in +');
    dialogCanvas.scrollTo({top:0,left:0});
  };
  const showDialogSlide=(next,scene=null)=>{
    dialogIndex=(next+slides.length)%slides.length;
    const slide=scene ? {src:scene.flat,pages:scene.pages,title:scene.title,kind:next<0?'cover':'spread'} : slides[dialogIndex];
    dialogOriginal = slide;
    dialogImage.src=scene?.full||slide.src;
    dialogImage.alt=scene?`${t('Макет','Mockup')} · ${slide.title}`:slide.title;
    find('[data-dialog-count]').textContent=scene ? t('Макет','Mockup') : `${number(dialogIndex+1)} / ${number(slides.length)}`;
    find('[data-dialog-title]').textContent=slide.title;
    find('[data-dialog-pages]').textContent=label(slide);
    const original=find('[data-dialog-original]');
    original.hidden=!scene;
    original.textContent=t('Оригинал','Flat artwork');
    original.setAttribute('aria-pressed','false');
    original.dataset.mock=scene?.full||'';
    setZoom(false);
  };
  const open=(trigger,next,scene=null)=>{
    // In WebKit a pointer press can open the reader without focusing the
    // spread. Remember the correct keyboard return target before showModal.
    trigger.focus({preventScroll:true});
    showDialogSlide(next,scene);
    dialog.showModal();
    find('[data-dialog-close]').focus();
  };
  on(find('[data-prev]'),'click',()=>select(index-1));
  on(find('[data-next]'),'click',()=>select(index+1));
  on(find('[data-reader-open]'),'click',event=>{ if (!turning) open(event.currentTarget,index); });
  all('[data-select]').forEach(button=>on(button,'click',()=>select(Number(button.dataset.select))));
  all('[data-open]').forEach(button=>on(button,'click',()=>open(button,Number(button.dataset.open))));
  all('[data-scene]').forEach(button=>on(button,'click',()=>{
    open(button,Number(button.dataset.reference),button.dataset);
  }));
  all('[data-mode]').filter(button=>button.tagName==='BUTTON').forEach(button=>on(button,'click',()=>{
    finishTurn();
    reader.dataset.mode=button.dataset.mode;
    all('button[data-mode]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  }));
  all('a[data-jump]').forEach(button=>on(button,'click',(event)=>{
    event.preventDefault();
    const section=find(`#${button.dataset.jump}`);
    if (!section) return;
    section.setAttribute('tabindex', '-1');
    section.focus({preventScroll:true});
    const target=section.querySelector('.vcat-desk')||section;
    target.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
  }));
  on(find('[data-page-picker]'),'change',event=>select(Number(event.target.value)));
  on(find('[data-dialog-close]'),'click',()=>dialog.close());
  on(find('[data-dialog-prev]'),'click',()=>showDialogSlide(dialogIndex-1));
  on(find('[data-dialog-next]'),'click',()=>showDialogSlide(dialogIndex+1));
  on(find('[data-dialog-original]'),'click',()=>{
    const original=find('[data-dialog-original]');
    const useFlat=original.getAttribute('aria-pressed')!=='true';
    original.setAttribute('aria-pressed',String(useFlat));
    dialogImage.src=useFlat?dialogOriginal.src:original.dataset.mock;
    dialogImage.alt=dialogOriginal.title;
    original.textContent=useFlat?t('Макет','Mockup'):t('Оригинал','Flat artwork');
    find('[data-dialog-count]').textContent=useFlat?t('Оригинал','Flat artwork'):t('Макет','Mockup');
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
  on(reader,'touchcancel',()=>{touchStart=null;});
  on(reader,'touchstart',event=>{touchStart=null;if(event.touches.length===1)touchStart={x:event.touches[0].clientX,y:event.touches[0].clientY};},{passive:true});
  on(reader,'touchend',event=>{
    if(!touchStart||!event.changedTouches.length)return;
    const dx=event.changedTouches[0].clientX-touchStart.x,dy=event.changedTouches[0].clientY-touchStart.y;
    if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5) {
      select(index+(dx<0?1:-1));
      suppressClickUntil=performance.now()+500;
    }
    touchStart=null;
  },{passive:true});
  const keys=all('[data-key]');
  for (const button of keys) on(button,'click',()=>{
    for(const key of keys)key.setAttribute('aria-pressed',String(button===key));
    for(const figure of all('[data-chapter]'))figure.hidden=figure.dataset.chapter!==button.dataset.key;
  });
  const fields=all('[data-field-key]');
  for(const button of fields)on(button,'click',()=>{
    for(const field of fields)field.setAttribute('aria-pressed',String(field===button));
    find('[data-field]').dataset.field=button.dataset.fieldKey;
  });
  select(index,false);
  on(reduce, 'change', () => { if (reduce.matches) finishTurn(); });
  return ()=>{finishTurn();if(dialog.open)dialog.close();abort.abort();};
}
