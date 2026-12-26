const {esc}=require('../layout.cjs');

// Back to front. The first rectangle is a crop on the 1774 × 887 sheet
// (normalised Figma image transform). The second is on the 684 × 552 post.
const layers=[
  [[.5788338184,0,.3962795436,.5479142666],[86,271,230,159]],
  [[0,0,.5236752629,.5479142666],[146.5,216,620,325]],
  [[.1042840928,.534637928,.3455467522,.3945884705],[430,52,167,96]]
];
const pct=x=>+(100*x).toFixed(6)+'%';
const interpolate=(origin,end)=>`calc(${pct(origin)} + ${pct(end-origin)} * var(--position))`;
module.exports=function transportLayers(ctx,b,transport){
  const {image,label,t}=ctx;
  const {heading}=require('./controls.cjs')(ctx);
  const [sheet]=b.assets,[post]=transport.assets;
  const stops=[t('Рисунок','Illustration'),t('Расстановка','Layout'),t('Пост','Post')];
  const parts=layers.map(([[u,v,du,dv],[x,y,w,h]])=>{
    // With no repositioning the source sheet fits the width, centred vertically.
    const dest=`left:${interpolate(u,x/684)};top:${interpolate((105+342*v)/552,y/552)};width:${interpolate(du,w/684)};height:${interpolate(342*dv/552,h/552)}`;
    const source=`left:${pct(-u/du)};top:${pct(-v/dv)};width:${pct(1/du)};height:${pct(1/dv)}`;
    return `<span class="feed-part" style="${dest}"><span style="${source}">${image(sheet,false,'(max-width:740px) 140vw, 82vw','')}</span></span>`;
  }).join('');
  return `<section class="feed-assembly" id="transport-layers">
    ${heading(b)}
    <div class="feed-layout" aria-hidden="true">
      ${parts}
      ${image(post,false,'(max-width:740px) 90vw, 48vw','')}
    </div>
    <div class="feed-mixture">
      <div class="feed-steps" role="group" aria-label="${t('Этапы сборки','Composition stages')}">
        ${stops.map((name,i)=>`<button type="button" data-layer-stop="${50*i}" aria-pressed="${i===1}">${name}</button>`).join('')}
      </div>
      <input type="range" min="0" max="100" step="1" value="50" data-layer-mix aria-label="${t('Сборка поста из трёх слоёв','Assemble the post from three layers')}">
      <p>${t('На первом шаге — иллюстрация из ChatGPT. Ползунок показывает, как я разделил её на три слоя и расположил их в Figma.','The first step shows the ChatGPT illustration. Drag the slider to see how I split it into three layers and positioned them in Figma.')}</p>
      <button class="feed-post" type="button" data-zoom="${esc(post.src)}" data-alt="${esc(label(post))}">${t('Рассмотреть пост','Enlarge the post')} ↗</button>
    </div>
  </section>`;
};
