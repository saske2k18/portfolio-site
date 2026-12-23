const {esc,local}=require('../layout.cjs');
const sequence=require('./sequence.cjs');
module.exports=function antiquity(ctx) {
  const {p,lang,t,blocks,brief,label}=ctx;
  const {heading,enlarge,tabs}=require('./controls.cjs')(ctx);
  const [hand,back,deck,table]=blocks;
  const [movie,...cues]=table.assets;
  const styles=s=>t(...s);
  const rank=[['Туз','Ace'],['Король','King'],['Дама','Queen'],['Валет','Jack']];
  const groups=p.groups.map((g,i)=>({
    ...local(g,lang),
    indices: [0,1,2,3].map(row=>i<4?i*4+row:row*4+i-4)
  }));
  const detail=t('Масть и достоинство','Suit and rank');
  return `<article class="antiquity">
    ${brief}
    <section class="deck-hand">
      <div class="deck-fan">${[14,8,5,0,11].map((id,i)=>`<div style="--splay:${i-2}">${enlarge(deck.assets[id],true,'(max-width:760px) 32vw, 18vw')}</div>`).join('')}</div>
      ${heading(hand)}
    </section>
    <section class="deck-face">
      ${heading(back,t('Римская масть','Roman suit'))}
      ${enlarge(back.assets[0])}
    </section>
    <section class="deck-index">
      <div class="deck-top">${heading(deck,detail)}
        <button type="button" class="deck-list" data-zoom="${esc(hand.assets[0].src)}" data-alt="${esc(label(hand.assets[0]))}">${t('Вся колода','All sixteen cards')} ↗</button>
      </div>
      ${tabs(groups,(group,n)=>`<div class="deck-row">${group.indices.map(id=>{
        const item=deck.assets[id];
        return `<figure>${enlarge(item,false,'(max-width:680px) 43vw, 22vw')}
          <figcaption><small>${esc(n<4?styles(rank[id%4]):groups[Math.floor(id/4)].name)}</small>${esc(label(item))}</figcaption></figure>`;
      }).join('')}</div><p>${esc(group.note)}</p>`,{kind:'deck-groups',name:detail,index:1})}
    </section>
    <section class="deck-game">
      ${heading(table,t('Анимация партии','Play sequence'))}
      ${sequence(ctx,movie,cues)}
    </section>
  </article>`;
};

