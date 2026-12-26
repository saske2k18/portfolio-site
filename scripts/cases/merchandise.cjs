const {esc}=require('../layout.cjs');
module.exports=function merchandise(ctx) {
  const {p,e,title,blocks,t,label,image}=ctx;
  const {heading,tabs,enlarge,picture}=require('./controls.cjs')(ctx);
  const [book,bag,kit,clock,season,sleeve,lamps]=blocks;
  const names=[
    t('Фасад','Façade'),t('Кольцо','Test track'),t('Стенд','Test rig'),t('Весы','Weighbridge')
  ];
  const section=(b,key,caption,art,style='')=>`<section class="gift-part ${style}" data-place-target="${key}" tabindex="-1">
    ${heading(b,caption)}${art}
  </section>`;
  const chapterNames=[
    ['notes',t('Блокноты','Notebooks')],['bags',t('Пакеты','Bags')],['kit',t('Набор','Gift set')],
    ['clock',t('Часы','Clocks')],['box',t('Упаковка','Packaging')],['light',t('Гирлянда','Lights')]
  ];
  const options=(list,titles)=>list.map((a,i)=>({name:titles[i],art:a}));
  const figure=(a,sizes,cls='')=>`<figure class="${cls}">${enlarge(a,false,sizes)}<figcaption>${esc(label(a))}</figcaption></figure>`;
  const cover=tabs(options(book.assets.slice(2),names),({art})=>figure(art,'(max-width:730px) 77vw, 36vw'),{name:t('Обложки А5','A5 covers'),kind:'gift-covers'});
  const bagStudy=`<div class="gift-bags">
    ${enlarge(bag.assets[0],false,'100vw')}
    ${tabs(options(bag.assets.slice(1),[t('Широкий','Wide'),t('Вертикальный','Upright'),t('Узкий','Narrow')]),
      ({art})=>figure(art,'(max-width:730px) 80vw, 35vw'),{name:t('Лицевая сторона пакета','Front panel formats'),kind:'gift-faces'})}
  </div>`;
  const setStudy=tabs(options(kit.assets,[t('Весь набор','Set'),t('Футляр','Case'),t('Аккумулятор','Power bank')]),({art})=>enlarge(art,false,'(max-width:740px) 92vw, 50vw'),{name:t('Предметы набора','Gift set contents'),kind:'gift-case'});
  const dials=`<div class="gift-dials">${clock.assets.map(a=>figure(a,'(max-width:730px) 67vw, 28vw')).join('')}</div>`;
  const wraps=tabs(options(sleeve.assets,[t('Линия пути','Track'),t('Раппорт','Repeat'),t('Коробки','Boxes')]),({art})=>enlarge(art,false,'(max-width:740px) 94vw, 57vw'),{name:t('Упаковка 2027','2027 packaging'),kind:'gift-sleeves'});
  return `<article class="gifts">
    <header class="folio-intro">
      <div><p class="story-label">${esc(e.context)} · ${esc(p.date)}</p><h1>${title}</h1></div>
      <div class="folio-brief"><p>${esc(e.task)}</p><p>${esc(e.role)}</p></div>
    </header>
    <nav class="gift-links" aria-label="${t('Перейти к предмету','Jump to an object')}">
      ${chapterNames.map(([key,name])=>`<button type="button" data-section="${key}">${name} <span aria-hidden="true">↓</span></button>`).join('')}
    </nav>
    <figure class="gift-table">
      ${picture(book.assets[0],book.assets[1],true)}
      <figcaption>${t('Предметные визуализации по макетам ВНИИЖТ','Product visualisations based on the VNIIZhT artwork')}</figcaption>
    </figure>
    ${section(book,'notes',t('01 / Обложки А5','01 / A5 covers'),cover,'gift-split gift-blue')}
    ${section(bag,'bags',t('02 / Бумажные пакеты','02 / Paper bags'),bagStudy,'gift-format')}
    ${section(kit,'kit',t('03 / Подарочный набор','03 / The gift set'),setStudy,'gift-split gift-desk')}
    ${section(clock,'clock',t('04 / Настенные часы','04 / Wall clocks'),dials,'gift-clocks')}
    ${section(season,'box',t('05 / Новый год 2026','05 / New Year 2026'),enlarge(season.assets[0],false,'100vw'),'gift-season')}
    ${section(sleeve,'sleeve',t('06 / Упаковка 2027','06 / Packaging for 2027'),wraps,'gift-split gift-wrap')}
    ${section(lamps,'light',t('07 / Световые фигуры','07 / Illuminated ornaments'),`
      <label class="gift-toggle">
        <input type="checkbox" checked class="gift-power" role="switch">
        <span aria-hidden="true"></span>${t('Подсветка','Lights')}
      </label>
      <div class="gift-chain">${lamps.assets.slice(0,2).map((a,i)=>`<button class="study-image" type="button" data-zoom="${esc(a.src)}" aria-label="${t('Рассмотреть','Enlarge')} · ${esc(label(a))}">${picture(a,lamps.assets[2+i],false,'100vw',640)}<span aria-hidden="true">↗</span></button>`).join('')}</div>
      <p class="gift-disclaimer">${t('Визуализация по векторным контурам. Цвет и яркость света условные.','Visualisation from the vector outlines. Colour and brightness are illustrative.')}</p>`,'gift-night')}
  </article>`;
};
