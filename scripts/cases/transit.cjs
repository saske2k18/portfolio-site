const {esc}=require('../layout.cjs');
const frames=require('./frames.cjs');

module.exports=function transit(ctx,block){
  const {t,image,label}=ctx;
  const [card,city,ink,pair]=block.assets;
  const stops=[[1,t('Надпись','Headline')],[45,t('Транспорт','Vehicles')],[115,t('Панорама','Skyline')]];
  const zoom=(a,title)=>`<button type="button" class="transit-source" data-zoom="${a.src}" data-alt="${esc(label(a))}">${title} <span aria-hidden="true">↗</span></button>`;
  const plate=a=>image(a,false,'(max-width:820px) 76vw, 36vw','');
  return `<section class="feed-transit" id="moscow-transport">
    <div class="transit-heading">
      <div>
        <p>${t('День московского транспорта','Moscow Transport Day')}</p>
        <h2>${esc(block.title)}</h2>
      </div>
      <p>${esc(block.text)}</p>
    </div>
    <div class="transit-table">
      <div class="transit-study">
        <h3>${t('Из чего собрана карточка','Inside the feed card')}</h3>
        <div class="transit-stack" data-assembled="false" aria-hidden="true">
          <div class="transit-glass" data-plane="city">${plate(city)}</div>
          <div class="transit-glass" data-plane="ink">${plate(ink)}</div>
          <div class="transit-glass" data-plane="title">${plate(card)}</div>
        </div>
        <div class="transit-range">
          <button type="button" data-apart="0">${t('Собрать','Assemble')}</button>
          <input type="range" min="0" max="100" step="1" value="100" aria-label="${t('Расстояние между слоями','Layer separation')}">
          <button type="button" data-apart="100">${t('Раздвинуть','Separate')}</button>
        </div>
        <div class="transit-sources">
          ${zoom(card,t('Макет Figma','Figma layout'))}
          ${zoom(city,t('Город','Skyline'))}
          ${zoom(ink,t('Контуры','Linework'))}
        </div>
        <p>${t('Для схемы я взял надпись из макета Figma и совместил её с панорамой и рисунком транспорта из Illustrator.','For this diagram I aligned the type from Figma with the skyline and the vehicle drawing from Illustrator.')}</p>
      </div>
      <div class="transit-montage" data-feed-cues>
        <h3>${t('Как появляются линии','The drawing in motion')}</h3>
        ${frames(ctx,pair,{fps:30000/1001,count:450,start:115,name:t('Лента и сторис · 0:15','Feed and Story · 0:15'),duration:'0:15'})}
        <div class="transit-stops" role="group" aria-label="${t('Перейти к кадру','Jump to frame')}">
          ${stops.map(([frame,title])=>`<button type="button" data-sign-frame="${frame}"><span>${String(frame).padStart(3,'0')}</span>${title}</button>`).join('')}
        </div>
        <p>${t('В сторис я поднял транспорт от нижнего края и перенёс круги под колёса. Между заголовком и рисунком осталось место для панорамы.','For the Story I raised the vehicles and moved the circles below the wheels. That left room for the skyline between the headline and the vehicles.')}</p>
      </div>
    </div>
  </section>`;
};
