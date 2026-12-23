const {esc,num}=require('../layout.cjs');
const sequence=require('./sequence.cjs');

module.exports=function solar(ctx) {
  const {p,e,t,title,blocks,label,asset,image}=ctx;
  const {heading,enlarge,tabs}=require('./controls.cjs')(ctx);
  const [modes,menu,planet,app,slice,site]=blocks;
  const directions=[
    t('Выбрать планету и сменить масштаб.','Pick a planet and change the scale.'),
    t('Сопоставить модель с числами в колонке.','Read the numbers alongside the globe.'),
    t('Проследить направление стрелок от полюсов.','Follow the arrows around the poles.'),
    t('Сравнить положение орбит с границами зелёной области.','Compare the orbits with the edges of the green area.')
  ];
  const layer=planet.assets[0];
  const layers=[
    [187,192,t('Внутреннее ядро','Inner core'),t('Самый маленький участок я выделил самым светлым жёлтым. Линия к нему уходит вверх, мимо соседних подписей.','The smallest area gets the lightest yellow. Its line runs up, clear of the other notes.')],
    [204,162,t('Внешнее ядро','Outer core'),t('Тёмный красный пояс отделяет жёлтую середину от мантии. Для указателя я оставил свободный участок между ними.','A dark red band separates the yellow centre from the mantle. A gap between them gives the pointer a clear target.')],
    [237,126,t('Мантия','Mantle'),t('У мантии самая широкая грань на срезе. Оранжевый цвет и зернистый рисунок продолжаются до самого края слоя.','The mantle takes up the widest face of the cutaway. The orange grain runs all the way to its outer edge.')],
    [313,184,t('Земная кора','Crust'),t('Линия к тонкой оболочке идёт вдоль нижней части рисунка. Саму подпись я вынес за пределы шара.','The line to the thin shell follows the lower part of the drawing. Its label sits outside the globe.')]
  ].map(([x,y,name,note],i)=>({x,y,name,note,tab:`<span>${num(i+1)}</span>${esc(name)}`}));
  const film=(b,n)=>`<section class="sun-film">${heading(b,n)}${sequence(ctx,b.assets[0],b.cues,{name:t('Остановить на экране','Pause on a screen')})}</section>`;
  return `<article class="sun-case">
    <header class="sun-intro">
      <div class="sun-sky">${image({src:p.coverImage,alt:'',altEn:''},true,'100vw')}</div>
      <div class="sun-title"><p class="story-label">${esc(e.context)} · ${p.date}</p><h1>${title}</h1></div>
      <div class="folio-brief"><p>${esc(e.task)}</p><p>${esc(e.role)}</p></div>
    </header>
    <section class="sun-modes">
      ${heading(modes,t('01 / Навигация','01 / Navigation'))}
      ${tabs(modes.assets.map((a,i)=>({name:label(app.cues[i]),a})),({a},i)=>`<figure>${enlarge(a,false,'(max-width: 930px) 90vw,63vw')}<figcaption>${directions[i]}</figcaption></figure>`,{name:t('Режимы приложения','App modes')})}
    </section>
    <section class="sun-menu">
      ${heading(menu,t('02 / Эскизы интерфейса','02 / Interface studies'))}
      <div>${menu.assets.map((a,i)=>`<figure>${enlarge(a,false,'(max-width: 660px) 88vw,30vw')}<figcaption><span>${num(i+1)}</span>${esc(label(a))}</figcaption></figure>`).join('')}</div>
    </section>
    <section class="sun-layers">
      ${heading(planet,t('03 / Интерактивная схема','03 / Interactive diagram'))}
      ${tabs(layers,({x,y,name,note})=>`<div class="sun-step">
        <button class="sun-globe" data-zoom="${esc(layer.src)}" data-alt="${esc(label(layer))}" type="button" aria-label="${t('Показать экран целиком','View full screen')}">
          ${image(layer,false,'(max-width: 900px) 176vw, 91vw')}
          <svg aria-hidden="true" viewBox="0 0 350 335" fill="none" stroke="#fff" stroke-width="1.7">
            <circle cx="${x}" cy="${y-32}" r="11"/><circle cx="${x}" cy="${y-32}" r="3" fill="white"/>
          </svg>
          <span>${t('Весь экран','Full screen')} ↗</span>
        </button>
        <div><h3>${esc(name)}</h3><p>${esc(note)}</p></div>
      </div>`,{name:t('Слои Земли','Earth layers')})}
    </section>
    <section class="sun-web">${heading(site,t('04 / Веб-макет','04 / Site design'))}${asset(site.assets[0])}</section>
    ${film(app,t('Запись приложения · 37 с','App walkthrough · 37 s'))}
    ${film(slice,t('Анимация · 41 с','Animation · 41 s'))}
  </article>`;
};
