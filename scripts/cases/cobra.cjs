const {esc}=require('../layout.cjs');
const sequence=require('./sequence.cjs');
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
module.exports=function cobra(ctx){
  const {p,e,t,blocks,label,image,brief}=ctx;
  const {enlarge,tabs,compare,heading}=require('./controls.cjs')(ctx);
  const [mesh,tex,bone,tongue,clip,scene]=blocks;
  const figure=a=>`<figure>${enlarge(a,false,'(max-width:760px) 90vw, 37vw')}<figcaption>${esc(label(a))}</figcaption></figure>`;
  const a=mesh.assets,b=tex.assets,r=bone.assets;
  const boneName=t('Скелет рабочей модели','Rig in the working scene');
  const pose=({frame})=>`<div class="cobra-render">${image(frame,false,'(max-width:950px) 90vw,60vw')}${diagram(frame.diagram)}</div>`;
  return `<article class="cobra-case">
    ${brief}
    <div class="cobra-cover">${enlarge(scene.assets[0],true,'100vw')}</div>
    <section class="cobra-feature cobra-geometry">
      <div>
        ${heading(mesh,t('01 / Сетка','01 / Topology'))}
        <p class="cobra-caption">${t('Сдвиньте линию. Я заново отрендерил обе модели в одном ракурсе.','Drag the divider. I rendered both versions again from the same angle.')}</p>
      </div>
      ${compare(a[2],a[3],t('Сравнить сетки','Compare meshes'),40)}
    </section>
    <section class="cobra-process">
      ${heading(tex,t('02 / Материал','02 / Material'))}
      <div class="cobra-maps">${figure(b[3])}<div>${figure(b[2])}${figure(b[1])}</div></div>
      <details>
       <summary>${t('Этапы работы в редакторе','Inside the modelling tools')}</summary>
       <div class="cobra-workshop">${[a[0],a[1],b[0],r[0]].map(figure).join('')}</div>
      </details>
    </section>
    <section class="cobra-feature cobra-skeleton">
      <div>${heading(bone,t('03 / Риг','03 / Rigging'))}
        <ul class="cobra-guide">
         <li>${t('Голова','Head')}</li><li>${t('Края капюшона','Edges of the hood')}</li><li>${t('Тело и хвост','Body and tail')}</li>
        </ul>
        <p class="cobra-caption">${t('Для этой схемы я взял три позы из рабочей сцены и наложил на них проекцию скелета.','This diagram overlays the projected skeleton on three poses taken from the working scene.')}</p>
      </div>
      <div class="cobra-control">
        ${tabs(r.slice(1).map(frame=>({frame,name:label(frame)})),pose,{name:boneName})}
        <label><input type="checkbox" checked>${t('Показать кости','Show bones')}</label>
      </div>
    </section>
    <section class="cobra-feature cobra-close">
      ${heading(tongue,t('04 / Деталь','04 / Detail'))}
      ${enlarge(tongue.assets[0])}
    </section>
    <section class="cobra-feature cobra-animation">
      <div>${heading(clip,t('05 / Анимация','05 / Animation'))}
       <a href="${esc(e.demoOriginal)}" target="_blank" rel="noopener">${t('Открыть в 1080p','Open in 1080p')} ↗</a>
      </div>
      ${sequence(ctx,clip.assets[0],clip.cues)}
    </section>
    <section class="cobra-return">
      ${heading(scene,t('06 / Окружение','06 / Setting'))}
      ${enlarge(scene.assets[0],false,'70vw')}
    </section>
  </article>`;
};
