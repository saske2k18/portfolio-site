const {esc,num,local,img}=require('../layout.cjs');
module.exports=function catalogue(ctx) {
  const {p,e,lang,t,en,title,blocks}=ctx;
  const {enlarge,tabs}=require('./controls.cjs')(ctx);
  const {directions,mockups,pdf}=p.catalog;
  const entries=p.catalog.slides.map(s=>local(s,lang));
  const spreads=entries.filter(s=>s.kind==='spread');
  const label=s=>/^\d/.test(s.pages)?t('Полосы ','Pages ')+s.pages:s.pages;
  const [key,pair,grid,reader,gutter,finish,editions,leaflet,revision]=blocks;
  const steps=[
    [t('Обложка','Cover'),t('В сложенном виде остаётся полоса шириной 99 мм. Я увеличил знак здания на всю ширину и оставил название сверху.','The folded cover is 99 mm wide. I let the building symbol fill the width and kept the name at the top.')],
    [t('Первый сгиб','First fold'),t('Справа появляется круг с цифрами об институте. Напротив я поставил две площадки и показал, чем они отличаются.','A circular graphic on the right introduces the institute in figures. Opposite it, two sites sit side by side so readers can compare their facilities.')],
    [t('Разворот','Full spread'),t('Среднюю колонку занимают три направления, правую — четыре. Я оставил сгибы в белых полях, чтобы при чтении не пришлось распрямлять лист.','Three service areas fit in the middle column and four on the right. The folds run through the white margins, so there’s no need to press the sheet flat to read it.')],
    [t('Оборот','Reverse'),t('На задней панели я собрал контакты и оставил место для записей. Внизу стоят коды для перехода на сайт, в каталог и в канал института.','The back panel keeps the contact details and space for notes together. Three codes along the lower edge lead to the website, catalogue and institute channel.')]
  ];
  const leafletProof=(i)=>{
    const [inside,outside]=leaflet.assets.slice(i*2,i*2+2);
    const surface=(a,c)=>`<span class="vcat-ink" style="--column:${c}">${img(p,a.src,'','(max-width:820px) 90vw, 52vw')}</span>`;
    return `<span class="vcat-fold" data-leaf-language="${i}"${i===Number(en)?'':' hidden'} aria-hidden="true">
      ${[0,1,2].map(c=>`<span class="vcat-panel">${surface(inside,c)}${surface(outside,2-c)}</span>`).join('')}
    </span>`;
  };
  const actions=[t('Раскрыть буклет','Open the leaflet'),t('Развернуть лист','Unfold the sheet'),t('Перевернуть лист','Turn the sheet over'),t('Сложить буклет','Close the leaflet')];
  const handout=`<section class="vcat-section vcat-leaflet" id="vcat-leaflet" data-fold="0">
    <div class="vcat-leaf-intro"><h2>${esc(leaflet.title)}</h2><p>${esc(leaflet.text)}</p></div>
    <div class="vcat-leaf-controls">
      <div class="vcat-versions" role="group" aria-label="${t('Язык буклета','Leaflet language')}">
        ${['RU','EN'].map((l,i)=>`<button type="button" data-leaf-lang="${i}" aria-pressed="${i===Number(en)}">${l}</button>`).join('')}
      </div>
      <div class="vcat-fold-steps" role="group" aria-label="${t('Раскрыть буклет','Unfold the leaflet')}">
        ${steps.map(([name],i)=>`<button type="button" data-fold-choice="${i}" aria-pressed="${i===0}"><span aria-hidden="true">${num(i+1)}</span>${name}</button>`).join('')}
      </div>
      <div class="vcat-leaf-note" aria-live="polite">
        ${steps.map(([,note],i)=>`<p data-fold-caption="${i}"${i?' hidden':''}>${esc(note)}</p>`).join('')}
      </div>
    </div>
    <div class="vcat-leaf-mat">
      <button type="button" class="vcat-leaf-stage" aria-label="${actions[0]}" data-leaf-actions="${esc(actions.join('|'))}">
        ${leafletProof(0)}${leafletProof(1)}
        <span class="vcat-leaf-turn" aria-hidden="true">↷</span>
      </button>
      <div class="vcat-leaf-base">
        <span>297 × 210 ${t('мм','mm')}</span>
        ${leaflet.assets.map((a,i)=>`<button type="button" data-leaf-image="${i}" data-zoom="${esc(a.src)}" data-alt="${esc(ctx.label(a))}"${i===Number(en)*2+1?'':' hidden'}>${t('Увеличить','Enlarge')}<span class="vcat-side"> ${i%2?t('оборот','outside'):t('разворот','inside')}</span> ↗</button>`).join('')}
      </div>
    </div>
  </section>`;

  const pairs=editions.assets.map(row=>({name:local(row,lang).short,row:local(row,lang)}));
  const versions=tabs([...pairs,{name:revision.title}],({row})=>{
    if(!row){
      const months=[t('Февраль','February'),t('Декабрь','December')];
      return `<div class="vcat-pair">
        <div>
          <div class="vcat-versions" role="group" aria-label="${t('Редакция английского макета','English layout revision')}">
            ${months.map((month,i)=>`<button type="button" data-proof-month="${i}" aria-pressed="${i===1}">${month}</button>`).join('')}
          </div>
          <p>${esc(revision.text)}</p>
        </div>
        ${revision.assets.map((a,i)=>`<div data-month-page="${i}"${i?'':' hidden'}>${enlarge(a,false,'(max-width:760px) 90vw, 55vw')}</div>`).join('')}
      </div>`;
    }
    const ru=entries.find(x=>x.id===row.ref);
    const pageTitle=t('Русская вёрстка, полосы ','Russian layout, pages ')+ru.pages;
    const proofs=[{src:ru.src,alt:pageTitle,altEn:pageTitle,folio:ru.pages},row];
    return `<div class="vcat-pair">
      <div>
        <div class="vcat-versions" role="group" aria-label="${t('Язык макета','Layout language')}">
          ${proofs.map((a,i)=>`<button type="button" data-proof-lang="${i}" aria-pressed="${Number(en)===i}">${i?'EN':'RU'} · ${esc(a.folio)}</button>`).join('')}
        </div>
        <p>${esc(row.note)}</p>
        <small>${t('Английский макет от февраля 2026 года','English layout from February 2026')}</small>
      </div>
      ${proofs.map((a,i)=>`<div data-proof-page="${i}"${Number(en)===i?'':' hidden'}>${enlarge(a,false,'(max-width:760px) 90vw, 55vw')}</div>`).join('')}
    </div>`;
  },{name:editions.title,kind:'vcat-proofs'});
  const papers=[t('Печать','Print'),t('С лаком','With varnish'),t('С лаком и тиснением','Varnish and embossing')];
  // All three renders use the same camera and light at every frame.
  const layers=tabs(papers.map((name,i)=>i?{name,share:0}:{name}),()=>
    `<div class="film-launch" data-duration="0:03">${ctx.asset(finish.assets[1])}</div>`,
    {kind:'vcat-finishes',name:t('Отделка обложки','Cover finishing'),index:2});
  const cover=mockups.find(m=>m.id==='cover');
  const mock=m=>entries.find(s=>s.id===m.slideId);
  const scene=(m,hero=false)=>`<button type="button" class="vcat-scene" data-scene="${m.id}" data-full="${esc(m.src)}" data-flat="${esc(mock(m).src)}" data-pages="${esc(mock(m).pages)}" data-title="${esc(mock(m).title)}" data-reference="${spreads.indexOf(mock(m))}" aria-label="${t('Рассмотреть макет','View mockup')} · ${esc(mock(m).title)}">
    ${img(p,m.src,hero?mock(m).title:'',hero?'(min-width: 861px) 48vw, 90vw':'(max-width: 760px) 85vw, 39vw',hero)}
    ${hero?'':`<span>${esc(mock(m).title)} <span aria-hidden="true">↗</span></span>`}
   </button>`;
  const arrow=(direction,dialog=false)=>`<button class="vcat-arrow" type="button" data-${dialog?'dialog-':''}${direction} aria-label="${direction==='prev'?t('Предыдущий разворот','Previous spread'):t('Следующий разворот','Next spread')}">${direction==='prev'?'←':'→'}</button>`;
  const indexFor=id=>spreads.findIndex(s=>s.id===id);
  const thumb=src=>p.imageMetadata[src].variants?.[0]?.url||src;
  const chapterSamples=['210957','211008','211037','211056','211103','211140','211149'].map(id=>entries.find(s=>s.id===id));
  const opener=s=>`<button type="button" class="vcat-flat" data-open="${indexFor(s.id)}" aria-label="${t('Увеличить','Enlarge')} · ${esc(s.title)}">${img(p,s.src,s.title,'(max-width: 800px) 88vw, 55vw')}<span aria-hidden="true">↗</span></button>`;
  const heading=b=>`<div class="vcat-heading"><h2>${esc(b.title)}</h2><p>${esc(b.text)}</p></div>`;
  const caption=[t('Текст и изображение','Copy and images'),t('Крупная фотография','A dominant photograph'),t('Цифры и единицы','Figures and units')];
  const emphasis=[
    t('Над обоими снимками я оставил полное название. Индексы МД-12ПШ и МД-12ПС отличаются последней буквой.','Both photographs have a full model name above them. The two product codes differ only in the final character.'),
    t('Магнитное поле и габариты я собрал на цветном фоне. Рядом с числом всегда есть единица измерения.','I grouped field strength and dimensions on a coloured panel. Each figure stays with its unit of measurement.'),
    t('Описание назначения занимает всю ширину под фотографией. Так длинная техническая формулировка не сужает колонку характеристик.','Intended use spans the width below the photograph. A long technical sentence leaves the specification column intact.')
  ];
  return `<article class="vcat">
  <header class="vcat-intro bleed inset">
   <div class="vcat-registration" aria-hidden="true">${directions.map(d=>`<i style="background:${d.color}"></i>`).join('')}</div>
   <div><p class="story-label">${esc(e.context)} · ${esc(p.date)}</p><h1>${title}</h1>
   <div class="vcat-imprint"><span>148 ${t('полос','pages')}</span><span>210 × 230 ${t('мм','mm')}</span><span>RU / EN</span></div>
   <div class="folio-brief"><p>${esc(e.task)}</p><p>${esc(e.role)}</p></div>
   <div class="vcat-links"><a href="#vcat-reader">${t('Полистать каталог','Browse the catalogue')} ↓</a><a href="${esc(pdf)}" target="_blank" rel="noopener">${t('Все 148 полос','All 148 pages')} · PDF ↗</a></div></div>
   <figure>${scene(cover,true)}<figcaption>${t('Обложка русского издания','Cover of the Russian edition')}</figcaption></figure>
  </header>
  <section class="vcat-section" id="vcat-reader" tabindex="-1">
   ${heading(reader)}
   <div class="vcat-desk" data-chapter-start>
    <div class="vcat-reader-top">
      <label class="vcat-page-picker"><select aria-label="${t('Выбрать разворот','Select spread')}" data-page-picker>${spreads.map((s,i)=>`<option value="${i}">${esc(label(s))} · ${esc(s.title)}</option>`).join('')}</select></label>
      <div class="vcat-switch" role="group" aria-label="${t('Вид разворота','Spread view')}"><button type="button" data-mode="book" aria-pressed="true">${t('Книга','Book')}</button><button type="button" data-mode="flat" aria-pressed="false">${t('Макет','Flat')}</button></div>
      <span data-reader-count>01 / ${num(spreads.length)}</span>
    </div>
    <div class="vcat-reader" data-reader data-mode="book">
     ${arrow('prev')}
     <button class="vcat-book" type="button" data-reader-open aria-label="${t('Увеличить разворот','Enlarge spread')}">
      <span class="vcat-book-paper" data-kind="spread" data-book-paper><img loading="lazy" decoding="async" src="${spreads[0].src}" alt="${esc(spreads[0].title)}"></span>
      <span class="vcat-book-hint">${t('Рассмотреть','Enlarge')} ↗</span>
     </button>
     ${arrow('next')}
    </div>
    <div class="vcat-reader-caption" aria-live="polite">
     <div><span class="story-label" data-reader-pages>${esc(label(spreads[0]))}</span><h3 data-reader-title>${esc(spreads[0].title)}</h3></div>
     <p data-reader-note>${esc(spreads[0].note)}</p>
    </div>
    <div class="vcat-filmstrip" role="group" aria-label="${t('Выбранные развороты','Selected spreads')}">
    ${spreads.map((s,i)=>`<button type="button" data-select="${i}" data-src="${esc(s.src)}" data-title="${esc(s.title)}" data-note="${esc(s.note)}" data-pages="${esc(label(s))}" aria-label="${esc(s.title)} · ${esc(label(s))}" aria-pressed="${i===0}">
     <img src="${thumb(s.src)}" loading="lazy" alt=""><span>${num(i+1)}</span></button>`).join('')}
    </div>
   </div>
  </section>
  <section class="vcat-section">
   ${heading(key)}
   <div class="vcat-guide">
    <div class="vcat-keys" role="group" aria-label="${t('Разделы каталога','Catalogue chapters')}">
     ${directions.map((d,i)=>`<button type="button" aria-pressed="${i===2}" data-key="${i}" style="--chapter:${d.color}"><b>${num(i+1)}</b>${esc(en?d.nameEn:d.name)}</button>`).join('')}
    </div>
    <div aria-live="polite">${chapterSamples.map((s,i)=>`<figure data-chapter="${i}"${i===2?'':' hidden'}>${s.kind==='spread'?opener(s):`<button type="button" class="vcat-flat single" data-zoom="${s.src}">${img(p,s.src,s.title,'33vw')}<span aria-hidden="true">↗</span></button>`}<figcaption>${esc(s.pages)} · ${esc(s.title)}</figcaption></figure>`).join('')}</div>
   </div>
  </section>
  <section class="vcat-section">
   ${heading(pair)}
   <div class="vcat-details">
    <div class="vcat-fragment">
     <button type="button" data-open="${indexFor('211037')}" aria-label="${t('Рассмотреть полосу 66','Inspect page 66')}">
      ${img(p,pair.assets[0].src,t('Две карточки приборов на полосе 66','Two product entries on page 66'),'(max-width:860px) 174vw, 82vw')}
      <span class="vcat-lines" data-field="0" aria-hidden="true"></span>
     </button>
    </div>
    <div class="vcat-fields">
     ${[t('Индекс модели','Model number'),t('Характеристики','Specifications'),t('Назначение','Intended use')].map((s,i)=>`<div><button type="button" aria-pressed="${i===0}" data-field-key="${i}">${num(i+1)} &nbsp; ${s}</button><p>${emphasis[i]}</p></div>`).join('')}
    </div>
   </div>
  </section>
  <section class="vcat-section">
   <div class="vcat-heading"><h2>${esc(grid.title)}</h2><p>${t('В гарнитуре FS Railway я использовал три размера для трёх уровней чтения. На полосе 33 это 28 пунктов для темы, 12 для названия услуги и 10 для описания. Ширина текстового поля одна и та же. В него помещаются два описания, одна фотография поезда или несколько чисел.','On page 33, the FS Railway type hierarchy uses 28 points for the subject, 12 for a service name and 10 for body text. The same column width accommodates two descriptions, a single train photo or a group of figures.')}</p></div>
   <p class="vcat-ruler">${t('На первом развороте отмечены поля и линия сгиба.','The first spread marks the margins and fold.')}</p>
   <div class="vcat-rhythm">${grid.assets.map((a,i)=>{
    const s=spreads[indexFor(a.spread)];
    return `<figure>${opener(s)}<figcaption><span class="story-label">${s.pages}</span><h3>${caption[i]}</h3><p>${esc(s.note)}</p></figcaption></figure>`;
   }).join('')}</div>
  </section>
  <section class="vcat-section vcat-editions" id="vcat-editions">
    <h2>${esc(editions.title)}<span>${t('Три пары разворотов и правки за 2026 год','Three spread pairs and the 2026 revisions')}</span></h2>
    <p>${esc(editions.text)}</p>
    ${versions}
  </section>
  <section class="vcat-section">
   ${heading(gutter)}
   <div class="vcat-scenes">${gutter.assets.filter(a=>a.src!==cover.src).map(a=>scene(mockups.find(m=>m.src===a.src))).join('')}</div>
  </section>
  <section class="vcat-section vcat-material" id="vcat-material">
   ${heading(finish)}
   <div class="vcat-sample">
    <div>${layers}</div>
    <figure>
     ${enlarge(finish.assets[0],false,'(max-width:750px) 88vw, 32vw')}
     <figcaption>
      <strong>${t('Обложка 210 × 230 мм, корешок 20 мм','Cover 210 × 230 mm, spine 20 mm')}</strong>
      ${t('Остановите свет над квадратами и переключите отделку. Угол света останется тем же. В 3D-макете по печатным контурам я увеличил высоту рельефа, чтобы его было видно на экране.','Stop the light over the squares and switch finishes. The angle stays the same. I built this 3D mockup from the print separations and exaggerated the relief for the screen.')}
     </figcaption>
    </figure>
   </div>
  </section>
  ${handout}
  <dialog class="vcat-dialog" aria-label="${t('Просмотр каталога','Catalogue viewer')}">
   <div class="vcat-dialog-toolbar"><div aria-live="polite"><span data-dialog-count></span><h2 data-dialog-title></h2></div>
    <div class="vcat-dialog-actions">
     <button type="button" data-dialog-original hidden>${t('Оригинал','Flat artwork')}</button>
     <button type="button" data-dialog-zoom aria-pressed="false">${t('Приблизить','Zoom in')} +</button>
     <button type="button" data-dialog-close aria-label="${t('Закрыть просмотр','Close viewer')}">×</button>
    </div>
   </div>
   <div class="vcat-dialog-canvas" data-dialog-canvas><img data-dialog-image alt=""></div>
   <div class="vcat-dialog-bottom">${arrow('prev',true)}<span data-dialog-pages></span>${arrow('next',true)}</div>
  </dialog>
 </article>`;
};
