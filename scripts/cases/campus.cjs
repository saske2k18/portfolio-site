const {esc,num,urlFor}=require('../layout.cjs');
module.exports=function campus(ctx) {
  const {brief,blocks,t,lang,image,label,asset}=ctx;
  const {heading,enlarge,tabs,compare}=require('./controls.cjs')(ctx);
  const [map,entry,turn,time,world,proof,icons,square]=blocks;
  const families=tabs([t('Площадки','Facilities'),t('Институт','Institute'),t('Варианты для совета','Council concepts')].map((name,i)=>({name,i})),
    ({i})=>`<div class="campus-set">${icons.assets.slice(i*3,i*3+3).map(a=>`<figure>
      <div class="campus-scale">${enlarge(a,false,'144px')}</div>
      <figcaption><strong>${esc(label(a))}</strong>${esc(t(a.note,a.noteEn))}</figcaption>
    </figure>`).join('')}</div>`,{kind:'campus-families',name:t('Иллюстрации для сайта','Website illustrations')});
  const materials=[t('Светлый камень','Pale stone'),t('Серый камень','Grey stone'),t('Гвоздики','Carnations'),t('Стела','Monument')];
  const options=square.assets.map((a,i)=>({
    a,i,tab:`<span class="square-cut">${image(a,false,'(max-width:620px) 118vw,(max-width:999px) 55vw,45vw','')}</span><span>${materials[i]}</span>`
  }));
  const plaza=tabs(options,({a,i})=>`<figure>
    ${enlarge(a,false,'(max-width:999px) 100vw,61vw')}
    <figcaption>${esc(square.notes[i])}</figcaption>
  </figure>`,{
    name:t('Четыре варианта площади','Four versions of the square'),
    kind:'campus-variants',
    backdrop:`<label class="square-lens"><input type="checkbox">${t('Площадь крупно','Enlarge the square')} ×2</label>`
  });
  const [town,train,front,...layers]=map.assets;
  const subject=p=>t(p.name,p.labelEn);
  const keys=map.points.map((p,i)=>`<button type="button" class="campus-pin" data-choice="${i}"
    aria-label="${esc(subject(p))}" aria-pressed="${i===0}" style="--x:${p.x}%;--y:${p.y}%">
    <span aria-hidden="true">${num(i+1)}</span></button>`).join('');
  const directions=map.points.map((p,i)=>{
    const layer=layers.find(a=>a.key===p.layer);
    return `<div class="campus-change" data-choice-panel="${i}"${i?' hidden':''}>
      ${layer?image(layer,false,'100vw',''):''}</div>`;
  }).join('');
  const years=tabs(time.assets.map(a=>({a,name:String(a.year)})),({a})=>`<figure>
    ${enlarge(a,false,'(max-width:880px) 92vw, 72vw')}
    <figcaption>${esc(label(a))}</figcaption></figure>`,{kind:'campus-years',name:time.title,loop:true});
  const film=(a,duration)=>`<div class="film-launch" data-duration="${duration}">${asset(a)}</div>`;
  const catalogue=urlFor(lang,{id:'vniizht-services-catalog'});
  return `<article class="campus">
    ${brief}
    <section class="campus-town" id="campus-map" data-options aria-label="${esc(map.title)}">
      <div class="campus-map" role="group" aria-label="${esc(map.text)}">
        <div class="campus-city">${image(town,true,'100vw')}</div>
        <div class="campus-train">${image(train,true,'100vw','')}</div>
        <div class="campus-foreground">${image(front,true,'100vw','')}</div>
        ${directions}
        ${keys}
      </div>
      <div class="campus-console">
        <div class="campus-selector">
          <button type="button" data-shift="-1" aria-label="${t('Предыдущая точка','Previous point')}">←</button>
          <button type="button" data-shift="1" aria-label="${t('Следующая точка','Next point')}">→</button>
          <div class="campus-subject" aria-live="polite">
            ${map.points.map((p,i)=>`<p data-map-label="${i}"${i?' hidden':''}><span>${num(i+1)}</span>${esc(subject(p))}</p>`).join('')}
          </div>
        </div>
        <div class="campus-actions">
          <button type="button" data-drive>${t('Пустить поезд','Run the train')}</button>
          <button type="button" data-mask aria-pressed="true">${t('Передний план','Foreground')}</button>
        </div>
      </div>
      <div class="campus-notes">
        <p>${esc(map.text)}</p>
        <p>${t('Поезд идёт между двумя слоями. Отключите передний план, чтобы увидеть, где фасад закрывает вагоны.','The train moves between two layers. Hide the foreground to see where the station façade masks the carriages.')}</p>
      </div>
      <details class="campus-drawing">
        <summary>${esc(proof.title)}</summary>
        <div>
          <p>${esc(proof.text)}</p>
          ${compare(...proof.assets,t('Сопоставить модель и карту','Compare model and map'),46)}
        </div>
      </details>
      <a class="campus-season" href="#square-details">${t('Сравнить четыре варианта площади','Compare four designs for the square')} ↓</a>
    </section>
    <section class="campus-entrances">
      ${heading(entry,'01 / '+t('Навигация','Navigation'))}
      <div class="campus-sheets">
        ${entry.assets.map((a,i)=>`<figure>${enlarge(a,false,'(max-width:760px) 92vw, 45vw')}
          <figcaption>${i?t('Список направлений','Service directory'):t('Первый экран','Opening screen')}</figcaption></figure>`).join('')}
      </div>
      <a href="${catalogue}">${t('Как устроен печатный каталог','Inside the printed catalogue')} ↗</a>
    </section>
    <section class="campus-icons">
      ${heading(icons,t('Иллюстрации для навигации · Эскизы','Navigation illustrations · Sketches'))}
      <div class="campus-size" role="group" aria-label="${t('Ширина изображения','Image width')}">
        ${[48,96,144].map(v=>`<button type="button" aria-pressed="${v===144}" data-icon-size="${v}">${v} px</button>`).join('')}
      </div>
      ${families}
    </section>
    <section class="campus-shift">
      ${heading(turn,'02 / '+t('Переход','Transition'))}
      <div class="campus-player" data-frames data-fps="30">
        ${film(turn.assets[0],'0:02')}
        <div class="campus-scrubber">
          <button data-jump="-1" type="button" aria-label="${t('Предыдущий кадр','Previous frame')}">−</button>
          <input type="range" min="1" max="60" value="1" aria-label="${t('Кадр перехода','Transition frame')}">
          <button data-jump="1" type="button" aria-label="${t('Следующий кадр','Next frame')}">+</button>
          <span><b data-frame>001</b> / 060</span>
        </div>
      </div>
    </section>
    <section class="campus-history">
      ${heading(time,'03 / '+t('Хронология','Timeline'))}
      ${years}
    </section>
    <section class="campus-world">
      <div>${heading(world,'04 / '+t('География','Geography'))}
      <button type="button" data-zoom="${esc(world.assets[1].src)}" data-alt="${esc(label(world.assets[1]))}">${t('Посмотреть весь экран','See the complete screen')} ↗</button></div>
      ${film(world.assets[0],'0:24')}
    </section>
    <section class="campus-square" id="square-details">
      ${heading(square,t('Шапка сайта · 2400 × 1080','Website header · 2400 × 1080'))}
      ${plaza}
      <a class="campus-season" href="${urlFor(lang,{id:'winter-identity'})}">${t('Сравнить осеннюю карту с зимней','Compare the autumn and winter maps')} ↗</a>
    </section>
  </article>`;
};

