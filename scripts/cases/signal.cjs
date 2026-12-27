module.exports = function signal(ctx){
  const {title,t,blocks,e}=ctx;
  const {head,esc,film,credit,spread,A,num}=require('./edition.cjs')(ctx);
  const [cut,a,b,c,rough,suit]=blocks;
  const shots=[t('Общий план','Wide shot'),t('Средний план','Medium shot'),t('Крупный план','Close-up')];
  const phases=[t('Раскадровка','Storyboard'),t('Блокинг в Blender','Blender blocking'),t('Кадр из фильма','Final frame')];
  return `<article class="signal editorial">
    <div class="folio-opening">
      <header class="signal-title">
        <div>
          <p>${credit()}</p>
          <h1>${title}</h1>
        </div>
        <svg viewBox="0 0 161 100" fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="110" cy="50" r="44"/><circle cx="110" cy="50" r="31"/><circle cx="110" cy="50" r="17"/>
          <path d="M1 50H110"/><circle cx="110" cy="50" r="5" fill="currentColor"/>
        </svg>
      </header>
      <div class="signal-premiere">${require('./sequence.cjs')(ctx,A(0),cut.cues,{className:'cue-stack',duration:'00:12',name:t('Три плана / 12 секунд','Three shots / 12 seconds')})}</div>
    </div>
    <section class="signal-intent">
      <div><p>${esc(e.task)}</p><p>${esc(e.role)}</p></div>
      ${head(cut)}
    </section>
    <section class="signal-suit" data-gallery>
      ${head(suit)}
      <div>${spread(suit.assets,44)}</div>
    </section>
    <section class="signal-blocking bleed inset">
      ${head(rough,t('Черновой монтаж','Rough cut'))}
      ${film(A(4),'00:12')}
    </section>
    ${[a,b,c].map((s,i)=>`<section class="signal-board" data-gallery>
      <div class="signal-scene"><p>${shots[i]}</p><time>00:${num(i*4)} — 00:${num(i*4+4)}</time></div>
      <div>${head(s)}
        ${spread(s.assets,53,(_,j)=>phases[j])}
      </div>
    </section>`).join('')}
  </article>`;
};
