module.exports = function park(ctx) {
  const {t,title,blocks,e,en}=ctx;
  const {head,esc,zoom,spread,credit,num,A}=require('./edition.cjs')(ctx);
  const [cut,...shots]=blocks;
  const layers=shots.pop();
  const markers=['00:00','00:12','00:18','00:42','00:48'];
  const scene=(s,i)=>`<section class="night-fx" data-gallery>
    <div><p>${num(i+1)} &nbsp; ${esc(s.tag.split('|')[+en])}</p><time>${markers[i]} — ${markers[i+1]}</time></div>
    ${head(s)}
    <div class="night-pair">${spread(s.assets,45,true)}</div>
  </section>`;
  return `<article class="night editorial">
    <header class="night-premiere bleed inset">
      <div>
        <p>${credit()}</p>
        <h1>${title}</h1>
        <p>${esc(e.task)}</p>
        <a href="#first-contact">${t('К фильму','Watch the film')} · 00:48 ↓</a>
      </div>
      <figure>${zoom(A(1,1),50,true)}</figure>
    </header>
    <section class="night-film cue-spread" id="first-contact">
      <div><p>${esc(e.role)}</p><p>${t('Фильм со звуком','Film with sound')}</p></div>
      ${require('./sequence.cjs')(ctx,A(0),cut.cues,{name:cut.title,duration:'00:48'})}
    </section>
    ${shots.slice(0,2).map(scene).join('')}
    <section class="night-stack bleed inset" data-gallery>
      ${head(layers,t('Похищение · 00:14,6','Abduction · 00:14.6'))}
      <div>${spread(layers.assets,30,true)}</div>
    </section>
    ${shots.slice(2).map((s,i)=>scene(s,i+2)).join('')}
  </article>`;
};
