module.exports = function district(ctx) {
  const {t,title,blocks,label}=ctx;
  const {head,zoom,art,spread,num,esc,link,role,credit,A,wide}=require('./edition.cjs')(ctx);
  const [whole,door,surfaces,garden,plan,evening]=blocks;
  const [map,...views]=plan.assets;
  const paired=[A(1,1),null,A(3,1),A(2),null,A(3,4)];
  function viewpoint(view,i){
    const edited=paired[i];
    return `<figure data-choice-panel="${i}"${i?' hidden':''}>
      <div class="district-pair">
        <div>${zoom(view,edited?28:55)}<small>Blender</small></div>${edited?`
        <div>${zoom(edited,28)}<small>${t('После обработки','After editing')}</small></div>`:''}
      </div>
      <figcaption><strong>${num(i+1)} &nbsp; ${esc(label(view))}</strong>${esc(t(view.reason,view.reasonEn))}</figcaption>
    </figure>`;
  }
  const topics=[t('Фасад','Façade'),t('Переход','Walkway'),t('Внутренний двор','Courtyard')];
  return `<article class="district editorial">
    <header class="district-title">
      <div><p>${credit()}</p><h1>${title}</h1></div>
      <nav aria-label="${t('Маршрут','Itinerary')}">
        ${[t('Генплан','Site plan'),...topics,t('Вечер','Dusk')].map((s,i)=>`<a href="#site-${i}">${s}</a>`).join('')}
      </nav>
    </header>
    <div class="district-opening bleed">${art(A(5), '100vw', true)}</div>
    <div class="district-copy">${role()}</div>
    <section class="district-scale" id="site-0" data-gallery>
      <div class="district-context">${zoom(A(5,1),60)}${head(whole,t('Территория ВНИИЖТ','VNIIZHT grounds'))}</div>
      <div class="district-contact">${spread(whole.assets,24)}</div>
    </section>
    <section class="district-cameras bleed inset" data-gallery>
      ${head(plan,t('План и ракурсы','Plan and perspectives'))}
      <div class="district-sight" data-options>
        <div class="district-plan" role="group" aria-label="${esc(plan.title)}">
          ${art(map,39)}
          ${views.map((v,i)=>`<button type="button" style="--dx:${v.x}%;--dy:${v.y}%;--direction:${v.bearing}deg;--angle:${v.angle}deg" data-choice="${i}" aria-pressed="${!i}" aria-label="${num(i+1)} · ${esc(label(v))}"><span>${num(i+1)}</span></button>`).join('')}
        </div>
        <div class="district-proof" aria-live="polite">${views.map(viewpoint).join('')}</div>
      </div>
      <p class="district-limit">${t('Точки соответствуют камерам в 3D-сцене. Горизонт за границами участка служит фоном и не передаёт реальное окружение.','The points mark camera positions in the 3D scene. The distant horizon is a backdrop and does not depict the surrounding area.')}</p>
    </section>
    ${[door,surfaces,garden].map((b,i)=>`<section class="district-walk" id="site-${i+1}" data-gallery>
      ${head(b,num(i+1)+' / '+topics[i])}
      <div>${spread(b.assets,56)}</div>
    </section>`).join('')}
    <section class="district-sunset bleed inset" id="site-4" data-gallery>
      ${head(evening,'04 / '+t('После заката','After sunset'))}
      <div>${spread(evening.assets.slice(2),wide,true)}</div>
      ${link('presentation-design',t('«Москва-3» в презентации','Moscow-3 in the slide deck'),'slides-district')}
    </section>
  </article>`;
};
