const {esc,num}=require('../layout.cjs');
module.exports=function district(ctx) {
  const {t,blocks,brief,label,image}=ctx;
  const {heading,enlarge,tabs,compare}=require('./controls.cjs')(ctx);
  const [whole,door,surfaces,garden,plan]=blocks;
  const [map,...views]=plan.assets;
  const paired=[door.assets[1],null,garden.assets[1],surfaces.assets[0],null,garden.assets[4]];
  function viewpoint(view,i){
    const finished=paired[i],caption=esc(label(view));
    function side(a,ru,en){return {...a,alt:ru,altEn:en}}
    const frame=finished?compare(side(view,'Из Blender','Blender render'),side(finished,'После обработки','Edited view'),t('Сравнить обработку','Compare finishes')+' · '+label(view),62,'(max-width:900px) min(96vw, 630px),56vw'):enlarge(view,false,'(max-width:900px) 96vw,48vw');
    return `<figure data-choice-panel="${i}"${i?' hidden':''}>
      <div class="district-angle">${frame}</div>
      <figcaption><strong>${num(i+1)} &nbsp; ${caption}</strong>${esc(t(view.reason,view.reasonEn))}</figcaption>
    </figure>`;
  }
  const points=[
    {name:t('Главный фасад','Main façade'),x:21,y:58},
    {name:t('Переход','Walkway'),x:68.4,y:48.2},
    {name:t('Внутренний двор','Courtyard'),x:56,y:48}
  ];
  const pin=(point,i,pin=true)=>`<button type="button" class="${pin?'district-marker':'district-key'}" data-section="${i}" style="--dx:${point.x}%;--dy:${point.y}%" aria-label="${point.name}"><span>${num(i+1)}</span>${pin?'':point.name+' ↓'}</button>`;
  const gallery=(b,withMap=false)=>tabs(b.assets.map((a,i)=>({
    tab:`${image(a,false,'(max-width:760px) 25vw,12vw','')}<span>${esc(label(a))}</span>`,a
  })),({a},index)=>`<figure>
    <div class="district-frame">${enlarge(a,withMap&&!index,'(max-width:930px) 92vw,74vw')}
      ${withMap&&!index?points.map((v,i)=>pin(v,i)).join(''):''}</div>
    <figcaption>${esc(label(a))}</figcaption></figure>`,{kind:'district-gallery',name:b.title,loop:true});
  return `<article class="district">
    ${brief}
    <section class="district-wide">
      ${gallery(whole,true)}
      <nav class="district-links" aria-label="${t('Точки на первом виде','Points on the opening view')}">${points.map((v,i)=>pin(v,i,false)).join('')}</nav>
      ${heading(whole,t('Территория · 4 вида','Site · 4 views'))}
    </section>
    <section class="district-cameras">
      ${heading(plan,t('План и ракурсы','Plan and perspectives'))}
      <div class="district-sight" data-options>
        <div class="district-plan" role="group" aria-label="${esc(plan.title)}">
          ${image(map,false,'(max-width:900px) 96vw,40vw')}
          ${views.map((v,i)=>`<button type="button" style="--dx:${v.x}%;--dy:${v.y}%;--direction:${v.bearing}deg;--angle:${v.angle}deg" data-choice="${i}" aria-pressed="${!i}" aria-label="${num(i+1)} · ${esc(label(v))}"><span>${num(i+1)}</span></button>`).join('')}
        </div>
        <div class="study-paging"><button data-shift="-1" type="button" aria-label="${t('Предыдущая камера','Previous camera')}">←</button><span data-readout>01 / ${num(views.length)}</span><button data-shift="1" type="button" aria-label="${t('Следующая камера','Next camera')}">→</button></div>
        <div class="study-panels" aria-live="polite">${views.map(viewpoint).join('')}</div>
        <p class="district-limit">${t('На плане отмечены позиции камер в 3D-сцене. Горизонт за границами участка служит фоном и не передаёт реальное окружение.','The points mark camera positions in the 3D scene. The distant horizon is a backdrop and does not depict the surrounding area.')}</p>
      </div>
    </section>
    <section class="district-door" data-place-target="0" tabindex="-1">
      ${heading(door,'01 / '+points[0].name)}
      ${door.assets.map(a=>`<figure>${enlarge(a)}<figcaption>${esc(label(a))}</figcaption></figure>`).join('')}
    </section>
    <section class="district-surface" data-place-target="1" tabindex="-1">
      ${heading(surfaces,'02 / '+points[1].name)}
      ${gallery(surfaces)}
    </section>
    <section class="district-garden" data-place-target="2" tabindex="-1">
      ${heading(garden,'03 / '+points[2].name)}
      ${gallery(garden)}
      <a class="district-talk" href="${t('','/en')}/projects/presentation-design/#moscow-title">${t('Как я собрал титульный слайд для показа «Москвы-3»','How I put together the opening slide for the Moscow-3 presentation')} <span aria-hidden="true">↗</span></a>
    </section>
  </article>`;
};
