const {esc,num,urlFor}=require('../layout.cjs');
module.exports=function express(ctx) {
  const {brief,blocks,t,lang,label,image,asset}=ctx;
  const {heading,enlarge,tabs}=require('./controls.cjs')(ctx);
  const items=blocks.slice(0,-3);
  const [sheet,edge,calendar]=blocks.slice(-3);
  const replies=items.map((b,i)=>{
    const a=b.assets[0];
    return `<div class="express-panel" data-choice-panel="${i}"${i?' hidden':''}>
      <div class="express-sticker">${enlarge(a,!i,'(max-width:740px) 65vw, 35vw')}</div>
      <div class="express-reason">
        <p class="express-index">${num(i+1)} / ${num(items.length)}</p>
        <h2>${esc(b.title)}</h2>
        <p>${esc(b.text)}</p>
      </div>
    </div>`;
  }).join('');
  const keys=items.map((b,i)=>`<button type="button" aria-pressed="${!i}" data-choice="${i}" aria-label="${esc(label(b.assets[0]))}">${image(b.assets[0],false,'84px','')}</button>`).join('');
  const printNames=[t('Весь лист','Full sheet'),t('Линии реза','Cut lines'),t('По контуру','Contour studies')];
  const print=tabs(sheet.assets.map((a,i)=>({a,name:printNames[i]})),({a})=>`<figure>
    ${enlarge(a,false,'(max-width:800px) 90vw, 65vw')}<figcaption>${esc(label(a))}</figcaption></figure>`,{kind:'express-layout',name:sheet.title});
  const cal=tabs(calendar.assets.map((a,i)=>({a,name:i?t('Январь','January'):t('Обложка','Cover')})),({a})=>enlarge(a),{kind:'express-calendar',name:calendar.title});
  const gift=urlFor(lang,{id:'vniizht-merchandise'});
  return `<article class="express">
    ${brief}
    <section class="express-tray" data-options aria-label="${t('Реакции в чате','Chat reactions')}">
      <div class="express-frame">
        <div class="express-preview" aria-live="polite">${replies}</div>
        <div class="express-tools">
          <button type="button" aria-pressed="false" data-small>${t('Размер 96 px','At 96 px')}</button>
          <button type="button" aria-pressed="false" data-night>${t('Тёмный фон','Dark background')}</button>
        </div>
      </div>
      <div class="express-picker" role="group" aria-label="${t('Выберите стикер','Choose a sticker')}">${keys}</div>
    </section>
    <section class="express-proof">
      ${heading(sheet,t('Печать · 01','Print · 01'))}
      ${print}
    </section>
    <section class="express-peel">
      <div>${heading(edge,t('Высечка · 02','Cut line · 02'))}</div>
      <figure class="frame-reader" data-frames data-fps="24">
        <div class="film-launch" data-duration="0:02">${asset(edge.assets[0])}</div>
        <div class="frame-scrub">
          <button type="button" data-jump="-1" aria-label="${t('Опустить край','Lower edge')}">−</button>
          <input type="range" min="1" max="48" value="32" aria-label="${t('Приподнять край наклейки','Lift the sticker edge')}">
          <button type="button" data-jump="1" aria-label="${t('Поднять край','Raise edge')}">+</button>
        </div>
        <figcaption>${t('3D-визуализация по контуру реза','3D visualisation from the cut path')}<span hidden data-frame>032</span></figcaption>
      </figure>
    </section>
    <section class="express-print">
      <div>${heading(calendar,t('Календарь · 03','Calendar · 03'))}
        <a href="${gift}">${t('Другие сувениры ВНИИЖТ','More VNIIZHT merchandise')} ↗</a>
      </div>
      ${cal}
    </section>
  </article>`;
};

