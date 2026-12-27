module.exports = function solar(ctx){
  const {title,blocks,t,label,e}=ctx;
  const {esc,num,head,art,cover,film,zoom,spread,credit,A}=require('./edition.cjs')(ctx);
  const [modes,menu,planet,app,slice,site]=blocks;
  const directions=[
    t('Выбрать планету и сменить масштаб.','Pick a planet and change the scale.'),
    t('Сопоставить модель с числами в колонке.','Read the numbers alongside the globe.'),
    t('Проследить направление стрелок от полюсов.','Follow the arrows around the poles.'),
    t('Сравнить положение орбит с границами зелёной области.','Compare the orbits with the edges of the green area.')
  ];
  const layer=planet.assets[0];
  const layers=[
    [187,192,t('Внутреннее ядро','Inner core'),t('Самый маленький участок я выделил самым светлым жёлтым. Линия к нему уходит вверх, мимо соседних подписей.','The smallest area gets the lightest yellow. Its line runs up, clear of the other notes.')],
    [204,162,t('Внешнее ядро','Outer core'),t('Тёмный красный пояс отделяет жёлтую середину от мантии. Для указателя я оставил свободный участок между ними.','A dark red band separates the yellow centre from the mantle. A gap between them gives the pointer a clear target.')],
    [237,126,t('Мантия','Mantle'),t('У мантии самая широкая грань на срезе. Оранжевый цвет и зернистый рисунок продолжаются до самого края слоя.','The mantle takes up the widest face of the cutaway. The orange grain runs all the way to its outer edge.')],
    [313,184,t('Земная кора','Crust'),t('Линия к тонкой оболочке идёт вдоль нижней части рисунка. Саму подпись я вынес за пределы шара.','The line to the thin shell follows the lower part of the drawing. Its label sits outside the globe.')]
  ];
  const record=(b,tag,duration)=>`<section class="sun-reel cue-spread">
    ${head(b,tag)}
    ${require('./sequence.cjs')(ctx,b.assets[0],b.cues,{duration,name:t('Ключевые экраны','Key screens')})}
  </section>`;
  return `<article class="solar editorial">
    <header class="solar-system bleed inset">
      ${cover('100vw')}
      <div>
        <p>${credit()}</p>
        <h1>${title}</h1>
      </div>
      <a href="#earth-inside">${t('Земля в разрезе','Earth in section')} ↓</a>
    </header>
    <section class="sun-modes" data-gallery>
      <div class="sun-start"><p>${esc(e.task)}</p><p>${esc(e.role)}</p></div>
      ${head(modes,t('Планета на экране','Planet view'))}
      <div>${spread(modes.assets,46,(a,i)=>`<strong>${esc(label(app.cues[i]))}</strong>${directions[i]}`)}</div>
    </section>
    <section class="sun-menu" data-gallery>
      ${head(menu,t('Навигация','Navigation'))}
      <div>${spread(menu.assets,32,true)}</div>
    </section>
    ${record(app,t('Приложение / 37 с','App / 37 s'),'0:37')}
    <section class="sun-cutaway bleed inset" id="earth-inside">
      ${head(planet,t('Интерактивная схема','Interactive diagram'))}
      <div class="sun-picker" data-options>
        <div class="sun-globe">
          ${art(layer,'(max-width: 860px) 174vw, 91vw')}
          ${layers.map(([x,y,name],i)=>`<svg viewBox="0 0 350 335" fill="none" stroke="#fff" stroke-width="1.7" aria-hidden="true" data-choice-panel="${i}"${i?' hidden':''}>
            <circle cx="${x}" cy="${y-32}" r="11"/><circle cx="${x}" cy="${y-32}" r="3" fill="white"/>
          </svg>`).join('')}
        </div>
        <div>
          <div class="sun-layers" role="group" aria-label="${t('Слои Земли','Earth layers')}">
            ${layers.map(([x,y,name],i)=>`<button type="button" aria-pressed="${i===0}" data-choice="${i}"><span>${num(i+1)}</span>${esc(name)}</button>`).join('')}
          </div>
          <div class="sun-notes" aria-live="polite">
            ${layers.map(([x,y,name,note],i)=>`<p data-choice-panel="${i}"${i?' hidden':''}>${esc(note)}</p>`).join('')}
          </div>
          <button type="button" class="sun-large" data-zoom="${esc(layer.src)}" data-alt="${esc(label(layer))}">${t('Весь экран приложения','Full app screen')} ↗</button>
        </div>
      </div>
    </section>
    ${record(slice,t('Анимация / 41 с','Animation / 41 s'),'0:41')}
    <section class="sun-web">${head(site,t('Веб-макет','Site design'))}${ctx.asset(A(5))}</section>
  </article>`;
};
