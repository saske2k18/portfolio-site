const {esc,urlFor}=require('../layout.cjs');

// Measured from the separate 1177 x 256 drawing against the three 2x exports.
// Column order: source width, placement X, placement Y, scale. The feed crop
// is the middle 1368 pixels of the preview, starting at x = 732.
const placements={
  card:[1368,118.96,704.42,1.0027],
  preview:[2832,778.70,749.92,1.1030],
  header:[3330,1678.08,644.49,1.4074]
};
placements.crop=[1368,placements.preview[1]-732,...placements.preview.slice(2)];

module.exports=function formats(ctx,groups){
  const {p,lang,t,image}=ctx;
  const {tabs,enlarge}=require('./controls.cjs')(ctx);
  const items=groups.map(b=>({name:b.title,b,tab:b.anchor?`<span id="${esc(b.anchor)}">${esc(b.title)}</span>`:null}));
  return tabs(items,({b})=>{
    const [post,preview,header,line]=b.assets;
    const caption=(type,w)=>`<figcaption><span>${type}</span><span>${w} × 552</span></figcaption>`;
    const tracing=type=>{
      if(!line)return '';
      const [width,x,y,scale]=placements[type],span=1177*scale/width*100;
      return `<span class="feed-outline" style="--train-left:${(100*x/width).toFixed(4)}%;--train-top:${(100*y/1104).toFixed(4)}%;--train-width:${span.toFixed(4)}%">
        <span class="feed-ruler">${Math.round(span)}${t(' % ширины','% of width')}</span>
        ${image(line,false,'(max-width:680px) 90vw, 36vw','')}
      </span>`;
    };
    const related=b.to&&(['quality-in-motion','transport-layers'].includes(b.to)?p:{id:'social-motion-collection'});
    const standaloneLink=related?`<a class="feed-other" href="${urlFor(lang,related)}#${esc(b.to)}">${esc(b.compare)} <span aria-hidden="true">↗</span></a>`:'';
    return `<div class="feed-matrix">
        <figure class="feed-compact">
          ${caption(`<span class="feed-card-name">${t('Карточка','Feed card')}</span><span class="feed-crop-name">${t('Центр превью','Centre crop')}</span>`,684)}
          <div class="feed-card">${enlarge(post,false,'(max-width:680px) 90vw, 39vw')}${tracing('card')}</div>
          <div class="feed-crop">${image(preview,false,'(max-width:680px) 186vw, 78vw',t('Центральный фрагмент превью','Centre of the wide preview'))}${tracing('crop')}</div>
        </figure>
        <figure class="feed-preview">
          ${caption(t('Превью','Preview'),1416)}
          <div>${enlarge(preview,false,'(max-width:680px) 92vw, 48vw')}${tracing('preview')}</div>
        </figure>
        <figure class="feed-header">
          ${caption(t('Шапка','Article header'),1665)}
          <div>${enlarge(header,false,'(max-width:680px) 92vw, 48vw')}${tracing('header')}</div>
        </figure>
        <div class="feed-reading"><p>${esc(b.text)}</p>${standaloneLink}</div>
      </div>`;
  },{kind:'feed-sizes',name:t('Событие','Event'),index:groups.findIndex(b=>b.anchor==='format-space')});
};
