const {esc}=require('../layout.cjs');

// Measured in the original 1368 × 1108 Figma frames. Only the route overlay
// is an annotation for the portfolio. The supplied cards stay intact.
const layouts=[
  {box:[66,80,1236,968],path:'M167 478 C103 438 169 395 263 382 C367 368 483 373 543 350 C611 322 554 292 450 284 C309 272 177 256 293 232 C329 217 169 222 185 202 Q192 193 239 187',ends:[167,478,239,187]},
  {box:[44,48,1280,1012],path:'M131 250 C90 317 191 364 334 361 C479 361 591 305 545 248',ends:[131,250,545,248]},
  {box:[44,48,1280,1012],path:'M36 356 C89 346 135 312 195 316 L346 316 C464 306 504 350 532 337 S567 307 613 302',ends:[36,356,613,302]}
];
function rail({path,ends:[x,y,u,v]}) {
  return `<svg aria-hidden="true" viewBox="0 0 684 554" fill="none" stroke="#132e59" stroke-width="8" stroke-linecap="round">
    <rect x="10" y="10" width="664" height="534" rx="38" fill="#061837" opacity=".46" stroke="none"/>
    <path d="${path}"/><path d="${path}" pathLength="1" stroke="#ffdb72" stroke-width="4"/>
    <g fill="#fff" stroke-width="3"><circle cx="${x}" cy="${y}" r="6"/><circle cx="${u}" cy="${v}" r="6"/></g>
  </svg>`;
}
module.exports=function winterQuiz(ctx,quiz) {
  const {t}=ctx;
  const {enlarge,tabs,heading}=require('./controls.cjs')(ctx);
  const a=quiz.assets;
  const sizes='(max-width: 860px) 90vw, 48vw';
  const names=[t('Маяк','Lighthouse'),t('Планета','Globe'),t('Гармошка','Foldout')];
  const choices=tabs(names.map(name=>({name})),(_,i)=>{
    const layout=layouts[i];
    const [x,y,w,h]=layout.box;
    const frameNote=i===0
      ? t('Между рисунком и рамкой я оставил тёмный кант. Внизу на белой плашке стоит тонкая подпись.','A navy margin separates the drawing from the frame. The name sits in a lighter weight on a white panel below.')
      : t('Рисунок доходит до белой линии. Я поднял плашку на 11 пикселей и выбрал жирное начертание. Номер остался на месте.','The drawing reaches the white border. I moved the white panel up 11 pixels and set the name in bold. The number stayed in place.');
    const inset=`--left:${100*x/1368}%;--top:${100*y/1108}%;--w:${100*w/1368}%;--h:${100*h/1108}%`;
    return `<figure class="quiz-plate" style="${inset}">
        <div class="quiz-card">${enlarge(a[i],false,sizes)}</div>
        <div class="quiz-ink" hidden>${enlarge(a[i+3],false,sizes)}</div>
        <div class="quiz-frame" hidden>
          ${enlarge(a[i===0?11:12],false,sizes)}
          <div class="quiz-mark">
            <span>${t('Окно иллюстрации','Image area')}</span>
            <strong>${w} × ${h}</strong>
            <small>RussianRail G Pro<br>Extended${i?' Bold':''}</small>
          </div>
        </div>
        <div class="quiz-trace" hidden>${rail(layout)}</div>
      </figure>
      <p class="quiz-note"><span class="quiz-desc">${esc(quiz.notes[i])}</span><span class="quiz-font" hidden>${frameNote}</span></p>
      <div class="quiz-measure">
        <span data-view="card">${t('Карточка','Card')} · 1368 × 1108</span>
        <span data-view="art" hidden>${t('Окно иллюстрации','Image area')} · ${w} × ${h}</span>
        <span data-view="frame" hidden>${t('Ширина плашки','Name panel width')} · 414 px</span>
        <span data-view="line" hidden>${t('Схема пути для разбора','Route overlay for this study')}</span>
      </div>`;
  },{kind:'quiz-choices',name:t('Подсказки к третьему вопросу','Clues for question three')});
  const modes=[['card',t('Карточка','Card')],['art',t('Рисунок','Art')],['frame',t('Рамка','Frame')],['line',t('Путь','Track')]];
  const strip=[6,7,0,8,9,10].map(i=>enlarge(a[i],false,'(max-width: 740px) 29vw, 14vw')).join('');
  return `<section class="frost-quiz" id="winter-quiz" tabindex="-1">
    <div class="quiz-desk">
      ${heading(quiz,t('Новогодняя викторина / Вопрос 3','New Year quiz / Question 3'))}
      ${choices}
      <div class="quiz-modes" role="group" aria-label="${t('Слои карточки и схема пути','Card layers and route diagram')}">
        ${modes.map(([mode,name])=>`<button type="button" data-quiz-mode="${mode}" aria-pressed="${mode==='card'}">${name}</button>`).join('')}
      </div>
    </div>
    <div class="quiz-set">
      <div class="quiz-credit">
        <h3>${t('Шесть вопросов','Six questions')}</h3>
        <p>${t('Иллюстрации созданы в ChatGPT. В Figma я собрал рамку с двумя белыми полями. Номер вопроса сверху и подпись ВНИИЖТ внизу одинаково хорошо видны на фоне тёмного неба и снега.','The illustrations were generated in ChatGPT. In Figma I built a frame with two white panels. The question number at the top and the VNIIZHT name at the foot stay legible against dark skies and snow.')}</p>
      </div>
      <div class="quiz-strip">${strip}</div>
    </div>
  </section>`;
};
