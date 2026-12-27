function diagram(bones) {
  const sticks=bones.map(([[x,y],[a,b]],i)=>{
    const dx=a-x,dy=b-y;
    const length=Math.hypot(dx,dy);
    const angle=Math.atan2(dy,dx)*180/Math.PI;
    const width=Math.min(13,.21*length);
    return `<g transform="translate(${x} ${y}) rotate(${angle})" class="${i===0?'head':i>=20?'hood':'spine'}">
     <path d="M0 0 L${length*.28} -${width} L${length} 0 L${length*.28} ${width}Z"/>
     <circle cx="0" cy="0" r="7"/><circle cx="${length}" cy="0" r="5"/>
    </g>`;
  }).join('');
  return `<svg class="cobra-bones" viewBox="0 0 1920 1280" aria-hidden="true">${sticks}</svg>`;
}
module.exports = function cobra(ctx){
  const {e,t,blocks,label}=ctx;
  const {A,head,art,zoom,credit,esc,spread}=require('./edition.cjs')(ctx);
  const [mesh,tex,bone,tongue,clip,scene]=blocks;
  const pose=a=>`<figure>
    <div class="cobra-render">${zoom(a,32)}${diagram(a.diagram)}</div>
    <figcaption>${esc(label(a))}</figcaption>
  </figure>`;
  return `<article class="cobra-case editorial">
    <header class="cobra-forest bleed inset">
      ${art(A(5),'100vw',true)}
      <div>
        <p>${credit()}</p>
        <h1>Project <i>Cobra</i></h1>
        <a href="#cobra-motion">${t('Анимация','Animation')} &nbsp; 00:12 &nbsp; ↓</a>
      </div>
    </header>
    <section class="cobra-story">
      <div><p>${esc(e.task)}</p><p>${esc(e.role)}</p></div>
      <dl>
        <div><dt>${t('Исходная сетка','Source mesh')}</dt><dd>579 124 <span>${t('вершины','vertices')}</span></dd></div>
        <div><dt>${t('Рабочая сетка','Working mesh')}</dt><dd>4 547 <span>${t('вершин','vertices')}</span></dd></div>
        <div><dt>${t('Скелет','Armature')}</dt><dd>22 <span>${t('кости','bones')}</span></dd></div>
      </dl>
    </section>
    <section id="cobra-motion" class="cue-spread">
      <div class="cobra-take">${head(clip,t('Анимация','Animation'))}
        <a href="${esc(e.demoOriginal)}" target="_blank" rel="noopener">${t('Открыть в 1080p','Open in 1080p')} ↗</a>
      </div>
      ${require('./sequence.cjs')(ctx,A(4),clip.cues,{duration:'0:12',name:t('Положение тела','Body positions')})}
    </section>
    <section class="cobra-mesh bleed inset" data-gallery>
      ${head(mesh,t('01 / Сетка','01 / Topology'))}
      <div>${spread([A(0,2),A(0,3)],46,true)}</div>
      <div>${spread([A(0),A(0,1)],46,true)}</div>
    </section>
    <section class="cobra-texture" data-gallery>
      ${head(tex,t('02 / Материал','02 / Material'))}
      <div class="cobra-maps">${spread([A(1,3),A(1,2),A(1,1)],50,true)}</div>
    </section>
    <section class="cobra-rig" data-gallery>
      <div class="cobra-take">
        ${head(bone,t('03 / Риг','03 / Rigging'))}
        <ul class="cobra-guide">
          <li>${t('Голова','Head')}</li><li>${t('Края капюшона','Edges of the hood')}</li><li>${t('Тело и хвост','Body and tail')}</li>
        </ul>
      </div>
      <div class="cobra-poses">${bone.assets.slice(1).map(pose).join('')}</div>
      <div class="cobra-tools">${spread([A(1),A(2)],45,true)}</div>
    </section>
    <section class="cobra-close">${zoom(A(3),49)}${head(tongue,t('04 / Деталь','04 / Detail'))}</section>
    <section class="cobra-return">
      ${head(scene,t('05 / Окружение','05 / Setting'))}
      <div class="bleed">${zoom(A(5),'100vw')}</div>
    </section>
  </article>`;
};
