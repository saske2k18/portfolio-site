const {local}=require('../layout.cjs');
module.exports = function antiquity(ctx){
  const {p,label,title,t,blocks,e,lang}=ctx;
  const {art,head,esc,zoom,credit,A}=require('./edition.cjs')(ctx);
  const [hand,back,deck,table]=blocks;
  const groups=p.groups.map(g=>local(g,lang));
  const ranks=t(['Туз','Король','Дама','Валет'],['Ace','King','Queen','Jack']);
  const suits=groups.slice(0,4).map((group,i)=>`<div class="antique-suit">
    <div><h3>${esc(group.name)}</h3><p>${esc(group.note)}</p></div>
    ${deck.assets.slice(i*4,i*4+4).map((a,j)=>`<figure>
      ${zoom(a,'(max-width:850px) 42vw, (max-width:959px) 21vw, 15vw')}<figcaption><span>${ranks[j]}</span>${esc(label(a))}</figcaption>
    </figure>`).join('')}
  </div>`).join('');
  return `<article class="antique editorial">
    <header class="antique-hand bleed inset">
      <div>
        <p>${credit()}</p>
        <h1>${title}</h1>
        <p>${esc(e.task)}</p>
      </div>
      <div class="antique-fan" data-gallery>
        ${[13,10,5,0,9].map((id,i)=>`<div style="--splay:${i-2}">${zoom(A(2,id),'(max-width:850px) 30vw, 16vw',true)}</div>`).join('')}
      </div>
    </header>
    <section class="antique-edge">
      ${head(hand,t('16 карт / 4 масти','16 cards / 4 suits'))}
      <p>${esc(e.role)}</p>
    </section>
    <section class="antique-rome bleed inset">
      ${zoom(A(1),56)}
      ${head(back,t('Римская масть','Roman suit'))}
    </section>
    <section class="antique-atlas" id="suits" data-gallery>
      <div>${head(deck,t('Колода','Deck'))}
        <button type="button" class="antique-full" data-zoom="${esc(A(0).src)}" data-alt="${esc(label(A(0)))}">${t('Все карты на одном листе','All cards on one sheet')} ↗</button>
      </div>
      ${suits}
      <div class="antique-values">
        ${groups.slice(4).map(g=>`<div><h3>${esc(g.name)}</h3><p>${esc(g.note)}</p></div>`).join('')}
      </div>
    </section>
    <section class="antique-table cue-spread">
      ${head(table,t('Анимация партии','Gameplay animation'))}
      ${require('./sequence.cjs')(ctx,A(3),table.assets.slice(1),{name:t('Партия по ходам','Move by move')})}
    </section>
  </article>`;
};
