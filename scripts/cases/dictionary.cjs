module.exports = function dictionary(ctx) {
  const {t,blocks,asset,title,label}=ctx;
  const {esc,num,art,cover,head,zoom,credit,role,link}=require('./edition.cjs')(ctx);
  const items=blocks.slice(0,-2);
  const [story,formats]=blocks.slice(-2);
  const deck=items.map((b,i)=>{
    const [clue,answer,film]=b.assets;
    return `<section class="lex-card" id="word-${i+1}" aria-label="${esc(b.title)}" data-gallery>
      <div class="lex-screen">
        <div data-face="question">${zoom(clue,40)}</div>
        <div data-face="answer" hidden>${zoom(answer,40)}</div>
        <div data-face="film" hidden>${asset(film)}</div>
      </div>
      <div class="lex-copy">
        <p class="lex-count">${num(i+1)} &nbsp; / &nbsp; ${esc(b.title)}</p>
        <h2>${esc(label(clue))}</h2>
        <p class="lex-solution" id="answer-${i+1}" aria-live="polite" hidden>${esc(b.text)}</p>
        <div class="lex-options">
          <button type="button" class="lex-reveal" aria-expanded="false" aria-controls="answer-${i+1}">
            <span>${t('Открыть ответ','Reveal answer')}</span>
            <span hidden>${t('К загадке','Back to the clue')}</span>
          </button>
          <button type="button" class="lex-play">${t('Смотреть','Play film')} · 0:${film.seconds}</button>
        </div>
      </div>
    </section>`;
  }).join('');
  const times=['04.18','05.49','06.50','09.30'];
  const steps=[t('Загадка','Clue'),t('Смена масштаба','Scale change'),t('Новый ракурс','New angle'),t('Определение','Definition')];
  const stills=story.assets.map((a,i)=>`<figure>
    ${zoom(a,23)}
    <figcaption><span>${t(times[i].replace('.',','),times[i])} ${t('с','s')}</span>${steps[i]}</figcaption></figure>`).join('');
  const cuts=formats.assets.slice(0,2).map((a,i)=>{
    const frame=formats.assets[i+2];
    return `<figure>
      <div class="film-launch" data-duration="0:${a.seconds}">${asset(a)}</div>
      <figcaption>${i?t('Широкий экран','Wide screen'):t('Сторис','Stories')}
        <button type="button" data-alt="${esc(label(frame))}" data-zoom="${esc(frame.src)}">${t('Увеличить ответ','View answer')} ↗</button>
      </figcaption>
    </figure>`;
  }).join('');
  return `<article class="lexicon editorial">
    <div class="folio-opening">
      <header class="lex-front">
        <div>
          <p>${credit()}</p>
          <h1>${title}</h1>
          ${role()}
        </div>
        ${cover(42)}
      </header>
      <nav class="lex-register" aria-label="${t('Указатель слов','Word index')}">
        ${items.map((b,i)=>`<a href="#word-${i+1}"><b>${num(i+1)}</b> ${esc(b.title)}</a>`).join('')}
      </nav>
    </div>
    ${deck}
    <section class="lex-timing bleed inset" data-gallery>
      ${head(story,t('Внутри выпуска / Крокодил','Inside the episode / Crocodile'))}
      <div>${stills}</div>
    </section>
    <section class="lex-ratio" data-gallery>
      ${head(formats)}
      <div>${cuts}</div>
      ${link('social-motion-collection',t('Другие ролики для ВНИИЖТ','More VNIIZHT films'),'films')}
    </section>
  </article>`;
};
