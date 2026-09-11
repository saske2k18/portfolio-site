export function renderMotion(project, container) {
  const entries = project.motion.entries;
  const abort = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal: abort.signal});
  const element = (tag, cls, text) => {
    const el = document.createElement(tag); el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const page = element('div', 'motion-page');
  const header = element('header', 'motion-header');
  header.append(element('p', 'motion-eyebrow', 'Даниил Щербинин / Моушн-дизайн'));
  header.append(element('h1', 'motion-title', 'По случаю.'));
  const intro = element('div', 'motion-intro');
  intro.append(element('p', 'motion-lead', 'Анимация для соцсетей. Профессиональные праздники, памятные даты и небольшие истории о большой железной дороге.'));
  const meta = element('p', 'motion-meta', 'ВНИИЖТ\n3D · Анимация · Композитинг');
  intro.append(meta); header.append(intro); page.append(header);
  const toolbar = element('div', 'motion-toolbar');
  const filters = element('div', 'motion-filters');
  filters.setAttribute('role','group'); filters.setAttribute('aria-label','Темы роликов');
  const count = element('span', 'motion-count'); count.setAttribute('role','status');
  toolbar.append(filters,count); page.append(toolbar);
  const grid = element('div','motion-grid'); page.append(grid);
  const cards = [];
  const videos = [];
  const mediaByCard = [];
  const numbers = [];
  entries.forEach((entry,index) => {
    const card = element('article','motion-entry');
    const cardMedia = [];
    card.dataset.group = entry.group;
    const stage = element('div','motion-stage');
    stage.style.aspectRatio = `${entry.width} / ${entry.height}`;
    const video = element('video','motion-video');
    video.poster = entry.poster; video.preload = 'none'; video.playsInline = true;
    video.setAttribute('aria-label',entry.title);
    cardMedia.push(video);
    const play = element('button','motion-play hoverable'); play.type = 'button';
    play.setAttribute('aria-label',`Смотреть: ${entry.title}`);
    play.append(element('span','motion-play-icon','▶'),element('span','motion-play-label','Смотреть'));
    const error = element('a','motion-error','Открыть видео отдельно ↗');
    error.href = entry.url; error.hidden = true;
    on(play,'click',async () => {
      videos.forEach(other => { if(other !== video) other.pause(); });
      if(!video.getAttribute('src')) video.src = entry.url;
      video.controls = true;
      play.hidden = true;
      try { await video.play(); video.focus(); } catch { play.hidden = false; }
    });
    on(video,'play',() => { videos.forEach(other=>{if(other!==video)other.pause();});play.hidden=true; });
    on(video,'error',()=>{error.hidden=false;play.hidden=true;});
    video.tabIndex = 0;
    stage.append(video,play,error);
    let mediaRoot = stage;
    if (entry.secondary) {
      card.classList.add('motion-entry-duo');
      stage.classList.add('motion-stage-wide');
      const secondaryStage = element('div','motion-stage motion-stage-story');
      secondaryStage.style.aspectRatio = `${entry.secondary.width} / ${entry.secondary.height}`;
      const secondaryVideo = element('video','motion-video');
      secondaryVideo.poster = entry.secondary.poster;
      secondaryVideo.preload = 'none'; secondaryVideo.playsInline = true; secondaryVideo.tabIndex = 0;
      secondaryVideo.setAttribute('aria-label',entry.secondary.title);
      const secondaryPlay = element('button','motion-play hoverable'); secondaryPlay.type = 'button';
      secondaryPlay.setAttribute('aria-label',`Смотреть: ${entry.secondary.title}`);
      secondaryPlay.append(element('span','motion-play-icon','▶'),element('span','motion-play-label','Смотреть'));
      const secondaryError = element('a','motion-error','Открыть видео отдельно ↗');
      secondaryError.href = entry.secondary.url; secondaryError.hidden = true;
      on(secondaryPlay,'click',async () => {
        videos.forEach(other => { if(other !== secondaryVideo) other.pause(); });
        if(!secondaryVideo.getAttribute('src')) secondaryVideo.src = entry.secondary.url;
        secondaryVideo.controls = true; secondaryPlay.hidden = true;
        try { await secondaryVideo.play(); secondaryVideo.focus(); } catch { secondaryPlay.hidden = false; }
      });
      on(secondaryVideo,'play',() => { videos.forEach(other=>{if(other!==secondaryVideo)other.pause();});secondaryPlay.hidden=true; });
      on(secondaryVideo,'error',()=>{secondaryError.hidden=false;secondaryPlay.hidden=true;});
      secondaryStage.append(secondaryVideo,secondaryPlay,secondaryError);
      cardMedia.push(secondaryVideo);
      const pair = element('div','motion-media-pair'); pair.append(stage,secondaryStage); mediaRoot = pair;
    }
    const caption = element('div','motion-caption');
    const number = element('span','motion-number',String(index+1).padStart(2,'0'));
    caption.append(number);
    const copy = element('div','motion-copy');
    copy.append(element('h2','motion-entry-title',entry.title),element('p','motion-description',entry.description));
    const seconds = Math.round(entry.duration);
    copy.append(element('p','motion-detail',`${entry.label} / ${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`));
    caption.append(copy);card.append(mediaRoot,caption);grid.append(card);cards.push(card);mediaByCard.push(cardMedia);videos.push(...cardMedia);numbers.push(number);
  });
  const applyFilter = key => {
    let visible = 0;
    cards.forEach((card,index) => {
      card.hidden = key === 'featured' ? index >= 6 : key !== 'all' && card.dataset.group !== key;
      if(card.hidden) mediaByCard[index].forEach(media => media.pause());
      else {
        card.dataset.position = String(visible % 2);
        numbers[index].textContent = String(visible + 1).padStart(2,'0');
        visible++;
      }
    });
    filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===key)));
    count.textContent = `${String(visible).padStart(2,'0')} / ${String(entries.length).padStart(2,'0')}`;
  };
  for(const [key,label] of [['featured','Избранные 6'],['all','Все работы'],['profession','Профессии'],['calendar','Календарь'],['railway','Железная дорога']]) {
    const button=element('button','motion-filter hoverable',label);button.type='button';button.dataset.key=key;
    on(button,'click',()=>applyFilter(key));filters.append(button);
  }
  applyFilter('featured');
  const footer = element('footer','motion-footer');
  footer.append(element('p','motion-footer-note','Есть повод для новой истории?'));
  const contact=element('a','motion-contact hoverable','Обсудим ↗');contact.href='mailto:shcherbinindaniil@gmail.com';footer.append(contact);page.append(footer);
  container.append(page);
  const observer = new IntersectionObserver(items=>items.forEach(item=>{if(!item.isIntersecting)item.target.pause();}),{threshold:0});
  videos.forEach(v=>observer.observe(v));
  return () => {abort.abort();observer.disconnect();videos.forEach(v=>{v.pause();v.removeAttribute('src');v.load();});};
}
