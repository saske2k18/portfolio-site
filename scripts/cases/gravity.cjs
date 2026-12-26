const {esc}=require('../layout.cjs');
const frames=require('./frames.cjs');

module.exports=function gravity(ctx) {
  const {t,brief,blocks,asset,image}=ctx;
  const {heading}=require('./controls.cjs')(ctx);
  const [orb,ridge,dots]=blocks;
  const cuts=[[56,'Дальний план','Long shot'],[216,'Поверхность','Surface'],[388,'Отлёт','Pullback']];
  const cues=[[62,'Вспышка и волна','Burst and wave'],[226,'След и облако','Trail and cloud'],[400,'Кольцо и узел','Ring and knot']];
  const marks=(list,attribute)=>list.map(([index,ru,en])=>`<button type="button" ${attribute}="${index}">${t(ru,en)}</button>`).join('');
  const planet=`<figure data-frames data-fps="25" data-strip class="orbit-screen">
      <div class="film-launch" data-duration="0:22">${asset(orb.assets[0],true)}</div>
      <div class="orbit-ruler">
        <div class="orbit-rail">
          ${image(orb.assets[1],true,'(max-width:900px) 92vw,61vw')}
          <i aria-hidden="true"></i>
          <input type="range" min="1" max="550" step="1" value="166" aria-label="${t('Выбрать кадр пролёта','Choose a frame in the flyby')}">
        </div>
        <div class="orbit-label"><span>0:00</span><span>${t('Кадр','Frame')} <span data-frame>166</span> / 550</span><span>0:22</span></div>
      </div>
      <figcaption class="orbit-marks">${marks(cuts,'data-frame-to')}</figcaption>
    </figure>`;
  const guide=`<figure class="orbit-terrain">
    <canvas width="920" height="510" role="img" aria-label="${t('Профили горных хребтов по исходной карте высот','Ridge profiles sampled from the original height map')}" data-terrain="${esc(JSON.stringify(ridge.profile))}"></canvas>
    <figcaption>
      <label><span>${t('Плоскость','Flat')}</span><input type="range" value="74" aria-label="${t('Поднять рельеф на схеме','Raise the terrain in the diagram')}"><span>${t('Рельеф','Peaks')}</span></label>
      ${t('Схема по карте высот из проекта. Потяните ползунок, чтобы поднять хребты.','A diagram sampled from the project’s height map. Drag the slider to raise the ridges.')}
    </figcaption>
  </figure>`;
  return `<article class="gravity">
    ${brief}
    <section class="orbit-shot">
      ${planet}
      <div>${heading(orb,'Video Copilot ORB')}
        <p class="orbit-key">${t('Шкала под видео собрана из вертикальной полоски в центре каждого кадра. Нажмите на самый широкий участок, чтобы увидеть планету вблизи.','The strip below the film shows the centre column of each frame. Select its widest point for a close-up of the planet.')}</p>
      </div>
    </section>
    <section class="orbit-hills">
      ${heading(ridge,'Stardust')}
      ${guide}
      <div class="film-launch" data-duration="0:15">${asset(ridge.assets[0])}</div>
    </section>
    <section class="orbit-pair">
      ${heading(dots,'Trapcode Particular / Trapcode Form')}
      <div class="orbit-scenes">
        ${dots.assets.map((a,i)=>frames(ctx,a,{fps:30,count:450,start:i?400:226,name:i?'Form':'Particular',duration:'0:15'})).join('')}
      </div>
      <div class="orbit-duo"><p>${t('Остановить оба ролика в одной точке','Pause both films at the same timecode')}</p>
        <div class="orbit-marks">${marks(cues,'data-align-pair')}</div>
      </div>
    </section>
  </article>`;
};
