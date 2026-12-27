module.exports = function proton(ctx) {
  const {t,title,e,blocks}=ctx;
  const {A,head,art,esc,zoom,spread,credit}=require('./edition.cjs')(ctx);
  const [line,demo,poster,symbols]=blocks;
  const labels=[t('Захват','Gripper'),t('Флешка','USB drive'),t('Контакты','Contacts')];
  const board=`<svg viewBox="0 0 310 44" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${Array.from({length:4},(_,i)=>`<path d="M0 ${6+i*7}h${42+i*37}l12 12h74"/><circle cx="${134+i*37}" cy="${18+i*7}" r="3"/>`).join('')}</svg>`;
  return `<article class="plant editorial">
    <header class="plant-focus bleed inset">
      ${art(A(0),'100vw',true)}
      <div>
        <p>${credit()}</p>
        <h1>${title}</h1>
        ${board}
      </div>
    </header>
    <section class="plant-chain" data-gallery>
      <div>
        <div><p>${esc(e.task)}</p><p>${esc(e.role)}</p></div>
        ${head(line)}
      </div>
      ${zoom(A(0,1),90)}
    </section>
    <section class="plant-site cue-spread">
      ${head(demo,t('Демонстрация сайта · 30 секунд','Site walkthrough · 30 seconds'))}
      ${require('./sequence.cjs')(ctx,A(1),demo.assets.slice(1),{name:t('Отдельные планы','Shots from the film'),duration:'0:30'})}
    </section>
    <section class="plant-sheet bleed inset">
      <div>
        ${head(poster,t('Плакат / А4','Poster / A4'))}
        ${require('./chip.cjs')(t)}
      </div>
      ${zoom(A(2),43)}
    </section>
    <section class="plant-icons" data-gallery>
      ${head(symbols,t('Графика на сайте','Website illustrations'))}
      <div class="plant-service">${spread(symbols.assets.slice(0,3),'(max-width:760px) 28vw, 26vw',(_,i)=>labels[i])}</div>
      <div class="plant-shorts">${spread(symbols.assets.slice(3),50,true)}</div>
    </section>
  </article>`;
};
