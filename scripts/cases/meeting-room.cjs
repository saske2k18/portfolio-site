const {esc,num}=require('../layout.cjs');

module.exports=function meetingRoom(ctx) {
  const {brief,blocks,t,image}=ctx;
  const {heading,enlarge,compare,tabs}=require('./controls.cjs')(ctx);
  const [plan,...rest]=blocks;
  const [layout,table,desks]=rest.slice(4);
  const names=[t('Переговорная','Meeting room'),t('Гардероб','Cloakroom'),t('Кабинет','Office'),t('Кухня','Kitchenette')];
  const cameraNames=[t('Обработка ИИ','AI finish'),t('Оригинал','Original'),t('С другой стороны','Reverse angle')];
  const views=rest.slice(0,4);
  const shot=(b,i)=>tabs(b.assets.map((a,j)=>({a,name:cameraNames[j]})),({a},j)=>
    enlarge(a,i===0&&j===0,'(max-width:980px) 91vw, 58vw'),
    {kind:'room-lens',name:names[i]+' · '+t('вид','view')});
  const capture=(b,tag)=>`<figure>
    ${enlarge(b.assets[0],false,'(max-width:760px) 91vw, 44vw')}
    <figcaption>${heading(b,tag)}</figcaption>
  </figure>`;
  return `<article class="office">
    ${brief}
    <section class="room-viewer" data-options aria-label="${esc(plan.title)}">
      <div class="room-board">
        <p>${esc(plan.text)}</p>
        <div class="room-keys" role="group" aria-label="${esc(plan.title)}">
          ${image(plan.assets[0],true,'(max-width:980px) 91vw, 31vw')}
          ${names.map((name,i)=>`<button type="button" data-choice="${i}" aria-pressed="${i===0}">
            <span aria-hidden="true">${num(i+1)}</span><small aria-hidden="true">${num(i+1)}</small>${name}
          </button>`).join('')}
        </div>
      </div>
      ${views.map((b,i)=>`<div class="room-entry" data-choice-panel="${i}"${i?' hidden':''}>
        ${shot(b,i)}
        <div class="room-copy" aria-live="polite">${heading(b)}</div>
      </div>`).join('')}
      <p class="room-credit">${t('В первом кадре каждой зоны свет и фактуры доработаны с ИИ. Рядом два исходных рендера.','The first view of each area uses AI to refine lighting and textures. The two other views are the original renders.')}</p>
    </section>
    <section class="room-test">
      ${heading(layout,t('Сравнение планировок','Layout study'))}
      <div class="room-section">
        ${compare(...layout.assets,t('Доля варианта А','Proportion of layout A'),60)}
      </div>
    </section>
    <section class="room-early" aria-label="${t('Первая расстановка','First layout')}">
      ${capture(table,t('А / Переговорная','A / Meeting room'))}
      ${capture(desks,t('А / Рабочие места','A / Desks'))}
    </section>
  </article>`;
};

