const {local,esc}=require('../layout.cjs');

// The Blender renders are transparent images fitted into square layers. The
// wide frames also have a translated parent in Figma (coordinates summed here).
const registrations=[
  {width:684,height:648,layer:[0,-13,771],title:[54,50,577,110],size:46},
  {width:1416,height:552,layer:[673,-165.65625,852],title:[321,50.34375,698,134],size:56},
  {width:1665,height:552,layer:[741,-258.9978,924]}
];
const pct=(x,w)=>(100*x/w).toFixed(5)+'%';

module.exports=function platform(ctx,block,wide,across){
  const {lang,t,image,label}=ctx;
  const {heading,enlarge}=require('./controls.cjs')(ctx);
  const modes=[['render',t('Только 3D','3D only')],['art',t('Открытки','Artwork')],['grid',t('Разметка','Guides')]];
  const sheet=(raw,i)=>{
    const a=local(raw,lang);
    const {width:w,height:h,layer:[x,y,d],title,size}=registrations[i];
    const placement=`left:${pct(x,w)};top:${pct(y,h)};width:${pct(d,w)};height:${pct(d,h)}`;
    const guide=title?
      `<span class="platform-type" style="left:${pct(title[0],w)};top:${pct(title[1],h)};width:${pct(title[2],w)};height:${pct(title[3],h)}"></span>`:
      `<span class="platform-clear" style="width:${pct(x,w)}"></span>`;
    const data=title?
      t(`Отступ ${title[0]} px · Кегль ${size} px`,`Left margin ${title[0]} px · Type ${size} px`):
      t(`Левый край слоя с поездом · ${x} px`,`Train layer starts at ${x} px`);
    const source=i?wide:across;
    const sizes='(max-width:820px) 90vw, '+(i?'48vw':'41vw');
    return `<figure>
      <figcaption>
        <strong>${esc(label(a))}</strong><span>${w} × ${h}</span>
      </figcaption>
      <div class="platform-frame" style="aspect-ratio:${w}/${h}">
        <button type="button" class="platform-raw study-image" data-zoom="${esc(source.src)}" data-alt="${esc(label(source))}" aria-label="${t('Рассмотреть 3D-рендер','Enlarge 3D render')} · ${esc(label(a))}">
          <i style="${placement}">${image(source,false,sizes,'')}</i>
          <span aria-hidden="true">↗</span>
        </button>
        ${enlarge(a,false,sizes)}
        <div class="platform-guides" aria-hidden="true">${guide}</div>
      </div>
      <div class="platform-foot">
        <p class="platform-caption">${esc(a.note)}</p>
        <p class="platform-measure">${data}</p>
      </div>
    </figure>`;
  };
  return `<section class="rail-posts" id="platform-layout">
    ${heading(block,t('05 / Из Blender в Figma','05 / From Blender to Figma'))}
    <div class="platform-toggle" role="radiogroup" aria-label="${t('Слои открыток','Artwork layers')}">
      ${modes.map(([key,name])=>`<label>
        <input type="radio" name="platform-view" value="${key}"${key==='art'?' checked':''}>
        <span>${name}</span>
      </label>`).join('')}
    </div>
    <div class="platform-sheets">${block.assets.map(sheet).join('')}</div>
  </section>`;
};
