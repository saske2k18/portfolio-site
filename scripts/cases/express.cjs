module.exports = function express(ctx) {
  const {title,blocks,t,e}=ctx;
  const {A,head,art,cover,esc,zoom,film,spread,credit,link}=require('./edition.cjs')(ctx);
  const [sheet,peel,calendar]=blocks.slice(8);
  const sticker=(b,i)=>`<figure>
    ${zoom(b.assets[0],23)}
    <figcaption><h3>${esc(b.title)}</h3><p>${esc(b.text)}</p></figcaption>
  </figure>`;
  return `<article class="buddy editorial">
    <header class="buddy-hello bleed inset">
      <div>
        <p>${credit()}</p>
        <h1>${title}</h1>
        <p>${esc(e.task)}</p>
      </div>
      <div class="buddy-waves">
        ${art(A(0),41,true)}
        <svg viewBox="0 0 101 93" fill="none" stroke="#ffb356" stroke-width="9" stroke-linecap="round" aria-hidden="true"><path d="M12 47Q19 27 15 9M36 58Q50 29 69 17M51 79L93 62"/></svg>
      </div>
    </header>
    <section class="buddy-reactions" data-gallery>
      ${head({title:t('Восемь ответов для чата','Eight replies for the chat'),text:e.role})}
      <div>${blocks.slice(0,8).map(sticker).join('')}</div>
    </section>
    <section class="buddy-sheet bleed inset" data-gallery>
      <div class="buddy-row">${head(sheet)}${zoom(A(8),57)}</div>
      <div class="buddy-pair">${spread(sheet.assets.slice(1),49,true)}</div>
    </section>
    <section class="buddy-cut buddy-row">
      ${film(A(9),'0:02')}
      ${head(peel)}
    </section>
    <section class="buddy-calendar" data-gallery>
      ${head(calendar,t('«Экспресс НП» / 2026','Express NP / 2026'))}
      <div>${spread(calendar.assets,45)}</div>
      ${link('vniizht-merchandise',t('Другие сувениры ВНИИЖТ','More VNIIZHT merchandise'))}
    </section>
  </article>`;
};
