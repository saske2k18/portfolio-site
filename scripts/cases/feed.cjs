const {local,esc,urlFor}=require('../layout.cjs');
const frames=require('./frames.cjs');
module.exports=function feed(ctx){
  const {p,lang,e,t,blocks,title,image,label}=ctx;
  const {heading,enlarge,tabs}=require('./controls.cjs')(ctx);
  const [cut]=blocks;
  const groups=blocks.filter(b=>b.type==='series');
  const [office,rules,transport,quality]=blocks.filter(b=>b.type==='feature');
  const transit=blocks.find(b=>b.type==='transit');
  const routes=blocks.find(b=>b.type==='routes');
  const toggle=(key,caption,checked=false)=>`<label class="feed-switch"><input type="checkbox" role="switch" data-${key}${checked?' checked':''}><span>${caption}</span></label>`;
  const original=(a,text)=>`<button class="feed-open" type="button" data-zoom="${a.src}" data-alt="${esc(label(a))}">${esc(text)} ↗</button>`;
  const tag=(type,w)=>`<figcaption><span>${type}</span><span>${w} × 552</span></figcaption>`;
  const formats=tabs(groups.map(b=>({name:b.title,b})),({b})=>{
    const [post,preview,header]=b.assets;
    return `<div class="feed-matrix">
      <figure class="feed-compact">
        ${tag(`<span class="feed-card-name">${t('Карточка','Feed card')}</span><span class="feed-crop-name">${t('Центр превью','Centre crop')}</span>`,684)}
        <div class="feed-card">${enlarge(post,false,'(max-width:680px) 84vw, 39vw')}</div>
        <div class="feed-crop">${image(preview,false,'(max-width:680px) 166vw, 78vw',t('Центральный фрагмент превью','Centre of the wide preview'))}</div>
      </figure>
      <figure class="feed-preview">
        ${tag(t('Превью','Preview'),1416)}
        <div>${enlarge(preview,false,'(max-width:680px) 92vw, 48vw')}</div>
      </figure>
      <figure class="feed-header">
        ${tag(t('Шапка','Article header'),1665)}
        ${enlarge(header,false,'(max-width:680px) 92vw, 48vw')}
      </figure>
      <p>${esc(b.text)}</p>
    </div>`;
  },{kind:'feed-sizes',name:t('Событие','Event'),index:1});
  const proof=groups[0].assets[2];
  const bright=transport.assets[0];
  const objects=[
    [t('Вся карточка','Full card'),t('Выберите объект, чтобы рассмотреть его положение в кадре.','Select a vehicle to see its place in the composition.')],
    [t('Поезд','Train'),t('Взгляд идёт от крупной носовой части внизу слева к хвосту в глубине кадра.','The eye travels from the large nose at the lower left towards the carriages in the distance.'),
     'M110 475 Q113 435 149 378 Q183 316 250 288 Q264 270 302 270 L299 256 L308 243 L280 244 L290 235 L349 234 L358 245 L343 241 L316 260 L338 267 L455 240 L522 230 Q543 230 540 267 L460 310 L422 344 L399 365 Q305 451 250 488 Q180 521 122 516 L128 500 Q109 493 110 475Z'],
    [t('Автобус','Bus'),t('Между кузовом и поездом я оставил светлый зазор, чтобы два белых силуэта не сливались.','A small light gap separates the two white vehicle bodies so they read as distinct silhouettes.'),
      'M489 340 L489 317 L480 317 L480 302 L491 298 Q496 274 520 277 L566 264 L603 256 Q639 244 641 268 L641 312 L632 318 Q631 332 621 328 L588 352 Q579 369 572 362 L550 375 L493 371 Q485 368 489 340Z'],
    [t('Самолёт','Plane'),t('Самолёт самый маленький. В свободном поле справа от последней строки видны и крылья, и силуэт хвоста.','The plane is the smallest vehicle. The open space to the right of the type leaves both wings and tail visible.'),
      'M400 153 L410 151 L419 162 L470 165 L458 137 L470 135 L490 159 Q589 104 603 132 Q606 143 565 169 L603 177 L604 168 L612 169 L612 188 L585 185 Q574 195 563 189 L555 185 L536 182 Q495 206 467 194 L433 189 L444 182 L467 184 L469 177 L414 172Z']
  ];
  return `<article class="feed-study">
    <header class="feed-hero">
      ${image(proof,true,'100vw','')}
      <div><p>${esc(e.context)} · ${esc(p.date)}</p><h1>${title}</h1></div>
    </header>
    <div class="feed-lead folio-brief"><p>${esc(e.task)}</p><p>${esc(e.role)}</p></div>
    <section class="feed-composition">
      ${heading(cut)}
      ${toggle('feed-trim',t('Обрезать превью по центру','Crop the preview to the centre'))}
      ${formats}
    </section>
    <section class="feed-portal">
      <div>${heading(office)}${toggle('feed-title',t('Пример заголовка на странице','Example title on the page'),true)}</div>
      <div class="feed-columns">
        <figure>
          ${enlarge(office.assets[0],false,'(max-width:760px) 90vw, 49vw')}
          <figcaption>${t('Текст в макете','Title in the artwork')}</figcaption>
        </figure>
        <figure>
          <div class="feed-demo">${enlarge(office.assets[1],false,'(max-width:760px) 90vw, 49vw')}
            <span lang="ru" aria-hidden="true">Новое рабочее пространство<br>для НЦ «ТПС»</span>
          </div>
          <figcaption>${t('Шапка и отдельный текст','Header with separate text')}</figcaption>
        </figure>
      </div>
    </section>
    <section class="feed-type">
      ${heading(rules)}
      ${toggle('feed-lines',t('Показать направляющие','Show guides'))}
      <div class="feed-rules">
        ${rules.assets.map((a,i)=>`<figure style="--top:${[9.2,10.1,8.15][i]}%;--base:${[21.5,28.25,36.1][i]}%">
          <div>${enlarge(a,false,'(max-width:700px) 91vw, 31vw')}
            <span class="feed-guides" aria-hidden="true"><i></i><b>≈ 8%</b></span>
          </div>
          <figcaption><h3>${esc(label(a))}</h3><p>${esc(local(a,lang).note)}</p></figcaption>
        </figure>`).join('')}
      </div>
    </section>
    ${require('./professions.cjs')(ctx,routes,toggle)}
    <section class="feed-vehicles">
      <div class="feed-notes">
        ${heading(transport)}
        <div class="feed-parts" role="group" aria-label="${t('Выделить в кадре','Highlight in the image')}">
          ${objects.map(([name],i)=>`<button type="button" data-feed-object="${i}" aria-pressed="${i===0}">${name}</button>`).join('')}
        </div>
        <div class="feed-describe" aria-live="polite">
          ${objects.map(([,note],i)=>`<p data-feed-note="${i}"${i?' hidden':''}>${esc(note)}</p>`).join('')}
        </div>
      </div>
      <figure>
        <div class="feed-trace">${image(bright,false,'(max-width:740px) 90vw, 48vw')}
          <svg viewBox="0 0 698 564" aria-hidden="true" preserveAspectRatio="none">
            ${objects.slice(1).map(([,,path],i)=>`<path data-feed-shade="${i+1}" d="M0 0H698V564H0Z ${path}" fill-rule="evenodd"/>`).join('')}
          </svg>
        </div>
        <figcaption>${t('Схема выделения объектов','Object placement guide')} ${original(bright,t('Макет','Artwork'))}</figcaption>
      </figure>
    </section>
    ${require('./transit.cjs')(ctx,transit)}
    <section class="feed-quality" data-feed-cues>
      <div>
        ${heading(quality)}
        <div class="feed-parts-art" role="group" aria-label="${t('Пиктограммы в ролике','Icons in the film')}">
          ${[[5,1,30],[3,4,39],[2,6,54]].map(([i,j,time])=>`<button type="button" data-sign-frame="${time}" aria-label="${esc(label(quality.assets[i]))}, ${esc(label(quality.assets[j]))} · ${t('кадр','frame')} ${time}">
            <span class="feed-signs" aria-hidden="true">${[i,j].map(n=>`<span>${image(quality.assets[n],false,'130px','')}</span>`).join('')}</span>
            <span class="feed-sign-name">${esc(label(quality.assets[i]))} · ${esc(label(quality.assets[j]))}</span>
            <span class="feed-sign-n">${t('Кадр','Frame')} ${time}</span>
          </button>`).join('')}
        </div>
      </div>
      ${frames(ctx,quality.assets[0],{fps:30000/1001,count:450,start:73,name:t('Всемирный день качества','World Quality Day'),duration:'0:15'})}
    </section>
    <a class="feed-films" href="${urlFor(lang,{id:'social-motion-collection'})}">${t('«По случаю» · 30 роликов для ленты','Mark the Occasion · 30 social films')} ↗</a>
  </article>`;
};

