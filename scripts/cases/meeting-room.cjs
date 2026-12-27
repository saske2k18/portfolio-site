module.exports = function meetingRoom(ctx) {
  const {title,t,blocks,e}=ctx;
  const {zoom,spread,head,art,credit,A,esc,num}=require('./edition.cjs')(ctx);
  const [plan,...rest]=blocks;
  const [layout,table,desks]=rest.slice(4);
  const rooms=[t('Переговорная','Meeting room'),t('Гардероб','Cloakroom'),t('Кабинет','Office'),t('Кухня','Kitchenette')];
  const finishes=[t('Свет и фактуры · доработка с ИИ','Lighting and textures · AI finish'),t('Исходный рендер','Original render'),t('Обратный ракурс','Reverse angle')];
  const seats=Array.from({length:5},(_,i)=>`<g transform="translate(${28+i*43} 0)"><rect width="29" height="22" rx="6" y="3"/><rect width="29" height="22" rx="6" y="95"/><rect width="20" height="13" rx="1" x="4.5" y="53.5"/></g>`).join('');
  return `<article class="office editorial">
    <header class="office-front">
      <div>
        <p>${credit()}</p>
        <h1>${title}</h1>
        <p>${esc(e.task)}</p>
        <svg viewBox="0 0 257 120" stroke="currentColor" fill="none" stroke-width="1.5" aria-hidden="true">
          <rect x="14" width="229" y="30" height="60" rx="12"/>${seats}
        </svg>
      </div>
      ${art(A(1),56,true)}
    </header>
    <section class="office-index bleed inset">
      <div>${head({title:plan.title,text:e.role})}
        <nav aria-label="${esc(plan.title)}">${rooms.map((name,i)=>`<a href="#room-${i+1}"><b>${num(i+1)}</b>${name}</a>`).join('')}</nav>
      </div>
      <div class="office-plan">
        ${art(A(0),62)}
        ${rooms.map((name,i)=>`<a href="#room-${i+1}" tabindex="-1" aria-hidden="true">${num(i+1)}</a>`).join('')}
      </div>
    </section>
    ${rest.slice(0,4).map((b,i)=>`<section class="office-room" id="room-${i+1}" data-gallery>
      <div class="office-label">
        <p><b>${num(i+1)}</b> ${rooms[i]}</p>
        ${head(b)}
      </div>
      <figure class="office-wide">${zoom(b.assets[i?0:2],54)}<figcaption>${finishes[i?0:2]}</figcaption></figure>
      <div class="office-pair">${spread([b.assets[1],b.assets[i?2:0]],28,(a,j)=>finishes[j?(i?2:0):1])}</div>
    </section>`).join('')}
    <section class="office-revision bleed inset" data-gallery>
      ${head(layout,t('Сопоставление планов','Comparing floor plans'))}
      <div>${spread(layout.assets,45,true)}</div>
    </section>
    <section class="office-early" data-gallery>
      ${[table,desks].map(b=>`<div>${zoom(b.assets[0])}${head(b)}</div>`).join('')}
    </section>
  </article>`;
};
