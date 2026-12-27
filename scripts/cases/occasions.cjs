const {local,esc,num,urlFor}=require('../layout.cjs');
const sequence=require('./sequence.cjs');
const frames=require('./frames.cjs');

module.exports=function occasions(ctx) {
  const {p,e,lang,t,title,blocks,image,brief}=ctx;
  const {heading,tabs}=require('./controls.cjs')(ctx);
  const films=p.motion.entries.map(m=>local(m,lang));
  const picks=blocks.filter(b=>b.type==='film');
  const groups=['all',...new Set(films.map(m=>m.group))];
  const unit=t('с','s');
  const name=t('Выберите момент','Choose a moment');
  function passes(b,movie) {
    const {plot,plotTitle,sample}=b;
    const values=plot.filter(v=>v!==null);
    const lo=Math.min(...values),hi=Math.max(...values);
    const points=plot.map((value,i)=>value===null?'':i+','+(54-48*(value-lo)/(hi-lo)).toFixed(2)).join(' ');
    const labels=[t('Монтаж','Final edit'),t('3D-слой','3D pass')];
    return `<div class="motion-layers" data-fps="${30000/1001}" data-curve="${esc(JSON.stringify(plot))}">
      <div class="motion-versions" role="group" aria-label="${t('Стадия работы','Production stage')}">
        ${labels.map((v,i)=>`<button type="button" data-cue-cut="${i}" aria-pressed="${i===0}">${v}</button>`).join('')}
      </div>
      <div class="motion-original film-launch" data-duration="0:15">${ctx.asset(movie)}</div>
      <div class="motion-source film-launch" data-duration="0:15" hidden>${ctx.asset(b.assets[0])}</div>
      <div class="motion-trace">
        <div class="motion-readout"><span>${esc(plotTitle)}</span><span><b data-angle>${Math.round(plot[sample-1])}°</b> · <span data-pos>${sample}</span> / ${plot.length}</span></div>
        <div class="motion-curve" style="--cursor:${100*(sample-1)/(plot.length-1)}%">
          <svg viewBox="0 0 ${plot.length-1} 60" aria-hidden="true" preserveAspectRatio="none">
            <polyline fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" points="${points}"/>
          </svg>
          <input type="range" min="1" max="${plot.length}" value="${sample}" data-cue-track aria-label="${esc(plotTitle)} · ${t('Кадр','Frame')}">
        </div>
      </div>
    </div>`;
  }
  function feature(b,i){
    const m=films[b.film];
    const a={src:b.plot?b.assets[1].src:m.poster,video:m.url,width:m.width,height:m.height,alt:m.title,altEn:m.title};
    return `<section class="motion-feature" style="--film-ratio:${m.width}/${m.height}">
      <div>
        <span class="motion-num">${num(i+1)} / ${num(picks.length)}</span>
        ${heading(b,m.title)}
        ${b.plot?`<p class="motion-method">${esc(b.plotNote)} ${t('Переключите слой, чтобы сравнить один и тот же кадр.','Switch layers to compare the same frame.')}</p>`:''}
      </div>
      ${sequence(ctx,a,b.cues,{name,content:b.plot?passes(b,a):undefined})}
    </section>`;
  }
  function formats() {
    const set=blocks.find(b=>b.type==='layouts');
    const choices=set.assets.map(a=>({name:local(a,lang).short,clip:local(a,lang)}));
    const control=t('Рамка обрезки 9:16','9:16 crop frame');
    return `<section class="motion-formats">
      ${heading(set,t('Пост, экран и сторис','Feed, display and Stories'))}
      <button class="motion-crop" aria-pressed="false" type="button">${control}</button>
      ${tabs(choices,({clip:a})=>{
        const wide=a.wide;
        const full=wide+a.portrait+24;
        const name=wide===1024?t('Экран','Display'):t('Пост','Feed');
        const read=frames(ctx,a,{fps:a.count===450?30000/1001:30,count:a.count,start:a.start,name:name+' / '+t('Сторис','Stories'),duration:a.count===450?'0:15':'0:10'});
        return `<div class="motion-duet" style="--post:${100*wide/full}%;--narrow:${100*a.portrait/wide}%">
            ${read}
            <div class="motion-compare-note"><p>${esc(a.note)}</p>
              <button type="button" data-zoom="${esc(a.src)}" data-alt="${esc(a.note)}">${t('Рассмотреть рядом','Enlarge the comparison')} ↗</button>
            </div>
          </div>`;
      },{kind:'motion-pairs',name:t('Сравнить форматы','Compare formats')})}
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
      <h3>${esc(m.title)}</h3><p>${esc(m.description)}</p>${i===17?`
      <a class="motion-march" href="${urlFor(lang,{id:'spring-greetings'})}#spring-motion">${t('Сравнить три формата','Compare three formats')} ↗</a>`:''}
    </article>`;
  }
  return `<article class="motion-page">
    ${brief}
    <details class="motion-reel">
      <summary>${t('Первые шесть роликов за 30 секунд','The first six animations in 30 seconds')}<span aria-hidden="true"></span></summary>
      <video src="${esc(e.demo)}" controls preload="none" loading="lazy" playsinline aria-label="${t('Монтаж фрагментов','Preview reel')}" width="1280" height="720" poster="${esc(films[0].poster)}"></video>
    </details>
    <div class="motion-picks">${picks.map(feature).join('')}</div>
    ${formats()}
    ${require('./artboards.cjs')(ctx,blocks.find(b=>b.type==='artboards'),films)}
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
    <a class="feed-films" href="${urlFor(lang,{id:'social-graphics'})}">${t('Графика для соцсетей · от карточки до шапки портала','Social graphics · from feed card to article header')} ↗</a>
  </article>`;
};
