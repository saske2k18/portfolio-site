const {esc,num}=require('../layout.cjs');
module.exports=function wall(ctx){
  const {blocks,t,brief,image,label,p}=ctx;
  const {heading,enlarge,tabs}=require('./controls.cjs')(ctx);
  const [approach,detail,glass,corner]=blocks;
  const names=[t('Со стороны флагов','Flagpoles'),t('Вдоль витража','Glazed wall')];
  function view(a,eager){
    const sizes='(max-width:620px) 100vw, 88vw';
    const alternatives=p.imageMetadata[a.src].avif||[];
    const set=alternatives.map(v=>esc(v.url)+' '+v.width+'w').join(', ');
    const source=set?`<source type="image/avif" media="(max-width:620px)" sizes="100vw" srcset="${set}">`:'';
    return `<picture>${source}${image(a,eager,sizes)}</picture>`;
  }
  const survey=tabs(names.map((name,i)=>({name,i})),({i,name})=>{
    const [photo,proposal]=approach.assets.slice(i*2,i*2+2);
    return `<div class="study-compare" style="--split:44%">
        <div class="compare-stack">
          ${view(proposal,i===0)}${view(photo,i===0)}
          <span class="compare-handle" aria-hidden="true"><i>↔</i></span>
          <input type="range" min="0" max="100" step="1" value="44" aria-label="${t('Сравнить с фотографией','Compare with site photo')} · ${esc(name)}">
        </div>
        <div class="compare-links">
          <button type="button" data-zoom="${photo.src}" data-alt="${esc(label(photo))}">${t('Фотография','Site photo')} ↗</button>
          <button type="button" data-zoom="${proposal.src}" data-alt="${esc(label(proposal))}">${t('Визуализация','Photomontage')} ↗</button>
        </div>
      </div>`;
  },{kind:'wall-survey',name:t('Точка съёмки','Viewpoint')});
  const stops=[
    [t('Стык панелей','Panel joint'),t('Нижний край облицовки идёт вдоль верхнего ригеля витража. На границе стекла и панелей видна одна линия.','The bottom edge of the cladding follows the top rail of the glazing. The two materials meet along a single line.')],
    [t('Корзина','AC screen'),t('Тёмный короб занимает простенок. По бокам от него остаются видны обе оконные рамы.','The dark screen fits between two openings. Both window frames remain visible on either side.')],
    [t('Ряд окон','Window spacing'),t('Расстояние между корзинами задают окна. На фотографии под углом этот шаг сокращается по мере удаления от камеры.','Window spacing sets the rhythm of the covers. In the oblique view the gaps narrow with distance.')]
  ];
  const toggler=(key,text,on=false)=>`<label class="wall-flag"><input role="switch" type="checkbox" data-${key}${on?' checked':''}>${text}</label>`;
  const lines=`<svg viewBox="0 0 835 471" preserveAspectRatio="none" fill="none" aria-hidden="true">
     <g class="wall-joint"><path d="M75 277L790 157M406 212v18m73-32v20m58-32v20m35-23v18m79-32v21"/>
         <circle cx="479" cy="209.2" r="3"/><circle cx="572" cy="193.6" r="3"/></g>
     <g class="wall-box"><path d="M537 131L538 186M572 120L573 180M536 166L574 157"/>
         <path d="M542 162l-5 4 6 2m25-13 5 2-4 4"/><path stroke-dasharray="4 2" d="M480 143L537 129L539 186L480 197Z M572 120L642 102L644 164L573 178Z"/></g>
     <g class="wall-grid"><path d="M120 275L712 158"/>
         <path d="M152 250v27m35-36v30m40-40v34m45-44v36m54-47v36m65-51v38m73-53v41m90-61v46m113-66v48"/></g>
    </svg>`;
  return `<article class="wall-study">
    ${brief}
    <section class="wall-route" aria-label="${esc(approach.title)}">
      ${survey}
      <div class="wall-copy">${heading(approach)}</div>
    </section>
    <section class="wall-details" data-detail="0">
      <div class="wall-inspect">
        <div class="wall-lens"><div class="wall-detail-image">${image(detail.assets[0],false,'(max-width:740px) 165vw, 98vw')}${lines}</div></div>
        <div class="wall-tools">${toggler('trace',t('Показать линии','Show guides'),true)}
          <button type="button" data-zoom="${detail.assets[0].src}" data-alt="${esc(label(detail.assets[0]))}">${t('Весь кадр','Full view')} ↗</button>
        </div>
      </div>
      <div class="wall-legend">
        ${heading(detail)}
        <div class="wall-clues" role="group" aria-label="${t('Деталь фасада','Façade detail')}">
          ${stops.map(([name],i)=>`<button type="button" data-junction="${i}" aria-pressed="${i===0}"><span>${num(i+1)}</span>${esc(name)}</button>`).join('')}
        </div>
        <div class="wall-detail-caption" aria-live="polite">
          ${stops.map(([,note],i)=>`<p data-wall-note="${i}"${i?' hidden':''}>${esc(note)}</p>`).join('')}
        </div>
      </div>
    </section>
    <section class="wall-corner">
      <div class="wall-copy">${heading(corner)}</div>
      <div class="wall-end-pair">
        ${corner.assets.map((a,i)=>`<figure>${enlarge(a,false,'(max-width:760px) 45vw, 25vw')}<figcaption>${i?t('Визуализация','Photomontage'):t('Фотография','Site photo')}</figcaption></figure>`).join('')}
      </div>
    </section>
    <section class="wall-glass">
      <div class="wall-copy">${heading(glass)}</div>
      ${toggler('lettering',t('Показать вывеску','Show canteen lettering'))}
      <div class="wall-pair">
        ${names.map((name,i)=>`<figure>
          ${[0,1].map(state=>`<div data-signed="${state}"${state?' hidden':''}>${enlarge(glass.assets[2*i+1-state],false,'(max-width:740px) 90vw, 46vw')}</div>`).join('')}
          <figcaption>${esc(name)}</figcaption></figure>`).join('')}
      </div>
    </section>
  </article>`;
};

