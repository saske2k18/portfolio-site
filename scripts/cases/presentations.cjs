const edition = require('./edition.cjs');
module.exports=function presentations(ctx) {
  const {p,blocks,t,lang,title}=ctx;
  const {cover,zoom,role,esc,num,link}=edition(ctx);
  const count=blocks.reduce((n,b)=>n+b.assets.length,0);
  let page=0;
  const chapter=(b,i)=>{
    const start=page+1;
    const plates=b.assets.map((a,j)=>{
      const numPage=++page;
      const pair=b.section==='revisions' ? (j%2?t('Моя вёрстка','My layout'):t('Исходник','Original')) : b.section==='language' ? (j%2?'EN':'RU') : '';
      return `<figure>${zoom(a,(!j&&b.assets.length%3)?63:36)}<figcaption>${pair?`<span>${pair}</span>`:''}${num(numPage)}</figcaption></figure>`;
    }).join('');
    return `<section class="deck-chapter bleed inset deck-${b.section}" id="slides-${b.section}">
      <header><span>${num(i+1)}<i aria-hidden="true"></i>${num(blocks.length)}</span>
        <h2>${esc(b.title)}</h2>
        <div><p>${esc(b.text)}</p>${b.related?link(b.related,t('К проекту','View project')):''}</div>
      </header>
      <div class="deck-plates deck-n${b.assets.length}">${plates}</div>
    </section>`;
  };
  return `<article class="editorial decks" data-gallery>
    <header class="deck-start bleed">
      <div class="deck-title">
        <p>PowerPoint <span>${p.date}</span></p>
        <h1>${title}</h1>
        <p class="deck-count"><strong>${count}</strong> ${t('слайдов','slides')} <span> / </span> <strong>${blocks.length}</strong> ${t('серий','series')}</p>
      </div>
      ${cover('(max-width:760px) 100vw, 58vw',t('Титул с космонавтом в окружении слайдов о науке и дизайне','An astronaut title slide between slides on science and design'))}
    </header>
    <section class="deck-index" id="contents" aria-label="${t('Содержание','Contents')}">
      <div>${role()}</div>
      <nav style="--rows:${Math.ceil(blocks.length/2)}" aria-label="${t('Серии слайдов','Slide series')}">
        ${blocks.map((b,i)=>`<a href="#slides-${b.section}"><span>${num(i+1)}</span>${esc(b.title)}</a>`).join('')}
      </nav>
    </section>
    ${blocks.map(chapter).join('')}
    <a class="deck-return" href="#contents">${t('К содержанию','Back to contents')} ↑</a>
  </article>`;
};
