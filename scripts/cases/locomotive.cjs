const {local,esc}=require('../layout.cjs');
// The Blender transforms are sampled at the 117 frames of the rendered pass.
// Each curve uses 0–100% of its own travel. The wheel points are projected
// through the scene camera onto the original 2052 × 1656 image plane.
const curve=channel=>channel.map((value,i)=>`${i*4},${+(110-value).toFixed(1)}`).join(' ');
const meter=(tracks,series,t)=>`<div class="steam-motion">
  <div class="steam-axis">
    ${series.map(([key,title])=>`<span class="steam-${key}">${title}</span>`).join('')}
  </div>
  <div class="steam-plot">
    <svg viewBox="0 0 464 120" aria-hidden="true">
      <path d="M0 10H464M0 60H464M0 110H464M156 0V120M316 0V120" class="steam-grid"/>
      ${series.map(([key])=>`<polyline class="steam-${key}" points="${curve(tracks[key])}"/>`).join('')}
      <g class="steam-needle" transform="translate(316,0)">
        <path d="M0 0V120"/>
        ${series.map(([key])=>`<circle class="steam-${key}" r="5" cx="0" cy="10"/>`).join('')}
      </g>
    </svg>
    <div aria-hidden="true"><span>001</span><span>040</span><span>080</span><span>117</span></div>
  </div>
  <p>${t('Рельсы поднимаются равномерно. Паровоз набирает скорость и плавно замедляется.','The track rises at a steady rate. The engine accelerates, then eases into position.')}</p>
</div>`;

module.exports=function locomotive(ctx,b){
  const {lang,t}=ctx;
  const {head,film,zoom}=require('./edition.cjs')(ctx);
  const [movie,post,archive,preview,header]=b.assets;
  const {tracks}=b;
  const axes=[['lift',t('Подъём рельсов','Track rising')],['ride',t('Въезд паровоза','Engine arriving')]];
  const stops=[[40,t('Путь готов','Track in place')],[65,t('Въезд','Entrance')],[80,t('Весь состав','Full view')]];
  const overlay=`<svg class="steam-wheel" data-wheel="${tracks.wheel.join('|')}" aria-hidden="true" viewBox="0 0 2052 1656">
    <g><line/><circle r="19"/><circle r="23"/></g>
  </svg>`;
  return `<section class="rail-engine" id="steam-engine" data-gallery>
    <div class="steam-demo" data-cue-player>
      <div>
        ${head(b,t('День паровоза','Steam Locomotive Day'))}
        ${meter(tracks,axes,t)}
      </div>
      <div>
        <div class="steam-screen">${film(movie,'0:05')}${overlay}</div>
        <div class="rail-breaks" role="group" aria-label="${t('Три момента движения','Three moments in the animation')}">
          ${stops.map(([frame,name])=>`<button type="button" data-cue="${(frame-.5)/24}" aria-pressed="false">${name}</button>`).join('')}
        </div>
      </div>
    </div>
    <div class="rail-prints">
      ${[post,archive,preview,header].map(a=>`<figure>${zoom(a,41)}<figcaption>${esc(local(a,lang).note)}</figcaption></figure>`).join('')}
    </div>
  </section>`;
};
