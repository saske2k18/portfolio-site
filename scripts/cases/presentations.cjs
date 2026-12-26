const {esc}=require('../layout.cjs');

module.exports=function presentations(ctx) {
  const {brief,blocks,t,label,image}=ctx;
  const {enlarge,tabs,picture,heading}=require('./controls.cjs')(ctx);
  const [stage,bench,network,grid,climate,tour]=blocks;
  const [wide,tall,...slides]=stage.assets;
  const figure=(a,sizes='(max-width:860px) 90vw, 50vw')=>`<figure>${enlarge(a,false,sizes)}<figcaption>${esc(label(a))}</figcaption></figure>`;
  const projector=tabs(slides.map(a=>({a,tab:image(a,false,'(max-width:650px) 21vw, 118px')})),
    ({a},i)=>`<figure>
      <div class="deck-screen">
        ${picture(wide,tall,i===0)}
        ${enlarge(a,i===0,'(max-width:700px) 75vw, 55vw')}
      </div>
      <figcaption>${esc(label(a))}</figcaption>
    </figure>`,{kind:'deck-stage',name:stage.title,loop:true});
  const options=(b,titles)=>b.assets.map((a,i)=>({a,name:titles[i]}));
  function revision(b,kicker){
    const choices=options(b,[t('До','Before'),t('После','After')]);
    return `<section class="deck-edit">
      ${heading(b,kicker)}
      ${tabs(choices,({a})=>enlarge(a,false,'(max-width:860px) 90vw, 54vw'),{kind:'deck-revisions',name:b.title,index:1})}
    </section>`;
  }
  const lines=([left,top])=>`<i style="--x:${left}%;--y:${top}%"></i>`;
  // The guides follow the left edges of icons and labels on the original slides.
  const metrics=[
    [[9.45,0],[17.4,0],[49.6,0],[57.45,0],[0,57.2]],
    [[3.25,0],[10.9,0],[34.6,0],[42.56,0],[66.72,0],[74.63,0],[0,49]]
  ];
  const columns=tabs(options(grid,[t('2 колонки','2 columns'),t('3 колонки','3 columns')]),({a},i)=>`
    <div class="deck-guides">${enlarge(a,false,'(max-width: 860px) 90vw, 62vw')}
      <span aria-hidden="true">${metrics[i].map(lines).join('')}</span>
    </div>`,{name:grid.title,kind:'deck-columns'});
  const route=options(tour,tour.assets.map(a=>label(a).slice(0,2)));
  const stops=tabs(route,({a})=>figure(a,'(max-width: 860px) 90vw, 58vw'),{name:tour.title,kind:'deck-stops',index:2,loop:true});

  return `<article class="decks">
    ${brief}
    <section class="deck-theatre" aria-label="${esc(stage.title)}">
      ${projector}
      <p class="deck-hint">${t('Зал смоделирован для кейса.','The auditorium is a 3D mockup.')} ${esc(stage.text)}</p>
    </section>
    <div class="deck-pairs">
      ${revision(bench,t('01 / Сравнение оборудования','01 / Comparing equipment'))}
      ${revision(network,t('02 / Схема сотрудничества','02 / Mapping partnerships'))}
    </div>
    <section class="deck-grid">
      <div>
        ${heading(grid,t('03 / Сетка слайда','03 / The slide grid'))}
        <label class="deck-guide-toggle">
          <input type="checkbox" role="switch">
          <span aria-hidden="true"></span>${t('Направляющие','Layout guides')}
        </label>
      </div>
      ${columns}
    </section>
    <section class="deck-photos">
      ${heading(climate,t('04 / Климатические испытания','04 / Climate tests'))}
      <div>${climate.assets.map(a=>figure(a)).join('')}</div>
    </section>
    <section class="deck-tour">
      ${heading(tour,t('05 / Маршрут экскурсии','05 / The tour route'))}
      ${stops}
    </section>
  </article>`;
};
