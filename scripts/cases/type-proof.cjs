const {local,esc}=require('../layout.cjs');

// Measurements are in Figma frame coordinates, irrespective of export scale.
const widths={social:684,preview:1416,header:1665,story:1080};
const px=n=>n+' px';
const pct=(x,w)=>(100*x/w).toFixed(4)+'%';

module.exports=function typeProof(ctx,other,proof,toggle){
  const {lang,t}=ctx;
  const {heading,tabs,compare,enlarge}=require('./controls.cjs')(ctx);
  const items=[
    ['social',t('Посты','Posts')],['preview',t('Превью','Previews')],
    ['header',t('Шапки','Headers')],['story',t('Сторис','Stories')],
    ['versions',t('Две версии','Two versions')]
  ].map(([layout,name])=>({layout,name}));
  const guide=a=>{
    const [x,y,h]=a.rule, height=a.layout==='story'?1920:552;
    const pos=`--left:${pct(x,widths[a.layout])};--top:${pct(y||0,height)};--base:${pct((y||0)+(h||0),height)}`;
    const text=h?t('Высота ','Height ')+px(h):t('Слой с ','Layer at ')+px(x);
    return `<span class="feed-guides" style="${pos}" aria-hidden="true">${h?'<i></i>':''}<b>${text}</b></span>`;
  };
  const display=({layout})=>{
    if(layout==='versions'){
      const post=proof.assets[0];
      const second={...post,alt:'Без шкафа',altEn:'Without cabinet'};
      return `<div class="press-versions">
        <div class="press-sample">
          ${compare(other.assets[0],second,t('Доля макета со шкафом у путей','Share of the artwork with a trackside cabinet'),48,'(max-width:760px) 90vw, 46vw')}
          <div class="press-register">${guide(post)}</div>
        </div>
        <div><h3>${esc(other.title)}</h3><p>${esc(other.text)}</p></div>
      </div>`;
    }
    const card=layout==='social',story=layout==='story';
    const cols=card?'feed-rules':story?'press-stories':'press-wide';
    const sizes=card?'(max-width:540px) 91vw, (max-width:740px) 44vw, 31vw':story?'(max-width:540px) 68vw, (max-width:950px) 33vw, 21vw':'(max-width:760px) 91vw, 55vw';
    return `<div class="${cols} press-${layout}">
      ${proof.assets.filter(a=>a.layout===layout).map(raw=>{
        const a=local(raw,lang);
        const size=a.point?t('Кегль ','Type size ')+px(a.point):'1665 × 552';
        return `<figure>
          <div class="press-sample">${enlarge(a,false,sizes)}${guide(a)}</div>
          <figcaption>
            <span class="press-spec">${size}</span>
            <h3>${esc(a.subject)}</h3>
            <p>${esc(a.note)}</p>
          </figcaption>
        </figure>`;
      }).join('')}
    </div>`;
  };
  return `<section class="feed-type" id="headline-grid">
    ${heading(proof)}
    <div class="press-tools">
      ${toggle('feed-lines',t('Показать направляющие','Show guides'))}
      ${tabs(items,display,{kind:'press-options',name:t('Заголовок в разных форматах','Headline formats')})}
    </div>
  </section>`;
};
