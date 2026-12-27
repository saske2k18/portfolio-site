module.exports = function exhibition(ctx){
  const {t,title,blocks,label,asset,image}=ctx;
  const {esc,art,cover,head,spread,zoom,link,role,credit,A}=require('./edition.cjs')(ctx);
  const [stand,room,years,mark,invite,map]=blocks;
  const scene=(detail=false)=>map.assets.map((a,i)=>`<div data-park-view="${i}"${i?'':' hidden'}>${image(a,false,detail?'2400px':'(max-width:920px) 94vw,60vw',detail?'':label(a))}</div>`).join('');
  const park=`<section class="expo-park">
    ${head(map,t('Макет выставочной карты','Exhibition map concept'))}
    <div class="expo-park-tools">
      <div role="group" aria-label="${t('Состояние макета','Map state')}">
        <button type="button" aria-pressed="false" data-park-face="0">${t('Общий вид','Exterior')}</button>
        <button type="button" aria-pressed="true" data-park-face="1">${t('В разрезе','Cutaway')}</button>
      </div>
      ${map.assets.map((a,i)=>`<button type="button" data-zoom="${esc(a.src)}" data-alt="${esc(label(a))}" data-park-view="${i}"${i?'':' hidden'}>${t('Вся карта','Full map')} ↗</button>`).join('')}
    </div>
    <div class="expo-park-focus">
      <div class="expo-park-image">
        ${scene()}
        <i aria-hidden="true"></i>
        <div role="group" aria-label="${t('Место на карте','Map location')}">
          ${map.places.map(([ru,en,x,y,w],i)=>`<button data-park-zone="${i}" type="button" aria-label="${esc(t(ru,en))}" aria-pressed="${!i}" data-rect="${x} ${y} ${w}" style="left:${(x+w/2)/24}%;top:${(y+w/3)/10.8}%">${i+1}</button>`).join('')}
        </div>
      </div>
      <figure class="expo-park-spot">
        <div class="expo-park-lens" aria-hidden="true">${scene(true)}</div>
        <figcaption aria-live="polite">
          ${map.places.map(([ru,en,x,y,w,note,translation],i)=>`<div data-park-info="${i}"${i?' hidden':''}><h3>${esc(t(ru,en))}</h3><p>${esc(t(note,translation))}</p></div>`).join('')}
        </figcaption>
      </figure>
    </div>
    <a class="expo-park-link" href="${t('','/en')}/projects/vniizht-website/">${t('Как устроена карта для сайта','How the website map works')} ↗</a>
  </section>`;
  const names=[t('Витрины и VR','Showcases and VR'),t('Кресла и AR','Seats and AR')];
  const texts=[
    t('Стойка слева. Круглая VR-платформа и две витрины задают три остановки вдоль экранов. Для короткого разговора я поставил стол перед переговорной.','Reception is on the left. A round VR platform and two display cases create three stops along the screens. I placed a table by the meeting room for shorter conversations.'),
    t('Стойка справа. Для просмотра в дополненной реальности я освободил середину и развернул три кресла к экранам. Два столика заняли места по краям.','Reception moves to the right. I cleared the centre for the augmented reality demonstration and turned three seats towards the screens. The two tables sit at the sides.')
  ];
  const layout=(name,i)=>`<section class="expo-version" data-gallery>
    <div class="expo-design">
      <div>${head({title:name,text:texts[i]},t('Вариант ','Layout ')+(i?t('Б','B'):'A'))}</div>
      ${zoom(A(0,i*4+3),58)}
    </div>
    <div class="expo-row">${spread([A(0,i*4+1),A(0,i*4+2),A(0,i*4)],36)}</div>
  </section>`;
  return `<article class="expo editorial">
    <header class="expo-front">
      <div>
        <p>${credit()}</p>
        <h1>${title}</h1>
      </div>
      <div class="expo-size">15 × 4 <span>${t('м','m')}</span></div>
    </header>
    <figure class="expo-render bleed">
      ${cover('100vw',t('Макет стенда с двумя витринами, стойкой и застеклённой переговорной','The stand with two display cases, reception and a glazed meeting room'))}
      <figcaption>${t('Вариант А. Новая визуализация для портфолио по плану и трём исходным ракурсам.','Layout A. A new portfolio rendering based on the plan and three original views.')}</figcaption>
    </figure>
    <section class="expo-premise">
      ${head(stand,t('2024 / Планировка','2024 / Floor plan'))}
      <div>${role()}</div>
    </section>
    ${names.map(layout).join('')}
    <section class="expo-seats" data-gallery>
      ${head(room,t('10 мест / Вариант Б','10 seats / Layout B'))}
      <div>${spread(room.assets,46)}</div>
    </section>
    ${park}
    <section class="expo-ribbon bleed inset">
      ${head(years,t('2025 / Экранная графика · 2816 × 512 пикселей','2025 / Screen graphics · 2816 × 512 pixels'))}
      <div data-cue-player>
        ${asset(A(2))}
        <div class="expo-stops" role="group" aria-label="${t('Кадры по годам','Frames by year')}">
          ${years.cues.map(([y,time,ru,en])=>`<button type="button" data-cue="${time}" aria-pressed="false" title="${esc(t(ru,en))}" aria-label="${y} · ${esc(t(ru,en))}">${y}</button>`).join('')}
        </div>
      </div>
    </section>
    <section class="expo-lockup">
      <div>${head(mark,t('Заставки на экранах','Screen idents'))}${art(A(3),34)}</div>
      ${spread(mark.assets.slice(1),85,true)}
    </section>
    <section class="expo-invite">
      <div>${head(invite,t('PRO//Движение.Экспо · Анонс','PRO//Motion.Expo · Invitation'))}
        ${link('railway-scenes',t('Панорамная заставка с поездами','Panoramic ident with trains'))}</div>
      ${asset(A(4))}
    </section>
  </article>`;
};
