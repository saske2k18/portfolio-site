const {esc}=require('../layout.cjs');
const frames=require('./frames.cjs');
const {bins,skyline}=require('./eco-art.cjs');
const captions=require('../../database/eco-captions.json');

module.exports=function eco(ctx){
  const {brief,blocks,t,asset,label,en}=ctx;
  const {tabs,heading,enlarge}=require('./controls.cjs')(ctx);
  const [film,mixed,sorted,plant]=blocks;
  const transcript=[0,4,11,15,19].map((begin,i,list)=>{
    const rows=captions.slice(begin,list[i+1]);
    return `<p>${esc(rows.map(row=>en?row.en:row.text).join(' ').replace(/\s+/g,' '))}</p>`;
  }).join('');
  const routes=[mixed,sorted].map((block,i)=>({block,tab:`${bins(i)}<span>${i?t('Раздельно','Sort waste'):t('В общий бак','One bin')}</span>`}));
  const art=(a,i)=>`<figure>
    ${enlarge(a,false,'(max-width:680px) 90vw, 29vw')}
    <figcaption><span>0${i+1}</span>${esc(label(a))}</figcaption>
  </figure>`;
  const board=tabs(routes,({block})=>`
    <div class="eco-steps">${block.assets.map(art).join('')}</div>
    <div class="eco-copy"><h3>${esc(block.title)}</h3><p>${esc(block.text)}</p></div>`,
    {name:t('Путь отходов в ролике','Two paths in the film'),kind:'eco-switch'});
  const marks=[[0,t('Начало','Start')],[5.5,t('Мусоровоз','The truck')],[22.6,t('Выбор','The choice')],[30,t('В цех','Inside')]];
  return `<article class="eco">
    ${brief}
    <section class="eco-stage" aria-label="${esc(film.title)}">
      <div class="eco-screen" data-cue-player>
        <div class="eco-scenery">${skyline()}${skyline()}</div>
        <div class="eco-premiere">${asset(film.assets[0])}</div>
        <div class="eco-index" role="group" aria-label="${t('Перейти к моменту','Jump to a scene')}">
          ${marks.map(([time,name],i)=>`<button type="button" aria-pressed="${i===0}" data-cue="${time}"><span>00:${String(Math.floor(time)).padStart(2,'0')}</span>${esc(name)}</button>`).join('')}
        </div>
      </div>
      <details class="eco-voice">
        <summary>${t('Закадровый текст','Voice-over transcript')}</summary>
        <div>${transcript}</div>
      </details>
      <p class="eco-caption">${esc(film.text)}</p>
    </section>
    <section class="eco-board">
      <h2 class="study-title">${t('Два пути из одного двора','Two routes from one street')}</h2>
      ${board}
    </section>
    <section class="eco-plant">
      ${heading(plant,t('Переход · 00:30–00:34','Transition · 00:30–00:34'))}
      ${frames(ctx,plant.assets[0],{count:120,fps:30,name:t('Фрагмент без звука · 30 кадров/с','Silent excerpt · 30 fps')})}
    </section>
  </article>`;
};
