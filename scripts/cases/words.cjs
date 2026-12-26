const {esc}=require('../layout.cjs');

// The print artwork has a 15×15 grid starting below the coordinate labels.
// Store one quadrant only. Reflect the centres across the two middle axes.
function spotlight(cells) {
  if(!cells)return '';
  const holes=new Set();
  for(const [x,y] of cells)for(const col of [x,14-x])for(const row of [y,14-y]){
    const left=(24.06+56.41*col).toFixed(2),top=(46.06+51.54*row).toFixed(2);
    holes.add(`M${left} ${top}h56.41v51.54h-56.41Z`);
  }
  return `<svg class="word-mask" aria-hidden="true" viewBox="0 0 918.4 975.1" preserveAspectRatio="none">
    <path fill-rule="evenodd" d="M0 0H919V976H0Z${Array.from(holes).join('')}"/>
  </svg>`;
}

module.exports=function words(ctx) {
  const {p,e,blocks,image,t,label,en}=ctx;
  const {tabs,heading,picture,enlarge}=require('./controls.cjs')(ctx);
  const [colours,edge,field,book]=blocks;
  const [lid,rim,side]=edge.assets;
  const [board,reverse]=field.assets;
  const variants=[
    {name:t('Светлая','Ivory'),note:t('На светлой коробке края фишек почти сливаются с фоном. Первыми читаются чёрные буквы и красное «ЗА».','On ivory, the tiles almost blend into the box. The black lettering and the red pair in the middle stand out first.')},
    {name:t('Тёмная','Navy'),note:t('На тёмной крышке видна форма каждой фишки. Даже издалека название выглядит как ход на игровом поле.','Against navy, each tile has a clear silhouette. Even from across the table the title looks like a move on the board.')}
  ];
  const choices=[
    {name:t('Всё поле','All squares'),note:t('Выберите бонус, чтобы найти его на поле. Нажмите на само поле, чтобы рассмотреть все 225 клеток.','Pick a bonus to locate it on the board. Select the board to inspect all 225 squares.')},
    {name:t('Буква ×2','Letter ×2'),cells:[[3,0],[6,2],[0,3],[7,3],[2,6],[6,6],[3,7]],note:t('На белых клетках удваивается одна буква. Тёмная надпись отделяет их от серых клеток с рисунком.','White squares double a single letter. Black type separates them from grey squares with line drawings.')},
    {name:t('Буква ×3','Letter ×3'),cells:[[5,1],[1,5],[5,5]],note:t('Красный указывает на тройную цену буквы. Такие клетки стоят в глубине поля и хорошо видны среди серых.','Red marks the triple letter bonus. The colour draws the eye to these squares inside the grid.')},
    {name:t('Слово ×2','Word ×2'),cells:[[1,1],[2,2],[3,3],[4,4]],note:t('Тёмно-синие клетки удваивают всё слово. Их диагонали ведут от углов к центру.','The dark blue squares double the whole word. Their diagonals lead from the corners towards the centre.')},
    {name:t('Слово ×3','Word ×3'),cells:[[0,0],[7,0],[0,7]],note:t('Тройная цена слова встречается только по краям. Текст на сером фоне уточняет множитель, даже если оттенки трудно различить.','Triple word scores sit on the outer edges. Each square spells out its value, so the bonus can be read even if colours look alike.')},
    {name:t('Оборот','Reverse'),reverse:true,note:t('На обороте я сохранил три строки названия, а поезд и колесо разнёс по углам. На вертикальной стороне поля надпись заняла всю ширину.','The reverse keeps the title in three lines. Moving the wheel and train out to the corners lets the name fill the width of the upright board.')}
  ];
  return `<article class="words">
    <header class="folio-intro">
      <div><p class="story-label">${esc(e.context)} · ${esc(p.date)}</p><h1>${en?'Word <em>for</em> Word':'Слово <em>за</em> слово'}</h1></div>
      <div class="folio-brief"><p>${esc(e.task)}</p><p>${esc(e.role)}</p></div>
    </header>
    <section class="word-colour">
      ${tabs(variants,(item,i)=>`<figure>
        ${picture(colours.assets[i*2],colours.assets[i*2+1],i===0)}
        <figcaption>${esc(item.note)}</figcaption>
        </figure>`,{kind:'word-art',name:t('Фон коробки','Box colour')})}
      <p class="word-note">${t('3D-визуализация по макетам коробки и поля','3D visualisation based on the box and board artwork')}</p>
    </section>
    <section class="word-spine">
      <div>${heading(edge,t('01 / Упаковка','01 / Packaging'))}
        <figure class="word-end">${enlarge(side)}<figcaption>${t('Короткий торец. Вместо коллажа остались название и знак с рельсами.','The short side keeps just the name and the rail symbol from the collage.')}</figcaption></figure>
      </div>
      <div class="word-turn">
        <div class="word-viewport">
          <div class="word-box"><div class="word-lid">${image(lid,false,'(max-width:900px) 90vw, 58vw')}</div><div class="word-rim">${image(rim,false,'(max-width:900px) 90vw, 58vw')}</div></div>
        </div>
        <div class="word-slider">
          <button type="button" data-angle="0">${t('Крышка','Lid')}</button>
          <input type="range" min="0" max="90" value="28" data-tilt aria-label="${t('Угол поворота коробки в градусах','Box rotation in degrees')}">
          <button type="button" data-angle="90">${t('Торец','Spine')}</button>
        </div>
      </div>
    </section>
    <section class="word-field">
      ${heading(field,t('02 / Поле 15 × 15','02 / The 15 × 15 board'))}
      ${tabs(choices,(item,i)=>`<div class="word-spot">
        <button type="button" data-zoom="${esc((item.reverse?reverse:board).src)}" class="word-grid study-image" aria-label="${t('Увеличить игровое поле','Enlarge the board')}">
          ${image(item.reverse?reverse:board,false,'(max-width:900px) 90vw, 50vw')}
          ${spotlight(item.cells)}<span aria-hidden="true">↗</span>
        </button>
        <p>${esc(item.note)}</p>
      </div>`,{kind:'word-bonuses',name:t('Найти бонусные клетки','Highlight bonus squares')})}
    </section>
    <section class="word-book">
      ${heading(book,t('03 / Буклет','03 / The leaflet'))}
      <div class="word-spread">
        ${book.assets.map(a=>`<figure>${enlarge(a,false,'(max-width:640px) 92vw, 39vw')}<figcaption>${esc(label(a))}</figcaption></figure>`).join('')}
      </div>
    </section>
  </article>`;
};
