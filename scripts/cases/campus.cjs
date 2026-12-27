const {esc,num,urlFor}=require('../layout.cjs');
module.exports=function campus(ctx) {
  const {e,p,title,blocks,t,lang,image,label,asset}=ctx;
  const {heading,enlarge,tabs}=require('./controls.cjs')(ctx);
  const [map,entry,turn,time,world,proof,icons,square]=blocks;
  const {head,role,spread,zoom,link}=require('./edition.cjs')(ctx);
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
    <figcaption>${esc(label(a))}</figcaption></figure>`,{kind:'campus-years',name:time.title});
  return `<article class="editorial campus">
    <div class="folio-opening">
      <header class="campus-start"><h1>${title}</h1>
       <div><p>${esc(e.context)}</p><span>${p.date}</span></div>
      </header>
      <section class="campus-town" id="campus-map" data-options aria-label="${esc(map.title)}">
        <div class="campus-map bleed" role="group" aria-label="${esc(map.text)}">
          <div class="campus-city">${image(town,true,'100vw')}</div>
          <div class="campus-train">${image(train,true,'100vw','')}</div>
          <div class="campus-foreground">${image(front,true,'100vw','')}</div>
          ${directions}
          ${keys}
        </div>
        <div class="campus-console">
          <div class="campus-subject" aria-live="polite">
            ${map.points.map((pin,i)=>`<p data-map-label="${i}"${i?' hidden':''}><span>${num(i+1)}</span>${esc(subject(pin))}</p>`).join('')}
          </div>
          <button type="button" data-drive>${t('Пустить поезд','Run the train')}</button>
        </div>
        <div class="campus-text">${role()}</div>
      </section>
    </div>
    <section class="campus-entrances" data-gallery>
      ${head(entry)}
      <div>${spread(entry.assets,45,(a,i)=>i?t('Список направлений','Service directory'):t('Первый экран','Opening screen'))}</div>
      ${link('vniizht-services-catalog',t('Печатный каталог','Printed catalogue'))}
    </section>
    <section class="campus-drawing" data-gallery>
      ${head({...proof,title:t('Карта по слоям','Layers of the map')})}
      <div>${spread(proof.assets,46,true)}</div>
      <p>${t('Поезд движется между картой и отдельным фрагментом фасада. Поэтому вагоны на несколько секунд пропадают за вокзалом.','The train moves between the map and a separate piece of the façade. For a few seconds the carriages disappear behind the station.')}</p>
    </section>
    <section class="campus-shift">${head(turn)}${asset(turn.assets[0])}</section>
    <section class="campus-history">
      ${head(time)}${years}
    </section>
    <section class="campus-world"><div>${head(world)}${zoom(world.assets[1],36)}</div>${asset(world.assets[0])}</section>
    <section class="campus-icons bleed inset" data-gallery>
      ${head({...icons,title:t('Институт в миниатюре','An institute in miniature'),text:t('Для навигации я перенёс на белый фон полигон, испытательное кольцо и здания. Серые объёмы объединяют рисунки, а красным я отмечаю главное. Часть эскизов подготовил с помощью ИИ.','I isolated the test site, track and buildings on white for the navigation. The grey models share a red accent that picks out their defining feature. I used AI for some sketches.')})}
      <div>${icons.assets.map(a=>`<figure>${zoom(a,17)}<figcaption>${esc(label(a))}</figcaption></figure>`).join('')}</div>
    </section>
    <section class="campus-square" id="square-details" data-gallery>
      ${head(square)}
      <div>${spread(square.assets,46,(_,i)=>esc(square.notes[i]))}</div>
      ${link('winter-identity',t('Зимнее оформление','Winter identity'))}
    </section>
  </article>`;
};
