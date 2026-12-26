const {esc}=require('../layout.cjs');
const sequence=require('./sequence.cjs');
const frames=require('./frames.cjs');

module.exports=function stone(ctx) {
  const {p,e,title,t,blocks,image,label}=ctx;
  const {heading,enlarge,tabs,compare,picture}=require('./controls.cjs')(ctx);
  const [cut,edge,grey,spin,path]=blocks;
  const versions=[
    {name:t('С графикой · 28 с','With graphics · 28 s'),a:cut.assets[0],cues:cut.cues},
    {name:t('Без титров · 25 с','Without titles · 25 s'),a:cut.assets[1],cues:cut.clean}
  ];
  const views=[{name:t('Крупный план','Detail'),i:0},{name:t('Плита целиком','Whole slab'),i:2}];
  const finishes=[t('Чёрный сланец','Black slate'),t('Графитовый серый','Graphite grey'),t('Светлая галька','Light pebble')];
  const garden=finishes.slice().reverse().map((name,i)=>({
    tab:`<span class="stone-sample" aria-hidden="true"></span>${esc(name)}`,
    wide:path.assets[1+i*2],tall:path.assets[2+i*2]
  }));
  const stages=[t('Геометрия','Geometry'),t('Материалы','Materials'),t('Монтаж','Edit')];
  const captions=[
    t('Новый рендер движения без текстур','New render of the movement without textures'),
    t('Пробный рендер на фоне скал','Early render against the rocks'),
    t('Фрагмент ролика с графикой ZKING','Excerpt from the edit with ZKING graphics')
  ];
  const sync=tabs(stages.map((name,i)=>({name,a:spin.assets[i+2]})),({a},index)=>
    frames(ctx,a,{fps:30,count:180,start:79,name:captions[index],duration:'0:06'}),
    {kind:'stone-reels',name:t('Стадии одного движения','Stages of the same movement')});
  const height=path.elevation;
  const line=height.map((y,i)=>`${i*10},${y}`).join(' ');
  const keys=[
    [1,t('Отделки','Finishes')],[35,t('Верхняя точка','Peak')],[60,t('Фасад','Façade')],[95,t('Дорожка','Path')]
  ];
  const close=`<figure class="stone-camera" data-frames data-fps="30">
    <div class="film-launch" data-duration="0:03">${ctx.asset(path.assets[7])}</div>
    <div class="stone-plot">
      <figcaption>${t('Высота камеры в Blender','Camera height in Blender')}<span><b data-frame>072</b> / 100</span></figcaption>
      <div class="stone-graph">
        <svg viewBox="0 0 990 106" preserveAspectRatio="none" aria-hidden="true">
          <polyline stroke="currentColor" fill="none" stroke-width="2.5" vector-effect="non-scaling-stroke" points="${line}"/>
        </svg>
        <span aria-hidden="true" data-needle style="left:${71/99*100}%;--level:${height[71]/106*100}%"></span>
        <input type="range" min="1" max="100" value="72" aria-label="${t('Кадр перехода к саду','Frame of the garden transition')}">
      </div>
      <div class="stone-beats">${keys.map(([n,title])=>`<button type="button" data-frame-to="${n}"><span>${String(n).padStart(3,'0')}</span>${title}</button>`).join('')}</div>
    </div>
  </figure>`;
  function landscape({wide,tall},i){
    return picture(wide,tall,i===0);
  }
  return `<article class="stone">
    <header class="stone-brief">
      <div><p class="story-label">${esc(e.context)} · ${esc(p.date)}</p><h1>${title}</h1></div>
      <div class="folio-brief"><p>${esc(e.task)}</p><p>${esc(e.role)}</p>
        <button type="button" class="stone-jump" data-section="stone-film">${t('Смотреть ролик','Watch the film')} <span aria-hidden="true">↓</span></button>
      </div>
    </header>
    <figure class="stone-yard">
      ${tabs(garden,landscape,{name:t('Отделка плит в саду','Garden paving finishes')})}
      <figcaption>${t('Визуализация для портфолио. Оттенки переданы приблизительно.','A new render for this case study. Colours are approximate.')}</figcaption>
    </figure>
    <section class="stone-film" tabindex="-1" data-place-target="stone-film">
      ${heading(cut,t('Рекламный ролик','Product film'))}
      ${tabs(versions,({a,cues})=>sequence(ctx,a,cues,{name:t('Рассмотреть план','Inspect a shot')}),{name:t('Два монтажа','Two edits')})}
    </section>
    <section class="stone-profile">
      <div>${heading(edge,t('01 / Моделирование','01 / Modelling'))}
        <p class="stone-caption">${t('Сдвиньте границу. Слева я заново отрендерил модель без текстур, справа оставил исходный кадр.','Drag the divider. I rendered the model again without textures on the left. The original shot is on the right.')}</p>
        <details class="stone-process">
          <summary>${t('Пробный проход камеры · 131 кадр','Early camera pass · 131 frames')}</summary>
          ${frames(ctx,edge.assets[4],{fps:30,count:131,start:64,duration:'0:04',name:t('Камера огибает край плиты','A camera move around the edge')})}
        </details>
      </div>
      ${tabs(views,({i})=>compare(edge.assets[i],edge.assets[i+1],t('Модель и кадр ролика','Model and film frame'),41),{name:t('Положение камеры','Camera position')})}
    </section>
    <section class="stone-field">
      ${heading(grey,t('02 / Композиция','02 / Composition'))}
      <div class="stone-pair">${grey.assets.map(a=>`<figure>${enlarge(a)}<figcaption>${esc(label(a))}</figcaption></figure>`).join('')}</div>
    </section>
    <section class="stone-move">
      <div>
        ${heading(spin,t('03 / Анимация','03 / Animation'))}
        <p class="stone-caption">${t('Выберите кадр и переключайте стадии. В раннем рендере за плитами остаётся скала. В монтаже на её месте появляются названия отделок.','Pick a frame and switch stages. The rock face behind the slabs in the early render gives way to space for finish names in the edit.')}</p>
      </div>
      ${sync}
      <div class="stone-pair">${spin.assets.slice(0,2).map(a=>`<figure>${enlarge(a)}<figcaption>${esc(label(a))}</figcaption></figure>`).join('')}</div>
    </section>
    <section class="stone-finish">
      <div class="stone-cuts" aria-label="${t('Фактуры из ролика','Surface details from the film')}">
      ${finishes.map((text,i)=>`<figure><div style="--cut:${[21.2,50,79][i]}%">${image({...spin.assets[1],alt:'',altEn:''},false,'100vw')}</div><figcaption>${text}</figcaption></figure>`).join('')}
      </div>
    </section>
    <section class="stone-garden">
      ${heading(path,t('04 / Последний план','04 / Closing shot'))}
      <div class="stone-journey">
        <div class="study-heading">
          <h3>${t('Камера меняет высоту','Changing camera height')}</h3>
          <p>${t('В начале три плиты висят вертикально. Я поднял камеру вслед за одной из них и на миг оставил в кадре только фон. Пока камера опускается, в поле зрения входят крыша, деревья и дорожка.','The three slabs start upright. I lifted the camera after one of them until only the background remained. As the camera descends, the roof, trees and path enter the frame in turn.')}</p>
          <p class="stone-caption">${t('Проведите по графику. Для каждой из ста точек я взял высоту камеры из сцены Blender и сопоставил её с кадром монтажа.','Scrub the curve. Each of the 100 points pairs the camera height from the Blender scene with the corresponding frame of the edit.')}</p>
        </div>
        ${close}
      </div>
      ${enlarge(path.assets[0],false,'100vw')}
    </section>
  </article>`;
};
