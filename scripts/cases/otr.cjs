const {esc,num}=require('../layout.cjs');
const controls=require('./controls.cjs');
const sequence=require('./sequence.cjs');

module.exports=function broadcast(ctx) {
  const {t,blocks,e,p,title,label,image}=ctx;
  const {heading,enlarge,tabs}=controls(ctx);
  const [id,sign,air,ball,antenna,live,guide,glass]=blocks;
  const [names,next,limits,...weights]=air.assets;
  const parts=[t('Ведущая','Presenter'),t('Далее в эфире','Up next'),t('Возраст','Age rating')];
  const uses=[
    t('Должность читается на синем фоне, имя выделено жирным на розовом.','A blue strip carries the role. The name is bold on pink.'),
    t('В узком углу буквы ТР остаются внутри кольца. Справа есть место для названия фильма.','The TR fits inside the ring in a narrow corner, leaving room for the film title.'),
    t('Квадрат под цифрами отделяет белый текст от меняющегося фона.','The square behind the numbers keeps the white type clear as the image changes.')
  ];
  const palette=['#231cb7','#2c2c2f','#3aaf62','#e6007e','#3f5ae3','#d502fe'];
  const sample=[t('Подписи','Labels'),t('Второй уровень','Secondary headings'),t('Названия','Programme titles')];
  const video=(block,n)=>`<section class="otr-section otr-spot">${heading(block,`${num(n)} / 04 · ${n===1?'00:05':'00:15'}`)}
    ${sequence(ctx,block.assets[0],block.cues,{name:t('Остановить на кадре','Pause on a frame')})}</section>`;
  const footage=live.assets.map((a,i)=>({name:[t('Матч','Match'),t('Прогноз погоды','Forecast')][i],a}));
  return `<article class="otr">
    <header class="otr-intro">
      <div><p class="story-label">${esc(e.context)} · ${esc(p.date)}</p><h1>${title}</h1></div>
      <div class="folio-brief"><p>${esc(e.task)}</p><p>${esc(e.role)}</p></div>
    </header>
    <div class="otr-channel">
      ${sequence(ctx,id.assets[0],id.cues,{name:t('Остановить заставку на кадре','Pause the ident on a frame')})}
      ${heading(id,'01 / 04 · 00:05')}
    </div>
    <section class="otr-section otr-symbol">
      ${heading(sign)}
      <div class="otr-logos">${sign.assets.map(a=>`<figure>${enlarge(a)}<figcaption>${esc(label(a))}</figcaption></figure>`).join('')}</div>
    </section>
    <section class="otr-section otr-graphics">
      ${heading(air,t('Эфирная графика','On-air graphics'))}
      <div class="otr-parts">${[names,next,limits].map((a,i)=>`<figure>${enlarge(a,false,'35vw')}<figcaption><h3>${parts[i]}</h3><p>${uses[i]}</p></figcaption></figure>`).join('')}</div>
      <div class="otr-palette">
        <h3>${t('Палитра эфирной графики','Broadcast palette')}</h3>
        <p>${t('Розовый и синий связывают знак с плашками. Для спортивной заставки я добавил зелёный. Ряды кресел отделяются от синей площадки, а мяч остаётся на переднем плане.','Pink and blue carry the mark into the captions. I added green to the sports ident. Rows of seats stand out against the blue court, leaving the ball in the foreground.')}</p>
        <ul>${palette.map(col=>`<li><span style="background:${col}"></span>${col.toUpperCase()}</li>`).join('')}</ul>
      </div>
      <div class="otr-weights">${weights.map((a,i)=>`<figure>${image(a,false,'30vw')}<figcaption>${sample[i]}</figcaption></figure>`).join('')}</div>
    </section>
    <section class="otr-section otr-screens">${heading(live,t('Графика поверх видео','Overlay tests'))}
      ${tabs(footage,({a})=>enlarge(a,false,'80vw'),{name:t('Тип передачи','Programme type')})}
    </section>
    <section class="otr-section otr-schedule">${heading(guide)}${enlarge(guide.assets[0])}</section>
    <div class="otr-reels">${video(ball,2)}${video(antenna,3)}${video(glass,4)}</div>
  </article>`;
};
