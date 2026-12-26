const {esc}=require('../layout.cjs');

module.exports=function exhibition(ctx) {
  const {brief,blocks,t,asset,image,label}=ctx;
  const {heading,enlarge,tabs}=require('./controls.cjs')(ctx);
  const [stand,room,years,mark,invite,map]=blocks;
  const scene=(detail=false)=>map.assets.map((a,i)=>`<div data-park-view="${i}"${i?'':' hidden'}>${image(a,false,detail?'2400px':'(max-width:920px) 94vw,60vw',detail?'':label(a))}</div>`).join('');
  const park=`<section class="expo-park">
    ${heading(map,t('Макет выставочной карты','Exhibition map concept'))}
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
  const [sign,panels,reflections]=mark.assets;
  const names=[t('Витрины и VR','Showcases and VR'),t('Кресла и AR','Seats and AR')];
  const walk=[t('Слева','Left'),t('Прямо','Front'),t('Справа','Right')];
  const texts=[
    t('Стойка слева. Круглая VR-платформа и две витрины задают три остановки вдоль экранов. Для короткого разговора я поставил стол перед переговорной.','Reception is on the left. A round VR platform and two display cases create three stops along the screens. I placed a table by the meeting room for shorter conversations.'),
    t('Стойка справа. Для просмотра в дополненной реальности я освободил середину и развернул три кресла к экранам. Два столика заняли места по краям.','Reception moves to the right. I cleared the centre for the augmented reality demonstration and turned three seats towards the screens. The two tables sit at the sides.')
  ];
  const model=tabs(names.map((name,i)=>({name,i})),({i})=>{
    const trio=stand.assets.slice(i*4,i*4+3),plan=stand.assets[i*4+3];
    return `<div class="expo-deck">
      <div class="expo-window">
        ${trio.map((a,j)=>`<div data-stand-angle="${j}"${j?' hidden':''}>${enlarge(a,!i&&!j,'(max-width:920px) 100vw,61vw')}</div>`).join('')}
        <div class="expo-walk" role="group" aria-label="${t('Ракурс стенда','Stand angle')}">
        ${walk.map((name,j)=>`<button type="button" data-stand-side="${j}" aria-pressed="${!j}"><i></i>${esc(name)}</button>`).join('')}
        </div>
      </div>
      <figure class="expo-print">
        <figcaption>${esc(texts[i])}</figcaption>
        ${enlarge(plan,false,'(max-width:920px) 88vw,28vw')}
        <div class="expo-scale" aria-hidden="true"><span>0</span><span>5</span><span>10</span><span>15 ${t('м','m')}</span></div>
        <span class="expo-hint">${t('Нажмите на план, чтобы рассмотреть размеры.','Select the plan to see its dimensions.')}</span>
      </figure>
    </div>`;
  },{name:t('Планировка','Layout'),kind:'expo-model'});
  const yearNames=years.cues.map(([y,time,ru,en],i)=>`<button type="button" data-still="${time}" data-start="${years.starts[i]}" data-caption="${esc(t(ru,en))}" aria-label="${y} · ${esc(t(ru,en))}" aria-pressed="${y===1918}">${y}</button>`);
  // Clipping boundaries follow the six inked outlines of the supplied mark.
  const cuts=[[0,348,1185,752,-10,0],[0,0,835,360,-9,-11],[823,0,1185,360,0,-13],[1174,0,1697,548,11,-8],[1174,538,1697,834,10,5],[823,740,1185,1101,0,13]];
  const pieces=cuts.map(([x,y,r,b,dx,dy])=>`<span style="clip-path:inset(${100*y/1101}% ${100-r*100/1697}% ${100-b*100/1101}% ${100*x/1697}%);--dx:${dx}%;--dy:${dy}%">${image(sign,false,'(max-width:760px) 74vw,38vw','')}</span>`).join('');
  const strip=tabs([
    {a:panels,name:t('Плоскости','Panels')},
    {a:reflections,name:t('Блики','Reflections')}
  ],({a},i)=>`<div class="expo-short" data-clip-player>
      <div class="expo-display">${asset(a)}</div>
      ${transport(i?'00:08':'00:06',i?8.48:6.51)}
    </div>`,{kind:'expo-idents',name:t('Вариант заставки','Ident version')});
  function transport(time,length){
    return `<div class="expo-transport">
      <button type="button" data-clip-play aria-label="${t('Смотреть','Play')}" data-play="${t('Смотреть','Play')}" data-pause="${t('Пауза','Pause')}"></button>
      <input type="range" min="0" max="${length}" value="0" step="0.04" aria-label="${t('Позиция в ролике','Playback position')}">
      <span><span data-clip-time>00:00</span> / ${time}</span>
    </div>`;
  }
  return `<article class="expo">
    ${brief}
    <section class="expo-space">
      ${model}
      ${heading(stand,t('2024 / Концепция стенда · 15 × 4 м','2024 / Stand concept · 15 × 4 m'))}
    </section>
    <section class="expo-cut">
      ${heading(room,t('Планировка с AR · 10 мест','AR layout · 10 seats'))}
      <div class="expo-room">${room.assets.map(a=>`<figure>${enlarge(a,false,'(max-width:650px) 92vw,43vw')}<figcaption>${esc(label(a))}</figcaption></figure>`).join('')}</div>
    </section>
    ${park}
    <section class="expo-screen">
      ${heading(years,t('2025 / Экранная графика · 2816 × 512 пикселей','2025 / Screen graphics · 2816 × 512 pixels'))}
      <div data-clip-player class="expo-track">
        <div class="expo-switch" role="group" aria-label="${t('Фрагмент экрана','Screen detail')}">
          ${[t('Вся лента','Full screen'),t('Знак','Mark'),t('Событие','Event')].map((s,i)=>`<button type="button" data-expo-view="${i}" aria-pressed="${!i}">${s}</button>`).join('')}
        </div>
        <div class="expo-display">${asset(years.assets[0])}</div>
        ${transport('01:22',82)}
        <div class="expo-years" role="group" aria-label="${t('Остановить ролик на дате','Pause at a date')}">${yearNames.join('')}</div>
        <p data-current-year>1918 &nbsp; ${esc(t(years.cues[0][2],years.cues[0][3]))}</p>
      </div>
    </section>
    <section class="expo-lockup">
      <div class="expo-construction">
        ${heading(mark,t('Две заставки','Two idents'))}
        <figure class="expo-pieces">
          <div class="expo-blocks" role="img" aria-label="${esc(label(sign))}">${pieces}</div>
          <label><span>${t('Вместе','Together')}</span><input aria-label="${t('Расстояние между частями знака','Space between parts of the mark')}" data-assembly type="range" value="0" min="0" max="100"><span>${t('По частям','Apart')}</span></label>
        </figure>
      </div>
      ${strip}
    </section>
    <section class="expo-phone">
      <div class="expo-ticket">
        ${heading(invite,t('PRO//Движение.Экспо · Анонс в сторис','PRO//Motion.Expo · Story invitation'))}
        <a href="${t('','/en')}/projects/railway-scenes/">${t('Панорамная заставка с поездами','Panoramic ident with trains')} ↗</a>
      </div>
      <div class="film-launch" data-duration="00:10">${asset(invite.assets[0])}</div>
    </section>
  </article>`;
};
