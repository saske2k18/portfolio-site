const edition = require('./edition.cjs');
module.exports=function merchandise(ctx) {
  const {p,t,title}=ctx;
  const {art,zoom,head,spread,role,B,esc,num,link}=edition(ctx);
  const items=k=>B(k).assets;
  const row=(k,from,to,w=30)=>spread(items(k).slice(from,to),w);
  const pl=(k,j=0,w=48)=>zoom(items(k)[j],w);
  const text=(k,tag)=>head(B(k),tag);
  const route=[
    ['stationery',t('Бюро','Stationery')],
    ['tableware',t('На столе','At the table')],
    ['word-for-word',t('Слово за слово','Word for Word')],
    ['objects',t('Предметы','Objects')],
    ['gift-wrap',t('К празднику','Gifts')],
    ['railway-innovations',t('Дайджест','Digest')],
  ];
  const shelf=(name,body,extra='')=>`<div class="shelf shelf-${name} ${extra}" data-gallery>${body}</div>`;
  const stamp=i=>`<div class="gift-stamp"><span>${num(i+1)} </span>${route[i][1]}</div>`;
  const track=`<svg viewBox="0 0 220 70" fill="none" stroke="currentColor" aria-hidden="true">
    <g stroke-width="1.5"><path d="M0 49h54c50 0 49-41 100-41h66M0 61h54c50 0 49-41 100-41h66"/></g>
    <path d="M0 55h54c50 0 49-41 100-41h66" stroke-width="23" stroke-dasharray="2 7"/>
    </svg>`;
  return `<article class="editorial gifts">
    <header class="gift-start bleed">
      <div class="tag-cord" aria-hidden="true"><svg viewBox="0 0 120 170" fill="none" stroke="#ae1b2b" stroke-width="2.6"><path d="M92 -4C124 34 8 52 42 152Q56 177 66 153C71 123 31 113 31 61Q29 18 2 -4"/></svg></div>
      <div class="parcel-tag"><p>${t("ВНИИЖТ","VNIIZhT")} <span>${p.date}</span></p><h1>${title}</h1>${track}</div>
      ${art(items('notebooks')[0],72,true)}
    </header>
    <section class="gift-menu" id="gift-list">
      <div>${role()}</div>
      <nav aria-label="${t('Разделы коллекции','Inside the collection')}">${route.map(([id,name],i)=>`<a href="#${id}"><span>${num(i+1)}</span>${name}</a>`).join('')}</nav>
    </section>
    <section id="stationery" class="gift-dept">
      <div class="chapter-opening">
        ${stamp(0)}
        ${shelf('notes',text('notebooks')+`<div class="notebook-set">${row('notebooks',1,5,21)}</div>`)}
      </div>
      ${shelf('bags',`<div class="bag-pair">${pl('bags',0,58)}${text('bags')}</div><div class="bag-art">${row('bags',1,4,18)}</div><div class="bag-trials">${row('bags',4,6,26)}</div>`)}
      ${shelf('office',text('office')+`<div>${row('office')}</div>`)}
    </section>
    <section id="tableware" class="gift-dept">
      <div class="chapter-opening">
        ${stamp(1)}
        ${shelf('china',text('china')+`<div>${row('china')}</div>`)}
      </div>
      ${shelf('mugs',pl('elbrus',0,54)+text('elbrus')+`<div>${row('elbrus',1,3,44)}</div>`)}
      ${shelf('time',text('clocks')+`<div>${row('clocks')}</div>`)}
      ${shelf('calendar',`<div>${text('desk')}${pl('desk',0,42)}</div><div class="calendar-pages">${row('desk',1,13,16)}</div>`)}
    </section>
    <section id="word-for-word" class="gift-dept gift-game bleed inset">
      <div class="chapter-opening">
        ${stamp(2)}
        ${shelf('game',text('word-for-word')+`<div>${row('word-for-word',0,2,46)}</div><div class="box-spines">${row('word-for-word',2,5,26)}</div>`)}
      </div>
      ${shelf('board',text('board')+`<div>${row('board',0,2,43)}</div>`)}
      ${shelf('rules',text('rules')+`<div>${row('rules',0,4,21)}</div>`)}
    </section>
    <section id="objects" class="gift-dept">
      <div class="chapter-opening">
        ${stamp(3)}
        ${shelf('pin',text('enamel')+`<div>${row('enamel',0,2,44)}</div>`)}
      </div>
      ${shelf('stickers',`<div class="sticker-layout">${text('stickers')}${row('stickers',0,2,24)}</div><div class="die-cut">${row('stickers',2,10,23)}</div>`)}
      ${shelf('storm',text('weather')+`<div>${row('weather')}</div>`)}
      ${shelf('scope',text('scope')+`<div>${row('scope')}</div>`)}
    </section>
    <section id="gift-wrap" class="gift-dept gift-holiday bleed inset">
      <div class="chapter-opening">
        ${stamp(4)}
        ${shelf('ornaments',`<div>${pl('winter-gifts',0,54)}${text('winter-gifts')}</div><div>${row('winter-gifts',1,7,17)}</div>`)}
      </div>
      ${shelf('boxes',`<div>${text('boxes')}${row('boxes',0,3,40)}</div><div class="box-nets">${row('boxes',3,7,23)}</div>`)}
      ${shelf('foil',`<div>${pl('foil',0,44)}${text('foil')}</div><div>${row('foil',1,5,22)}</div>`)}
      ${shelf('lights',text('light')+`<div>${row('light',0,2,44)}</div><div>${row('light',2,12,16)}</div>`)}
    </section>
    <section id="railway-innovations" class="gift-dept">
      <div class="chapter-opening">
        ${stamp(5)}
        ${shelf('digest',`<div>${text('railway-innovations')}${pl('railway-innovations',0,56)}</div><div class="issues">${row('railway-innovations',1,4,28)}</div>`)}
      </div>
      ${shelf('crop',text('crop')+`<div>${row('crop',0,2,23)}</div>`)}
    </section>
    <nav class="gift-colophon"><a href="#gift-list">${t('К разделам','Back to sections')} ↑</a>${link('vniizht-services-catalog',t('Каталог услуг ВНИИЖТ','VNIIZhT service catalogue'))}</nav>
  </article>`;
};
