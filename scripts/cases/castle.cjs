const {esc,num}=require('../layout.cjs');
const sequence=require('./sequence.cjs');

const glyphs=[
 '<path d="M-8 9L0 -9 8 9Z M-4 3H4"/>',
 '<path d="M0 -10L7 0 0 10 -7 0Z M-6 0H6"/>',
 '<path d="M4 -9A9 9 0 1 0 4 9Q-6 0 4 -9Z"/>',
 '<path d="M0 -10V10 M-8 -3H8 M-8 5H8"/>',
 '<path d="M-10 5Q0 -14 10 5 M-6 5H6 M0 4V10"/>',
 '<path d="M0 -10V9 M-7 0L0 9 7 0 M-4 -5H4"/>',
 '<path d="M-9 0L9 0 M0 -9L0 9 M-6 -6L6 6 M-6 6L6 -6"/>'
];
function ring(i){
  const r=i===0?105:65;
  const key=i===0?'<circle cy="-110" r="10"/><path d="M0 -100V-86"/>':'<path d="M0 -84V-51H11V-56 M0 -65H8"/>';
  return `<g data-ring="${i}" style="--angle:${i===0?-90:135}deg">
   <circle r="${r}" stroke-width="36" stroke="${i===0?'#372a22':'#473325'}"/>
   <circle r="${r+19}" stroke-width="1"/><circle r="${r-19}" stroke-width=".8"/>
   <g stroke-width="3.7">${key}</g>
   ${glyphs.map((shape,k)=>`<g transform="rotate(${(k+1)*45}) translate(0 -${r})">${glyphs[(k+3*i)%7]}</g>`).join('')}
  </g>`;
}
const puzzle=t=>`<aside class="castle-lock" data-lock>
  <div class="lock-face">
    <svg viewBox="-150 -150 300 300" fill="none" stroke="#f4d8a4" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
     <circle r="132" stroke-width=".85"/>
     ${Array.from({length:32},(_,i)=>`<path d="M0 -132v${i%4?3:7}" transform="rotate(${11.25*i})" stroke-width="1"/>`).join('')}
     <path fill="#f3c68a" d="M-7 -146H7L0 -135Z" stroke="none"/>
     ${ring(0)}${ring(1)}
     <circle r="33" stroke-width=".8"/><path class="latch" d="M-9 0V-7A9 9 0 0 1 9 -7V0"/><rect x="-13" width="26" height="19" rx="3"/><path d="M0 7V12"/>
    </svg>
  </div>
  <div class="lock-instructions">
    <span class="study-index">${t('Упрощённая схема для портфолио','Simplified demonstration for this case study')}</span>
    <h3>${t('Соберите ключ','Line up the key')}</h3>
    <p>${t('Поверните кольца так, чтобы круглая головка и зубцы ключа сошлись под верхней меткой. В игре на дисках другие символы.','Turn the rings until the round head and teeth of the key meet below the top marker. The game uses a different set of symbols.')}</p>
    ${[t('Внешнее кольцо','Outer ring'),t('Внутреннее кольцо','Inner ring')].map((name,i)=>`<div class="lock-controls"><span>${name}</span>${[-1,1].map(turn=>`<button type="button" aria-label="${name} · ${turn<0?t('Влево','Left'):t('Вправо','Right')}" data-rotate="${i}" data-amount="${turn}">${turn<0?'↶':'↷'}</button>`).join('')}</div>`).join('')}
    <div class="lock-response"><span data-state role="status">${t('Закрыто','Locked')}</span><button type="button" data-reset>${t('Сбросить','Reset')}</button></div>
  </div>
</aside>`;

module.exports=function castle(ctx) {
  const {p,e,t,title,blocks,image}=ctx;
  const {heading,enlarge}=require('./controls.cjs')(ctx);
  const [map,...rest]=blocks;
  const rooms=rest.slice(0,4);
  const play=(b,i)=>`<section class="castle-clip">${heading(b,t('Прохождение','Walkthrough')+' / '+num(i+1))}
    ${sequence(ctx,b.assets[0],b.cues,{name:t('Перейти к действию','Inspect an action')})}</section>`;
  const points=[[91,67.4],[71.1,52.3],[46.6,51.3],[17.6,48.6]];
  return `<article class="castle">
   <header class="castle-head">
    <div><p class="story-label">${esc(e.context)} · ${p.date}</p><h1>${title}</h1></div>
    <div class="folio-brief"><p>${esc(e.task)}</p><p>${esc(e.role)}</p></div>
   </header>
   <div data-options class="castle-route">
    <div class="castle-legend">
      ${heading(map)}
      <div class="study-choices" role="group" aria-label="${t('Комнаты замка','Castle rooms')}">
        ${rooms.map((room,i)=>`<button type="button" aria-pressed="${i===0}" data-choice="${i}"><span>${4-i}</span>${esc(room.title)}</button>`).join('')}
      </div>
    </div>
    <div class="castle-plan">
      ${image(map.assets[0],true,'(max-width: 930px) 90vw, 56vw')}
      ${points.map(([x,y],i)=>`<button type="button" class="castle-pin" style="left:${x}%;top:${y}%" data-place="${i}" aria-label="${esc(rooms[i].title)}" aria-pressed="${i===0}">${4-i}</button>`).join('')}
    </div>
    <div class="castle-rooms" aria-live="polite">
      ${rooms.map((s,i)=>`<div class="castle-room" data-choice-panel="${i}"${i===0?'':' hidden'}>
       ${enlarge(map.assets[i+1],i===0)}
       <div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>${enlarge(s.assets[0])}</div>
      </div>`).join('')}
    </div>
   </div>
   ${rest.slice(4,6).map(play).join('')}
   ${puzzle(t)}
   ${play(rest[6],2)}
  </article>`;
};
