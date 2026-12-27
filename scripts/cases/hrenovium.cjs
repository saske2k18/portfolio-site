const edition = require('./edition.cjs');
module.exports=function hrenovium(ctx) {
  const {p,e,action,title,t,blocks}=ctx;
  const {art,cover,head,spread,zoom,esc,role,A}=edition(ctx);
  const tool=i=>`<section class="hr-tool">${zoom(A(i),43)}${head(blocks[i])}</section>`;
  const key=(key,meaning)=>`<div class="hr-shortcut" aria-label="${meaning}">${key.split(' ').map(k=>`<kbd>${k}</kbd>`).join('')}</div>`;
  const camera=(i,keycode)=>`<section class="hr-browser" data-gallery><div>${key(keycode,blocks[i].title)}${head(blocks[i])}</div>${zoom(A(i),61)}</section>`;
  const theme={...blocks[3],text:t('Закладки должны читаться и на снегу, и на тёмных скалах. Значок и подпись я объединил одной подложкой. Её плотность меняется вместе с темой.','A bookmark has to stay legible against both snow and dark rock. The icon and label sit on a shared surface whose opacity changes with the theme.')};
  return `<article class="editorial hr">
    <header class="hr-orbit bleed inset">
      <div class="hr-word">
        <p>${art({src:p.art.brand},'42px',true,'')} Windows &nbsp; / &nbsp; Stable 1.21</p>
        <h1>${title}</h1><p>${t('Браузер для работы с несколькими страницами сразу.','A browser for working across several pages at once.')}</p>
        ${action}
      </div>
      <div class="hr-emblem">${cover(67,t('Медная эмблема HrenOvium между окнами браузера','The copper HrenOvium emblem between browser windows'))}</div>
    </header>
    <div class="hr-brief">${role()}</div>
    <section class="hr-focus" data-gallery>
      <div aria-hidden="true">${art({src:p.art.ribbon},'100vw',false,'')}</div>
      ${zoom(A(0),85)}
      ${head(blocks[0])}
      <div class="hr-library">${zoom(A(0,1),66)}</div>
      <div class="hr-dock">${zoom(A(0,3),64)}</div>
    </section>
    <div class="hr-shifts">
      ${camera(1,'Ctrl Shift Y')}
      ${camera(2,'Esc')}
      ${camera(7,'Ctrl Shift K')}
    </div>
    <section class="hr-paper bleed inset" data-gallery>
      <div class="hr-toolbar">${head(blocks[6])}${zoom(A(6),58)}</div>
      <div class="hr-themes">
        ${head(theme)}
        <div>${spread([A(3),A(3,1)],45,(a,i)=>i?t('Тёмная тема','Dark theme'):t('Светлая тема','Light theme'))}</div>
      </div>
      <div class="hr-menus">
        ${head(blocks[4])}
        <div>${spread(blocks[4].assets,21,(a,i)=>[t('До обновления','Earlier version'),'1.21 · '+t('Тёмная','Dark'),'1.21 · '+t('Светлая','Light')][i])}</div>
      </div>
    </section>
    <section class="hr-workbench" data-gallery>
      <header>${zoom(A(8),28)}${head(blocks[8])}</header>
      <div>${[9,10,11,12,13,14].map(tool).join('')}</div>
    </section>
    <section class="hr-setup bleed inset" data-gallery>
      <div>${head(blocks[5])}${zoom(A(5),48)}</div>
      <div>${zoom(A(15),47)}${head(blocks[15])}</div>
      <div>${head(blocks[16])}${zoom(A(16),35)}</div>
      ${action}
    </section>
  </article>`;
};
