module.exports = function spring(ctx) {
  const {title,blocks,t,label,e}=ctx;
  const {art,head,spread,zoom,esc,link,still,A}=require('./edition.cjs')(ctx);
  const [desk,cards,sheets,boards,film,brand,town]=blocks;
  const back=A(1,3);
  const stamp=`<svg viewBox="-50 -50 100 100" aria-hidden="true">${Array.from({length:8},(_,i)=>`<ellipse fill="#e5574c" rx="12" ry="23" cy="-25" transform="rotate(${i*45})"/>`).join('')}<circle r="13" fill="#ffd491"/></svg>`;
  const front=(a,i)=>`<figure>
    <button class="spring-postcard" type="button" data-post-turn aria-pressed="false" aria-label="${t('Перевернуть','Turn over')} · ${esc(label(a))}">
      <span>${art(a,30)}${art(back,30,false,'')}</span>
      <span>${t('Перевернуть','Turn over')} ↻</span>
    </button>
    <figcaption>${esc(cards.notes[i])}</figcaption>
  </figure>`;
  const stops=[[26,'Надпись','Lettering'],[68,'Восьмёрка','Eight'],[162,'Цветы','Flowers']].map(([n,ru,en])=>still(A(4),A(4).stills[n],ru,en,(n-.5)*1001/30000));
  return `<article class="spring editorial">
    <header class="spring-envelope bleed inset">
      <div>
        ${stamp}
        <p>${esc(e.context)} &nbsp;·&nbsp; ${esc(desk.title)}</p>
        <h1>${title}</h1>
        <p>${esc(e.task)}</p>
      </div>
      ${art(A(0),61,true)}
    </header>
    <section class="spring-edition" id="spring-post">
      <div>${head(cards)}<p>${esc(e.role)}</p></div>
      <div class="spring-series">${cards.assets.slice(0,3).map(front).join('')}</div>
    </section>
    <section class="spring-print bleed inset" id="spring-sheets" data-gallery>
      <div><figure>${zoom(back,31)}<figcaption>${esc(cards.reverse)}</figcaption></figure>${head(sheets,t('Печать / А4','Print / A4'))}</div>
      ${spread(sheets.assets,29,(a,i)=>esc(sheets.notes[i]))}
    </section>
    <section class="spring-page" id="spring-formats" data-gallery>
      ${head(boards,t('Лента и сайт','Social feed and website'))}
      <div class="spring-preview">${spread(boards.assets.slice(0,2),42)}</div>
      ${boards.notes.map((note,i)=>`<div class="spring-layout">${spread(boards.assets.slice(2+2*i,4+2*i),46)}<p>${esc(note)}</p></div>`).join('')}
    </section>
    <section class="spring-video bleed inset" id="spring-motion">
      ${head(film,t('Три версии / 14 секунд','Three cuts / 14 seconds'))}
      ${require('./sequence.cjs')(ctx,A(4),stops,{className:'cue-stack',name:t('Появление элементов','The order of the elements'),duration:'0:14'})}
    </section>
    <section class="spring-avatars" id="spring-mark" data-gallery>
      ${head(brand)}
      ${spread(brand.assets,23)}
    </section>
    <section class="spring-city" id="spring-square" data-gallery>
      ${head(town)}
      <div>${spread([A(6,0),A(6,2),A(6,1)],70,true)}</div>
      ${link('winter-identity',t('Зимнее оформление ВНИИЖТ','The winter identity for VNIIZHT'))}
    </section>
  </article>`;
};
