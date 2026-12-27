// Shared media primitives. Each project controls its own order, copy and composition.
const {esc, num, urlFor} = require('../layout.cjs');

module.exports = function edition(ctx) {
  const {p, e, lang, label, image, asset, t, blocks} = ctx;
  const wide = '(max-width: 760px) 100vw, min(90vw, 1550px)';
  const art = (item, width = 48, eager = false, alt = label(item)) =>
    image(item, eager, typeof width === 'string' ? width : '(max-width: 730px) 94vw, ' + width + 'vw', alt);
  const cover = (width = wide, alt = '') => art({src:p.coverImage}, width, true, alt);
  const zoom = (a, width = 48, eager = false) => {
    if (a.video) return asset(a, eager);
    const description = label(a);
    return `<button type="button" class="plate" data-zoom="${esc(a.src)}" aria-label="${t('Увеличить', 'Enlarge')} · ${esc(description)}">${art(a,width,eager)}</button>`;
  };
  const film = (a, duration, eager=false) => `<div class="film-launch" data-duration="${esc(duration)}">${asset(a,eager)}</div>`;
  const still = (a, src, ru, en, at) => ({...a,src,video:null,alt:ru,altEn:en,at});
  const spread = (list, width = 40, cap = false) => list.map((a,i) => {
    const note = typeof cap === 'function' ? cap(a,i) : cap ? esc(label(a)) : '';
    return `<figure>${zoom(a,width)}${note?`<figcaption>${note}</figcaption>`:''}</figure>`;
  }).join('');
  const head = (b, tag = '') => `<div class="chapter">${tag?`<span>${esc(tag)}</span>`:''}<h2>${esc(b.title)}</h2>${b.text?`<p>${esc(b.text)}</p>`:''}</div>`;
  const role = () => `<p>${esc(e.task)}</p><p>${esc(e.role)}</p>`;
  const credit = () => esc(e.context)+(p.date?' · '+esc(p.date):'');
  const link = (id,name,anchor='') => `<a class="cross-link" href="${urlFor(lang,{id})}${anchor ? '#'+esc(anchor) : ''}">${esc(name)} <span aria-hidden="true">↗</span></a>`;
  const A = (i,j=0) => blocks[i].assets[j];
  const B = section => blocks.find(b=>b.section===section);
  return {art,cover,zoom,film,still,spread,head,role,credit,wide,A,B,link,esc,num};
};
