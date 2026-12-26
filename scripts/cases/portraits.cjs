const {esc,num}=require('../layout.cjs');
const frames=require('./frames.cjs');

module.exports=function portraits(ctx) {
  const {brief,blocks,t,image,label}=ctx;
  const {enlarge,tabs,heading}=require('./controls.cjs')(ctx);
  const episodes=blocks.slice(0,3);
  const [first,album,last,wide]=blocks;
  const times=[.6,1.3,2.5,4.5];
  const notes=[
    [t('Круг и лента','Disc and ribbon'),t('Входит портрет','Portrait rises'),t('Снимки станции','Station photos'),t('Вся композиция','Full composition')],
    [t('Полоса заголовка','Title ribbon'),t('Первые снимки','First pictures'),t('Веер фотографий','Photo fan'),t('Вся композиция','Full composition')],
    [t('Цветовое пятно','Spot of colour'),t('Линии маршрута','Route lines'),t('Входит портрет','Portrait rises'),t('Вся композиция','Full composition')]
  ];
  const shelf=tabs(episodes.map((b,i)=>({name:b.title,b,tab:`<span class="dossier-thumb">${image(b.assets[0],false,'(max-width:740px) 25vw, 9vw','')}</span><span class="dossier-no">${num(i+1)}</span><strong>${esc(b.title)}</strong>`})),({b},i)=>{
    const fps=i===2?30:30000/1001;
    return `<div class="dossier-leaf">
      <div class="dossier-film">
        ${frames(ctx,b.assets[0],{fps,count:450,start:181,name:t('Кадр','Frame'),duration:'0:15'})}
        <button type="button" class="dossier-zoom" data-zoom="${esc(b.assets[0].src)}" data-alt="${esc(label(b.assets[0]))}">${t('Рассмотреть коллаж','Enlarge the collage')} ↗</button>
      </div>
      <div class="dossier-note">
        ${heading(b,t('Выпуск','Episode')+' '+num(i+1))}
        <div class="dossier-stops" role="group" aria-label="${t('Выбрать момент','Choose a moment')}">
          ${times.map((s,k)=>`<button type="button" data-portrait-stop="${Math.round(s*30)+1}"><b>${t(String(s).replace('.',','),s)} ${t('с','s')}</b>${notes[i][k]}<span aria-hidden="true">↗</span></button>`).join('')}
        </div>
        ${b===album?`<p class="dossier-privacy">${t('На копии для портфолио записи в документах размыты.','The handwritten records are blurred in the portfolio copy.')}</p>`:''}
      </div>
    </div>`;
  },{kind:'dossier-tabs',name:t('Выбрать выпуск','Choose an episode')});
  const covers=tabs([first,last].map((e,i)=>({name:e.title,a:wide.assets[i],post:{...e.assets[0],video:undefined}})),({a,post})=>`
    <div class="dossier-pair">
      <figure>${enlarge(post,false,'(max-width:720px) 56vw,29vw')}<figcaption>${t('Пост','Post')}</figcaption></figure>
      <figure>${enlarge(a,false,'(max-width:720px) 88vw,58vw')}<figcaption>${t('Анонс','Announcement')}</figcaption></figure>
    </div>`,{kind:'dossier-covers',name:t('Сравнить форматы','Compare formats')});
  return `<article class="dossiers">
    ${brief}
    <section class="dossier-box" aria-label="${t('Заставки','Openers')}">${shelf}</section>
    <p class="dossier-sync">${t('Выберите момент и переключите выпуск. Плеер покажет тот же кадр в следующем ролике.','Pick a moment and switch episodes to compare the same frame in another film.')}</p>
    <section class="dossier-formats">${heading(wide)}${covers}</section>
  </article>`;
};
