const {local,esc,num}=require('../layout.cjs');
const sequence=require('./sequence.cjs');

module.exports=function occasions(ctx) {
  const {p,e,lang,t,title,blocks,image,brief}=ctx;
  const {heading}=require('./controls.cjs')(ctx);
  const films=p.motion.entries.map(m=>local(m,lang));
  const picks=blocks.filter(b=>b.type==='film');
  const groups=['all',...new Set(films.map(m=>m.group))];
  const unit=t('с','s');
  const name=t('Выберите момент','Choose a moment');
  function feature(b,i){
    const m=films[b.film];
    const a={src:m.poster,video:m.url,width:m.width,height:m.height,alt:m.title,altEn:m.title};
    return `<section class="motion-feature">
      <div>
        <span class="motion-num">${num(i+1)} / ${num(picks.length)}</span>
        ${heading(b,m.title)}
      </div>
      ${sequence(ctx,a,b.cues,{name})}
    </section>`;
  }
  function clip(m,i) {
    const a={src:m.poster,alt:m.title,altEn:m.title};
    return `<article class="motion-entry" data-group="${m.group}"${i>=6?' hidden':''}>
      <div class="motion-stage">
        <button type="button" class="motion-play" data-url="${esc(m.url)}" data-label="${esc(m.title)}" aria-label="${t('Смотреть','Play')} · ${esc(m.title)}">
          ${image(a,false,'(max-width:680px) 90vw,(max-width:950px) 42vw,29vw')}
          <span aria-hidden="true">▶　${Math.round(m.duration)} ${unit}</span>
        </button>
      </div>
      <h3>${esc(m.title)}</h3><p>${esc(m.description)}</p>
    </article>`;
  }
  return `<article class="motion-page">
    ${brief}
    <details class="motion-reel">
      <summary>${t('Первые шесть роликов за 30 секунд','The first six animations in 30 seconds')}<span aria-hidden="true"></span></summary>
      <video src="${esc(e.demo)}" controls preload="none" playsinline aria-label="${t('Монтаж фрагментов','Preview reel')}" width="1280" height="720" poster="${esc(films[0].poster)}"></video>
    </details>
    <div class="motion-picks">${picks.map(feature).join('')}</div>
    <section class="motion-collection">
      <h2 class="study-title">${t('Вся серия','Full collection')}</h2>
      <div class="motion-toolbar">
        <div class="motion-filters" role="group" aria-label="${t('Темы роликов','Themes')}">
         ${groups.map((g,i)=>`<button type="button" data-motion-filter="${g}" aria-pressed="${i===0}">${i===0?t('Все','All'):esc(films.find(m=>m.group===g).label)}</button>`).join('')}
        </div>
        <span role="status" class="motion-count">6 / ${films.length}</span>
      </div>
      <div class="motion-grid">${films.map(clip).join('')}</div>
      <button type="button" class="motion-more">${t('Ещё ролики','More videos')} ↓</button>
    </section>
  </article>`;
};
