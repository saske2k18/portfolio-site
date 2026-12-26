const {esc,num}=require('../layout.cjs');

module.exports=function dictionary(ctx) {
  const {brief,blocks,t,asset,label}=ctx;
  const {heading,enlarge,tabs}=require('./controls.cjs')(ctx);
  const items=blocks.slice(0,-2).map(b=>({name:b.title,b}));
  const [story,formats]=blocks.slice(-2);
  const deck=tabs(items,({b},i)=>{
    const [clue,answer,film]=b.assets;
    return `<section class="lex-card" aria-label="${esc(b.title)}">
      <div class="lex-screen">
        <div data-face="question">${enlarge(clue,i===0)}</div>
        <div data-face="answer" hidden>${enlarge(answer)}</div>
        <div data-face="film" hidden>${asset(film)}</div>
      </div>
      <div class="lex-copy">
        <p class="lex-count">${t('Выпуск','Episode')} ${num(i+1)} / ${num(items.length)}</p>
        <h2>${esc(label(clue))}</h2>
        <p class="lex-solution" hidden>${esc(b.text)}</p>
        <div class="lex-options">
          <button type="button" class="lex-reveal" aria-expanded="false">
            <span>${t('Открыть ответ','Reveal answer')}</span>
            <span hidden>${t('Вернуть вопрос','Show question')}</span>
          </button>
          <button type="button" class="lex-play">${t('Смотреть','Play film')} · 0:${film.seconds}</button>
        </div>
      </div>
    </section>`;
  },{kind:'lex-terms',name:t('Слова из выпусков','Episode index'),loop:true});
  const times=['04.18','05.49','06.50','09.30'];
  const steps=[t('Загадка','Clue'),t('Смена масштаба','Scale change'),t('Новый ракурс','New angle'),t('Определение','Definition')];
  const stills=story.assets.map((a,i)=>`<figure>
    ${enlarge(a,false,'(max-width:760px) 46vw, 23vw')}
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
  return `<article class="lexicon">
    ${brief}
    ${deck}
    <section class="lex-edit">
      ${heading(story,t('Монтаж · «Крокодил»','Editing · Crocodile'))}
      <div class="lex-strip">${stills}</div>
      <p class="lex-credit">${t('Для этой пары я взял иллюстрации из Leonardo. На одинаковом белом круге легче сравнить очертания животного и машины.','For this pair I used illustrations from Leonardo. The same white circle frames each silhouette so the animal and machine are easy to compare.')}</p>
    </section>
    <section class="lex-remount">
      ${heading(formats,t('Адаптация · «Крокодил»','Alternate cuts · Crocodile'))}
      <div class="lex-cuts">${cuts}</div>
    </section>
  </article>`;
};

