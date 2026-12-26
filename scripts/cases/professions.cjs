const {local,esc,urlFor}=require('../layout.cjs');

// The annotations use half-size coordinates from the two 1368 × 1104 prints.
const cab=`<path d="M398 297 C456 278 520 248 551 170 S627 50 687 46"/>
  <path class="route-key" d="M410 319 C494 290 535 251 556 199 S620 83 687 68"/>
  <path d="M405 344 C486 320 545 273 570 212 S638 105 687 92"/>
  <circle cx="622" cy="111" r="13"/>`;
const dials=`<path class="route-key" d="M341 209a160 139 0 1 1 0 278a160 139 0 1 1 0-278"/>
  <path d="M202 279 480 418 M202 418 480 279 M341 209V487"/>
  ${[[202,279],[341,209],[480,279],[480,418],[341,487],[202,418]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8"/>`).join('')}
  <circle class="route-origin" cx="341" cy="348" r="15"/>`;

module.exports=function routes(ctx,b,toggle){
  const {lang,t,label}=ctx;
  const {enlarge,heading}=require('./controls.cjs')(ctx);
  return `<section class="feed-routes" id="two-professions">
    ${heading(b)}
    ${toggle('feed-paths',t('Показать линии композиции','Show composition lines'))}
    <div class="feed-pair">
      ${b.assets.map((a,i)=>`<figure>
        <div class="feed-marked">
          ${enlarge(a,false,'(max-width:700px) 92vw, 43vw')}
          <svg viewBox="0 0 684 552" aria-hidden="true">
            ${i?dials:cab}
          </svg>
        </div>
        <figcaption>
          <h3>${esc(label(a))}</h3>
          <p>${esc(local(a,lang).note)}</p>${i===1?`<a href="${urlFor(lang,{id:'social-motion-collection'})}#metrology-in-motion">${t('Посмотреть движение приборов','See the instruments in motion')} <span aria-hidden="true">↗</span></a>`:''}
        </figcaption>
      </figure>`).join('')}
    </div>
  </section>`;
};
