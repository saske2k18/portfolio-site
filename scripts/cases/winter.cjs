module.exports = function winter(ctx){
  const {t,title,e,blocks}=ctx;
  const {A,head,art,zoom,spread,credit,esc,link}=require('./edition.cjs')(ctx);
  const [town,cards,mail,brand,quiz,globe]=blocks;
  const crystal=`<svg viewBox="-50 -50 100 100" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.4" aria-hidden="true">${Array.from({length:6},(_,i)=>`<path transform="rotate(${i*60})" d="M0 0V-46 M-10-37L0-27L10-37 M-8-24L0-16L8-24 M0-12L10.4-6"/>`).join('')}</svg>`;
  const sets=t(['Полночь','Тёплый свет','Иней'],['Midnight','Warm light','Frost']);
  const card=(name,i)=>`<section class="december-suite bleed inset" data-gallery>
    <div><h3>${name}</h3><p>${esc(cards.notes[i])}</p></div>
    ${zoom(A(1,i),41)}
    <div class="december-wide">${zoom(A(1,3+i),47)}${zoom(A(1,6+i),47)}</div>
  </section>`;
  return `<article class="december editorial">
    <header class="december-stamp bleed inset">
      <div>
        <p>${credit()}</p>
        <h1>${title}</h1>
        <p>${esc(e.task)}</p>
      </div>
      <figure>${art(A(4),45,true)}${crystal}</figure>
    </header>
    <section class="december-view" data-gallery>
      <div class="december-split">${head(town)}<p>${esc(e.role)}</p></div>
      <div class="december-map">${spread([A(0,3),...town.assets.slice(0,3)],46,(_,i)=>i?esc(town.notes[i-1]):t('Осенняя карта. В центре кольца ещё работает фонтан.','The autumn map with the fountain in the middle of the loop.'))}</div>
      ${link('vniizht-website',t('Карта на сайте института','The interactive map on the institute website'))}
    </section>
    <section class="december-post">
      ${head(cards,t('Три цветовые серии','Three colour series'))}
      ${sets.map(card).join('')}
    </section>
    <section class="december-email" data-gallery>
      ${head(mail)}
      <div>${[0,1,2].map(i=>`<figure>${zoom(A(2,i),33)}${zoom(A(2,i+3),33)}<figcaption>${sets[i]}</figcaption></figure>`).join('')}</div>
    </section>
    <section class="december-sign" data-gallery>
      ${head(brand)}
      <div>${spread(brand.assets,21)}</div>
    </section>
    <section id="winter-quiz" class="december-quiz bleed inset" data-gallery>
      <div>${crystal}${head(quiz,t('Новогодняя викторина','New Year quiz'))}</div>
      <div class="december-riddles">
        ${quiz.notes.map((note,i)=>`<figure>${zoom(A(4,i+3),30)}${zoom(A(4,i),30)}<figcaption>${esc(note)}</figcaption></figure>`).join('')}
      </div>
      <h3>${t('Ещё пять вопросов','Five more questions')}</h3>
      <div class="december-extra">${spread(quiz.assets.slice(6,11),29)}</div>
      <h3>${t('Два варианта рамки','Two border designs')}</h3>
      <div class="december-borders">${spread(quiz.assets.slice(11),36)}</div>
    </section>
    <section id="winter-globe" class="december-globe" data-gallery>
      ${head(globe,t('Снежный шар','Snow globe'))}
      <div>${spread(globe.assets,51)}</div>
      ${link('spring-greetings',t('Весенняя серия к 8 Марта','Spring greetings in March'))}
    </section>
  </article>`;
};
