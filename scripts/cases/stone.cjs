const {esc}=require('../layout.cjs');
const sequence=require('./sequence.cjs');
const frames=require('./frames.cjs');

module.exports=function stone(ctx) {
  const {p,e,title,t,blocks,image,label}=ctx;
  const {heading,enlarge,tabs,compare}=require('./controls.cjs')(ctx);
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
  function landscape({wide,tall},i){
    const {variants=[],width,height}=p.imageMetadata[tall.src];
    const sources=[...variants.filter(v=>v.width<width),{width,url:tall.src}];
    return `<picture><source media="(max-width:700px)" sizes="100vw" width="${width}" height="${height}" srcset="${sources.map(v=>esc(v.url)+' '+v.width+'w').join(', ')}">${image(wide,i===0,'100vw')}</picture>`;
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
      </div>
      ${tabs(views,({i})=>compare(edge.assets[i],edge.assets[i+1],t('Модель и кадр ролика','Model and film frame'),41),{name:t('Положение камеры','Camera position')})}
    </section>
    <section class="stone-field">
      ${heading(grey,t('02 / Композиция','02 / Composition'))}
      <div class="stone-pair">${grey.assets.map(a=>`<figure>${enlarge(a)}<figcaption>${esc(label(a))}</figcaption></figure>`).join('')}</div>
    </section>
    <section class="stone-move">
      ${heading(spin,t('03 / Анимация','03 / Animation'))}
      ${frames(ctx,spin.assets[2],{fps:30,count:180,start:79,name:t('Новый рендер исходной анимации · Blender','Original movement rendered again in Blender')})}
      <div class="stone-pair">${spin.assets.slice(0,2).map(a=>`<figure>${enlarge(a)}<figcaption>${esc(label(a))}</figcaption></figure>`).join('')}</div>
    </section>
    <section class="stone-finish">
      <div class="stone-cuts" aria-label="${t('Фактуры из ролика','Surface details from the film')}">
      ${finishes.map((text,i)=>`<figure><div style="--cut:${[21.2,50,79][i]}%">${image({...spin.assets[1],alt:'',altEn:''},false,'100vw')}</div><figcaption>${text}</figcaption></figure>`).join('')}
      </div>
    </section>
    <section class="stone-garden">
      ${heading(path,t('04 / Последний план','04 / Closing shot'))}
      ${enlarge(path.assets[0],false,'100vw')}
    </section>
  </article>`;
};
