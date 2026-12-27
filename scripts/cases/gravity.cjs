module.exports = function gravity(ctx) {
  const {title,t,blocks,e}=ctx;
  const {A,head,film,zoom,cover,esc,credit}=require('./edition.cjs')(ctx);
  const [orb,ridge,dots]=blocks;
  const cuts=[[56,'Дальний план','Long shot'],[216,'Поверхность','Surface'],[388,'Отлёт','Pullback']];
  return `<article class="gravity editorial">
    <header class="gravity-cover bleed inset">
      ${cover('100vw')}
      <div>
        <p>${credit()}</p>
        <h1>${title}</h1>
        <p>${esc(e.task)}</p>
      </div>
    </header>
    <section class="gravity-orb" data-cue-player>
      <div class="gravity-caption">
        ${head(orb,'Video Copilot ORB / 22 '+t('с','s'))}
        <p>${esc(e.role)}</p>
      </div>
      ${film(A(0),'0:22')}
      <figure class="gravity-section">
        ${zoom(A(0,1),90)}
        <figcaption>${t('Каждая полоска — вертикальный срез по центру кадра. За 22 секунды их набирается 550. Самый широкий участок совпадает с пролётом у поверхности.','Each strip shows the centre column of one frame. It takes 550 strips to cover 22 seconds. The widest part is the pass closest to the surface.')}</figcaption>
        <div role="group" aria-label="${t('Планы пролёта','Flyby shots')}">
          ${cuts.map(([n,ru,en])=>`<button type="button" aria-pressed="false" data-cue="${(n-.5)/25}">${t(ru,en)}<span>${String(n).padStart(3,'0')}</span></button>`).join('')}
        </div>
      </figure>
    </section>
    <section class="gravity-rise bleed inset">
      ${head(ridge,t('Рельеф / 15 с','Terrain / 15 s'))}
      <figure>
        <canvas width="920" height="510" role="img" aria-label="${t('Профили горных хребтов','Ridge profiles')}" data-terrain="${esc(JSON.stringify(ridge.profile))}"></canvas>
        <figcaption>${t('Разрезы исходной карты высот','Cross sections from the source height map')}</figcaption>
      </figure>
      ${film(A(1),'0:15')}
    </section>
    <section class="gravity-pair">
      ${head(dots,t('Два этюда / По 15 с','Two studies / 15 s each'))}
      <div>${dots.assets.map(a=>film(a,'0:15')).join('')}</div>
    </section>
  </article>`;
};
