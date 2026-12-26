const {local,esc}=require('../layout.cjs');
const frames=require('./frames.cjs');

module.exports=function artboards(ctx,set,films){
  const {lang,t}=ctx;
  const {heading,tabs,enlarge}=require('./controls.cjs')(ctx);
  const items=set.assets.map(asset=>{
    const board=local(asset,lang);
    const tab=board.anchor?`<span id="${esc(board.anchor)}">${esc(board.short)}</span>`:null;
    return {name:board.short,tab,board,movie:films[board.film]};
  });
  return `<section class="motion-boards" id="figma-frames">
    ${heading(set)}
    ${tabs(items,({board,movie})=>{
      const clip={src:movie.poster,alt:movie.title,altEn:movie.title,video:movie.url,width:movie.width,height:movie.height};
      const film=frames(ctx,clip,{
        fps:30000/1001,count:450,start:board.start,
        name:t('Ролик','Film')+' · 0:15',duration:'0:15'
      });
      return `<div class="board-pair">
        <div class="board-note">
          <h3>${esc(board.caption)}</h3>
          <p>${esc(board.note)}</p>
        </div>
        <figure class="board-source">
          ${enlarge(board,false,'(max-width:670px) 90vw, 43vw')}
          <figcaption><span>${t('Макет из Figma','Figma artwork')}</span><span>1368 × 1104</span></figcaption>
        </figure>
        <div class="board-film" data-feed-cues>
          ${film}
          <div class="board-marks" role="group" aria-label="${t('Моменты ролика','Film moments')}">
            ${board.marks.map(([n,tag])=>`<button type="button" data-sign-frame="${n}"><span>${String(n).padStart(3,'0')}</span>${esc(tag)}</button>`).join('')}
          </div>
        </div>
      </div>`;
    },{kind:'board-set',name:t('Сравнить макет и ролик','Compare artwork and film')})}
  </section>`;
};
