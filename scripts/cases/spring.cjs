const {esc,urlFor}=require('../layout.cjs');
const frames=require('./frames.cjs');

module.exports=function spring(ctx) {
  const {blocks,t,lang,intro,image,label}=ctx;
  const {heading,enlarge,tabs,compare}=require('./controls.cjs')(ctx);
  const [desk,cards,sheets,boards,film,brand,town]=blocks;
  const max='(max-width:900px) 90vw,min(51vw,866px)';
  const ruler=(text,checked=false)=>`<label class="sp-toggle"><input type="checkbox"${checked?' checked':''}> ${text}</label>`;
  const zoom=(a,caption,kind='')=>`<button class="sp-zoom ${kind}" type="button" data-zoom="${esc(a.src)}" data-alt="${esc(label(a))}" aria-label="${caption} · ${esc(label(a))}">${caption} <span aria-hidden="true">↗</span></button>`;
  const names=t(['Тюльпаны','Внутри цифры','Венок'],['Tulips','Inside the eight','Wreath']);
  const back=cards.assets[3];
  const turn=t('Перевернуть','Turn over');
  const fronts=tabs(cards.assets.slice(0,3).map((a,i)=>({name:names[i],a})),({a},i)=>`
    <div class="sp-card">
      <button type="button" data-post-turn aria-pressed="false" aria-label="${turn} · ${esc(label(a))}">
        <span class="sp-paper">${image(a,false,max)}${image(back,false,max)}</span>
        <span class="sp-flip">${turn} <span aria-hidden="true">↻</span></span>
      </button>
      ${zoom(a,t('Лицевая сторона','Front'),'sp-face')}
      ${zoom(back,t('Оборот','Back'),'sp-back')}
    </div>
    <p class="sp-note"><span>${esc(cards.notes[i])}</span><span>${esc(cards.reverse)}</span></p>`,{kind:'sp-cards',name:cards.title});

  // Keep the four printed quadrants registered when the sheet is cut apart.
  const print=tabs(sheets.assets.map((a,i)=>({name:names[i*2],a})),({a},i)=>`
    <figure class="sp-print">
      <button type="button" class="sp-quarters" data-zoom="${esc(a.src)}" data-alt="${esc(label(a))}" aria-label="${t('Рассмотреть лист','Enlarge sheet')} · ${esc(label(a))}">
        ${[0,1,2,3].map(()=>`<span>${image(a,false,'(max-width:524px) 74vw,(max-width:900px) 390px,min(32vw,460px)','')}</span>`).join('')}
      </button>
      <figcaption class="sp-note">${esc(sheets.notes[i])}</figcaption>
    </figure>`,{kind:'sp-prints',name:sheets.title});

  // Both comparisons show the right half of two unscaled 2× exports.
  // Endpoints are the centres of the same bud or flower in each version.
  function offset(wide) {
    const [x0,x1,y,end]=wide?[676,396,296,412]:[872,1230,55,149];
    const head=wide?36:-36;
    return `<svg aria-hidden="true" viewBox="0 0 ${wide?1665:1416} 1104">
       <line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}"/>
       <path d="M${x1+head} ${y-29}L${x1} ${y}l${head} 29"/>
       <path stroke-dasharray="12 16" d="M${x0} ${y+14}V${end} M${x1} ${y+14}V${end}"/>
    </svg>`;
  }
  const types=t(['Превью','Шапка'],['Preview','Header']);
  const dates=t(['Без даты','С датой'],['Without date','With date']);
  const variants=tabs([1416,1665].map((w,i)=>({tab:`${types[i]}<span>${w} × 552</span>`,w})),({w},i)=>`
    <div class="sp-edges" style="--crop:${w}/1104">${boards.assets.slice(2+2*i,4+2*i).map((a,j)=>`
        <button type="button" data-zoom="${esc(a.src)}" data-alt="${esc(label(a))}" aria-label="${dates[j]} · ${t('Открыть весь макет','View entire layout')}">
          <span class="sp-detail">${image(a,false,'(max-width:600px) 178vw,(max-width:900px) 88vw,min(58vw,980px)')}${j?offset(i):''}</span>
          <span>${dates[j]} <span aria-hidden="true">↗</span></span>
        </button>`).join('')}
    </div>
    <p class="sp-note">${esc(boards.notes[i])}</p>`,{kind:'sp-pairs',name:t('Положение цветов','Flower placement')});
  const stops=t(['Надпись','Восьмёрка','Цветы'],['Lettering','Eight','Flowers']);
  const clip=frames(ctx,film.assets[0],{fps:30000/1001,count:420,start:162,duration:'0:14',name:t('Три формата','Three formats')});
  const [winter,vk,site]=town.assets;
  return `<div class="sp-lead">
    ${intro(`<a class="sp-link" href="#spring-post">${t('Рассмотреть открытки','Explore the postcards')} <span aria-hidden="true">↓</span></a>`)}
    <figure>${enlarge(desk.assets[0],true,'(max-width:900px) 90vw,min(53vw,920px)')}<figcaption>${esc(desk.text)}</figcaption></figure>
  </div>
  <section class="sp-chapter sp-post" id="spring-post">
    ${heading(cards,t('Открытка · 148 × 105 мм','Postcard · 148 × 105 mm'))}
    ${fronts}
  </section>
  <section class="sp-chapter sp-sheet" id="spring-sheets">
    <div>
      ${heading(sheets,t('Лист А4 · 210 × 297 мм','A4 sheet · 210 × 297 mm'))}
      ${ruler(t('Разделить лист','Separate the four cards'),true)}
    </div>
    ${print}
  </section>
  <section class="sp-chapter sp-dates" id="spring-formats">
    <div class="sp-variants">
      ${heading(boards,t('Лента и портал','Social feed and portal'))}
      <div class="sp-full">${boards.assets.slice(0,2).map((a,i)=>`<figure>
        ${enlarge(a,false,i?'(max-width:600px) 90vw,(max-width:900px) 60vw,min(38vw,600px)':'(max-width:600px) 66vw,(max-width:900px) 26vw,min(16vw,260px)')}
        <figcaption>${i?'1416 × 552':'684 × 648'}</figcaption></figure>`).join('')}
      </div>
    </div>
    <div class="sp-variants">
      <div class="sp-guides">
        <h3>${t('Куда сдвинуть цветы','Which flowers move?')}</h3>
        <p>${t('Здесь крупно показана правая половина каждого макета. Нажмите на фрагмент, чтобы увидеть его целиком.','Each detail shows the right half of the design. Select one to see the full layout.')}</p>
        ${ruler(t('Показать сдвиг','Show the shift'),true)}
      </div>
      ${variants}
    </div>
  </section>`+
  `<section class="sp-chapter sp-motion" id="spring-motion" data-feed-cues>
    <div>
      ${heading(film,t('Синхронное сравнение · без звука','Synchronized playback · silent'))}
      <p>${t('Слева вверху идёт версия для ленты, под ней широкий ролик. Справа высокий экран. В нём я опустил бутоны ниже цифры, иначе они закрыли бы её по бокам.','The feed edit plays above the widescreen version on the left. On the right, the portrait screen is so narrow that I moved the buds below the eight to keep its sides clear.')}</p>
      <div class="sp-stops" role="group" aria-label="${t('Ключевые кадры','Key frames')}">
        ${[26,68,162].map((n,i)=>`<button type="button" data-sign-frame="${n}"><span>${String(n).padStart(3,'0')}</span>${stops[i]}</button>`).join('')}
      </div>
    </div>
    ${clip}
  </section>
  <section class="sp-chapter sp-mark" id="spring-mark">
    <div>
      ${heading(brand,t('Для сравнения · Аватары ВНИИЖТ','Campaign reference · VNIIZHT avatars'))}
      ${ruler(t('Уменьшить до 64 пикселей','View at 64 pixels'))}
    </div>
    <div class="sp-icons">${brand.assets.map(a=>`<figure>${enlarge(a,false,'(max-width:900px) 42vw,min(22vw,380px)')}</figure>`).join('')}</div>
  </section>
  <section class="sp-chapter sp-city" id="spring-square">
    ${heading(town,t('Для сравнения · Обложки ВНИИЖТ','Campaign reference · VNIIZHT covers'))}
    ${compare(winter,vk,t('Сравнить площадь зимой и в марте','Compare the square in winter and in March'),40,'min(90vw,1580px)')}
    <div class="sp-change">
      <div>
        <h3>${t('Другой ракурс для сайта','A different angle for the website')}</h3>
        <p>${t('В этом ракурсе лучше виден правый фасад. Поздравление теперь на нём, а ели стали белыми. На светлом фоне красная надпись и восьмёрка на площади читаются вместе.','This angle gives a clearer view of the building on the right. The greeting moves there and the green firs turn white. Against the pale background the red lettering picks up the colour of the eight in the square.')}</p>
        <a class="sp-link" href="${urlFor(lang,{id:'vniizht-website'})}#campus-map">${t('Рассмотреть 3D-карту института','Explore the 3D campus map')} <span aria-hidden="true">↗</span></a>
      </div>
      ${enlarge(site,false,max)}
    </div>
    <p class="sp-credit">${t('В оформлении площади есть элементы, созданные с помощью ИИ.','The square includes AI-assisted decorations.')}</p>
  </section>`;
};
