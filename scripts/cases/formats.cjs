const {esc,urlFor}=require('../layout.cjs');

// X, Y and width in Figma coordinates at the shared 552 px layout height.
// The rocket was registered against the 2x exports. For the anniversary
// the group translations and image boxes are available in the design file.
const drawings={
  'format-space':[[59.48,352.21,1177*1.0027/2],[389.35,374.96,1177*1.1030/2],[839.04,322.245,1177*1.4074/2]],
  'format-opzt':[[-7.2026,205.8398,478],[283.0648,208.4492,618],[849.2905,205.582,571]]
};
const pct=x=>x.toFixed(5)+'%';
function position(anchor,type){
  const column=type==='card'?0:type==='header'?2:1;
  const [offset,y,w]=drawings[anchor][column];
  const width=type==='crop'?684:[684,1416,1665][column];
  const x=type==='crop'?offset-(1416-684)/2:offset;
  // Measure only the portion of the drawing inside the selected window.
  const start=Math.max(0,x),end=Math.min(width,x+w);
  const span=(end-start)/width*100;
  const stats={'train-left':x*100/width,'train-top':y*100/552,'train-width':w*100/width,
    'rule-left':start*100/width,'rule-width':span};
  return {percent:Math.round(span),style:Object.entries(stats).map(([k,v])=>'--'+k+':'+pct(v)).join(';')};
}

module.exports=function formats(ctx,groups){
  const {p,lang,t,image}=ctx;
  const {tabs,enlarge}=require('./controls.cjs')(ctx);
  const items=groups.map(b=>({name:b.title,b,tab:b.anchor?`<span id="${esc(b.anchor)}">${esc(b.title)}</span>`:null}));
  return tabs(items,({b})=>{
    const [post,preview,header,line]=b.assets;
    const caption=(type,w)=>`<figcaption><span>${type}</span><span>${w} × 552</span></figcaption>`;
    const tracing=type=>{
      if(!line)return '';
      const {percent,style}=position(b.anchor,type);
      return `<span class="feed-outline${b.anchor==='format-opzt'?' feed-line-art':''}" style="${style}">
        <span class="feed-ruler">${percent}${t(' % ширины','% of width')}</span>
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
        <div class="feed-reading"><p>${esc(b.text)}${b.trace?`<span class="feed-trace-note"> ${esc(b.trace)}</span>`:''}</p>${standaloneLink}</div>
      </div>`;
  },{kind:'feed-sizes',name:t('Событие','Event'),index:groups.findIndex(b=>b.anchor==='format-space')});
};
