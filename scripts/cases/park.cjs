const {esc,num}=require('../layout.cjs');
const sequence=require('./sequence.cjs');
module.exports=function park(ctx){
  const {p,e,t,title,blocks,label}=ctx;
  const {enlarge,tabs,heading,compare}=require('./controls.cjs')(ctx);
  const [cut,...rest]=blocks;
  const layers=rest.pop();
  const markers=['00:00','00:12','00:18','00:42','00:48'];
  const shots=rest.map((s,i)=>({...s,tab:`<span>${markers[i]}</span>${esc(label(cut.cues[i]))}`}));
  return `<article class="park">
    <header class="park-brief">
      <div><p class="story-label">${esc(e.context)} · ${p.date}</p><h1>${title}</h1></div>
      <div class="folio-brief"><p>${esc(e.task)}</p><p>${esc(e.role)}</p></div>
    </header>
    <div class="park-cut">${sequence(ctx,cut.assets[0],cut.cues,{name:t('Остановить фильм на эффекте','Pause on an effect'),duration:'00:48'})}</div>
    <section class="park-wipe">
      <h2 class="study-title">${t('Что было в кадре','What the camera saw')}</h2>
      <p>${t('Выберите сцену и сдвиньте границу, чтобы увидеть исходную съёмку.','Choose a scene and move the divider to reveal the original footage.')}</p>
      ${tabs(shots,(shot,i)=>`<div class="park-shot">${compare(...shot.assets,esc(label(cut.cues[i])),35)}${heading(shot,markers[i]+' — '+markers[i+1])}</div>`,{name:t('Сцены','Scenes')})}
    </section>
    <section class="park-layers">
      ${heading(layers,t('Похищение · 00:14.6','Abduction · 00:14.6'))}
      <div>${layers.assets.map((a,i)=>`<figure>${enlarge(a,false,'(max-width:660px) 90vw,29vw')}<figcaption><span>${num(i+1)}</span>${esc(label(a))}</figcaption></figure>`).join('')}</div>
    </section>
  </article>`;
};
