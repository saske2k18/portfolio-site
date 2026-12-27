const {esc}=require('../layout.cjs');
module.exports=function merchandise(ctx) {
  const {p,e,title,blocks,t,label,image}=ctx;
  const {heading,tabs,enlarge,picture}=require('./controls.cjs')(ctx);
  const [book,bag,kit,clock,season,sleeve,lamps,pins,cups,dates,extra]=blocks;
  const names=[
    t('Фасад','Façade'),t('Кольцо','Test track'),t('Стенд','Test rig'),t('Весы','Weighbridge')
  ];
  const section=(b,key,caption,art,style='')=>`<section class="gift-part ${style}" data-place-target="${key}" tabindex="-1">
    ${heading(b,caption)}${art}
  </section>`;
  const chapterNames=[
    ['notes',t('Блокноты','Notebooks')],['bags',t('Пакеты','Bags')],['kit',t('Набор','Gift set')],
    ['pin',t('Значки','Badges')],['cup',t('Кружки','Mugs')],['year',t('Календарь','Calendar')],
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
  const badgeStudy=tabs(options(pins.assets,[t('В масштабе','To scale'),t('25 мм крупно','25 mm detail')]),({art})=>figure(art,'(max-width:820px) 94vw,50vw'),{name:pins.title,kind:'gift-pin-study'});
  const [rotation,white,black]=cups.assets;
  const mugViews=[t('Белая','White'),t('Чёрная','Black'),t('Рядом','Both')];
  const print=(a,width)=>`<div class="gift-flat" data-wrap-width="${width}">
    ${enlarge(a,false,'(max-width:820px) 90vw, 36vw')}
    <span class="gift-sight" aria-hidden="true"></span>
  </div>`;
  const mugStudy=`<section class="gift-part gift-split gift-cups" id="mug-print" data-place-target="cup" tabindex="-1">
    ${heading(cups,t('05 / Кружки «Эльбрус» · 3D','05 / Elbrus mugs · 3D'))}
    <div class="gift-mugs" data-options>
      <div class="study-choices" role="group" aria-label="${t('Показать кружки','Mug view')}">
        ${mugViews.map((text,i)=>`<button type="button" data-choice="${i}" aria-pressed="${!i}">${text}</button>`).join('')}
      </div>
      <div data-frames data-fps="24" data-degrees="3">
        <div class="film-launch" data-duration="00:05">
          ${ctx.asset(rotation)}
          <span class="gift-both" aria-hidden="true"><span>${t('Пиктограммы','Icons')}</span><span>${t('График движения','Timetable')}</span></span>
        </div>
        <div class="gift-turn">
          <span data-frame>0°</span>
          <input type="range" min="1" max="120" value="1" aria-label="${t('Повернуть обе кружки','Rotate both mugs')}">
          <button type="button" data-frame-to="1" aria-label="${t('Вернуть начальный вид','Reset the view')}">↺</button>
        </div>
        <div class="gift-sides">${[t('Слева','Left'),t('По центру','Front'),t('Справа','Right'),t('Ручка','Handle')].map((n,i)=>`<button type="button" data-frame-to="${1+i*30}">${n}</button>`).join('')}</div>
      </div>
    </div>
    <figure class="gift-prints">
      <figcaption>${t('Подсветка показывает, какая часть рисунка обращена к камере. Со стороны ручки видны оба края развёртки.','The highlighted part of each wrap faces the camera. Turn to the handle to see how the two ends meet.')}</figcaption>
      ${print(white,226.32)}
      ${print(black,206.05)}
    </figure>
  </section>`;
  const calendar=tabs(dates.assets.map((a,i)=>({a,tab:i?`<span>${String(i).padStart(2,'0')}</span><span class="gift-sr"> · ${esc(t(a.month,a.monthEn))}</span>`:esc(t(a.month,a.monthEn))})),({a})=>figure(a,'(max-width:820px) 94vw,51vw'),{kind:'gift-months',name:dates.title,loop:true});
  const studies=[
    [t('Калейдоскоп','Kaleidoscope'),t('На цилиндре рельсы образуют обручи. На красном варианте я развернул опоры и колёса вдоль корпуса.','The tracks form rings on the cylinder. On the red option, the poles and wheels run lengthwise.')],
    [t('Силуэт','Outline'),t('Тёмная рамка удерживает линии чертежа. Во втором варианте граница стикера идёт по крыше и носу поезда.','A dark border contains the drawing lines. In the other version the sticker follows the train roof and nose.')],
    [t('Стикеры','Stickers'),t('На вытянутом стикере рельсы сходятся к центру. В квадрате крупнее помещается отдельная деталь колёсной пары.','The rails converge in the middle of the wide sticker. A square leaves room for a closer view of the wheelset.')],
    [t('Обечайки','Sleeves'),t('Дугу пути я сдвинул к углу, чтобы рисунок продолжался на торце коробки.','I moved the curve towards the corner so the track continues onto the side of the box.')]
  ];
  const variations=`<details class="gift-variants">
    <summary>${esc(extra.title)}</summary>
    <p>${esc(extra.text)}</p>
    ${tabs(studies.map(([name,desc],i)=>({name,desc,pair:extra.assets.slice(i*2,i*2+2)})),({desc,pair})=>`<figure>
      <div>${pair.map(a=>enlarge(a,false,'(max-width:640px) 82vw,38vw')).join('')}</div>
      <figcaption>${esc(desc)}</figcaption></figure>`,{kind:'gift-extras',name:extra.title})}
  </details>`;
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
    ${section(pins,'pin',t('04 / Значки','04 / Badges'),badgeStudy,'gift-split gift-metal')}
    ${mugStudy}
    ${section(dates,'year',t('06 / 210 × 95 мм','06 / 210 × 95 mm'),calendar,'gift-split gift-date')}
    ${section(clock,'clock',t('07 / Настенные часы','07 / Wall clocks'),dials,'gift-clocks')}
    ${section(season,'box',t('08 / Новый год 2026','08 / New Year 2026'),enlarge(season.assets[0],false,'100vw'),'gift-season')}
    ${section(sleeve,'sleeve',t('09 / Упаковка 2027','09 / Packaging for 2027'),wraps+variations,'gift-split gift-wrap')}
    ${section(lamps,'light',t('10 / Световые фигуры','10 / Illuminated ornaments'),`
      <label class="gift-toggle">
        <input type="checkbox" checked class="gift-power" role="switch">
        <span aria-hidden="true"></span>${t('Подсветка','Lights')}
      </label>
      <div class="gift-chain">${lamps.assets.slice(0,2).map((a,i)=>`<button class="study-image" type="button" data-zoom="${esc(a.src)}" aria-label="${t('Рассмотреть','Enlarge')} · ${esc(label(a))}">${picture(a,lamps.assets[2+i],false,'100vw',640)}<span aria-hidden="true">↗</span></button>`).join('')}</div>
      <p class="gift-disclaimer">${t('Визуализация по векторным контурам. Цвет и яркость света условные.','Visualisation from the vector outlines. Colour and brightness are illustrative.')}</p>`,'gift-night')}
  </article>`;
};
