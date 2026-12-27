const {esc,urlFor}=require('../layout.cjs');
module.exports=function winter(ctx) {
  const {t,lang,intro,blocks,image,label}=ctx;
  const {enlarge,tabs,heading}=require('./controls.cjs')(ctx);
  const [city,series,letter,seal,quiz,globe]=blocks;
  const trims=[t('Ленты','Ribbons'),t('Венки','Wreaths'),t('Снежинки','Snowflakes')];
  const colours=[t('Вечер','Dusk'),t('Тепло','Warmth'),t('Иней','Frost')];
  const link=id=>urlFor(lang,{id});
  const variants=(names,b)=>names.map((name,i)=>({name,i,desc:esc(b.notes[i])}));
  const autumn=city.assets[3],winter=city.assets.slice(0,3);
  const enlarged=(a,name)=>`<button type="button" data-zoom="${esc(a.src)}" data-alt="${esc(name)}">${esc(name)} ↗</button>`;
  const map=tabs(variants(trims,city),({i,desc})=>`
    <div class="study-compare" style="--split:21%">
      <div class="compare-stack">
        ${image(winter[i],i===0,'100vw')}${image(autumn,i===0,'100vw')}
        <span class="compare-handle" aria-hidden="true"><i>↔</i></span>
        <input type="range" min="0" max="100" step="1" value="21" aria-label="${t('Сравнить осеннюю и зимнюю карту','Compare autumn and winter maps')}">
      </div>
      <div class="compare-links">
        ${enlarged(autumn,t('Осень','Autumn'))}${enlarged(winter[i],t('Зима','Winter')+' · '+trims[i].toLocaleLowerCase())}
      </div>
    </div><p class="frost-caption">${desc}</p>`,{kind:'frost-panorama',name:t('Украшения на площади','Decorations in the square')});
  const art=(a,kind,sizes)=>`<figure class="frost-${kind}"><div>${enlarge(a,false,sizes)}<i aria-hidden="true"></i></div></figure>`;
  const scenes=variants(colours,series).map(it=>({...it,tab:`<span aria-hidden="true"></span>${it.name}`}));
  const display=tabs(scenes,({i,desc})=>`
    <div class="frost-print">
      ${art(series.assets[i],'post','(max-width:740px) 80vw,38vw')}
      <div>${art(series.assets[i+3],'wide','(max-width:740px) 92vw,50vw')}${art(series.assets[i+6],'wide','(max-width:740px) 92vw,50vw')}</div>
    </div>
    <p class="frost-caption">${desc}</p>
    <section class="frost-headers">
      ${heading(letter,t('Заголовок письма и поздравление партнёрам','Email header and partner greeting'))}
      <div class="frost-bands">
        <figure><div>${enlarge(letter.assets[i],false,'(max-width:740px) 92vw,52vw')}<i aria-hidden="true"></i></div><figcaption>${esc(label(letter.assets[i]))}</figcaption></figure>
        <figure>${enlarge(letter.assets[i+3],false,'(max-width:740px) 92vw,44vw')}<figcaption>${esc(label(letter.assets[i+3]))}</figcaption></figure>
      </div>
    </section>
    <section class="frost-sign">
      <div>
        ${heading(seal,t('Сезонная версия','Seasonal mark'))}
        <a href="${link('exhibition-design')}">${t('Посмотреть анимацию исходного знака','See the original animated mark')} ↗</a>
      </div>
      <div class="frost-emblems">
        <figure>${enlarge(seal.assets[0],false,'(max-width:760px) 36vw,22vw')}<figcaption>${t('Экранный знак','Screen mark')}</figcaption></figure>
        <figure>${enlarge(seal.assets[i+1],false,'(max-width:760px) 48vw,25vw')}<figcaption>${esc(label(seal.assets[i+1]))}</figcaption></figure>
      </div>
    </section>`,{kind:'frost-family',name:t('Цветовая серия','Colour direction')});
  return `<article class="frost">
    ${intro(`<a class="quiz-link" href="#winter-quiz">${t('К новогодней викторине','Jump to the New Year quiz')} ↓</a>`)}
    <section class="frost-city">
      ${map}
      ${heading(city,t('Сайт института','Institute website'))}
      <a href="${link('vniizht-website')}">${t('Как работает карта сайта','Explore the interactive map')} ↗</a>
    </section>
    <section class="frost-system">
      ${heading(series,t('Три серии / Пост и анонсы','Three series / Post and announcements'))}
      <div class="frost-palette">
        <button type="button" class="frost-guide" aria-label="${t('Поля текста','Text areas')}" aria-pressed="false">${t('Поля','Text')}<span>${t('текста','areas')}</span></button>
        ${display}
      </div>
    </section>
    ${require('./winter-globe.cjs')(ctx,globe)}
    ${require('./winter-quiz.cjs')(ctx,quiz)}
  </article>`;
};
