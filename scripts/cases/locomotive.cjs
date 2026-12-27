const {local,esc}=require('../layout.cjs');
const frames=require('./frames.cjs');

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
  const {heading,enlarge}=require('./controls.cjs')(ctx);
  const [movie,post,archive,preview,header]=b.assets;
  const {tracks}=b;
  const axes=[['lift',t('Подъём рельсов','Track rising')],['ride',t('Въезд паровоза','Engine arriving')]];
  const stops=[[40,t('Путь готов','Track in place')],[65,t('Въезд','Entrance')],[80,t('Весь состав','Full view')]];
  const overlay=`<svg class="steam-wheel" data-wheel="${tracks.wheel.join('|')}" aria-hidden="true" viewBox="0 0 2052 1656">
    <g><line/><circle r="19"/><circle r="23"/></g>
  </svg>`;
  const film=frames(ctx,movie,{fps:24,count:117,start:80,duration:'0:05',name:t('3D-слой · 24 к/с','3D pass · 24 fps'),overlay});
  const sketch=(original,title,format)=>`<figure>
    <figcaption><strong>${title}</strong><span>${format} × 552</span></figcaption>
    ${enlarge(original,false,'(max-width:780px) 90vw, 46vw')}
    <p>${esc(local(original,lang).note)}</p>
  </figure>`;
  return `<section class="rail-steam" id="steam-engine">
    <div class="steam-demo" data-feed-cues>
      ${heading(b,t('07 / День паровоза','07 / Steam Locomotive Day'))}
      <div class="steam-screen">
        ${film}
        <label class="steam-switch"><input type="checkbox" role="switch" data-wheel-mark>${t('Отметить точку на ободе','Track a point on the rim')}</label>
      </div>
      <div class="steam-control">
        ${meter(tracks,axes,t)}
        <div class="steam-stops" role="group" aria-label="${t('Выбрать кадр','Choose a frame')}">
          ${stops.map(([frame,title])=>`<button type="button" data-sign-frame="${frame}"><span>${String(frame).padStart(3,'0')}</span>${title}</button>`).join('')}
        </div>
      </div>
    </div>
    <p class="steam-credit">${t('Здесь показаны первые 117 кадров 3D-анимации на однотонном фоне. Для сцены я взял из BlenderKit паровоз, рельсы и эффект пара. Сам поставил камеру, анимировал сцену и сверстал открытки в Figma.','These are the first 117 frames of the 3D animation on a plain background. I used a locomotive, track and steam effect from BlenderKit. I set the camera, animated the scene and laid out the cards in Figma.')}</p>
    <div class="steam-design">
      <div class="steam-post">
        <h3>${t('Место для заголовка','Making room for the headline')}</h3>
        <div class="steam-versions" role="radiogroup" aria-label="${t('Вариант карточки','Card version')}">
          <label><input type="radio" name="steam-post" value="sky" checked>${t('Синее небо','Blue sky')}</label>
          <label><input type="radio" name="steam-post" value="type">${t('Крупнее текст','Larger type')}</label>
        </div>
        ${sketch(post,t('Карточка','Feed card'),684)}
        ${sketch(archive,t('Карточка','Feed card'),684)}
      </div>
      <div class="steam-wide">
        ${sketch(preview,t('Превью','Preview'),1416)}
        ${sketch(header,t('Шапка статьи','Article header'),1665)}
      </div>
    </div>
  </section>`;
};
