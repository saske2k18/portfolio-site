const {esc,num}=require('../layout.cjs');
const sequence=require('./sequence.cjs');

module.exports=function signal(ctx) {
  const {p,e,t,title,blocks,asset}=ctx;
  const {heading,enlarge,tabs,compare}=require('./controls.cjs')(ctx);
  const [cut,a,b,c,rough,suit]=blocks;
  const shots=[a,b,c].map((s,i)=>({
    ...s,
    tab:`<span>00:${num(i*4)} — 00:${num(i*4+4)}</span>${esc([t('Общий','Wide'),t('Средний','Medium'),t('Крупный','Close-up')][i])}`
  }));
  const time=t('Монтаж · 12 секунд','Edit · 12 seconds');
  const panel=(s,i)=>`<div class="signal-board">
    <div><figure>${enlarge(s.assets[0])}<figcaption>${t('Раскадровка','Storyboard')} · ${num(i+1)}</figcaption></figure>
      ${heading(s)}</div>
    ${compare(s.assets[1],s.assets[2],t('Сравнить блокинг и фильм','Compare the blocking and final cut'),36)}
  </div>`;
  return `<article class="signal">
    <header class="signal-opening">
      <div><p class="story-label">${esc(e.context)} · ${p.date}</p><h1>${title}</h1></div>
      <div class="folio-brief"><p>${esc(e.task)}</p><p>${esc(e.role)}</p></div>
    </header>
    <div class="signal-screen">${sequence(ctx,cut.assets[0],cut.cues,{name:time,duration:'00:12'})}</div>
    <section class="signal-studies">
      <h2 class="study-title">${t('Что я задал до генерации','What I set up before generation')}</h2>
      <p>${t('Выберите план и сдвиньте границу на кадре.','Select a shot and drag the divider across the frame.')}</p>
      ${tabs(shots,panel,{name:t('Планы фильма','Shot sizes'),kind:'signal-decisions'})}
    </section>
    <section class="signal-rough">
      ${heading(rough,t('Аниматик · Blender','Animatic · Blender'))}
      ${asset(rough.assets[0])}
    </section>
    <section class="signal-actor">
      ${heading(suit,t('Персонаж','Character'))}
      ${enlarge(suit.assets[0])}
      ${enlarge(suit.assets[1])}
      ${enlarge(suit.assets[2])}
    </section>
  </article>`;
};
