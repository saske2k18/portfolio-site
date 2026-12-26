const {esc}=require('../layout.cjs');
const sequence=require('./sequence.cjs');
const chip=require('./chip.cjs');

module.exports=function proton(ctx){
  const {brief,blocks,t,asset,label}=ctx;
  const {heading,enlarge,tabs}=require('./controls.cjs')(ctx);
  const [line,demo,poster,symbols]=blocks;
  const options=(list,titles)=>list.map((a,i)=>({a,name:titles[i]}));
  const parts=[t('Захват','Gripper'),t('Флешка','Flash drive'),t('Плата','Board')];
  const frames=tabs(options(line.assets,[t('Крупный план','Close-up'),t('Конвейер','Conveyor')]),
    ({a},i)=>enlarge(a,!i,'100vw'),{name:line.title,kind:'plant-set'});
  const [movie,...cues]=demo.assets;
  const serviceArt=symbols.assets.slice(0,3);
  const clips=tabs(options(symbols.assets.slice(3),[...parts.slice(0,2),t('Все три','All three')]),({a})=>`
    <figure>${asset(a)}<figcaption>${esc(label(a))}</figcaption></figure>`,
    {kind:'plant-clips',name:t('Анимация знаков','Icons in motion')});
  return `<article class="plant">
    ${brief}
    <section class="plant-detail">
      ${frames}
      ${heading(line,t('01 / Цвет и масштаб','01 / Colour and scale'))}
    </section>
    <section class="plant-film">
      ${heading(demo,t('02 / Демонстрация сайта · 30 с','02 / Site walkthrough · 30 s'))}
      ${sequence(ctx,movie,cues,{name:t('Перейти к моменту в ролике','Jump to a shot')})}
    </section>
    <section class="plant-print">
      <div>
        ${heading(poster,t('03 / Плакат','03 / The poster'))}
        ${chip(t)}
      </div>
      ${enlarge(poster.assets[0],false,'(max-width: 780px) 89vw, 43vw')}
    </section>
    <section class="plant-symbols">
      ${heading(symbols,t('04 / Услуги завода','04 / Factory services'))}
      <div class="plant-lineup">
        ${serviceArt.map((a,i)=>`<figure>${enlarge(a,false,'(max-width: 680px) 32vw, 26vw')}<figcaption>${esc(parts[i])}</figcaption></figure>`).join('')}
      </div>
      ${clips}
    </section>
  </article>`;
};
