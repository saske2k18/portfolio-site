const {esc,num}=require('../layout.cjs');
module.exports=function district(ctx) {
  const {t,blocks,brief,label,image}=ctx;
  const {heading,enlarge,tabs}=require('./controls.cjs')(ctx);
  const [whole,door,surfaces,garden]=blocks;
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
    </section>
  </article>`;
};
