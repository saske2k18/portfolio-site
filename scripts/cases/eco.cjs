const {bins,skyline}=require('./eco-art.cjs');
const captions=require('../../database/eco-captions.json');
module.exports = function eco(ctx){
  const {title,blocks,t,en,e}=ctx;
  const {A,head,film,esc,spread,credit,zoom}=require('./edition.cjs')(ctx);
  const [cut,mixed,sorted,plant,sketch]=blocks;
  const transcript=[0,4,11,15,19].map((begin,i,list)=>{
    const rows=captions.slice(begin,list[i+1]);
    return `<p>${esc(rows.map(row=>en?row.en:row.text).join(' ').replace(/\s+/g,' '))}</p>`;
  }).join('');
  const marks=[[0,t('Начало','Start')],[5.5,t('Мусоровоз','The truck')],[22.6,t('Выбор','The choice')],[30,t('В цех','Inside')]];
  return `<article class="recycle editorial">
    <header class="recycle-town bleed inset">
      <div>
        <p>${credit()}</p>
        <h1>${title}</h1>
        <p>${esc(e.task)}</p>
      </div>
      <figure>${skyline()}${bins(1)}</figure>
    </header>
    <section class="recycle-film" data-cue-player>
      ${film(A(0),'00:48',true)}
      <div class="recycle-stops" role="group" aria-label="${esc(cut.title)}">
        ${marks.map(([time,name],i)=>`<button type="button" aria-pressed="${i===0}" data-cue="${time}"><span>00:${String(Math.floor(time)).padStart(2,'0')}</span>${esc(name)}</button>`).join('')}
      </div>
      <div class="recycle-byline">
        <p>${esc(e.role)}</p>
        <p>${esc(cut.text)} ${t('В плеере есть русские и английские субтитры.','Russian and English captions are available in the player.')}</p>
      </div>
    </section>
    <section class="recycle-sketch" data-gallery>
      ${zoom(sketch.assets[0],'(max-width:740px) 90vw, 36vw')}
      <div>
        ${head(sketch,t('Раскадровка / 00:16–00:22','Storyboard / 00:16–00:22'))}
        <div>${spread(sketch.assets.slice(1),'(max-width:740px) 44vw, 26vw',(_,i)=>i?'00:19':'00:16')}</div>
      </div>
    </section>
    ${[mixed,sorted].map((b,i)=>`<section class="recycle-route bleed inset" data-gallery>
      <div>${bins(i)}${head(b,i?t('Раздельно','Sort waste'):t('В общий бак','One bin'))}</div>
      <div>${spread(b.assets,30,true)}</div>
    </section>`).join('')}
    <section class="recycle-plant">
      ${head(plant,t('Переход / 00:30–00:34','Transition / 00:30–00:34'))}
      ${film(A(3),'00:04')}
    </section>
    <section class="recycle-voice">
      <h2>${t('Закадровый текст','Voice-over transcript')}</h2>
      <div>${transcript}</div>
    </section>
  </article>`;
};
