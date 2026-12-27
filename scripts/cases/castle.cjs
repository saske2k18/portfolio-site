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
const puzzle=t=>`<section class="castle-lock" id="lock" data-lock>
  <div class="lock-face">
    <svg viewBox="-150 -150 300 300" fill="none" stroke="#f4d8a4" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
     <circle r="132" stroke-width=".85"/>
     ${Array.from({length:32},(_,i)=>`<path d="M0 -132v${i%4?3:7}" transform="rotate(${11.25*i})" stroke-width="1"/>`).join('')}
     <path fill="#f3c68a" d="M-7 -146H7L0 -135Z" stroke="none"/>
     ${ring(0)}${ring(1)}
     <circle r="33" stroke-width=".8"/><path class="latch" d="M-9 0V-7A9 9 0 0 1 9 -7V0"/><rect x="-13" width="26" height="19" rx="3"/><path d="M0 7V12"/>
    </svg>
    ${[t('Повернуть внешнее кольцо','Turn the outer ring'),t('Повернуть внутреннее кольцо','Turn the inner ring')].map((name,i)=>`<button type="button" class="lock-dial" data-rotate="${i}" aria-label="${name}"></button>`).join('')}
  </div>
  <div class="lock-instructions">
    <span class="study-index">${t('Упрощённая схема для портфолио','Simplified demonstration for this case study')}</span>
    <h2>${t('Соберите ключ','Line up the key')}</h2>
    <p>${t('Нажимайте прямо на кольца. Совместите головку ключа с зубцами под верхней меткой. В игре на дисках другие символы.','Tap the rings to line up the bow and the teeth of the key under the top marker. The game uses a different set of symbols.')}</p>
    <div class="lock-response"><span data-state role="status">${t('Закрыто','Locked')}</span><button type="button" data-reset>${t('Сбросить','Reset')}</button></div>
  </div>
</section>`;

module.exports=function castle(ctx) {
  const {p,e,t,title,blocks,image}=ctx;
  const {zoom}=require('./edition.cjs')(ctx);
  const {heading,enlarge}=require('./controls.cjs')(ctx);
  const [map,...rest]=blocks;
  const rooms=rest.slice(0,4);
  const play=(b,i)=>`<section class="castle-clip cue-spread">${heading(b,t('Прохождение','Walkthrough')+' / '+num(i+1))}
    ${sequence(ctx,b.assets[0],b.cues,{name:t('Перейти к действию','Inspect an action')})}</section>`;
  const points=[[86.4,68],[70,51.4],[43.8,48],[20.6,46.6]];
  return `<article class="castle">
   <header class="castle-head bleed inset">
    <div class="castle-cover">${image({src:p.coverImage,alt:'Ключ и диск с символами на плане замка',altEn:'Key and cipher rings over a map of the castle'},true,'(max-width:760px) 100vw, 72vw')}</div>
    <div class="castle-name">
      <p>${esc(e.context)} · ${p.date}</p>
      <h1>${title}</h1>
      <a href="#lock">${t('К головоломке','Try the puzzle')} ↓</a>
    </div>
   </header>
   <div class="castle-prologue"><p>${esc(e.task)}</p><p>${esc(e.role)}</p></div>
   <div data-options class="castle-route">
    <div class="castle-legend">
      ${heading(map)}
      <div class="study-choices" role="group" aria-label="${t('Комнаты замка','Castle rooms')}">
        ${rooms.map((room,i)=>`<button type="button" aria-pressed="${i===0}" data-choice="${i}"><span>${i+1}</span>${esc(room.title)}</button>`).join('')}
      </div>
    </div>
    <div class="castle-plan">
      ${zoom(map.assets[0],'(max-width: 930px) 90vw, 43vw')}
      <svg class="castle-trail" aria-hidden="true" viewBox="0 0 1000 500">
        <path d="M864 340V267Q864 257 854 257H585L580 240H443L373 233H206" fill="none" stroke="currentColor" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>
      </svg>
      ${points.map(([x,y],i)=>`<button type="button" class="castle-pin" style="left:${x}%;top:${y}%" data-place="${i}" aria-label="${esc(rooms[i].title)}" aria-pressed="${i===0}">${i+1}</button>`).join('')}
    </div>
    <div class="castle-rooms" aria-live="polite">
      ${rooms.map((s,i)=>`<div class="castle-room" data-gallery data-choice-panel="${i}"${i===0?'':' hidden'}>
       ${enlarge(map.assets[i+1])}
       <div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>${enlarge(s.assets[0])}</div>
      </div>`).join('')}
    </div>
   </div>
   ${rest.slice(4,6).map(play).join('')}
   ${puzzle(t)}
   ${play(rest[6],2)}
  </article>`;
};
