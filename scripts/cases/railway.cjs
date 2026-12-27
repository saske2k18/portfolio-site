const {esc,urlFor}=require('../layout.cjs');
const frames=require('./frames.cjs');

module.exports=function railway(ctx) {
  const {blocks,t,asset,label,intro,lang,p}=ctx;
  const {tabs,heading,enlarge,compare}=require('./controls.cjs')(ctx);
  const [town,wide,station,card,transport,platform,steam]=blocks;
  const [film,trio,city]=wide.assets;
  const [grey,colour,setup,side]=station.assets;
  const [landscape,portrait,layouts,train,passes]=transport.assets;
  const switches=(items,names)=>items.map((a,i)=>({a,name:names[i]}));
  const figure=(a,sizes='(max-width:760px) 90vw, 45vw')=>`<figure>${enlarge(a,false,sizes)}<figcaption>${esc(label(a))}</figcaption></figure>`;
  const townTabs=tabs(switches(town.assets,[t('Зима','Winter'),t('Лето','Summer'),t('День железнодорожника','Railway Workers’ Day')]),
    ({a},i)=>enlarge(a,i===0,'100vw'),{name:town.title,kind:'rail-seasons'});
  const track=[[0.5,t('Депо','Depot')],[3.9,t('Сквер','Square')],[6.6,t('Институт','Institute')],[9.6,t('Знак','Emblem')]];
  const options=[t('Вся панорама','Full width'),t('Крупнее','Closer view')];
  const choice=tabs(switches([setup,side,card.assets[0]],[t('Сцена','Scene'),t('Свет','Lighting'),t('Ролик','Film')]),
    ({a},i)=>i===2?asset(a):figure(a),{name:card.title,kind:'rail-light',index:2});
  if(passes.frameSet?.length!==180||passes.frameSet[141]!==passes.src)throw Error('Missing stop frames for the paired railway film');
  const player=frames(ctx,passes,{
    fps:30000/1001,count:180,start:142,duration:'0:06',cropLabel:t('Обрезка по центру 9:16','Centre crop to 9:16')
  });
  const stops=[[45,t('Появление','Arrival')],[94,t('Знак ребром','Edge on')],[142,t('Оба поезда','Both trains')]];
  const timeline=`<div class="rail-holds" data-rail-frames="${esc(passes.frameSet.join(' '))}" role="group" aria-label="${t('Перейти к кадру','Jump to a frame')}">
    ${stops.map(([frame,title])=>`<button type="button" data-rail-stop="${frame}"><span>${String(frame).padStart(3,'0')}</span>${title}</button>`).join('')}
  </div>`;
  const studies=[
    {name:t('Монтаж','Films'),art:player+timeline},
    {name:t('Без текстур','Clay renders'),share:0},
    {name:t('Вместе','Together'),share:0},
    {name:t('Камеры','Cameras'),art:`<div class="rail-stills">${enlarge(landscape)}${enlarge(portrait)}</div>`},
    {name:t('Макеты','Artwork'),art:enlarge(layouts,false,'(max-width:850px) 96vw, 61vw')},
    {name:t('Модели','Models'),art:enlarge(train,false,'(max-width:850px) 96vw, 61vw')}
  ];
  return `<article class="railway">
    ${intro(`<a class="rail-chapter" href="${urlFor(lang,p)}#platform-layout">${t('Сравнить рендеры и открытки','Compare the renders and the artwork')} ↓</a>`)}
    <section class="rail-town">
      ${townTabs}
      ${heading(town,t('01 / Баннеры','01 / Banners'))}
    </section>
    <section class="rail-film">
      ${heading(wide,t('02 / Панорамная заставка · 11 с','02 / Panoramic ident · 11 s'))}
      <div class="rail-projector" data-cue-player>
        <div class="rail-select" role="group" aria-label="${t('Масштаб заставки','Playback scale')}">
          ${options.map((name,i)=>`<button type="button" aria-pressed="${i===0}" data-rail-view="${i}">${esc(name)}</button>`).join('')}
        </div>
        <div class="rail-scope">${asset(film)}</div>
        <div class="rail-stops" role="group" aria-label="${t('Перейти к моменту в заставке','Jump to a scene')}">
          ${track.map(([time,name],i)=>`<button type="button" data-cue="${time}" aria-pressed="${i===0}"><span>${name}</span><small>00:0${time}</small></button>`).join('')}
        </div>
      </div>
      <details class="rail-reference">
        <summary>${t('Рассмотреть технику и макет города','Inspect the vehicles and the set')}</summary>
        <div>${figure(trio)}${figure(city)}</div>
      </details>
    </section>
    <section class="rail-station">
      <div>
        ${heading(station,t('03 / Камера и материалы','03 / Camera and materials'))}
        <p class="rail-note">${t('Сдвиньте границу, чтобы сравнить геометрию сцены с цветным кадром.','Drag the divider to compare the geometry with the original colour render.')}</p>
      </div>
      ${compare(grey,colour,t('Сравнить материалы поезда и станции','Compare the train and station materials'),43)}
    </section>
    <section class="rail-card">
      ${heading(card,t('04 / День железнодорожника · 10 с','04 / Railway Workers’ Day · 10 s'))}
      ${choice}
    </section>
    ${require('./platform.cjs')(ctx,platform,colour,side)}
    <section class="rail-last" id="moscow-railway">
      <div>
        ${heading(transport,t('06 / День московского транспорта · 2025','06 / Moscow Transport Day · 2025'))}
        <div class="rail-guide">
          <p class="rail-note">${t('Я заново вывел обе сцены из Blender без текстур. На 94-м кадре знак повёрнут ребром. Включите «Вместе», чтобы сравнить монтаж сверху и серые модели снизу.','I re-rendered both scenes in Blender without textures. The symbol turns edge on at frame 94. Choose “Together” to see the edits above the clay renders.')}</p>
          <button type="button" class="rail-poster" data-zoom="${esc(passes.src)}" data-alt="${esc(label(passes))}">${t('Увеличить кадр','Enlarge frame')} <span data-frame-link>142</span> <span aria-hidden="true">↗</span></button>
          <a class="rail-related" href="${urlFor(lang,{id:'social-graphics'})}#moscow-transport">${t('Москва в линиях · 2026','The Moscow skyline · 2026')} <span aria-hidden="true">↗</span></a>
        </div>
      </div>
      ${tabs(studies,({art})=>art,{name:transport.title,kind:'rail-layouts'})}
    </section>
    ${require('./locomotive.cjs')(ctx,steam)}
  </article>`;
};
